'use client';

import React, { useState, useEffect, useRef } from 'react';
import { UserLevel } from '@prisma/client';
import TimeBar from './polls/TimeBar-TB1';
import { format } from 'date-fns';
import { getAnalyticsFromTimeBar, type TimeBarMarker } from '@/lib/analytics-utils';
import { extractAnalyticsFromMarkers } from '@/lib/timebar-utils';
import { Info, Activity, TrendingUp, BarChart3, Users, MapPin, Zap, Target, ChevronDown, AlertTriangle } from 'lucide-react';
import BlendedTimelineChart from './BlendedTimelineChart';
import IntelligentLocationPieChart from '@/components/charts/IntelligentLocationPieChart';
import { useDefaultFilters } from '@/hooks/useDefaultFilters';

interface VoteAnalyticsProps {
  pollId: string;
  pollNumber: string;
  pollTitle: string;
  isLoggedIn: boolean;
  userLevel?: UserLevel;
  isPollCreator?: boolean;
  isLocationFiltered?: boolean;
}

export default function VoteAnalytics({
  pollId,
  pollNumber,
  pollTitle,
  isLoggedIn,
  userLevel = 'bronze',
  isPollCreator = false,
  isLocationFiltered = false
}: VoteAnalyticsProps) {
  const [pollData, setPollData] = useState<any>(null);
  const [timeBarMarkers, setTimeBarMarkers] = useState<TimeBarMarker[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [volatilityData, setVolatilityData] = useState<any[]>([]);
  const [peakActivityData, setPeakActivityData] = useState<any[]>([]);
  const [blendedTimelineData, setBlendedTimelineData] = useState<any[]>([]);
  const [pollOptions, setPollOptions] = useState<any[]>([]);
  const [uniqueVotesData, setUniqueVotesData] = useState<any>(null);
  const [isLoadingChartData, setIsLoadingChartData] = useState(false);
  const dataFetchedRef = useRef(false);
  const [locationFilter, setLocationFilter] = useState<string | null>(null);
  const [topLocations, setTopLocations] = useState<string[]>([]);
  const [isFetchingLocations, setIsFetchingLocations] = useState(false);
  const [allLocations, setAllLocations] = useState<string[]>([]);
  const [showMoreLocations, setShowMoreLocations] = useState(false);
  const [filterMode, setFilterMode] = useState<'include' | 'exclude'>('include');
  const [isTimeBarFiltered, setIsTimeBarFiltered] = useState(false);
  const [globalLocationData, setGlobalLocationData] = useState<any[]>([]);
  const [defaultFilterSet, setDefaultFilterSet] = useState(false);
  const [isFilterReady, setIsFilterReady] = useState(false);
  const [filterError, setFilterError] = useState<string | null>(null);
  const [pollData, setPollData] = useState<any>(null);
  
  // Fetch default filter data from database
  const { 
    data: defaultFilters, 
    loading: filtersLoading, 
    error: filtersError 
  } = useDefaultFilters({ 
    pollNumber: pollNumber, 
    enabled: true 
  });

  // Enhanced state for TimeBar analytics that includes default filter data
  const [timeBarAnalytics, setTimeBarAnalytics] = useState<any>(null);

  // Fetch actual poll data
  const fetchPollData = async () => {
    try {
      const response = await fetch(`/api/public/polls/${pollNumber}`);
      if (response.ok) {
        const data = await response.json();
        setPollData(data);
      }
    } catch (error) {
      // Handle error silently in production
    }
  };

  // Set the default filter based on poll's actual default filter from database
  useEffect(() => {
    if (!defaultFilterSet && defaultFilters) {
      let defaultLocation = null;
      
      if (defaultFilters.locationFilterType === 'INCLUDE' && defaultFilters.locationFilterLocations?.length > 0) {
        defaultLocation = defaultFilters.locationFilterLocations[0];
      } else if (defaultFilters.locationFilterType === 'EXCLUDE' && defaultFilters.locationFilterLocations?.length > 0) {
        defaultLocation = defaultFilters.locationFilterLocations[0];
      } else {
        defaultLocation = null;
      }
      
      setLocationFilter(defaultLocation);
      setDefaultFilterSet(true);
      setIsFilterReady(true);
    }
  }, [defaultFilters, defaultFilterSet]);

  // Fetch global location data for pie chart (indexed records only)
  const fetchGlobalLocationData = async () => {
    try {
      const response = await fetch(`/api/polls/${pollNumber}/locations`);
      if (response.ok) {
        const locationData = await response.json();
        
        if (locationData.locations && Array.isArray(locationData.locations)) {
          const pieChartData = locationData.locations.map((loc: any) => ({
            country: loc.name,
            count: loc.count
          }));
          
          setGlobalLocationData(pieChartData);
        }
      }
    } catch (error) {
      // Handle error silently in production
    }
  };

  // Fetch poll data when component mounts
  useEffect(() => {
    if (pollNumber) {
      fetchPollData();
    }
  }, [pollNumber]);

  // Fetch poll data and basic analytics - only once
  useEffect(() => {
    if (dataFetchedRef.current) {
      return;
    }

    const fetchData = async () => {
      if (dataFetchedRef.current) return;
      dataFetchedRef.current = true;
      setIsLoading(true);

      try {
        // Fetch global location data for pie chart (indexed records only)
        await fetchGlobalLocationData();
      } catch (error) {
        setError('Failed to load analytics data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [pollNumber]);

  // Reset fetch flag when pollNumber changes
  useEffect(() => {
    dataFetchedRef.current = false;
  }, [pollNumber]);

  // Auto-fetch initial data for today if TimeBar doesn't trigger it
  useEffect(() => {
    if (pollNumber && !timeBarAnalytics && !isLoadingChartData && !dataFetchedRef.current) {
      dataFetchedRef.current = true;
      
      const today = new Date();
      setSelectedDate(today);
      setIsTimeBarFiltered(false);
      fetchHistoricalData(today);
    }
  }, [pollNumber, timeBarAnalytics, isLoadingChartData]);

  const handleTimeBarMarkersUpdate = (markers: TimeBarMarker[]) => {
    setTimeBarMarkers(markers);
    
    // Extract analytics data from the latest marker
    if (markers.length > 0) {
      const latestMarker = markers[markers.length - 1];
      setTimeBarAnalytics({
        totalVotes: latestMarker.totalVotes || 0,
        totalUniqueVotes: latestMarker.uniqueVoters || 0,
        options: latestMarker.options || [],
        optionBreakdown: latestMarker.optionBreakdown || [],
        topCountries: latestMarker.countries || []
      });
    }
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setIsTimeBarFiltered(true);
    fetchHistoricalData(date);
  };

  const fetchHistoricalData = async (date: Date) => {
    if (!pollNumber) return;

    setIsLoadingChartData(true);
    try {
      // Build URL with location filter if active
      let url = `/api/polls/${pollNumber}/timebar-analytics?date=${date.toISOString()}`;
      
      if (locationFilter) {
        url += `&locationFilter=${encodeURIComponent(locationFilter)}&filterMode=${filterMode}`;
      }
      
      const response = await fetch(url);
      if (response.ok) {
        const analyticsData = await response.json();
        setTimeBarAnalytics(analyticsData);
        
        // Build blended timeline data from TimeBar analytics
        if (analyticsData.optionBreakdown) {
          const timelineData = analyticsData.optionBreakdown.map((option: any) => ({
            date: format(date, 'yyyy-MM-dd'),
            option: option.text,
            votes: option.votes,
            percentage: option.percentage
          }));
          setBlendedTimelineData(timelineData);
        }
        }
    } catch (error) {
      // Handle error silently in production
    } finally {
      setIsLoadingChartData(false);
    }
  };

  const getTimeBarAnalytics = () => {
    if (!timeBarAnalytics) return null;

      return {
      totalVotes: timeBarAnalytics.totalVotes || 0,
      totalUniqueVotes: timeBarAnalytics.totalUniqueVotes || 0,
      options: timeBarAnalytics.options || [],
      optionBreakdown: timeBarAnalytics.optionBreakdown || [],
      topCountries: timeBarAnalytics.topCountries || []
    };
  };

  const getOptionPercentages = () => {
    const analytics = getTimeBarAnalytics();
    if (!analytics || !analytics.optionBreakdown) return [];

    return analytics.optionBreakdown.map((option: any) => ({
      text: option.text,
      percentage: Number(option.percentage) || 0,
      votes: Number(option.votes) || 0,
      color: option.color || '#4F46E5'
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-white">{t('analytics.loadingAnalytics')}</div>
      </div>
    );
  }

  if (error) {
  return (
      <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4">
        <p className="text-red-200">{error}</p>
      </div>
    );
  }

  const analytics = getTimeBarAnalytics();
  const optionPercentages = getOptionPercentages();

  return (
    <div className="space-y-6">
      {/* Filter Selection Controls */}
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5" />
          Filter Selection
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Location Filter */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Location Filter</label>
            <select
              value={locationFilter || ''}
              onChange={(e) => setLocationFilter(e.target.value || null)}
              className="w-full bg-gray-800 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Global (All Locations)</option>
              <option value="Nigeria">Nigeria</option>
              <option value="United States">United States</option>
              <option value="Ghana">Ghana</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Canada">Canada</option>
            </select>
            </div>

          {/* Filter Mode */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Filter Mode</label>
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as 'include' | 'exclude')}
              className="w-full bg-gray-800 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="include">Include Selected</option>
              <option value="exclude">Exclude Selected</option>
            </select>
                    </div>

          {/* Date Range */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300">Date Range</label>
            <input
              type="date"
              value={format(selectedDate, 'yyyy-MM-dd')}
              onChange={(e) => {
                const newDate = new Date(e.target.value);
                setSelectedDate(newDate);
                handleDateChange(newDate);
              }}
              className="w-full bg-gray-800 border border-gray-600 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
        </div>
              </div>
            </div>

      {/* TimeBar Component - fetches defaultFilter JSON from Poll table */}
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Time-Based Analytics
        </h2>
              <TimeBar
          poll={pollData ? {
            ...pollData,
            markers: timeBarAnalytics?.markers || pollData.markers || {}
          } : {
            id: pollId,
            secureHash: pollNumber,
            title: pollTitle,
            markers: timeBarAnalytics?.markers || {},
            isAnonymous: false,
            userId: '',
            createdAt: new Date(),
            updatedAt: new Date(),
            status: 'live',
            visibility: 'public',
            allowComments: true,
            allowMultipleVotes: false,
            endDate: null,
            qualityScore: 0,
            commentCount: 0,
            voteCount: 0,
            imageUrl: null,
            youtubeUrl: null,
            locationFilterType: isLocationFiltered ? 'INCLUDE' : 'GLOBAL',
            locationFilterLocations: locationFilter ? [locationFilter] : [],
            locationFilterIds: [],
            defaultFilter: 'glo_bal' // Default fallback
          }}
                pollNumber={pollNumber}
                userLevel={userLevel === 'bronze' ? 1 : userLevel === 'silver' ? 2 : userLevel === 'gold' ? 3 : 4}
                isLoggedIn={isLoggedIn}
          startDate={pollData?.createdAt ? new Date(pollData.createdAt) : new Date()}
          endDate={new Date()}
          currentDate={selectedDate}
                onMarkersUpdate={handleTimeBarMarkersUpdate}
          onDateChange={handleDateChange}
                isLocationFiltered={isLocationFiltered}
                locationFilter={locationFilter}
                filterMode={filterMode}
          isPollCreator={isPollCreator}
                isShared={false}
                isFullscreen={false}
              />
              </div>

      {/* Analytics Summary Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-blue-400" />
              <span className="text-gray-400 text-sm">Total Votes</span>
            </div>
            <p className="text-2xl font-bold text-white">{analytics.totalVotes.toLocaleString()}</p>
          </div>
          
          <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-green-400" />
              <span className="text-gray-400 text-sm">Unique Voters</span>
          </div>
            <p className="text-2xl font-bold text-white">{analytics.totalUniqueVotes.toLocaleString()}</p>
        </div>

          <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-purple-400" />
              <span className="text-gray-400 text-sm">Options</span>
          </div>
            <p className="text-2xl font-bold text-white">{analytics.options.length}</p>
          </div>
          
          <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-orange-400" />
              <span className="text-gray-400 text-sm">Countries</span>
                      </div>
            <p className="text-2xl font-bold text-white">{analytics.topCountries.length}</p>
                          </div>
                        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart - Built from TimeBar analytics */}
        <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Vote Distribution
          </h3>
          {optionPercentages.length > 0 ? (
            <div className="space-y-3">
              {optionPercentages.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-white">{option.text}</span>
                      <span className="text-gray-400">{option.percentage.toFixed(1)}%</span>
                      </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300"
                          style={{ 
                            width: `${option.percentage}%`,
                            backgroundColor: option.color
                          }}
                        />
                      </div>
                    </div>
                      </div>
              ))}
                          </div>
          ) : (
            <p className="text-gray-400 text-center py-8">No data available</p>
          )}
                            </div>

        {/* Pie Chart - Uses indexed records */}
        <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Geographic Distribution
          </h3>
          {globalLocationData.length > 0 ? (
            <IntelligentLocationPieChart data={globalLocationData} />
          ) : (
            <p className="text-gray-400 text-center py-8">No location data available</p>
          )}
                    </div>
          </div>

      {/* Blended Timeline Chart */}
      {blendedTimelineData.length > 0 && (
        <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Timeline Analysis
          </h3>
              <BlendedTimelineChart data={blendedTimelineData} />
            </div>
      )}
    </div>
  );
} 