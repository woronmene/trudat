import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { format } from 'date-fns';
import { useTheme } from '@/contexts/MobileThemeContext';
import { TimeBar } from './TimeBar';
import { extractAnalyticsFromMarkers, TimeBarMarker } from '@/lib/timebar-utils';
import { getBaselineChartScale } from '@trudat/shared';
import { Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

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
    locationFilter?: {
      isActive: boolean;
      type: 'INCLUDE' | 'EXCLUDE';
      locations: string[];
    };
  };
  userLevel: number;
  isLoggedIn: boolean;
  isPollCreator: boolean;
  isShared: boolean;
  isFullscreen: boolean;
  timeBarMarkers?: TimeBarMarker[];
  isLocationFiltered?: boolean;
}

export const PollAnalytics: React.FC<PollAnalyticsProps> = ({
  pollNumber,
  poll,
  userLevel,
  isLoggedIn,
  isPollCreator,
  isShared,
  isFullscreen,
  timeBarMarkers = [],
  isLocationFiltered = false
}) => {
  const { colors } = useTheme();
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [uniqueVotesData, setUniqueVotesData] = useState<any>(null);
  const [unfilteredMarkers, setUnfilteredMarkers] = useState<TimeBarMarker[]>([]);
  const [globalActivitySeries, setGlobalActivitySeries] = useState<{ labels: string[]; values: number[] } | null>(null);
  const [isLoadingUniqueVotes, setIsLoadingUniqueVotes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeBarMarkersState, setTimeBarMarkersState] = useState<TimeBarMarker[]>(timeBarMarkers);
  const dataFetchedRef = useRef(false);

  // Calculate date range for TimeBar
  const startDate = new Date(poll.createdAt);
  const endDate = new Date();

  // Derive unfiltered markers directly from poll.markers.glo_bal (if available)
  useEffect(() => {
    try {
      const gloBalMilestones = (poll as any)?.markers?.glo_bal?.milestones;
      if (Array.isArray(gloBalMilestones) && gloBalMilestones.length > 0) {
        const derived: TimeBarMarker[] = gloBalMilestones.map((m: any, i: number) => ({
          label: m.label || m.eventTitle || `Marker ${i + 1}`,
          position: i,
          date: m.date ? new Date(m.date) : new Date(),
          analytics: m.data ? {
            uniqueVoters: m.data.uniqueVoters ?? 0,
            totalVotes: m.data.totalVotes ?? 0,
            sentimentChanges: m.data.sentimentChanges ?? 0,
            volatility: m.data.volatility ?? 0,
          } : undefined,
          tooltip: m.data?.tooltip,
          eventType: m.type,
          filterType: 'glo_bal',
          filterInfo: 'Global Filter',
        }));
        setUnfilteredMarkers(derived);

        // Build simple time series for Global Activity chart
        const labels = derived.map(d => {
          const ds = d.date instanceof Date ? d.date : new Date(d.date);
          return format(ds, 'MM/dd');
        });
        const values = derived.map(d => {
          const v = d.analytics?.totalVotes;
          return (typeof v === 'number' && !isNaN(v)) ? v : 0;
        });
        setGlobalActivitySeries({ labels, values });
      } else {
        setUnfilteredMarkers([]);
        setGlobalActivitySeries(null);
      }
    } catch (_) {
      setUnfilteredMarkers([]);
      setGlobalActivitySeries(null);
    }
  }, [poll]);

  // Fetch unique votes data - only once per poll
  const fetchUniqueVotes = useCallback(async (date: Date) => {
    if (!isLoggedIn) return;
    
    try {
      setIsLoadingUniqueVotes(true);
      setError(null);
      
      // First, try to get data from TimeBar markers
      if (timeBarMarkersState && timeBarMarkersState.length > 0) {
        const precalculatedData = extractAnalyticsFromMarkers(
          timeBarMarkersState,
          date,
          undefined,
          poll
        );
        
        if (precalculatedData) {
          // Use precalculated data for instant response
          setUniqueVotesData(precalculatedData);
          setIsLoadingUniqueVotes(false);
          return;
        }
      }
      
      // Fallback to API call if no precalculated data available
      // Use the indexed-option-breakdown API for consistency with web-app
      const dateParam = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
      const url = `/api/polls/${pollNumber}/indexed-option-breakdown?date=${dateParam}&defaultFilter=${poll?.defaultFilter || 'glo_bal'}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        const errorText = await response.text();
        setError(`Failed to fetch data: ${response.status}`);
        setUniqueVotesData(null);
        return;
      }

      const data = await response.json();
      setUniqueVotesData(data);
    } catch (error) {
      console.error('Error fetching unique votes:', error);
      setError('Failed to fetch data. Please try again.');
      setUniqueVotesData(null);
    } finally {
      setIsLoadingUniqueVotes(false);
    }
  }, [isLoggedIn, timeBarMarkersState, poll, pollNumber]);

  // Handle TimeBar markers update and extract data
  const handleTimeBarMarkersUpdate = useCallback((markers: TimeBarMarker[]) => {
    setTimeBarMarkersState(markers);
    
    // If we have markers and current date, try to use precalculated data immediately
    if (markers.length > 0 && currentDate) {
      const precalculatedData = extractAnalyticsFromMarkers(
        markers,
        currentDate,
        undefined,
        poll
      );
      
      if (precalculatedData) {
        setUniqueVotesData(precalculatedData);
        setIsLoadingUniqueVotes(false);
        setError(null);
      }
    }
  }, [currentDate, poll]);

  // Fetch unique votes when date changes
  useEffect(() => {
    if (isLoggedIn && !dataFetchedRef.current) {
      dataFetchedRef.current = true;
      fetchUniqueVotes(currentDate);
    } else if (isLoggedIn && dataFetchedRef.current) {
      // For subsequent date changes, try precalculated data first
      if (timeBarMarkersState.length > 0) {
        const precalculatedData = extractAnalyticsFromMarkers(
          timeBarMarkersState,
          currentDate,
          undefined,
          poll
        );
        
        if (precalculatedData) {
          setUniqueVotesData(precalculatedData);
          setIsLoadingUniqueVotes(false);
          setError(null);
          return;
        }
      }
      
      // Fallback to API call
      fetchUniqueVotes(currentDate);
    } else {
      setUniqueVotesData(null);
    }
  }, [currentDate, isLoggedIn, timeBarMarkersState, poll, fetchUniqueVotes]);

  // Reset fetch flag when pollNumber changes
  useEffect(() => {
    dataFetchedRef.current = false;
  }, [pollNumber]);

  const handleDateChange = useCallback((date: Date) => {
    setCurrentDate(date);
  }, []);

  // Use unique votes data if available, otherwise use current poll data
  const displayData = uniqueVotesData || poll;
  const displayOptions = uniqueVotesData ? uniqueVotesData.options : poll.options;
  const totalVotes = uniqueVotesData ? uniqueVotesData.totalUniqueVotes : (poll.uniqueVoters ?? poll.totalVotes);

  // Get available markers count for display
  const getAvailableMarkersCount = () => {
    if (!isLoggedIn) return 0;
    
    // Count markers excluding "Poll Created" and "Today" (base markers)
    const calculatedMarkers = timeBarMarkersState.filter(marker => 
      marker.eventType !== 'poll_created' && 
      marker.eventType !== 'today' &&
      marker.eventType !== 'yesterday' &&
      marker.label !== 'Poll Created' &&
      marker.label !== 'Today' &&
      marker.label !== 'Yesterday'
    );
    
    return calculatedMarkers.length;
  };

  const availableMarkersCount = getAvailableMarkersCount();

  // Calculate consistent baseline scale for all charts of this poll
  // Use the current vote counts to determine the appropriate scale for this specific poll
  // This ensures each poll gets its own scale based on its participation levels
  const getCurrentMaxVotes = () => {
    // Use display data if available (most current), otherwise use original poll data
    if (displayOptions && displayOptions.length > 0) {
      const displayVoteCounts = displayOptions.map(option => 
        uniqueVotesData ? option.votes : (option.votes || (option as any)._count?.votes || 0)
      );
      return Math.max(...displayVoteCounts, 1);
    }
    
    // Fallback to original poll data
    if (poll.options && poll.options.length > 0) {
      const pollVoteCounts = poll.options.map(option => 
        option.votes || (option as any)._count?.votes || 0
      );
      return Math.max(...pollVoteCounts, 1);
    }
    
    return 1; // Absolute fallback
  };

  const currentMaxVotes = getCurrentMaxVotes();
  const baselineScale = getBaselineChartScale(currentMaxVotes);
  
  // Debug: Log the scale calculation with detailed steps
  console.log('🔍 Mobile Poll Analytics Scale Debug:', {
    pollId: poll.id,
    pollTitle: poll.title,
    currentMaxVotes,
    calculationSteps: {
      maxVotes: currentMaxVotes,
      times105Percent: currentMaxVotes * 1.05,
      finalScale: baselineScale
    },
    displayOptions: displayOptions.map(opt => ({
      text: opt.text,
      votes: uniqueVotesData ? opt.votes : (opt.votes || (opt as any)._count?.votes || 0)
    }))
  });
  
  // Use baseline scale for consistent visual comparison across all charts
  const chartScale = baselineScale;
  
  // Pass the raw maximum vote count to BarChart, not the calculated scale
  // This allows BarChart to calculate the scale correctly using the same logic
  const baselineMaxVotes = currentMaxVotes;

  // Prepare chart data
  const chartData = {
    labels: displayOptions.map(option => option.text),
    datasets: [{
      data: displayOptions.map(option => 
        uniqueVotesData ? option.votes : (option.votes || (option as any)._count?.votes || 0)
      ),
      colors: displayOptions.map(option => 
        option.color || '#4F46E5'
      )
    }]
  };

  // Prepare pie chart data
  const pieChartData = displayOptions.map((option, index) => ({
    name: option.text,
    population: uniqueVotesData ? option.votes : (option.votes || (option as any)._count?.votes || 0),
    color: option.color || '#4F46E5',
    legendFontColor: colors.text.primary,
    legendFontSize: 12,
  }));

  // Validate chart data before rendering
  const isValidChartData = chartData.labels.length > 0 && 
                          chartData.datasets[0].data.length > 0;

  return (
    <ScrollView style={styles.container}>
      {/* Global Activity (Unfiltered, always ignores location filters) */}
      <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Global Activity</Text>
        </View>
        {globalActivitySeries && globalActivitySeries.values.length > 0 ? (
          <LineChart
            data={{
              labels: globalActivitySeries.labels,
              datasets: [{ data: globalActivitySeries.values.map(v => (isNaN(v) || v == null ? 0 : v)) }]
            }}
            width={Dimensions.get('window').width - 48}
            height={220}
            chartConfig={{
              backgroundColor: colors.background.secondary,
              backgroundGradientFrom: colors.background.secondary,
              backgroundGradientTo: colors.background.secondary,
              decimalPlaces: 0,
              color: () => colors.brand.primary,
              labelColor: () => colors.text.primary,
              style: { borderRadius: 16 },
            }}
            bezier
            style={styles.chart}
          />
        ) : (
          <View style={styles.noDataContainer}>
            <Text style={[styles.noDataText, { color: colors.text.secondary }]}>No activity data available</Text>
          </View>
        )}
      </View>
      {/* Chart Section */}
      <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Vote Distribution on {format(currentDate, 'MMMM d, yyyy')}
          </Text>
          {isLoggedIn && (
            <View style={styles.statsContainer}>
              <Text style={[styles.statsText, { color: colors.text.secondary }]}>
                {isLoadingUniqueVotes ? (
                  <Text>Loading...</Text>
                ) : (
                  <Text>{totalVotes} unique votes</Text>
                )}
              </Text>
              {availableMarkersCount > 0 && (
                <Text style={[styles.statsText, { color: colors.text.secondary }]}>
                  {availableMarkersCount} markers
                </Text>
              )}
            </View>
          )}
        </View>

        {isValidChartData ? (
          <View style={styles.chartContainer}>
            {isLoadingUniqueVotes && (
              <View style={[styles.loadingOverlay, { backgroundColor: colors.background.secondary }]}>
                <ActivityIndicator size="large" color={colors.brand.primary} />
              </View>
            )}
            
            {/* Bar Chart */}
            <View style={styles.barChartContainer}>
              <Text style={[styles.chartTitle, { color: colors.text.primary }]}>Vote Count</Text>
              {/* BarChart component would go here */}
              {/* <BarChart
                data={chartData}
                width={screenWidth - 48}
                height={220}
                yAxisLabel=""
                chartConfig={{
                  backgroundColor: colors.background.secondary,
                  backgroundGradientFrom: colors.background.secondary,
                  backgroundGradientTo: colors.background.secondary,
                  decimalPlaces: 0,
                  color: (opacity = 1) => colors.brand.primary,
                  labelColor: (opacity = 1) => colors.text.primary,
                  style: {
                    borderRadius: 16,
                  },
                  barPercentage: 0.7,
                  // Use improved chart scale
                  yAxisSuffix: '',
                  yAxisInterval: Math.ceil(chartScale / 5), // Show 5 grid lines
                  yAxisMax: chartScale,
                }}
                style={styles.chart}
              /> */}
              
              {/* Chart Scale Indicator */}
              <View style={styles.scaleIndicator}>
                <Text style={[styles.scaleText, { color: colors.text.secondary }]}>0</Text>
                <Text style={[styles.scaleText, { color: colors.text.secondary }]}>
                  {chartScale.toLocaleString()}
                </Text>
              </View>
            </View>

            {/* Pie Chart */}
            <View style={styles.pieChartContainer}>
              <Text style={[styles.chartTitle, { color: colors.text.primary }]}>Vote Percentage</Text>
              {/* PieChart component would go here */}
              {/* <PieChart
                data={pieChartData}
                width={screenWidth - 48}
                height={220}
                chartConfig={{
                  color: (opacity = 1) => colors.text.primary,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                style={styles.chart}
              /> */}
            </View>

            {/* Option Breakdown List */}
            <View style={styles.optionsList}>
              <Text style={[styles.chartTitle, { color: colors.text.primary }]}>Option Breakdown</Text>
              {displayOptions.map((option, index) => (
                <View key={option.id} style={[styles.optionItem, { borderBottomColor: colors.ui.border }]}>
                  <View style={styles.optionHeader}>
                    <View style={[styles.optionColor, { backgroundColor: option.color || '#4F46E5' }]} />
                    <Text style={[styles.optionText, { color: colors.text.primary }]}>{option.text}</Text>
                  </View>
                  <View style={styles.optionStats}>
                    <Text style={[styles.optionVotes, { color: colors.text.secondary }]}>
                      {option.votes || (option as any)._count?.votes || 0} votes
                    </Text>
                    <Text style={[styles.optionPercentage, { color: colors.brand.primary }]}>
                      {((option.votes || (option as any)._count?.votes || 0) / totalVotes * 100).toFixed(1)}%
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.noDataContainer}>
            <Text style={[styles.noDataText, { color: colors.text.secondary }]}>
              No chart data available
            </Text>
          </View>
        )}
      </View>

      {/* Demographics Section */}
      {/* Demographics data fetching and display would go here */}
      {/* <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Demographics
          </Text>
          {isLoadingDemographics && (
            <ActivityIndicator size="small" color={colors.brand.primary} />
          )}
        </View>

        {/* Gender Breakdown */}
        {/* <View style={styles.demographicsSection}>
          <Text style={[styles.demographicsTitle, { color: colors.text.primary }]}>Gender</Text>
          <View style={styles.demographicsGrid}>
            <View style={styles.demographicsItem}>
              <View style={[styles.demographicsColor, { backgroundColor: getGenderColor('male') }]} />
              <Text style={[styles.demographicsLabel, { color: colors.text.primary }]}>Male</Text>
              <Text style={[styles.demographicsValue, { color: colors.text.secondary }]}>
                {demographicsData.genderBreakdown.male}%
              </Text>
            </View>
            <View style={styles.demographicsItem}>
              <View style={[styles.demographicsColor, { backgroundColor: getGenderColor('female') }]} />
              <Text style={[styles.demographicsLabel, { color: colors.text.primary }]}>Female</Text>
              <Text style={[styles.demographicsValue, { color: colors.text.secondary }]}>
                {demographicsData.genderBreakdown.female}%
              </Text>
            </View>
            <View style={styles.demographicsItem}>
              <View style={[styles.demographicsColor, { backgroundColor: getGenderColor('other') }]} />
              <Text style={[styles.demographicsLabel, { color: colors.text.primary }]}>Other</Text>
              <Text style={[styles.demographicsValue, { color: colors.text.secondary }]}>
                {demographicsData.genderBreakdown.other}%
              </Text>
            </View>
          </View>
        </View>

        {/* Age Breakdown */}
        {/* <View style={styles.demographicsSection}>
          <Text style={[styles.demographicsTitle, { color: colors.text.primary }]}>Age Groups</Text>
          <View style={styles.ageGroupsList}>
            {Object.entries(demographicsData.ageBreakdown).map(([ageGroup, percentage]) => (
              <View key={ageGroup} style={[styles.ageGroupItem, { borderBottomColor: colors.ui.border }]}>
                <View style={styles.ageGroupHeader}>
                  <View style={[styles.demographicsColor, { backgroundColor: getAgeGroupColor(ageGroup) }]} />
                  <Text style={[styles.ageGroupLabel, { color: colors.text.primary }]}>
                    {formatAgeGroup(ageGroup)}
                  </Text>
                </View>
                <Text style={[styles.ageGroupValue, { color: colors.text.secondary }]}>
                  {percentage}%
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View> */}

      {/* Error Display */}
      {error && (
        <View style={[styles.errorContainer, { backgroundColor: colors.error.background }]}>
          <Text style={[styles.errorText, { color: colors.error.text }]}>{error}</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  statsContainer: {
    alignItems: 'flex-end',
  },
  statsText: {
    fontSize: 14,
  },
  chartContainer: {
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    zIndex: 10,
  },
  barChartContainer: {
    marginBottom: 24,
  },
  pieChartContainer: {
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  optionsList: {
    marginTop: 16,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
  optionStats: {
    alignItems: 'flex-end',
  },
  optionVotes: {
    fontSize: 14,
  },
  optionPercentage: {
    fontSize: 16,
    fontWeight: '600',
  },
  noDataContainer: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
  },
  errorContainer: {
    margin: 16,
    padding: 12,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
  },
  scaleIndicator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  scaleText: {
    fontSize: 12,
  },
  demographicsSection: {
    marginBottom: 20,
  },
  demographicsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  demographicsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  demographicsItem: {
    alignItems: 'center',
    flex: 1,
  },
  demographicsColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  demographicsLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  demographicsValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  ageGroupsList: {
    marginTop: 8,
  },
  ageGroupItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  ageGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ageGroupLabel: {
    fontSize: 14,
    marginLeft: 8,
  },
  ageGroupValue: {
    fontSize: 14,
    fontWeight: '600',
  },
}); 