'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import TimeBar from '@/components/polls/TimeBar-TB1';
import { format } from 'date-fns';
import { extractAnalyticsFromMarkers, TimeBarMarker } from '@/lib/timebar-utils';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

const VoteHeatmap = dynamic(() => import('@/components/votes/VoteHeatmap'), {
  ssr: false,
});

export default function HeatMapPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [selectedPollNumber, setSelectedPollNumber] = useState<string>('all');
  const [polls, setPolls] = useState<any[]>([]);
  const [accessChecked, setAccessChecked] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [uniqueVoters, setUniqueVoters] = useState<number>(0);
  const [pollTitle, setPollTitle] = useState<string>('');
  const [pollData, setPollData] = useState<any>(null);
  const [timeBarMarkers, setTimeBarMarkers] = useState<TimeBarMarker[]>([]);
  const [isLocationFiltered, setIsLocationFiltered] = useState(false);
  const isFetchingVotersRef = useRef(false);
  
  // Filter switching state
  const [currentFilter, setCurrentFilter] = useState<string>('glo_bal');
  const [availableFilters, setAvailableFilters] = useState<string[]>([]);
  const [showFocusButton, setShowFocusButton] = useState<boolean>(false);
  
  // Progress tracking state
  const [heatmapProgress, setHeatmapProgress] = useState({
    progress: 0,
    hasMoreData: false,
    totalUniqueVoters: 0,
    clusterSize: 0.1,
    zoom: 4,
    loading: false,
    loadingMore: false
  });

  // Memoized dates for TimeBar to prevent unnecessary re-renders
  const timeBarStartDate = useMemo(() => pollData?.createdAt ? new Date(pollData.createdAt) : new Date(), [pollData?.createdAt]);
  const timeBarEndDate = useMemo(() => new Date(), []);
  const timeBarCurrentDate = useMemo(() => selectedDate || new Date(), [selectedDate]);

  // Memoized progress update handler to prevent unnecessary re-renders
  const handleHeatmapProgressUpdate = useCallback((progress: any) => {
    setHeatmapProgress(progress);
  }, []);

  // Function to convert filter codes to human-readable names
  const getFilterDisplayName = (filterCode: string) => {
    if (filterCode === 'glo_bal') return 'Global';
    
    const [countryCode, mode] = filterCode.split('_');
    let country = countryCode;
    
    // Convert ISO country codes to full names
    if (countryCode === 'NGA') country = 'Nigeria';
    if (countryCode === 'USA') country = 'United States';
    if (countryCode === 'GBR') country = 'United Kingdom';
    if (countryCode === 'CAN') country = 'Canada';
    if (countryCode === 'AUS') country = 'Australia';
    if (countryCode === 'DEU') country = 'Germany';
    if (countryCode === 'FRA') country = 'France';
    if (countryCode === 'ESP') country = 'Spain';
    if (countryCode === 'ITA') country = 'Italy';
    if (countryCode === 'BRA') country = 'Brazil';
    if (countryCode === 'IND') country = 'India';
    if (countryCode === 'CHN') country = 'China';
    if (countryCode === 'JPN') country = 'Japan';
    if (countryCode === 'RUS') country = 'Russia';
    if (countryCode === 'ZAF') country = 'South Africa';
    if (countryCode === 'EGY') country = 'Egypt';
    if (countryCode === 'KEN') country = 'Kenya';
    if (countryCode === 'GHA') country = 'Ghana';
    
    if (mode === 'inc') {
      return country;
    } else if (mode === 'exc') {
      return `- ${country}`;
    } else {
      return filterCode;
    }
  };

  // Function to get filter tooltip
  const getFilterTooltip = (filterCode: string) => {
    if (filterCode === 'glo_bal') return 'All locations';
    
    const [countryCode, mode] = filterCode.split('_');
    let country = countryCode;
    
    // Convert ISO country codes to full names
    if (countryCode === 'NGA') country = 'Nigeria';
    if (countryCode === 'USA') country = 'United States';
    if (countryCode === 'GBR') country = 'United Kingdom';
    if (countryCode === 'CAN') country = 'Canada';
    if (countryCode === 'AUS') country = 'Australia';
    if (countryCode === 'DEU') country = 'Germany';
    if (countryCode === 'FRA') country = 'France';
    if (countryCode === 'ESP') country = 'Spain';
    if (countryCode === 'ITA') country = 'Italy';
    if (countryCode === 'BRA') country = 'Brazil';
    if (countryCode === 'IND') country = 'India';
    if (countryCode === 'CHN') country = 'China';
    if (countryCode === 'JPN') country = 'Japan';
    if (countryCode === 'RUS') country = 'Russia';
    if (countryCode === 'ZAF') country = 'South Africa';
    if (countryCode === 'EGY') country = 'Egypt';
    if (countryCode === 'KEN') country = 'Kenya';
    if (countryCode === 'GHA') country = 'Ghana';
    
    if (mode === 'inc') {
      return `${country} Only`;
    } else if (mode === 'exc') {
      return `Results excluding ${country}`;
    } else {
      return filterCode;
    }
  };

  // Function to get coordinates for a filter location
  const getFilterCoordinates = (filterCode: string): [number, number] | null => {
    if (filterCode === 'glo_bal') return null;
    
    const [countryCode] = filterCode.split('_');
    
    // Country coordinates (approximate centers)
    const countryCoords: { [key: string]: [number, number] } = {
      'NGA': [9.0820, 8.6753], // Nigeria
      'USA': [39.8283, -98.5795], // United States
      'GBR': [55.3781, -3.4360], // United Kingdom
      'CAN': [56.1304, -106.3468], // Canada
      'AUS': [-25.2744, 133.7751], // Australia
      'DEU': [51.1657, 10.4515], // Germany
      'FRA': [46.2276, 2.2137], // France
      'ESP': [40.4637, -3.7492], // Spain
      'ITA': [41.8719, 12.5674], // Italy
      'BRA': [-14.2350, -51.9253], // Brazil
      'IND': [20.5937, 78.9629], // India
      'CHN': [35.8617, 104.1954], // China
      'JPN': [36.2048, 138.2529], // Japan
      'RUS': [61.5240, 105.3188], // Russia
      'ZAF': [-30.5595, 22.9375], // South Africa
      'EGY': [26.0975, 11.6018], // Egypt
      'KEN': [-0.0236, 37.9062], // Kenya
      'GHA': [7.9465, -1.0232], // Ghana
    };
    
    return countryCoords[countryCode] || null;
  };

  // State for focus coordinates
  const [focusCoordinates, setFocusCoordinates] = useState<[number, number] | null>(null);

  // Function to handle filter focus
  const handleFilterFocus = () => {
    const coords = getFilterCoordinates(currentFilter);
    if (coords) {
      setFocusCoordinates(coords);
      setShowFocusButton(false);
    }
  };

  useEffect(() => {
    const initializePage = async () => {
      const params = await Promise.resolve(searchParams);
      const pollNumber = params.get('pollNumber') || 'all';
      setSelectedPollNumber(pollNumber);
      
      if (pollNumber !== 'all') {
        // Fetch poll data
        try {
          const response = await fetch(`/api/public/polls/${pollNumber}`);
          if (response.ok) {
            const pollData = await response.json();
            setPollData(pollData);
            setPollTitle(pollData.title);
            
            // Check if poll has location filtering
            const hasLocationFilter = pollData.locationFilterType || pollData.locationFilterLocations;
            setIsLocationFiltered(!!hasLocationFilter);
            
            // Detect available filters (exclude metadata, milestones, and deletedFilters)
            const filters = pollData.markers ? Object.keys(pollData.markers).filter(key => key !== 'metadata' && key !== 'milestones' && key !== 'deletedFilters') : [];
            setAvailableFilters(filters);
            setCurrentFilter(pollData.defaultFilter || 'glo_bal');
            
            // Update document title
            document.title = `HeatMap: ${pollData.title}`;
          }
        } catch (error) {
          // Handle error silently in production
        }
      } else {
        document.title = 'HeatMap';
      }
    };

    initializePage();
  }, [searchParams]);

  // Fetch unique voters count when selected date changes, markers update, or filter changes
  useEffect(() => {
    if (!selectedPollNumber || !pollData) return;

    // Prevent multiple simultaneous API calls
    if (isFetchingVotersRef.current) {
      return;
    }

    const fetchUniqueVoters = async () => {
      isFetchingVotersRef.current = true;
      
      try {
        // If selectedDate is null (TimeBar at 100%), use today's date
        const dateToUse = selectedDate || new Date();
        
        // First, try to get data from TimeBar markers
        const precalculatedData = extractAnalyticsFromMarkers(
          timeBarMarkers,
          dateToUse,
          undefined,
          pollData
        );
        
        if (precalculatedData) {
          // Use precalculated data from markers
          setUniqueVoters(precalculatedData.totalUniqueVotes || 0);
          return;
        }
        
        // Try to get data from poll markers if available
        if (pollData?.markers?.milestones && pollData.markers.milestones.length > 0) {
          // Find the milestone that matches the selected date
          const matchingMilestone = pollData.markers.milestones.find(milestone => {
            const milestoneDate = new Date(milestone.date);
            const targetDateOnly = dateToUse.toISOString().split('T')[0];
            const milestoneDateOnly = milestoneDate.toISOString().split('T')[0];
            return milestoneDateOnly === targetDateOnly;
          });
          
          if (matchingMilestone?.data?.uniqueVoters !== undefined) {
            setUniqueVoters(matchingMilestone.data.uniqueVoters);
            return;
          }
        }
        
        // Fallback to API call if no precalculated data available
        // Include filter context so counts respect location filters
        const needsLocationFilter = currentFilter !== 'glo_bal';
        const cacheBuster = Date.now();
        const response = await fetch(
          `/api/polls/${selectedPollNumber}/unique-votes?date=${dateToUse.toISOString()}&showLocationFilter=${needsLocationFilter}&filter=${encodeURIComponent(currentFilter)}&_t=${cacheBuster}`
        );
        if (response.ok) {
          const data = await response.json();
          setUniqueVoters(data.totalUniqueVotes || 0);
        }
      } catch (error) {
        setUniqueVoters(0);
      } finally {
        isFetchingVotersRef.current = false;
      }
    };

    fetchUniqueVoters();
  }, [selectedPollNumber, selectedDate, pollData, timeBarMarkers, currentFilter]);

  // Handle TimeBar date changes with marker data
  const handleTimeBarDateChange = useCallback((date: Date, markerIndex?: number) => {
    setSelectedDate(date);
    
    // If we have marker data, try to use it immediately
    if (pollData && timeBarMarkers.length > 0) {
      const precalculatedData = extractAnalyticsFromMarkers(
        timeBarMarkers,
        date,
        markerIndex,
        pollData
      );
      
      if (precalculatedData) {
        // Use precalculated data immediately for instant response
        setUniqueVoters(precalculatedData.totalUniqueVotes || 0);
        return;
      }
    }
    
    // If we don't have precalculated data, try to get it from the poll's markers
    if (pollData?.markers?.milestones && markerIndex !== undefined) {
      const milestone = pollData.markers.milestones[markerIndex];
      if (milestone?.data?.uniqueVoters !== undefined) {
        setUniqueVoters(milestone.data.uniqueVoters);
        return;
      }
    }
    
    // Fallback to API call will be handled by the useEffect above
  }, [pollData, timeBarMarkers]);

  // Handle TimeBar markers update
  const handleTimeBarMarkersUpdate = useCallback((markers: TimeBarMarker[]) => {
    setTimeBarMarkers(markers);
    
    // If no specific date is selected yet and we have markers, default to the last marker (Today)
    if (!selectedDate && markers.length > 0 && pollData) {
      const lastMarker = markers[markers.length - 1];
      const precalculatedData = extractAnalyticsFromMarkers(
        markers,
        lastMarker.date,
        markers.length - 1,
        pollData
      );
      
      if (precalculatedData) {
        setUniqueVoters(precalculatedData.totalUniqueVotes || 0);
        setSelectedDate(lastMarker.date);
      } else if (pollData?.markers?.milestones && pollData.markers.milestones.length > 0) {
        // Fallback to poll marker data
        const lastMilestone = pollData.markers.milestones[pollData.markers.milestones.length - 1];
        if (lastMilestone?.data?.uniqueVoters !== undefined) {
          setUniqueVoters(lastMilestone.data.uniqueVoters);
          setSelectedDate(lastMarker.date);
        }
      }
    }
  }, [selectedDate, pollData]);

  useEffect(() => {
    if (session === null) return;

    if (!session.user) {
      router.push('/login');
      return;
    }

    // Check if user has access to heatmap feature
    const userLevel = session.user.userLevel?.toLowerCase();
    if (!['silver', 'gold', 'platinum'].includes(userLevel)) {
      // Show specific upgrade message instead of redirecting
      const upgradeMessage = userLevel === 'bronze' 
        ? 'Upgrade to Silver to access heatmaps' 
        : 'Upgrade to Silver to access heatmaps';
      
      // You could show a modal or redirect to a specific upgrade page
      router.push(`/subscription?feature=heatmap&message=${encodeURIComponent(upgradeMessage)}`);
      return;
    }

    setAccessChecked(true);
  }, [session, router]);

  if (session === null || !accessChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.secondary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 mx-auto" style={{ borderBottomColor: colors.brand.primary }}></div>
          <p className="mt-4" style={{ color: colors.text.secondary }}>Loading heatmap...</p>
        </div>
      </div>
    );
  }

  if (selectedPollNumber === 'all') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.secondary }}>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4" style={{ color: colors.text.primary }}>No Poll Selected</h1>
          <p className="mb-6" style={{ color: colors.text.secondary }}>
            Please select a poll to view its heatmap.
          </p>
          <Link 
            href="/polls" 
            className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            <FiArrowLeft className="mr-2" />
            Back to Polls
          </Link>
        </div>
      </div>
    );
  }

  const isPollCreator = pollData?.createdBy === session?.user?.id;

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.secondary }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Link 
              href={`/polls/${selectedPollNumber}`}
              className="inline-flex items-center text-sm hover:opacity-80"
              style={{ color: colors.text.secondary }}
            >
              <FiArrowLeft className="mr-2" />
              Back To Poll
            </Link>
            {/* Show Advanced Analytics link for Gold and Platinum users immediately */}
            {['gold', 'platinum'].includes(session?.user?.userLevel?.toLowerCase() || '') && (
              <>
                <span style={{ color: colors.text.secondary }}>•</span>
                <Link 
                  href={`/analytics?pollNumber=${selectedPollNumber}`}
                  className="inline-flex items-center text-sm hover:opacity-80"
                  style={{ color: colors.text.secondary }}
                >
                  Advanced Analytics
                </Link>
              </>
            )}
          </div>
          
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold" style={{ color: colors.text.primary }}>
                HeatMap: {pollTitle || 'Loading...'}
              </h1>
              <p className="mt-2" style={{ color: colors.text.secondary }}>
                {t('heatMap.description')}
              </p>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold" style={{ color: colors.text.primary }}>
                {selectedDate ? format(selectedDate, 'MMM dd, yyyy') : 'Today'}
              </div>
              <div className="text-sm" style={{ color: colors.text.secondary }}>
                {uniqueVoters} {t('heatMap.uniqueVoters')}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Enhanced Filter Switching UI */}
          {availableFilters.length > 1 && (
            <Card style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium" style={{ color: colors.text.secondary }}>Filter:</span>
                    <div className="flex gap-2">
                      {availableFilters.map(filter => (
                        <button
                          key={filter}
                          onClick={() => {
                            setCurrentFilter(filter);
                            setShowFocusButton(filter !== 'glo_bal');
                          }}
                          className="px-3 py-1 rounded-md text-sm font-medium transition-colors"
                          style={{
                            backgroundColor: currentFilter === filter ? colors.brand.primary : colors.background.tertiary,
                            color: currentFilter === filter ? colors.text.inverse : colors.text.secondary
                          }}
                          title={getFilterTooltip(filter)}
                        >
                          {getFilterDisplayName(filter)}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Focus Button */}
                  {showFocusButton && currentFilter !== 'glo_bal' && (
                    <button
                      onClick={handleFilterFocus}
                      className="px-4 py-2 bg-blue-500 text-white rounded-md text-sm font-medium hover:bg-blue-600 transition-colors flex items-center gap-2"
                      title={`Focus map on ${getFilterDisplayName(currentFilter)}`}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      Focus on {getFilterDisplayName(currentFilter)}
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Heatmap Component */}
          <Card style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
            <CardContent className="p-0">
              <VoteHeatmap 
                pollNumber={selectedPollNumber}
                selectedDate={selectedDate}
                onProgressUpdate={handleHeatmapProgressUpdate}
                pollData={pollData}
                filter={currentFilter}
                focusCoordinates={focusCoordinates}
              />
            </CardContent>
          </Card>

          {/* TimeBar Component */}
          <Card style={{ 
            backgroundColor: colors.currentTheme === 'light' || colors.currentTheme === 'rainbow' 
              ? '#FFE4E1' 
              : colors.background.card, 
            borderColor: colors.ui.border,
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
            borderWidth: colors.currentTheme === 'light' ? '3px' : colors.currentTheme === 'rainbow' ? '3px' : '1px',
            borderColor: colors.currentTheme === 'light' 
              ? '#FF6B6B' 
              : colors.currentTheme === 'rainbow' 
              ? '#FF6B6B' 
              : colors.ui.border
          }}>
            <CardContent className="flex items-center justify-center py-6">
              <div className="w-full max-w-4xl">
                <div className="relative">
                    {/* Defensive check for TB1 compatibility */}
                    {(() => {
                      const milestones = pollData?.markers?.[pollData?.defaultFilter]?.milestones;
                      if (
                        pollData &&
                        pollData.markers &&
                        pollData.defaultFilter &&
                        Array.isArray(milestones) &&
                        milestones.length > 0
                      ) {
                        return (
                          <TimeBar 
                            pollNumber={selectedPollNumber}
                            startDate={timeBarStartDate}
                            endDate={timeBarEndDate}
                            currentDate={timeBarCurrentDate}
                            onDateChange={handleTimeBarDateChange}
                            userLevel={session?.user?.userLevel === 'gold' ? 3 : session?.user?.userLevel === 'platinum' ? 4 : 1}
                            isLoggedIn={!!session?.user}
                            isPollCreator={false}
                            isShared={false}
                            isFullscreen={false}
                            onMarkersUpdate={handleTimeBarMarkersUpdate}
                            poll={pollData}
                            isLocationFiltered={isLocationFiltered}
                            currentFilter={currentFilter}
                          />
                        );
                      } else if (pollData && pollData.markers && pollData.defaultFilter && Array.isArray(milestones) && milestones.length === 0) {
                        return (
                          <div className="text-center py-4" style={{ color: colors.status.warning }}>
                            No timeline data available for this poll.
                          </div>
                        );
                      } else {
                        return (
                          <div className="text-center py-4" style={{ color: colors.status.error }}>
                            Timeline data unavailable or loading. Please try again later.
                          </div>
                        );
                      }
                    })()}
                    {!pollData && (
                      <div className="absolute inset-0 backdrop-blur-sm flex items-center justify-center rounded-lg" style={{ backgroundColor: colors.background.card + 'F2' }}>
                        <div className="flex items-center space-x-2">
                          <div className="animate-spin rounded-full h-6 w-6 border-2 border-t-transparent" style={{ borderColor: colors.brand.primary }}></div>
                          <span style={{ color: colors.text.secondary }}>Loading timeline...</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 