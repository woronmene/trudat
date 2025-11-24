/**
 * PollAnalytics.tsx - Advanced Analytics Page
 * 
 * This component uses TB1 (TimeBar Base Version) for timeline navigation.
 * TB1 is the immutable base version that provides:
 * - Fetches markers from poll.markers[defaultFilter].milestones
 * - Blue/red color transitions based on Today vs historical
 * - Rectangular markers with portal-based tooltips
 * - Navigation arrows and keyboard support
 * - Tailwind CSS styling
 * 
 * TB1 is LOCKED and should never be modified.
 * For enhanced features, create TB2 (HeatMap) or TB3 (Analytics) versions.
 */

import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import TimeBar from './TimeBar-TB1'; // Using TB1 - Immutable Base Version
import ChartWrapper from '@/components/charts/ChartWrapper';
import { cn } from '../../lib/utils';
import { format, isToday } from 'date-fns';
import { getBaselineChartScale, calculateOptimalScale, testScaleCalculation } from '@trudat/shared';
import { SimpleUser as User, SimpleUsers as Users } from '@/components/ui/SimpleIcons';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface Marker {
  label: string;
  position: number;
  date: Date;
  tooltip?: string;
  eventType?: string;
  analytics?: any;
  filterType?: string;
  filterInfo?: string;
}

interface PollAnalyticsProps {
  pollNumber: string;
  poll: {
    id: string;
    title: string;
    options: {
      id: string;
      text: string;
      votes?: number;
      _count?: {
      votes: number;
      };
      color?: string;
    }[];
    totalVotes: number;
    createdAt: string;
    uniqueVoters?: number;
    markers?: any;
    defaultFilter?: string;
    availableFilters?: string[];
    locationFilterType?: string;
    locationFilterLocations?: string[];
  };
  userLevel: number;
  isLoggedIn: boolean;
  isPollCreator: boolean;
  isShared: boolean;
  isFullscreen: boolean;
  isLocationFiltered?: boolean; // New prop to indicate if server-side data is already filtered
  locationFilter?: {
    isActive: boolean;
    type: string;
    locations: string[];
  } | null;
  onChartDataUpdate?: (date: Date, filter?: string) => void;
}

interface UniqueVotesData {
  pollId: string;
  pollNumber: string;
  title: string;
  targetDate: string;
  totalUniqueVotes: number;
  options: {
    id: string;
    text: string;
    color: string;
    votes: number;
    percentage: number;
  }[];
  uniqueVotes: any[];
}

// Count display component (updated)
const ChartCounts = ({ uniqueVoters, availableMarkersCount, isLoggedIn, isTodaySelected }: { uniqueVoters: number, availableMarkersCount: number, isLoggedIn: boolean, isTodaySelected: boolean }) => (
  <div className="flex items-center gap-4 text-sm text-gray-400">
    <span className="flex items-center gap-1">
      <Users className="w-4 h-4" color={isTodaySelected ? '#9CA3AF' : '#EF4444'} />
      <span className="font-bold">{uniqueVoters}</span>
    </span>
    <span className="flex items-center gap-1" title={isLoggedIn ? 'Available historical KeyDates' : 'Login to see polling history'}>
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" strokeWidth="2" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3" /></svg>
      <span className="font-bold">{isLoggedIn ? availableMarkersCount : 0}</span>
    </span>
  </div>
);

export const PollAnalytics = ({
  pollNumber,
  poll,
  userLevel,
  isLoggedIn,
  isPollCreator,
  isShared,
  isFullscreen,
  isLocationFiltered = false,
  locationFilter,
  onChartDataUpdate
}: PollAnalyticsProps) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [startDate, setStartDate] = useState<Date>(new Date(poll.createdAt));
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [uniqueVotesData, setUniqueVotesData] = useState<UniqueVotesData | null>(null);
  const [todayData, setTodayData] = useState<UniqueVotesData | null>(null);
  const [isLoadingUniqueVotes, setIsLoadingUniqueVotes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeBarMarkers, setTimeBarMarkers] = useState<Marker[]>([]);
  const [currentMarkerIndex, setCurrentMarkerIndex] = useState<number>(0);
  const [currentFilter, setCurrentFilter] = useState<string>(poll?.defaultFilter || 'glo_bal');
  
  // Add debouncing for smoother experience
  const debounceTimeoutRef = useRef<number | null>(null);

  // Extract location filter information from poll object
  const extractedLocationFilter = locationFilter?.locations?.[0] || poll.locationFilterLocations?.[0] || null;
  const extractedFilterMode = (locationFilter?.type || poll.locationFilterType || 'INCLUDE').toLowerCase() === 'exclude' ? 'exclude' : 'include';
  const extractedIsLocationFiltered = isLocationFiltered || locationFilter?.isActive || !!(poll.locationFilterType && poll.locationFilterLocations?.length > 0);

  // Note: Removed bulletproof guard to allow filtered polls to fetch their data properly

  // Fetch unique votes data for chart display
  const fetchUniqueVotesData = useCallback(async () => {
    if (!pollNumber) return;
    
    try {
      setIsLoadingUniqueVotes(true);
      setError(null);
      
      console.log('🔍 Fetching indexed unique votes data:', {
        pollNumber,
        currentDate: currentDate.toISOString(),
        defaultFilter: poll?.defaultFilter
      });
      
      // Use default filter for poll details page (no filter changes)
      const response = await fetch(`/api/polls/${pollNumber}/indexed-option-breakdown?date=${currentDate.toISOString()}&defaultFilter=${poll?.defaultFilter || 'glo_bal'}`);
      
      if (response.ok) {
        const data: UniqueVotesData = await response.json();
        setUniqueVotesData(data);
      } else {
        // Use current poll data as fallback - preserve original vote counts
        const fallbackData = {
          pollId: poll.id,
          pollNumber: pollNumber,
          title: poll.title,
          targetDate: currentDate.toISOString(),
          totalUniqueVotes: poll.uniqueVoters || poll.totalVotes,
          options: poll.options.map(option => ({
            id: option.id,
            text: option.text,
            color: option.color || '#4F46E5',
            votes: option.votes || (option as any)._count?.votes || 0,
            percentage: 0
          })),
          uniqueVotes: []
        };
        setUniqueVotesData(fallbackData);
      }
    } catch (error) {
      console.error('Error fetching unique votes data:', error);
      setError('Failed to load chart data');
      // Don't set fallback data - let chart use original poll data to preserve vote counts
      // setUniqueVotesData(null); // This will make chartData fallback to poll.options
    } finally {
      setIsLoadingUniqueVotes(false);
    }
  }, [pollNumber, poll, currentDate]);

  // Fetch unique votes data when component mounts or currentDate changes
  useEffect(() => {
    fetchUniqueVotesData();
  }, [fetchUniqueVotesData]);

  // AGGRESSIVE fetch for filtered polls to prevent race conditions
  useEffect(() => {
    const isFilteredPoll = poll?.defaultFilter && poll.defaultFilter !== 'glo_bal';
    if (isFilteredPoll && pollNumber) {
      // Fetch immediately and also set a timeout to fetch again if needed
      fetchUniqueVotesData();
      
      // Backup fetch after a short delay to ensure we get the data
      const timeoutId = setTimeout(() => {
        if (!uniqueVotesData) {
          fetchUniqueVotesData();
        }
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
  }, [pollNumber, poll?.defaultFilter, fetchUniqueVotesData]);

  // Fetch today's data once for baseline scaling
  const fetchTodayData = useCallback(async () => {
    if (!pollNumber) return;
    
    try {
      const today = new Date();
      
      // Use default filter for poll details page (no filter changes)
      const needsLocationFilter = poll?.defaultFilter && poll.defaultFilter !== 'glo_bal';
      const filterParam = needsLocationFilter ? poll.defaultFilter : 'glo_bal';
      
      const response = await fetch(`/api/polls/${pollNumber}/unique-votes?date=${today.toISOString()}&showLocationFilter=${needsLocationFilter}&filter=${filterParam}`);
      
      if (response.ok) {
        const data: UniqueVotesData = await response.json();
        setTodayData(data);
        // For non-logged-in users, also set this as the display data
        if (!isLoggedIn && !extractedIsLocationFiltered) {
          setUniqueVotesData(data);
        }
      } else {
        // Use current poll data as fallback
        const fallbackData = {
          pollId: poll.id,
          pollNumber: pollNumber,
          title: poll.title,
          targetDate: today.toISOString(),
          totalUniqueVotes: poll.uniqueVoters || poll.totalVotes,
          options: poll.options.map(option => ({
            id: option.id,
            text: option.text,
            color: option.color || '#4F46E5',
            votes: option.votes || (option as any)._count?.votes || 0,
            percentage: 0
          })),
          uniqueVotes: []
        };
        setTodayData(fallbackData);
        // For non-logged-in users, also set this as the display data
        if (!isLoggedIn && !extractedIsLocationFiltered) {
          setUniqueVotesData(fallbackData);
        }
      }
    } catch (error) {
      // Use current poll data as fallback
      const fallbackData = {
        pollId: poll.id,
        pollNumber: pollNumber,
        title: poll.title,
        targetDate: new Date().toISOString(),
        totalUniqueVotes: poll.uniqueVoters || poll.totalVotes,
        options: poll.options.map(option => ({
          id: option.id,
          text: option.text,
          color: option.color || '#4F46E5',
          votes: option.votes || (option as any)._count?.votes || 0,
          percentage: 0
        })),
        uniqueVotes: []
      };
      setTodayData(fallbackData);
      // For non-logged-in users, also set this as the display data
      if (!isLoggedIn && !extractedIsLocationFiltered) {
        setUniqueVotesData(fallbackData);
      }
    }
  }, [pollNumber, isLoggedIn, poll, extractedIsLocationFiltered]);

  // Fetch today's data on mount
  useEffect(() => {
    fetchTodayData();
  }, [fetchTodayData]);

  // Handle markers update from TimeBar - UPDATED for new TimeBar
  const handleMarkersUpdate = useCallback((markers: Marker[]) => {
    setTimeBarMarkers(markers);
  }, []);

  // Debounced fetch function for smooth experience
  const debouncedFetchUniqueVotes = useCallback((date: Date) => {
    // Track the request key to avoid race conditions when clicking through markers quickly
    const keyDate = new Date(date);
    const dateParam = `${keyDate.getUTCFullYear()}-${String(keyDate.getUTCMonth() + 1).padStart(2, '0')}-${String(keyDate.getUTCDate()).padStart(2, '0')}`;
    const currentRequestKey = `${pollNumber}|${dateParam}|${poll?.defaultFilter || 'glo_bal'}`;
    // Persist the latest key so only the newest response mutates state
    if (!('latestRequestKeyRef' in (debouncedFetchUniqueVotes as any))) {
      (debouncedFetchUniqueVotes as any).latestRequestKeyRef = { current: '' } as React.MutableRefObject<string>;
    }
    ((debouncedFetchUniqueVotes as any).latestRequestKeyRef as React.MutableRefObject<string>).current = currentRequestKey;
    // Clear existing timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Set new timeout
    debounceTimeoutRef.current = setTimeout(async () => {
      try {
        // Only show loading for longer delays (not for quick marker changes)
        const loadingTimeout = setTimeout(() => {
        setIsLoadingUniqueVotes(true);
        }, 150); // Only show loading after 150ms delay
        
        setError(null);
        
        // Use the new indexed API that respects defaultFilter only
        // Send date in YYYY-MM-DD to match API robust parsing
        // When selecting a specific key date, prefer cumulative while we validate daily counts
        const response = await fetch(`/api/polls/${pollNumber}/indexed-option-breakdown?date=${dateParam}&defaultFilter=${poll?.defaultFilter || 'glo_bal'}`);
        
        // Clear the loading timeout since we got a response
        clearTimeout(loadingTimeout);
        
        if (!response.ok) {
          // Only surface error if this response is still the latest, but keep previous chart data
          if (((debouncedFetchUniqueVotes as any).latestRequestKeyRef as React.MutableRefObject<string>).current === currentRequestKey) {
          setError(`Failed to fetch data: ${response.status}`);
          }
          return;
        }

        const data: UniqueVotesData = await response.json();
        
        // Debug logging for API response
        console.log('🔍 API Response for date:', date.toISOString(), {
          totalUniqueVotes: data.totalUniqueVotes,
          options: data.options?.map(opt => ({ text: opt.text, votes: opt.votes })),
          filterParam,
          needsLocationFilter
        });
        
        // Only apply if this is still the latest request
        if (((debouncedFetchUniqueVotes as any).latestRequestKeyRef as React.MutableRefObject<string>).current === currentRequestKey) {
        setUniqueVotesData(data);
          // Clear any transient error under the TimeBar once data arrives
          setError(null);
        }
      } catch (error) {
        // Only surface error if this response is still the latest; preserve current data to avoid flicker
        if (((debouncedFetchUniqueVotes as any).latestRequestKeyRef as React.MutableRefObject<string>).current === currentRequestKey) {
        setError('Failed to fetch data. Please try again.');
        }
      } finally {
        setIsLoadingUniqueVotes(false);
      }
    }, 100); // Reduced debounce time for faster response
  }, [pollNumber, extractedIsLocationFiltered, poll]);

  // Date change handler for TimeBar - UPDATED for new TimeBar
  const handleDateChange = useCallback((date: Date, selectedMarkerIndex?: number) => {
    setCurrentDate(date);
    setCurrentMarkerIndex(selectedMarkerIndex ?? 0);
    setError(null);
    
    // Call the parent callback to update chart data
    if (onChartDataUpdate) {
      // For TODAY marker, always use the poll's defaultFilter to ensure consistency
      // Check if this is the TODAY marker by looking at the selected marker
      const selectedMarker = timeBarMarkers[selectedMarkerIndex];
      const isTodayMarker = selectedMarker && (
        selectedMarker.label?.toLowerCase().includes('today') || 
        selectedMarker.eventType === 'today' ||
        selectedMarkerIndex === timeBarMarkers.length - 1
      );
      // Always use the poll's defaultFilter for consistent filtering across all markers
      const filterToUse = poll?.defaultFilter || 'glo_bal';
      console.log('🔍 PollAnalytics handleDateChange:', {
        selectedMarkerIndex,
        selectedMarker: selectedMarker?.label,
        isTodayMarker,
        currentFilter,
        pollDefaultFilter: poll?.defaultFilter,
        filterToUse
      });
      onChartDataUpdate(date, filterToUse);
    }
    
    // For location-filtered polls, let the useEffect handle the data updates
    // (Do not return early; always update chart state)
    
    if (!isLoggedIn) return;

    // If we have a specific marker index, use it directly
    if (selectedMarkerIndex !== undefined && selectedMarkerIndex >= 0 && selectedMarkerIndex < timeBarMarkers.length) {
      const selectedMarker = timeBarMarkers[selectedMarkerIndex];
      
      // Check if this is a "Poll Created" marker
      // Some datasets use 'poll_created', others 'poll_creation', and some only label the text
      const isPollCreated =
        selectedMarkerIndex === 0 ||
        selectedMarker.eventType === 'poll_created' ||
        selectedMarker.eventType === 'poll_creation' ||
        (typeof selectedMarker.label === 'string' && selectedMarker.label.toLowerCase().includes('poll created'));
      
      if (isPollCreated) {
        // Create zero baseline data for "Poll Created" marker
        const pollCreatedData: UniqueVotesData = {
          pollId: poll.id,
          pollNumber: pollNumber,
          title: poll.title,
          targetDate: date.toISOString(),
          totalUniqueVotes: 0, // Zero baseline
          options: poll.options.map(option => ({
            id: option.id,
            text: option.text,
            color: option.color || '#4F46E5',
            votes: 0, // Always 0 for Poll Created - represents the zero baseline
            percentage: 0 // Always 0 for Poll Created - represents the zero baseline
          })),
          uniqueVotes: []
        };
        
        setUniqueVotesData(pollCreatedData);
        setError(null);
        setIsLoadingUniqueVotes(false);
        return;
      }
      
      // For other markers, try to use analytics data if available
      if (selectedMarker.analytics) {
        const analytics = selectedMarker.analytics;
        
        // Check if we have option breakdown data
        const optionBreakdown = analytics.optionBreakdown as any[];
        
        if (optionBreakdown && optionBreakdown.length > 0) {
          // Create UniqueVotesData from analytics insights with option breakdown
        const analyticsData: UniqueVotesData = {
          pollId: poll.id,
          pollNumber: pollNumber,
          title: poll.title,
          targetDate: date.toISOString(),
          totalUniqueVotes: analytics.uniqueVoters || analytics.totalVotes || 0,
          options: poll.options.map(option => {
              const matchingOption = optionBreakdown.find(opt => opt.optionId === option.id);
            
            if (matchingOption) {
              return {
                id: option.id,
                text: option.text,
                color: option.color || '#4F46E5',
                votes: matchingOption.uniqueVotes || matchingOption.votes || 0,
                percentage: matchingOption.percentage || 0
              };
            } else {
                // If no matching option found, return zero votes
              return {
                id: option.id,
                text: option.text,
                color: option.color || '#4F46E5',
                  votes: 0,
                  percentage: 0
              };
            }
          }),
          uniqueVotes: []
        };
        
        setUniqueVotesData(analyticsData);
          setError(null);
        setIsLoadingUniqueVotes(false);
        return;
        } else {
          // No option breakdown available, fetch from API instead of using estimated votes
          debouncedFetchUniqueVotes(date);
          return;
        }
      }
    }

    // Fallback: Try to find matching marker with analytics data by date
    const matchingMarker = timeBarMarkers.find((marker) => {
      const markerDate = new Date(marker.date);
      const targetDate = new Date(date);
      
      // Check if dates match (within same day)
      const markerDay = markerDate.toISOString().split('T')[0];
      const targetDay = targetDate.toISOString().split('T')[0];
      
      return markerDay === targetDay;
    });

    // If we found a marker with analytics data, use it
    if (matchingMarker && matchingMarker.analytics) {
      const analytics = matchingMarker.analytics;
      
      // Create UniqueVotesData from analytics insights
      const analyticsData: UniqueVotesData = {
        pollId: poll.id,
        pollNumber: pollNumber,
        title: poll.title,
        targetDate: date.toISOString(),
        totalUniqueVotes: analytics.uniqueVoters || analytics.totalVotes || 0,
        options: poll.options.map(option => {
          // Use option breakdown from analytics if available
          const optionBreakdown = analytics.optionBreakdown as any[];
          const matchingOption = optionBreakdown?.find(opt => opt.optionId === option.id);
          
          if (matchingOption) {
            return {
              id: option.id,
              text: option.text,
              color: option.color || '#4F46E5',
              votes: matchingOption.uniqueVotes || matchingOption.votes || 0,
              percentage: matchingOption.percentage || 0
            };
          } else {
            // Fallback to estimated votes if option breakdown not available
            const estimatedVotes = Math.floor((analytics.uniqueVoters || analytics.totalVotes || 0) / poll.options.length);
            return {
              id: option.id,
              text: option.text,
              color: option.color || '#4F46E5',
              votes: estimatedVotes,
              percentage: poll.options.length > 0 ? (100 / poll.options.length) : 0
            };
          }
        }),
        uniqueVotes: []
      };
      
      setUniqueVotesData(analyticsData);
      setIsLoadingUniqueVotes(false);
      return;
    }

    // Fallback to API call if no analytics data available
    debouncedFetchUniqueVotes(date);
  }, [debouncedFetchUniqueVotes, isLoggedIn, timeBarMarkers, poll, pollNumber, extractedIsLocationFiltered]);

  // Fetch unique votes when date changes
  useEffect(() => {
    // For location-filtered polls, use TimeBar markers data
    if (extractedIsLocationFiltered) {
      // Find the TimeBar marker that matches the current date
      const matchingMarker = timeBarMarkers.find(marker => {
        const markerDate = new Date(marker.date);
        const targetDateOnly = currentDate.toISOString().split('T')[0];
        const markerOnly = markerDate.toISOString().split('T')[0];
        return markerOnly === targetDateOnly;
      });
      
      if (matchingMarker && matchingMarker.analytics) {
        // Use the analytics data from the TimeBar marker
        const analytics = matchingMarker.analytics;
        
        // For location-filtered polls, use the filtered analytics with option breakdown
        const historicalData: UniqueVotesData = {
          pollId: poll.id,
          pollNumber: pollNumber,
          title: poll.title,
          targetDate: currentDate.toISOString(),
          totalUniqueVotes: analytics.uniqueVoters || analytics.totalVotes || 0,
          options: poll.options.map((option, index) => {
            // Check if we have option breakdown data from the marker
            if (analytics.optionBreakdown && Array.isArray(analytics.optionBreakdown)) {
              const optionData = analytics.optionBreakdown.find((opt: any) => opt.optionId === option.id);
              if (optionData) {
                return {
                  id: option.id,
                  text: option.text,
                  color: option.color || '#4F46E5',
                  votes: optionData.uniqueVotes || optionData.votes || 0,
                  percentage: optionData.percentage || 0
                };
              }
            }
            
            // Fallback to proportional distribution if no option breakdown
            const currentOptionVotes = poll.options[index]?.votes || 0;
            const totalCurrentVotes = poll.options.reduce((sum, opt) => sum + (opt.votes || 0), 0);
            
            let historicalVotes: number;
            if (totalCurrentVotes > 0) {
              // Use current proportions if available
              const proportion = currentOptionVotes / totalCurrentVotes;
              historicalVotes = Math.round((analytics.uniqueVoters || analytics.totalVotes || 0) * proportion);
            } else {
              // Distribute evenly if no current votes
              historicalVotes = Math.round((analytics.uniqueVoters || analytics.totalVotes || 0) / poll.options.length);
            }
            
            return {
              id: option.id,
              text: option.text,
              color: option.color || '#4F46E5',
              votes: historicalVotes,
              percentage: (analytics.uniqueVoters || analytics.totalVotes || 1) > 0 ? (historicalVotes / (analytics.uniqueVoters || analytics.totalVotes || 1)) * 100 : 0
            };
          }),
          uniqueVotes: []
        };
        
        setUniqueVotesData(historicalData);
        setIsLoadingUniqueVotes(false);
        return;
      }
    }

    // For non-filtered polls or when no matching marker found, fetch from API
    if (!extractedIsLocationFiltered && isLoggedIn) {
      debouncedFetchUniqueVotes(currentDate);
    }
  }, [currentDate, timeBarMarkers, extractedIsLocationFiltered, isLoggedIn, debouncedFetchUniqueVotes, poll, pollNumber]);

  // Helper function to check if two dates are the same day
  function isSameDay(date1: Date, date2: Date) {
    return date1.toISOString().split('T')[0] === date2.toISOString().split('T')[0];
  }

  // Calculate chart data from unique votes data - COMPLETELY STABLE VERSION
  const chartData = useMemo(() => {
    const isFilteredPoll = poll?.defaultFilter && poll.defaultFilter !== 'glo_bal';
    
    // Check if we're on the TODAY marker and should use todayData
    const isTodaySelected = !isLoggedIn || (timeBarMarkers && timeBarMarkers.length > 0 && currentMarkerIndex === timeBarMarkers.length - 1);
    
    if (isFilteredPoll) {
      // For filtered polls, prioritize todayData when TODAY marker is selected
      if (isTodaySelected && todayData && todayData.options && todayData.options.length > 0) {
        return {
          labels: todayData.options.map(option => option.text),
          data: todayData.options.map(option => option.votes),
          backgroundColor: todayData.options.map(option => option.color || '#4F46E5'),
          borderColor: todayData.options.map(option => option.color || '#4F46E5'),
          borderWidth: 1
        };
      }
      
      // Fallback to uniqueVotesData if it exists and has valid data
      // Note: Allow zero votes for Poll Created marker (baseline)
      if (uniqueVotesData && uniqueVotesData.options && uniqueVotesData.options.length > 0) {
        return {
          labels: uniqueVotesData.options.map(option => option.text),
          data: uniqueVotesData.options.map(option => option.votes),
          backgroundColor: uniqueVotesData.options.map(option => option.color || '#4F46E5'),
          borderColor: uniqueVotesData.options.map(option => option.color || '#4F46E5'),
          borderWidth: 1
        };
      } else {
        // For filtered polls, fall back to poll data if no API data available
        return {
          labels: poll.options.map(option => option.text),
          data: poll.options.map(option => option.votes || (option as any)._count?.votes || 0),
          backgroundColor: poll.options.map(option => option.color || '#4F46E5'),
          borderColor: poll.options.map(option => option.color || '#4F46E5'),
          borderWidth: 1
        };
      }
    } else {
      // For global polls, use the original logic
      return uniqueVotesData ? {
        labels: uniqueVotesData.options.map(option => option.text),
        data: uniqueVotesData.options.map(option => option.votes),
        backgroundColor: uniqueVotesData.options.map(option => option.color || '#4F46E5'),
        borderColor: uniqueVotesData.options.map(option => option.color || '#4F46E5'),
        borderWidth: 1
      } : {
        labels: poll.options.map(option => option.text),
        data: poll.options.map(option => option.votes || (option as any)._count?.votes || 0),
        backgroundColor: poll.options.map(option => option.color || '#4F46E5'),
        borderColor: poll.options.map(option => option.color || '#4F46E5'),
        borderWidth: 1
      };
    }
  }, [uniqueVotesData, todayData, poll.options, poll?.defaultFilter, isLoggedIn, timeBarMarkers, currentMarkerIndex]);


  // Calculate total votes for display - use sum of actual bar values for filtered polls
  const totalVotes = useMemo(() => {
    if (chartData && chartData.data && chartData.data.length > 0) {
      // For filtered polls, use the sum of the actual bar values
      return chartData.data.reduce((sum, votes) => sum + votes, 0);
    }
    return uniqueVotesData ? uniqueVotesData.totalUniqueVotes : (poll.uniqueVoters || poll.totalVotes);
  }, [chartData, uniqueVotesData, poll.uniqueVoters, poll.totalVotes]);

  // Calculate unique voters count for display - use sum of actual bar values for filtered polls
  const uniqueVoters = useMemo(() => {
    if (chartData && chartData.data && chartData.data.length > 0) {
      // For filtered polls, use the sum of the actual bar values
      return chartData.data.reduce((sum, votes) => sum + votes, 0);
    }
    return uniqueVotesData ? uniqueVotesData.totalUniqueVotes : (poll.uniqueVoters || poll.totalVotes);
  }, [chartData, uniqueVotesData, poll.uniqueVoters, poll.totalVotes]);

  // Check if chart data is valid - COMPLETELY STABLE VERSION
  const isFilteredPoll = poll?.defaultFilter && poll.defaultFilter !== 'glo_bal';
  const isValidChartData = chartData && chartData.labels && chartData.labels.length > 0 && chartData.data && chartData.data.length > 0 && chartData.backgroundColor && chartData.backgroundColor.length > 0;
  
  // Debug logging for chart data
  console.log('🔍 PollAnalytics chartData debug:', {
    chartData,
    isValidChartData,
    uniqueVotesData: uniqueVotesData ? {
      totalUniqueVotes: uniqueVotesData.totalUniqueVotes,
      options: uniqueVotesData.options?.map(opt => ({ text: opt.text, votes: opt.votes }))
    } : null,
    currentMarkerIndex,
    timeBarMarkers: timeBarMarkers?.map(m => ({ label: m.label, eventType: m.eventType })),
    // Additional debugging for chart rendering
    chartDataValues: chartData ? {
      labels: chartData.labels,
      data: chartData.data,
      backgroundColor: chartData.backgroundColor,
      borderColor: chartData.borderColor
    } : null
  });

  // Persist baseline max votes across marker navigation for consistent scaling
  const baselineMaxVotesRef = useRef<number | undefined>(undefined);

  // Reset baseline when poll changes
  useEffect(() => {
    baselineMaxVotesRef.current = undefined;
  }, [pollNumber]);

  // Initialize baseline once on first non-empty dataset
  useEffect(() => {
    if (baselineMaxVotesRef.current) return;
    try {
      if (chartData && Array.isArray(chartData.data) && chartData.data.length > 0) {
        const initialMax = Math.max(...chartData.data);
        baselineMaxVotesRef.current = isFinite(initialMax) && initialMax > 0
          ? initialMax
          : undefined;
      } else if (poll?.options?.length) {
        const maxVotes = Math.max(
          ...poll.options.map(option => option.votes || (option as any)._count?.votes || 0)
        );
        baselineMaxVotesRef.current = maxVotes > 0 ? maxVotes : (poll.uniqueVoters || poll.totalVotes);
      }
    } catch (error) {
      console.error('Error calculating baseline max votes:', error);
      baselineMaxVotesRef.current = poll.uniqueVoters || poll.totalVotes;
    }
  }, [chartData, poll.options, poll.uniqueVoters, poll.totalVotes]);



  // Get available markers count for display
  const getAvailableMarkersCount = () => {
    if (!isLoggedIn) return 0;
    
    // Count markers excluding "Poll Created" and "Today" (base markers)
    const calculatedMarkers = timeBarMarkers.filter(marker => 
      marker.eventType !== 'poll_created' && 
      marker.eventType !== 'today' &&
      marker.eventType !== 'yesterday' &&
      marker.label !== t('polls.markerTooltip.pollCreated') &&
      marker.label !== t('polls.markerTooltip.today') &&
      marker.label !== t('polls.markerTooltip.yesterday')
    );
    
    return calculatedMarkers.length;
  };

  // Get unique user count from current marker
  const getUniqueUserCountFromMarker = () => {
    if (!isLoggedIn || timeBarMarkers.length === 0) return totalVotes;
    
    // Find the marker that corresponds to the current date
    const currentMarker = timeBarMarkers.find(marker => {
      const markerDate = new Date(marker.date);
      const currentDateOnly = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
      const markerDateOnly = new Date(markerDate.getFullYear(), markerDate.getMonth(), markerDate.getDate());
      return markerDateOnly.getTime() === currentDateOnly.getTime();
    });
    
    // If we found a marker for the current date, use its unique voters count
    if (currentMarker && currentMarker.analytics) {
      return currentMarker.analytics.uniqueVoters || currentMarker.analytics.totalVotes || totalVotes;
    }
    
    // Fallback to totalVotes if no marker found
    return totalVotes;
  };

  const availableMarkersCount = getAvailableMarkersCount();
  const uniqueUserCountFromMarker = getUniqueUserCountFromMarker();

  // Determine if we're viewing the last marker (Today)
  // For logged-out users, we're always on "Today" since they only see current data
  // For logged-in users, we need to check if we're on the last marker
  const isTodaySelected = !isLoggedIn || (timeBarMarkers && timeBarMarkers.length > 0 && currentMarkerIndex === timeBarMarkers.length - 1);

  return (
    <div>
      {/* Chart Section */}
      <div className="rounded-lg p-4 mb-4" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-semibold" style={{ color: colors.text.primary }}>
            {t('polls.voteDistribution', { date: format(currentDate, 'MMMM d, yyyy') })}
          </h4>
          <ChartCounts 
            uniqueVoters={uniqueVoters} 
            availableMarkersCount={availableMarkersCount} 
            isLoggedIn={isLoggedIn} 
            isTodaySelected={isTodaySelected}
          />
        </div>

        {isValidChartData ? (
          <div className="relative">
            {isLoadingUniqueVotes && (
              <div className="absolute inset-0 flex items-center justify-center rounded-lg z-10 transition-opacity duration-200" style={{ backgroundColor: colors.background.overlay + '4D' }}>
                <div className="animate-spin rounded-full h-6 w-6 border-b-2" style={{ borderBottomColor: colors.text.primary }}></div>
              </div>
            )}
            <div className={`transition-all duration-300 ease-in-out ${isLoadingUniqueVotes ? 'opacity-80 scale-[0.98]' : 'opacity-100 scale-100'}`}>

            <ChartWrapper
              data={chartData}
              totalVotes={totalVotes}
              isFullscreen={isFullscreen}
              baselineMaxVotes={baselineMaxVotesRef.current}
            />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-32 text-gray-400">
            {isLoadingUniqueVotes ? (
              <div className="text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 mx-auto mb-2" style={{ borderBottomColor: colors.text.primary }}></div>
                <p style={{ color: colors.text.primary }}>Loading chart data...</p>
              </div>
            ) : (
              <>
            <p style={{ color: colors.text.primary }}>No chart data available</p>
            {chartData && (
              <>
                <p className="text-sm mt-2" style={{ color: colors.text.secondary }}>Labels: {chartData.labels?.length || 0}</p>
                <p className="text-sm" style={{ color: colors.text.secondary }}>Data: {chartData.data?.length || 0}</p>
                <p className="text-sm" style={{ color: colors.text.secondary }}>Colors: {chartData.backgroundColor?.length || 0}</p>
                <p className="text-sm" style={{ color: colors.text.secondary }}>Data Values: {JSON.stringify(chartData.data || [])}</p>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Error Display: show only when we actually cannot render chart data */}
      {error && !isValidChartData && (
        <div className="mb-4 p-3 rounded-lg" style={{ backgroundColor: colors.status.error + '20', borderColor: colors.status.error + '30', borderWidth: '1px' }}>
          <p className="text-sm" style={{ color: colors.status.error }}>{error}</p>
        </div>
      )}

      {/* TimeBar Section - Using TB1 (Immutable Base Version) */}
      <div className="rounded-lg p-3" style={{ 
        backgroundColor: colors.currentTheme === 'light' || colors.currentTheme === 'rainbow' 
          ? '#FFE4E1' 
          : colors.background.card, 
        borderColor: colors.ui.border, 
        borderWidth: colors.currentTheme === 'light' ? '3px' : colors.currentTheme === 'rainbow' ? '3px' : '1px',
        background: colors.currentTheme === 'light' 
          ? '#FFE4E1'
          : colors.currentTheme === 'rainbow'
          ? '#FFE4E1'
          : colors.background.card,
        boxShadow: colors.currentTheme === 'light' 
          ? `0 8px 25px rgba(0, 0, 0, 0.08), 0 4px 10px rgba(0, 0, 0, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.8)`
          : colors.currentTheme === 'rainbow'
          ? `0 8px 25px rgba(139, 92, 246, 0.15), 0 4px 10px rgba(168, 85, 247, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9)`
          : undefined,
        borderColor: colors.currentTheme === 'light' 
          ? '#FF6B6B' 
          : colors.currentTheme === 'rainbow' 
          ? '#FF6B6B' 
          : colors.ui.border
      }}>
        <TimeBar
          pollNumber={pollNumber}
          startDate={startDate}
          endDate={endDate}
          currentDate={currentDate}
          onDateChange={handleDateChange}
          onMarkersUpdate={handleMarkersUpdate}
          userLevel={userLevel}
          isLoggedIn={isLoggedIn}
          isPollCreator={isPollCreator}
          isShared={isShared}
          isFullscreen={isFullscreen}
          poll={poll}
          isLocationFiltered={extractedIsLocationFiltered}
          locationFilter={extractedLocationFilter}
          filterMode={extractedFilterMode}
          currentFilter={currentFilter}
        />
      </div>
    </div>
  );
}; 