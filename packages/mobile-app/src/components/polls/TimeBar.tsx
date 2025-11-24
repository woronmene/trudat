import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { format, isToday, isSameDay } from 'date-fns';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { ChevronLeft, ChevronRight, Calendar } from '@expo/vector-icons';
import { validateSentimentCalculations, formatSentimentAndVolatility } from '@/utils/sentiment-calculations';
import { getCountryCode } from '@trudat/shared';

// Using shared country code mapping - no local hardcoded mappings needed

export interface TimeBarProps {
  pollNumber: string;
  startDate: Date;
  endDate: Date;
  currentDate: Date;
  onDateChange: (date: Date, selectedMarkerIndex?: number) => void;
  userLevel: number;
  isLoggedIn: boolean;
  isPollCreator: boolean;
  isShared: boolean;
  isFullscreen?: boolean;
  onMarkersUpdate?: (markers: Array<{ date: string; description: string; analyticsInsights?: any }>) => void;
  isLocationFiltered?: boolean;
  locationFilter?: string | null;
  filterMode?: 'include' | 'exclude';
  poll?: any; // Poll object with voteCount and uniqueVoterCount for TODAY marker optimization
}

export const TimeBar: React.FC<TimeBarProps> = React.memo(({
  pollNumber,
  startDate,
  endDate,
  currentDate,
  onDateChange,
  userLevel,
  isLoggedIn,
  isPollCreator,
  isShared,
  isFullscreen = false,
  onMarkersUpdate,
  isLocationFiltered = false,
  locationFilter,
  filterMode,
  poll,
}) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [keyDates, setKeyDates] = useState<Array<{ date: string; description: string; analyticsInsights?: any }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isFetchingRef = useRef(false);
  const hasFetchedRef = useRef(false);
  
  // State for Today marker real-time data
  const [todayData, setTodayData] = useState<any>(null);
  const [todayVoteCount, setTodayVoteCount] = useState<number>(0);

  // Return null if user is not logged in
  if (!isLoggedIn) {
    return null;
  }

  // Validate dates
  if (!startDate || !endDate || !currentDate) {
    console.error('Invalid dates provided to TimeBar:', { startDate, endDate, currentDate });
    return null;
  }

  // Ensure dates are valid Date objects
  const validStartDate = useMemo(() => new Date(startDate), [startDate]);
  const validEndDate = useMemo(() => new Date(endDate), [endDate]);
  const validCurrentDate = useMemo(() => new Date(currentDate), [currentDate]);

  // Check if dates are valid
  if (isNaN(validStartDate.getTime()) || isNaN(validEndDate.getTime()) || isNaN(validCurrentDate.getTime())) {
    console.error('Invalid date values:', { validStartDate, validEndDate, validCurrentDate });
    return null;
  }

  // Map userLevel to string for API
  const userLevelMap = { 1: 'bronze', 2: 'silver', 3: 'gold', 4: 'platinum', bronze: 'bronze', silver: 'silver', gold: 'gold', platinum: 'platinum' };
  const userLevelString = userLevelMap[userLevel] || 'bronze';

  // Use database values directly for Today marker (much more efficient)
  useEffect(() => {
    if (poll && poll.voteCount !== undefined && poll.uniqueVoterCount !== undefined) {
      // Use database values directly since they are now correctly filtered
      const todayDataFromDB = {
        totalVotes: poll.voteCount || 0,
        totalUniqueVotes: poll.uniqueVoterCount || 0,
        // Calculate derived values for analytics
        sentimentChanges: (poll.voteCount || 0) - (poll.uniqueVoterCount || 0),
        volatility: poll.uniqueVoterCount > 0 ? 
          Math.round(((poll.voteCount - poll.uniqueVoterCount) / poll.uniqueVoterCount) * 100) : 0
      };
      
      setTodayData(todayDataFromDB);
      return;
    }

    // Fallback to API call if poll object is not available
    const fetchTodayData = async () => {
      if (!pollNumber || !isLoggedIn) return;
      
      try {
        // Determine the current filter based on locationFilter and filterMode
        let currentFilter = 'glo_bal';
        if (locationFilter && filterMode) {
          // Convert location filter to filter format using proper ISO 3-letter country codes
          const countryCode = getCountryCode(locationFilter);
          const mode = filterMode === 'include' ? 'inc' : 'exc';
          currentFilter = `${countryCode}_${mode}`;
        }
        
        const today = new Date();
        const dateParam = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, '0')}-${String(today.getUTCDate()).padStart(2, '0')}`;
        const response = await fetch(`/api/polls/${pollNumber}/indexed-option-breakdown?date=${dateParam}&defaultFilter=${currentFilter}`);
        if (response.ok) {
          const data = await response.json();
          setTodayData(data);
        }
      } catch (error) {
        console.error('Error fetching today data:', error);
      }
    };

    // Fetch once when component mounts or dependencies change
    fetchTodayData();
  }, [poll, pollNumber, isLoggedIn, locationFilter, filterMode]);

  // Fetch key dates from API - refetch when locationFilter changes
  useEffect(() => {
    if (pollNumber) {
      const fetchKeyDates = async () => {
        try {
          // Prevent multiple simultaneous API calls
          if (isFetchingRef.current) {
            return;
          }
          
          isFetchingRef.current = true;
          setLoading(true);
          
          // Use location filter parameter when location filtering is active
          const url = isLocationFiltered 
            ? `/api/polls/${pollNumber}/key-dates?userLevel=${userLevelString}&showLocationFilter=true&locationFilter=${locationFilter}`
            : `/api/polls/${pollNumber}/key-dates?userLevel=${userLevelString}`;
          const response = await fetch(url);
          
          if (!response.ok) {
            throw new Error(`Failed to fetch key dates: ${response.status}`);
          }
          
          const data = await response.json();
          const fetchedKeyDates = data.keyDates || [];
          setKeyDates(fetchedKeyDates);
          
          // Notify parent component about marker updates
          if (onMarkersUpdate) {
            onMarkersUpdate(fetchedKeyDates);
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load key dates');
        } finally {
          isFetchingRef.current = false;
          setLoading(false);
        }
      };

      fetchKeyDates();
    }
  }, [pollNumber, userLevelString, locationFilter, isLocationFiltered, onMarkersUpdate]);

  // Reset fetch flag when pollNumber changes
  useEffect(() => {
    hasFetchedRef.current = false;
  }, [pollNumber]);

  // Fetch current vote count for Today marker (same fix as web app)
  useEffect(() => {
    const fetchTodayVoteCount = async () => {
      if (!pollNumber || !isLoggedIn) return;
      
      try {
        const today = new Date();
        const dateParam = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, '0')}-${String(today.getUTCDate()).padStart(2, '0')}`;
        const url = `/api/polls/${pollNumber}/indexed-option-breakdown?date=${dateParam}&defaultFilter=glo_bal`;
        const response = await fetch(url);
        
        if (response.ok) {
          const data = await response.json();
          const voteCount = data.totalUniqueVotes || 0;
          setTodayVoteCount(voteCount);
        } else {
          setTodayVoteCount(0);
        }
      } catch (error) {
        setTodayVoteCount(0);
      }
    };

    fetchTodayVoteCount();
  }, [pollNumber, isLoggedIn]);

  // PLATFORM SEQUENCE (see docs):
  // 1. Users join and verify
  // 2. Polls created (draft)
  // 3. Polls made live (Poll Created marker is created and added to TimeBar)
  // 4. User votes (Today marker is created and added to TimeBar)
  // 5. User comments (Today marker is updated with comment count)
  // 6. System indexes and creates calculated markers
  // 7. Enhanced interactions (HeatMap, Analytics, Forum, Trading, etc.)
  // 8. Polls can be ended/archived
  //
  // The TimeBar UI always renders:
  // - Poll Created (0%)
  // - All calculated markers (chronological, from backend)
  // - Today (100%)
  // The endpoints are always present, regardless of backend data. Fallback logic is only a last resort.

  useEffect(() => {
    if (!pollNumber || !startDate) return;
    // 3. Polls made live (Poll Created marker is created and added to TimeBar)
    // 4. User votes (Today marker is created and added to TimeBar)
    // 5. User comments (Today marker is updated with comment count)
    
    // Create base markers
    const pollCreatedMarker = {
      date: startDate.toISOString(),
      description: t('polls.markerTooltip.pollCreated'),
      title: t('polls.markerTooltip.pollCreated'),
      analyticsInsights: null
    };

    const todayMarker = {
      date: new Date().toISOString(),
      description: t('polls.markerTooltip.today'),
      title: t('polls.markerTooltip.today'),
      uniqueVotersOnDate: todayVoteCount,
      totalVotesOnDate: todayVoteCount,
      analyticsInsights: null
    };

    // Filter out base markers from calculated markers
    const calculatedMarkers = keyDates.filter(kd => 
      kd.title !== t('polls.markerTooltip.pollCreated') && 
      kd.title !== t('polls.markerTooltip.today') && 
      kd.title !== t('polls.markerTooltip.yesterday') &&
      kd.description !== t('polls.markerTooltip.pollCreated') && 
      kd.description !== t('polls.markerTooltip.today') &&
      kd.description !== t('polls.markerTooltip.yesterday')
    );

    // Compose the timeline: Poll Created, calculated markers, Today
    const timelineMarkers = [pollCreatedMarker, ...calculatedMarkers, todayMarker];
    // Remove any accidental duplicates (by title and date)
    const uniqueKeyDates = [];
    const seen = new Set();
    for (const kd of timelineMarkers) {
      const key = `${kd.title}-${new Date(kd.date).toISOString().split('T')[0]}`;
      if (!seen.has(key)) {
        uniqueKeyDates.push(kd);
        seen.add(key);
      }
    }
    // Sort: Poll Created first, Today last, rest by date
    const sortedMarkers = timelineMarkers.sort((a, b) => {
      if (a.title === t('polls.markerTooltip.pollCreated')) return -1;
      if (b.title === t('polls.markerTooltip.pollCreated')) return 1;
      if (a.title === t('polls.markerTooltip.today')) return 1;
      if (b.title === t('polls.markerTooltip.today')) return -1;
      
      // Sort by date for other markers
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    // Fallback: If no calculated markers, use only base markers
    setKeyDates(uniqueKeyDates);
    onMarkersUpdate?.(uniqueKeyDates);
  }, [keyDates, pollNumber, startDate, onMarkersUpdate]);

  // Remove memoized filteredKeyDates and allKeyDates logic
  // Use only the keyDates as returned from the API (already filtered by userLevel)

  // PLATFORM RULE: The TODAY marker is a permanent, immovable part of the TimeBar.
  // - It must always be present at the 100% (rightmost) position, regardless of backend data.
  // - No backend script, cron job, or admin tool is ever allowed to delete, move, or overwrite the TODAY marker.
  // - The thumb (selector) must always default to the TODAY marker on load.
  // - The TODAY marker always reflects live, up-to-date analytics for the poll and filter.
  // - This rule is non-negotiable and must be enforced in all future code changes.
  //
  // See: https://your-internal-docs/TimeBar-TODAY-marker-policy
  //
  // The logic below appends a dynamic TODAY marker if not present, and always sets the thumb to it.
  const allKeyDates = useMemo(() => {
    let finalKeyDates = [...keyDates];
    
    // Check if we have a "Today" marker
    const hasTodayMarker = finalKeyDates.some(kd => 
      kd.description === t('polls.markerTooltip.today') || 
      kd.title === t('polls.markerTooltip.today') ||
      (kd.date && isToday(new Date(kd.date)))
    );
    
    // If no "Today" marker exists, add one dynamically with real-time data
    if (!hasTodayMarker) {
      const sentimentChanges = todayData ? Math.max(0, todayData.totalVotes - todayData.totalUniqueVotes) : 0;
      const volatility = todayData && todayData.totalUniqueVotes > 0 ? Math.round((sentimentChanges / todayData.totalUniqueVotes) * 100) : 0;
      
      const todayMarker = {
        date: new Date().toISOString(),
        description: t('polls.markerTooltip.today'),
        title: t('polls.markerTooltip.today'),
        analyticsInsights: {
          uniqueVotersOnDate: todayData?.totalUniqueVotes || 0,
          totalVotesOnDate: todayData?.totalVotes || 0,
          sentimentChangesCount: sentimentChanges,
          volatilityPercentage: volatility
        }
      };
      finalKeyDates.push(todayMarker);
    } else {
      // Update existing Today marker with real-time data
      const todayMarkerIndex = finalKeyDates.findIndex(kd => 
        kd.description === t('polls.markerTooltip.today') || 
        kd.title === t('polls.markerTooltip.today') ||
        (kd.date && isToday(new Date(kd.date)))
      );
      
      if (todayMarkerIndex !== -1) {
        const sentimentChanges = todayData ? Math.max(0, todayData.totalVotes - todayData.totalUniqueVotes) : 0;
        const volatility = todayData && todayData.totalUniqueVotes > 0 ? Math.round((sentimentChanges / todayData.totalUniqueVotes) * 100) : 0;
        
        finalKeyDates[todayMarkerIndex] = {
          ...finalKeyDates[todayMarkerIndex],
          analyticsInsights: {
            uniqueVotersOnDate: todayData?.totalUniqueVotes || 0,
            totalVotesOnDate: todayData?.totalVotes || 0,
            sentimentChangesCount: sentimentChanges,
            volatilityPercentage: volatility
          }
        };
      }
    }
    
    // Ensure "Today" marker is always last (100% position)
    finalKeyDates.sort((a, b) => {
      const aIsToday = a.description === t('polls.markerTooltip.today') || a.title === t('polls.markerTooltip.today');
      const bIsToday = b.description === t('polls.markerTooltip.today') || b.title === t('polls.markerTooltip.today');
      
      if (aIsToday && !bIsToday) return 1;
      if (!aIsToday && bIsToday) return -1;
      
      // Otherwise sort by date
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
    
    return finalKeyDates;
  }, [keyDates, todayVoteCount]);

  // Memoized current position - CRITICAL: Always start at "Today" marker
  const currentKeyDateIndex = useMemo(() => {
    // First, try to find "Today" marker
    const todayMarkerIndex = allKeyDates.findIndex(keyDate => 
      keyDate.description === t('polls.markerTooltip.today') || 
      keyDate.title === t('polls.markerTooltip.today') ||
      (keyDate.date && isToday(new Date(keyDate.date)))
    );
    
    if (todayMarkerIndex !== -1) {
      return todayMarkerIndex;
    }
    
    // Fallback to matching validCurrentDate if "Today" marker not found
    const matchingIndex = allKeyDates.findIndex(keyDate => 
      isSameDay(new Date(keyDate.date), validCurrentDate)
    );
    
    if (matchingIndex !== -1) {
      return matchingIndex;
    }
    
    // Final fallback to last marker
    return allKeyDates.length - 1;
  }, [allKeyDates, validCurrentDate]);

  // Memoized navigation state
  const navigationState = useMemo(() => {
    // Check if we're at the "Today" marker
    const currentKeyDate = allKeyDates[currentKeyDateIndex];
    const isAtToday = currentKeyDate && (
      currentKeyDate.description === t('polls.markerTooltip.today') || 
      currentKeyDate.title === t('polls.markerTooltip.today') ||
      (currentKeyDate.date && isToday(new Date(currentKeyDate.date)))
    );
    const isAtLastAllowed = currentKeyDateIndex === allKeyDates.length - 1;
    const isAtLastMarker = currentKeyDateIndex === allKeyDates.length - 1;
    
    return {
      isAtToday,
      isAtLastAllowed,
      isAtLastMarker,
      canGoLeft: currentKeyDateIndex > 0,
      canGoRight: currentKeyDateIndex < allKeyDates.length - 1
    };
  }, [allKeyDates, currentKeyDateIndex]);

  // Memoized handlers
  const handleKeyDateClick = useCallback((keyDate: { date: string; description: string; analyticsInsights?: any }, index: number) => {
    onDateChange(new Date(keyDate.date), index);
  }, [onDateChange]);

  const goToPreviousKeyDate = useCallback(() => {
    if (navigationState.canGoLeft) {
      const prevIndex = currentKeyDateIndex - 1;
      const prevKeyDate = allKeyDates[prevIndex];
      onDateChange(new Date(prevKeyDate.date), prevIndex);
    }
  }, [navigationState.canGoLeft, allKeyDates, currentKeyDateIndex, onDateChange]);

  const goToNextKeyDate = useCallback(() => {
    if (navigationState.canGoRight) {
      const nextIndex = currentKeyDateIndex + 1;
      const nextKeyDate = allKeyDates[nextIndex];
      onDateChange(new Date(nextKeyDate.date), nextIndex);
    }
  }, [navigationState.canGoRight, allKeyDates, currentKeyDateIndex, onDateChange]);

  // Memoized line color
  const getLineColor = useCallback(() => {
    if (navigationState.isAtToday) return '#3B82F6'; // Blue for "Today" marker
    return '#EF4444'; // Red for historical dates
  }, [navigationState.isAtToday]);

  // Memoized tooltip function - Following CRITICAL tooltip rules
  const getTooltipText = useCallback((keyDate: { date: string; description: string; title?: string; analyticsInsights?: any }) => {
    const date = format(new Date(keyDate.date), 'MMM dd, yyyy');
    
    // CRITICAL RULE: "Poll Created" markers - NO ANALYTICS, only filter info
    if (keyDate.title === t('polls.markerTooltip.pollCreated')) {
      // Line 1: "Poll Created: [Date]"
      let tooltipText = `${t('polls.markerTooltip.pollCreated')}: ${date}`;
      
      // Line 2: Filter info only (NO ANALYTICS)
      if (keyDate.description?.includes('Results filtered to include')) {
        // Extract filter info for include filters
        const filterMatch = keyDate.description.match(/Results filtered to include (.+)/);
        if (filterMatch) {
          tooltipText += `\n${t('results_filtered_to_include')} ${filterMatch[1]}`;
        }
      } else if (keyDate.description?.includes('Results excluding')) {
        // Extract filter info for exclude filters
        const filterMatch = keyDate.description.match(/Results excluding (.+)/);
        if (filterMatch) {
          tooltipText += `\n${t('results_excluding')} ${filterMatch[1]}`;
        }
      } else if (keyDate.description?.includes('Results filtered to')) {
        // Legacy format - extract filter info
        const filterMatch = keyDate.description.match(/Results filtered to (.+)/);
        if (filterMatch) {
          tooltipText += `\n${t('results_filtered_to')} ${filterMatch[1]}`;
        }
      }
      // If no filter info, don't add anything - just show "Poll Created: [Date]"
      
      return tooltipText;
    }
    
    // ALL OTHER MARKERS: Show analytics
    // Line 1: "[Event Title]: [Date]"
    let tooltipText = `${keyDate.title || t('key_date')}: ${date}`;
    
    // Line 2 & 3: Analytics data
      if (keyDate.analyticsInsights) {
        const { uniqueVotersOnDate, totalVotesOnDate, sentimentChangesCount, volatilityPercentage } = keyDate.analyticsInsights;
        const X = uniqueVotersOnDate || 0;
        const Y = totalVotesOnDate || 0;
        const Z = sentimentChangesCount || 0;
        const V = volatilityPercentage || 0;
        
        // Validate sentiment calculations
        const validation = validateSentimentCalculations(X, Y, Z, V);
        
        tooltipText += `\n${X.toLocaleString()} ${t('unique_votes')}, ${Y.toLocaleString()} ${t('total_votes')}`;
        tooltipText += `\n${formatSentimentAndVolatility(Z, V)}`;
      } else {
        tooltipText += `\n${t('no_analytics_data')}`;
      }
    
    return tooltipText;
  }, [t]);

  if (loading) {
    return (
      <View style={[
        styles.container, 
        { 
          backgroundColor: colors.background.card,
          ...(colors.currentTheme === 'light' && {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.12,
            shadowRadius: 12,
            elevation: 8,
            borderWidth: 3,
            borderColor: '#FF6B6B',
            backgroundColor: '#FFE4E1',
          }),
          ...(colors.currentTheme === 'rainbow' && {
            shadowColor: '#8B5CF6',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.25,
            shadowRadius: 15,
            elevation: 10,
            borderWidth: 3,
            borderColor: '#FF6B6B',
            backgroundColor: '#FFE4E1',
          })
        }
      ]}>
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
          {t('loading_key_dates')}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[
        styles.container, 
        { 
          backgroundColor: colors.background.card,
          ...(colors.currentTheme === 'light' && {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.12,
            shadowRadius: 12,
            elevation: 8,
            borderWidth: 3,
            borderColor: '#FF6B6B',
            backgroundColor: '#FFE4E1',
          }),
          ...(colors.currentTheme === 'rainbow' && {
            shadowColor: '#8B5CF6',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.25,
            shadowRadius: 15,
            elevation: 10,
            borderWidth: 3,
            borderColor: '#FF6B6B',
            backgroundColor: '#FFE4E1',
          })
        }
      ]}>
        <Text style={[styles.errorText, { color: colors.status.error }]}>
          {error}
        </Text>
      </View>
    );
  }

  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: colors.background.card,
        ...(colors.currentTheme === 'light' && {
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 12,
          elevation: 8,
          borderWidth: 3,
          borderColor: '#FF6B6B',
          backgroundColor: '#FFE4E1',
        }),
        ...(colors.currentTheme === 'rainbow' && {
          shadowColor: '#8B5CF6',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.25,
          shadowRadius: 15,
          elevation: 10,
          borderWidth: 3,
          borderColor: '#FF6B6B',
          backgroundColor: '#FFE4E1',
        })
      }
    ]}>
      {/* Key Dates Count */}
      <View style={styles.countContainer}>
        <Calendar size={16} color={colors.text.secondary} />
        <Text style={[styles.countText, { color: colors.text.secondary }]}>
          {allKeyDates.length} {t('key_dates')}
        </Text>
      </View>

      {/* Time Bar */}
      <View style={styles.timeBarContainer}>
        {/* Left Arrow */}
        <TouchableOpacity
          onPress={goToPreviousKeyDate}
          disabled={!navigationState.canGoLeft}
          style={[
            styles.arrowButton,
            !navigationState.canGoLeft && styles.disabledArrow
          ]}
        >
          <ChevronLeft 
            size={20} 
            color={navigationState.canGoLeft ? colors.brand.primary : colors.text.muted} 
          />
        </TouchableOpacity>

        {/* Time Line */}
        <View style={styles.timeLineContainer}>
          <View 
            style={[
              styles.timeLine,
              { backgroundColor: getLineColor() }
            ]}
          />
          
          {/* Current position indicator (thumb/head) */}
          <View
            style={[
              styles.currentIndicator,
              {
                left: allKeyDates.length > 1 ? `${(currentKeyDateIndex / (allKeyDates.length - 1)) * 100}%` : '50%',
                backgroundColor: navigationState.isAtLastMarker ? colors.brand.primary : colors.status.error,
                borderColor: colors.background.primary,
              }
            ]}
          />
          
          {/* Key date markers on line */}
          {allKeyDates.map((keyDate, index) => {
            const keyDateObj = new Date(keyDate.date);
            const isCurrent = isSameDay(keyDateObj, validCurrentDate);
            const isLastMarker = index === allKeyDates.length - 1;
            const position = allKeyDates.length > 1 ? (index / (allKeyDates.length - 1)) * 100 : 50;
            
            return (
              <TouchableOpacity
                key={keyDate.date}
                style={[
                  styles.marker,
                  {
                    left: `${position}%`,
                    backgroundColor: isLastMarker ? colors.brand.primary : colors.status.error, // Blue for last marker (100%), red for others
                    opacity: isCurrent ? 1 : 0.8
                  }
                ]}
                onPress={() => handleKeyDateClick(keyDate)}
              >
                <View style={[styles.markerInner, { backgroundColor: colors.background.primary }]} />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Right Arrow */}
        <TouchableOpacity
          onPress={goToNextKeyDate}
          disabled={!navigationState.canGoRight}
          style={[
            styles.arrowButton,
            !navigationState.canGoRight && styles.disabledArrow
          ]}
        >
          <ChevronRight 
            size={20} 
            color={navigationState.canGoRight ? colors.brand.primary : colors.text.muted} 
          />
        </TouchableOpacity>
      </View>

      {/* Date Display */}
      <View style={styles.dateContainer}>
        <Text style={[styles.dateText, { color: colors.text.secondary }]}>
          {format(validCurrentDate, 'MMM dd, yyyy')}
        </Text>
        
        {!navigationState.isAtToday && (
          <TouchableOpacity
            onPress={() => onDateChange(validEndDate)}
            style={[styles.todayButton, { backgroundColor: colors.brand.primary }]}
          >
            <Text style={[styles.todayButtonText, { color: colors.text.inverse }]}>
              {t('today')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
});

TimeBar.displayName = 'TimeBar';

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    marginVertical: 8,
  },
  loadingText: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  countContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    gap: 6,
  },
  countText: {
    fontSize: 12,
    fontWeight: '500',
  },
  timeBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  arrowButton: {
    padding: 8,
    borderRadius: 6,
  },
  disabledArrow: {
    opacity: 0.5,
  },
  arrowText: {
    fontSize: 16,
    fontWeight: '600',
  },
  timeLineContainer: {
    flex: 1,
    height: 20,
    marginHorizontal: 12,
    position: 'relative',
  },
  timeLine: {
    height: 2,
    borderRadius: 1,
    position: 'relative',
  },
  currentIndicator: {
    position: 'absolute',
    top: -4,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  marker: {
    position: 'absolute',
    top: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
  },
  todayButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default TimeBar; 