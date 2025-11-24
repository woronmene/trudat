import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import LineChart from '@/components/charts/LineChart';
import PieChart from '@/components/charts/PieChart';
import BarChart from '@/components/charts/BarChart';
import ChartWrapper from '../components/charts/ChartWrapper';
import { Dimensions } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getPollDemographics, getBatchDemographics, getVDTData, type DemographicsData, type VDTResponse } from '@/api/polls';
import { calculateOptimalScale } from '@trudat/shared';
import { canAccessAdvancedAnalytics } from '@/utils/analytics-access';
import { FilterButtons } from '@/components/analytics/FilterButtons';
import { VoteDistributionTable } from '@/components/analytics/VoteDistributionTable';
import { TimeBar } from '@/components/polls/TimeBar';

interface AnalyticsData {
  historicalData: {
    date: string;
    votes: number;
  }[];
  demographics: DemographicsData[];
  vdtData: VDTResponse['data'] | null;
  trends: {
    dailyVotes: number;
    weeklyVotes: number;
    monthlyVotes: number;
  };
}

export default function PollAnalyticsScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const route = useRoute();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [unfilteredLocations, setUnfilteredLocations] = useState<{ name: string; count: number }[]>([]);
  const [poll, setPoll] = useState<any>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const pollNumber = route.params?.pollNumber;

  useEffect(() => {
    checkAccessAndFetchData();
  }, [pollNumber]);

  const checkAccessAndFetchData = async () => {
    try {
      setLoading(true);
      
      // First, fetch the poll data to check ownership
      const pollResponse = await fetch(`/api/polls/${pollNumber}`);
      if (!pollResponse.ok) {
        throw new Error('Failed to fetch poll data');
      }
      const pollData = await pollResponse.json();
      setPoll(pollData);

      // Set default filter to glo_bal or first available filter
      if (pollData.markers) {
        const availableFilters = Object.keys(pollData.markers).filter(key => key !== 'metadata');
        if (availableFilters.includes('glo_bal')) {
          setSelectedFilter('glo_bal');
        } else if (availableFilters.length > 0) {
          setSelectedFilter(availableFilters[0]);
        }
      }

      // Check access control
      const userLevel = session?.user?.userLevel || 'bronze';
      const isPollCreator = session?.user?.id === pollData.user?.id;
      const isAnonymousPoll = pollData.isAnonymous;

      const hasAccess = canAccessAdvancedAnalytics(userLevel, isPollCreator, isAnonymousPoll);

      if (!hasAccess) {
        setAccessDenied(true);
        setLoading(false);
        return;
      }

      // If access is granted, fetch analytics data
      await fetchAnalyticsData();
    } catch (error) {
      console.error('Error checking access:', error);
      setAccessDenied(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      // Fetch demographics data using enhanced public API with comprehensive coordinate mapping
      const demographicsResponse = await getPollDemographics(pollNumber);
      
      // Fetch VDT data for advanced analytics
      const vdtResponse = await getVDTData(pollNumber);
      
      // Fetch other analytics data (historical and trends)
      const response = await fetch(`/api/polls/${pollNumber}/analytics`);
      const analyticsData = await response.json();
      
      // Fetch unfiltered geographic distribution (always ignore filters)
      let geoLocations: { name: string; count: number }[] = [];
      try {
        const geoRes = await fetch(`/api/public/polls/${pollNumber}/geographic-distribution`);
        if (geoRes.ok) {
          const geoJson = await geoRes.json();
          if (Array.isArray(geoJson.locations)) {
            geoLocations = geoJson.locations;
          }
        }
      } catch (e) {
        // fallback below
      }

      // Fallback to demographics-derived aggregation when geo endpoint is empty
      if (geoLocations.length === 0 && demographicsResponse?.data) {
        const locationMap = new Map<string, number>();
        demographicsResponse.data.forEach((opt: any) => {
          if (opt.locationData && typeof opt.locationData === 'object') {
            Object.entries(opt.locationData).forEach(([country, count]) => {
              if (country && country !== 'null' && country !== 'undefined') {
                locationMap.set(country, (locationMap.get(country) || 0) + (count as number));
              }
            });
          }
        });
        geoLocations = Array.from(locationMap.entries()).map(([name, count]) => ({ name, count }));
      }
      setUnfilteredLocations(geoLocations);

      // Combine the data - demographics now includes comprehensive geographic mapping and VDT data
      const combinedData: AnalyticsData = {
        ...analyticsData,
        demographics: demographicsResponse.data,
        vdtData: vdtResponse.data
      };
      
      setAnalyticsData(combinedData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  // Poll update function for filter changes
  const handlePollUpdate = useCallback(async () => {
    try {
      const pollResponse = await fetch(`/api/polls/${pollNumber}`);
      if (pollResponse.ok) {
        const pollData = await pollResponse.json();
        setPoll(pollData);
      }
    } catch (error) {
      console.error('Error updating poll data:', error);
    }
  }, [pollNumber]);

  // Filter change handler
  const handleFilterChange = useCallback((filter: string | null) => {
    setSelectedFilter(filter);
    
    // Update current date to latest marker of selected filter
    if (filter && poll?.markers?.[filter]?.milestones) {
      const milestones = poll.markers[filter].milestones;
      if (milestones.length > 0) {
        const latestMilestone = milestones[milestones.length - 1];
        if (latestMilestone.date) {
          setCurrentDate(new Date(latestMilestone.date));
        }
      }
    }
  }, [poll]);

  // Date change handler for TimeBar
  const handleDateChange = useCallback((date: Date) => {
    setCurrentDate(date);
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (accessDenied) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.text.primary }]}>
          Access Denied
        </Text>
        <Text style={[styles.errorSubtext, { color: colors.text.secondary }]}>
          Advanced Analytics access requires Gold subscription or higher for your own polls, or Platinum for anonymous polls.
        </Text>
      </View>
    );
  }

  if (!analyticsData) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.text.primary }]}>
          No analytics data available
        </Text>
      </View>
    );
  }

  const screenWidth = Dimensions.get('window').width;



  // Calculate scales based on the maximum value in each dataset
  const historicalVotes = analyticsData.historicalData.map(d => d.votes);
  const maxHistoricalVotes = Math.max(...historicalVotes, 1);
  const historicalScale = calculateOptimalScale(maxHistoricalVotes);
  
  // Calculate demographics scales
  const totalVoters = analyticsData.demographics.map(d => d.totalUniqueVoters);
  const maxTotalVoters = Math.max(...totalVoters, 1);
  const totalVotersScale = calculateOptimalScale(maxTotalVoters);
  
  const maleVotes = analyticsData.demographics.map(d => d.maleCount);
  const maxMaleVotes = Math.max(...maleVotes, 1);
  const maleScale = calculateOptimalScale(maxMaleVotes);
  
  const femaleVotes = analyticsData.demographics.map(d => d.femaleCount);
  const maxFemaleVotes = Math.max(...femaleVotes, 1);
  const femaleScale = calculateOptimalScale(maxFemaleVotes);
  
  const under18Votes = analyticsData.demographics.map(d => d.under18);
  const maxUnder18Votes = Math.max(...under18Votes, 1);
  const under18Scale = calculateOptimalScale(maxUnder18Votes);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <Text style={[styles.title, { color: colors.text.primary }]}>Advanced Analytics</Text>

      {/* Filter Buttons and Controls */}
      {poll && (
        <FilterButtons
          pollNumber={pollNumber}
          poll={poll}
          selectedFilter={selectedFilter}
          onFilterChange={handleFilterChange}
          onPollUpdate={handlePollUpdate}
        />
      )}

      {/* TimeBar */}
      {poll && selectedFilter && (
        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <TimeBar
            pollNumber={pollNumber}
            startDate={new Date(poll.createdAt)}
            endDate={new Date()}
            currentDate={currentDate}
            onDateChange={handleDateChange}
            userLevel={session?.user?.userLevel || 'bronze'}
            isLoggedIn={!!session}
            isPollCreator={session?.user?.id === poll.user?.id}
            isShared={false}
            isLocationFiltered={selectedFilter !== 'glo_bal'}
            locationFilter={selectedFilter}
            filterMode="include"
            poll={poll} // Pass poll object for TODAY marker optimization
          />
        </View>
      )}

      {/* Vote Distribution Table */}
      {poll && selectedFilter && (
        <VoteDistributionTable
          key={`vdt-${pollNumber}-${selectedFilter}`}
          pollNumber={pollNumber}
          selectedDate={currentDate}
          locationFilter={selectedFilter}
        />
      )}

      {/* Historical Data Chart */}
      <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Vote History</Text>
        <LineChart
          data={{
            labels: analyticsData.historicalData.map(d => d.date),
            datasets: [{
              data: analyticsData.historicalData.map(d => d.votes)
            }]
          }}
          width={screenWidth - 32}
          height={220}
          chartConfig={{
            backgroundColor: colors.background.secondary,
            backgroundGradientFrom: colors.background.secondary,
            backgroundGradientTo: colors.background.secondary,
            decimalPlaces: 0,
            color: (opacity = 1) => colors.brand.primary,
            labelColor: (opacity = 1) => colors.text.primary,
            style: {
              borderRadius: 16
            },
            // Use improved chart scale
            yAxisMax: historicalScale,
          }}
          bezier
          style={styles.chart}
        />
      </View>

      {/* Demographics */}
      <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Demographics</Text>
        {/* Geographical Distribution (Unfiltered) */}
        <View style={styles.demographicSection}>
          <Text style={[styles.demographicTitle, { color: colors.text.primary }]}>Geographical Distribution (Global)</Text>
          {unfilteredLocations.length > 0 ? (
            <PieChart
              data={unfilteredLocations.map((loc, idx) => ({
                name: loc.name,
                population: loc.count,
                color: [
                  '#4F46E5','#10B981','#F59E0B','#EF4444','#3B82F6',
                  '#8B5CF6','#06B6D4','#84CC16','#F97316','#E11D48'
                ][idx % 10],
                legendFontColor: colors.text.primary,
                legendFontSize: 12,
              }))}
              width={screenWidth - 32}
              height={220}
              chartConfig={{
                color: () => colors.text.primary,
                backgroundGradientFrom: colors.background.secondary,
                backgroundGradientTo: colors.background.secondary,
              }}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="12"
              style={styles.chart}
              hasLegend={true}
              center={[0, 0]}
              avoidFalseZero
            />
          ) : (
            <View style={styles.demographicItem}>
              <Text style={[styles.demographicLabel, { color: colors.text.secondary }]}>No location data available</Text>
            </View>
          )}
        </View>
        
        {/* Total Voters by Option */}
        <View style={styles.demographicSection}>
          <Text style={[styles.demographicTitle, { color: colors.text.primary }]}>Total Voters by Option</Text>
          <BarChart
            data={{
              labels: analyticsData.demographics.map(d => d.optionText),
              datasets: [{
                data: analyticsData.demographics.map(d => d.totalUniqueVoters)
              }]
            }}
            width={screenWidth - 32}
            height={220}
            chartConfig={{
              backgroundColor: colors.background.secondary,
              backgroundGradientFrom: colors.background.secondary,
              backgroundGradientTo: colors.background.secondary,
              decimalPlaces: 0,
              color: (opacity = 1) => colors.brand.primary,
              labelColor: (opacity = 1) => colors.text.primary,
              style: {
                borderRadius: 16
              },
              yAxisMax: totalVotersScale,
            }}
            style={styles.chart}
          />
        </View>

        {/* Gender Distribution */}
        <View style={styles.demographicSection}>
          <Text style={[styles.demographicTitle, { color: colors.text.primary }]}>Gender Distribution</Text>
          <View style={styles.genderContainer}>
            {/* Male Votes */}
            <View style={styles.genderChart}>
              <Text style={[styles.genderLabel, { color: colors.text.primary }]}>Male</Text>
              <BarChart
                data={{
                  labels: analyticsData.demographics.map(d => d.optionText),
                  datasets: [{
                    data: analyticsData.demographics.map(d => d.maleCount)
                  }]
                }}
                width={(screenWidth - 48) / 2}
                height={160}
                chartConfig={{
                  backgroundColor: colors.background.secondary,
                  backgroundGradientFrom: colors.background.secondary,
                  backgroundGradientTo: colors.background.secondary,
                  decimalPlaces: 0,
                  color: (opacity = 1) => '#3B82F6',
                  labelColor: (opacity = 1) => colors.text.primary,
                  style: { borderRadius: 16 },
                  yAxisMax: maleScale,
                }}
                style={styles.chart}
              />
            </View>
            
            {/* Female Votes */}
            <View style={styles.genderChart}>
              <Text style={[styles.genderLabel, { color: colors.text.primary }]}>Female</Text>
              <BarChart
                data={{
                  labels: analyticsData.demographics.map(d => d.optionText),
                  datasets: [{
                    data: analyticsData.demographics.map(d => d.femaleCount)
                  }]
                }}
                width={(screenWidth - 48) / 2}
                height={160}
                chartConfig={{
                  backgroundColor: colors.background.secondary,
                  backgroundGradientFrom: colors.background.secondary,
                  backgroundGradientTo: colors.background.secondary,
                  decimalPlaces: 0,
                  color: (opacity = 1) => '#EC4899',
                  labelColor: (opacity = 1) => colors.text.primary,
                  style: { borderRadius: 16 },
                  yAxisMax: femaleScale,
                }}
                style={styles.chart}
              />
            </View>
          </View>
        </View>

        {/* Age Groups */}
        <View style={styles.demographicSection}>
          <Text style={[styles.demographicTitle, { color: colors.text.primary }]}>Age Groups</Text>
          <View style={styles.ageGroupContainer}>
            {/* Under 18 */}
            <View style={styles.ageGroupItem}>
              <Text style={[styles.ageGroupLabel, { color: colors.text.primary }]}>Under 18</Text>
              <BarChart
                data={{
                  labels: analyticsData.demographics.map(d => d.optionText),
                  datasets: [{
                    data: analyticsData.demographics.map(d => d.under18)
                  }]
                }}
                width={screenWidth - 32}
                height={120}
                chartConfig={{
                  backgroundColor: colors.background.secondary,
                  backgroundGradientFrom: colors.background.secondary,
                  backgroundGradientTo: colors.background.secondary,
                  decimalPlaces: 0,
                  color: (opacity = 1) => '#10B981',
                  labelColor: (opacity = 1) => colors.text.primary,
                  style: { borderRadius: 16 },
                  yAxisMax: under18Scale,
                }}
                style={styles.chart}
              />
            </View>
          </View>
        </View>

        {/* Demographics Summary */}
        <View style={styles.demographicSection}>
          <Text style={[styles.demographicTitle, { color: colors.text.primary }]}>Summary</Text>
          {analyticsData.demographics.map((demo) => (
            <View key={demo.optionText} style={styles.demographicItem}>
              <Text style={[styles.demographicLabel, { color: colors.text.primary }]}>{demo.optionText}</Text>
              <View style={styles.demographicDetails}>
                <Text style={[styles.demographicValue, { color: colors.text.secondary }]}>
                  Total: {demo.totalUniqueVoters} | M: {demo.maleCount} | F: {demo.femaleCount} | U18: {demo.under18}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Vote Distribution Table (VDT) */}
      {analyticsData.vdtData && (
        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Vote Distribution Table</Text>
          
          {/* VDT Summary */}
          <View style={styles.vdtSummary}>
            <Text style={[styles.vdtSummaryText, { color: colors.text.secondary }]}>
              Total Votes: {analyticsData.vdtData.totalVotes} | 
              Poll: {analyticsData.vdtData.pollTitle}
            </Text>
            {analyticsData.vdtData.keyDate && (
              <Text style={[styles.vdtSummaryText, { color: colors.text.secondary }]}>
                Date Filter: {analyticsData.vdtData.keyDate}
              </Text>
            )}
            <Text style={[styles.vdtSummaryText, { color: colors.text.secondary }]}>
              Location Filter: {analyticsData.vdtData.locationFilter}
            </Text>
          </View>

          {/* VDT Data Table */}
          <View style={styles.vdtTable}>
            {/* Header */}
            <View style={[styles.vdtRow, styles.vdtHeader, { borderBottomColor: colors.ui.border }]}>
              <Text style={[styles.vdtCell, styles.vdtHeaderCell, { color: colors.text.primary }]}>Option</Text>
              <Text style={[styles.vdtCell, styles.vdtHeaderCell, { color: colors.text.primary }]}>Total</Text>
              <Text style={[styles.vdtCell, styles.vdtHeaderCell, { color: colors.text.primary }]}>Male</Text>
              <Text style={[styles.vdtCell, styles.vdtHeaderCell, { color: colors.text.primary }]}>Female</Text>
              <Text style={[styles.vdtCell, styles.vdtHeaderCell, { color: colors.text.primary }]}>Other</Text>
            </View>

            {/* Data Rows */}
            {analyticsData.vdtData.options.map((option, index) => {
              const optionNum = index + 1;
              const T = analyticsData.vdtData!.vdtData[`T${optionNum}` as keyof typeof analyticsData.vdtData.vdtData];
              const M = analyticsData.vdtData!.vdtData[`M${optionNum}` as keyof typeof analyticsData.vdtData.vdtData];
              const F = analyticsData.vdtData!.vdtData[`F${optionNum}` as keyof typeof analyticsData.vdtData.vdtData];
              const O = analyticsData.vdtData!.vdtData[`O${optionNum}` as keyof typeof analyticsData.vdtData.vdtData];

              return (
                <View key={option.id} style={[styles.vdtRow, { borderBottomColor: colors.ui.border }]}>
                  <Text style={[styles.vdtCell, { color: colors.text.primary }]}>{option.text}</Text>
                  <Text style={[styles.vdtCell, { color: colors.text.primary }]}>{T}</Text>
                  <Text style={[styles.vdtCell, { color: colors.text.primary }]}>{M}</Text>
                  <Text style={[styles.vdtCell, { color: colors.text.primary }]}>{F}</Text>
                  <Text style={[styles.vdtCell, { color: colors.text.primary }]}>{O}</Text>
                </View>
              );
            })}

            {/* Total Row */}
            <View style={[styles.vdtRow, styles.vdtTotalRow, { backgroundColor: colors.background.tertiary }]}>
              <Text style={[styles.vdtCell, styles.vdtTotalCell, { color: colors.text.primary }]}>Total</Text>
              <Text style={[styles.vdtCell, styles.vdtTotalCell, { color: colors.text.primary }]}>
                {analyticsData.vdtData.options.reduce((sum, _, index) => 
                  sum + analyticsData.vdtData!.vdtData[`T${index + 1}` as keyof typeof analyticsData.vdtData.vdtData], 0
                )}
              </Text>
              <Text style={[styles.vdtCell, styles.vdtTotalCell, { color: colors.text.primary }]}>
                {analyticsData.vdtData.options.reduce((sum, _, index) => 
                  sum + analyticsData.vdtData!.vdtData[`M${index + 1}` as keyof typeof analyticsData.vdtData.vdtData], 0
                )}
              </Text>
              <Text style={[styles.vdtCell, styles.vdtTotalCell, { color: colors.text.primary }]}>
                {analyticsData.vdtData.options.reduce((sum, _, index) => 
                  sum + analyticsData.vdtData!.vdtData[`F${index + 1}` as keyof typeof analyticsData.vdtData.vdtData], 0
                )}
              </Text>
              <Text style={[styles.vdtCell, styles.vdtTotalCell, { color: colors.text.primary }]}>
                {analyticsData.vdtData.options.reduce((sum, _, index) => 
                  sum + analyticsData.vdtData!.vdtData[`O${index + 1}` as keyof typeof analyticsData.vdtData.vdtData], 0
                )}
              </Text>
            </View>
          </View>

          {/* Validation Status */}
          <View style={styles.vdtValidation}>
            <Text style={[styles.vdtValidationTitle, { color: colors.text.primary }]}>Data Validation</Text>
            {analyticsData.vdtData.validation.map((validation) => (
              <Text 
                key={validation.option} 
                style={[
                  styles.vdtValidationText, 
                  { color: validation.isValid ? colors.success : colors.error }
                ]}
              >
                Option {validation.option}: {validation.isValid ? '✓ Valid' : '✗ Invalid'} 
                (T:{validation.total} = M:{validation.male} + F:{validation.female} + O:{validation.other})
              </Text>
            ))}
          </View>
        </View>
      )}

      {/* Trends */}
      <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Voting Trends</Text>
        <View style={styles.trendsContainer}>
          <View style={styles.trendItem}>
            <Text style={[styles.trendLabel, { color: colors.text.primary }]}>Daily</Text>
            <Text style={[styles.trendValue, { color: colors.brand.primary }]}>
              {analyticsData.trends.dailyVotes}
            </Text>
          </View>
          <View style={styles.trendItem}>
            <Text style={[styles.trendLabel, { color: colors.text.primary }]}>Weekly</Text>
            <Text style={[styles.trendValue, { color: colors.brand.primary }]}>
              {analyticsData.trends.weeklyVotes}
            </Text>
          </View>
          <View style={styles.trendItem}>
            <Text style={[styles.trendLabel, { color: colors.text.primary }]}>Monthly</Text>
            <Text style={[styles.trendValue, { color: colors.brand.primary }]}>
              {analyticsData.trends.monthlyVotes}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  demographicSection: {
    marginBottom: 24,
  },
  demographicTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  demographicItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  demographicLabel: {
    fontSize: 14,
  },
  demographicValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  demographicDetails: {
    flex: 1,
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  genderChart: {
    flex: 1,
  },
  genderLabel: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  ageGroupContainer: {
    gap: 16,
  },
  ageGroupItem: {
    marginBottom: 16,
  },
  ageGroupLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  trendsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trendItem: {
    alignItems: 'center',
  },
  trendLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  trendValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  // VDT Styles
  vdtSummary: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
  },
  vdtSummaryText: {
    fontSize: 12,
    marginBottom: 4,
  },
  vdtTable: {
    marginBottom: 16,
  },
  vdtRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  vdtHeader: {
    borderBottomWidth: 2,
    marginBottom: 8,
  },
  vdtTotalRow: {
    borderTopWidth: 2,
    borderBottomWidth: 0,
    marginTop: 8,
    paddingTop: 12,
  },
  vdtCell: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    paddingHorizontal: 4,
  },
  vdtHeaderCell: {
    fontWeight: '600',
    fontSize: 13,
  },
  vdtTotalCell: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  vdtValidation: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
  },
  vdtValidationTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  vdtValidationText: {
    fontSize: 11,
    marginBottom: 4,
  },
}); 