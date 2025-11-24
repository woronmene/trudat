import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { TouchableOpacity } from 'react-native';
import DemographicBreakdownModal from './DemographicBreakdownModal';
import { useTheme } from '@/contexts/MobileThemeContext';
import ChartWrapper from '../charts/ChartWrapper';
import { Dimensions } from 'react-native';

interface VoteDistributionTableProps {
  pollNumber: string;
  selectedDate: Date;
  locationFilter: string | null;
}

interface VDTData {
  options: Array<{
    id: string;
    text: string;
    votes: number;
    color: string;
  }>;
  totalUniqueVotes: number;
  date: string;
}

export const VoteDistributionTable: React.FC<VoteDistributionTableProps> = ({
  pollNumber,
  selectedDate,
  locationFilter
}) => {
  const { colors } = useTheme();
  const [vdtData, setVdtData] = useState<VDTData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetchParams, setLastFetchParams] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'location' | 'age' | 'ethnicity' | null>(null);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);

  const isIncludeFilter = () => {
    if (!locationFilter || locationFilter === 'glo_bal') return false;
    const parts = locationFilter.split('_');
    return parts.length >= 2 && parts[1] === 'inc';
  };

  // Create cache-busting parameters
  const currentParams = useMemo(() => {
    const params = new URLSearchParams({
      pollNumber,
      keyDate: selectedDate.toISOString().split('T')[0],
      t: Date.now().toString()
    });
    
    if (locationFilter && locationFilter !== 'glo_bal') {
      params.append('locationFilter', locationFilter);
    }
    
    return params.toString();
  }, [pollNumber, selectedDate, locationFilter]);

  // Fetch VDT data
  const fetchVDTData = useCallback(async () => {
    if (!pollNumber) return;

    // Don't show loading state to prevent flash
    // setLoading(true);
    setError(null);

    try {
      const url = `/api/analytics/vdt?${currentParams}`;
      const response = await fetch(url, { cache: 'no-store' });

      if (!response.ok) {
        let errorMessage = `Failed to fetch VDT data: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
          console.error('❌ VDT API error details:', errorData);
        } catch (jsonError) {
          console.error('❌ Failed to parse VDT error response:', jsonError);
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      // Smooth data update - only update if data actually changed
      setVdtData(prevData => {
        if (prevData && 
            prevData.date === data.date &&
            prevData.totalUniqueVotes === data.totalUniqueVotes) {
          return prevData; // No change needed, prevent visual refresh
        }
        return data; // Data changed, update smoothly
      });
      setLastFetchParams(currentParams);
    } catch (error) {
      console.error('Error fetching VDT data:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch data');
      setVdtData(null);
    } finally {
      // Don't show loading state to prevent flash
      // setLoading(false);
    }
  }, [pollNumber, currentParams]);

  // Fetch data when parameters change
  useEffect(() => {
    if (currentParams !== lastFetchParams) {
      console.log('🔍 VDT: Parameters changed, clearing cached data');
      setVdtData(null);
    }
    fetchVDTData();
  }, [fetchVDTData, currentParams, lastFetchParams]);

  // Calculate chart scale
  const chartScale = useMemo(() => {
    if (!vdtData?.options?.length) return 1;
    const maxVotes = Math.max(...vdtData.options.map(opt => opt.votes));
    return Math.ceil(maxVotes * 1.05);
  }, [vdtData]);

  const screenWidth = Dimensions.get('window').width;

  if (loading && !vdtData) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
            Loading vote distribution...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.error.text }]}>
            {error}
          </Text>
        </View>
      </View>
    );
  }

  if (!vdtData?.options?.length) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.text.secondary }]}>
            No vote distribution data available
          </Text>
        </View>
      </View>
    );
  }

  // Prepare chart data
  const chartData = {
    labels: vdtData.options.map(option => option.text),
    datasets: [{
      data: vdtData.options.map(option => option.votes),
      colors: vdtData.options.map(option => option.color)
    }]
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text.primary }]}>
          Vote Distribution Table
        </Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          {vdtData.totalUniqueVotes} unique votes
        </Text>
      </View>

      {/* Bar Chart */}
      <View style={styles.chartContainer}>
        <ChartWrapper
          data={chartData}
          width={screenWidth - 32}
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
            yAxisSuffix: '',
            yAxisInterval: Math.ceil(chartScale / 5),
            yAxisMax: chartScale,
          }}
          style={styles.chart}
          showValues={true}
          showTooltips={true}
          animation={true}
        />
      </View>

      {/* Option Breakdown */}
      <ScrollView style={styles.optionsContainer} showsVerticalScrollIndicator={false}>
        <Text style={[styles.optionsTitle, { color: colors.text.primary }]}>
          Option Breakdown
        </Text>
        {vdtData.options.map((option, index) => (
          <View key={option.id} style={[styles.optionItem, { borderBottomColor: colors.ui.border }]}>
            <View style={styles.optionHeader}>
              <View style={[styles.optionColor, { backgroundColor: option.color }]} />
              <Text style={[styles.optionText, { color: colors.text.primary }]}>
                {option.text}
              </Text>
            </View>
            <View style={styles.optionStats}>
              <Text style={[styles.optionVotes, { color: colors.text.secondary }]}>
                {option.votes} votes
              </Text>
              <Text style={[styles.optionPercentage, { color: colors.brand.primary }]}>
                {((option.votes / vdtData.totalUniqueVotes) * 100).toFixed(1)}%
              </Text>
            </View>
            <View style={styles.actionsRow}>
              <TouchableOpacity
                disabled={isIncludeFilter()}
                style={[styles.actionBtn, { backgroundColor: isIncludeFilter() ? colors.background.tertiary : colors.brand.primary }]}
                onPress={() => { setSelectedOptionIndex(index); setModalType('location'); setIsModalOpen(true); }}
              >
                <Text style={[styles.actionText, { color: colors.text.inverse }]}>{isIncludeFilter() ? 'Not Required' : 'Location'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.brand.primary }]}
                onPress={() => { setSelectedOptionIndex(index); setModalType('age'); setIsModalOpen(true); }}
              >
                <Text style={[styles.actionText, { color: colors.text.inverse }]}>Age Group</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.brand.primary }]}
                onPress={() => { setSelectedOptionIndex(index); setModalType('ethnicity'); setIsModalOpen(true); }}
              >
                <Text style={[styles.actionText, { color: colors.text.inverse }]}>Ethnicity</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {loading && vdtData && (
        <View style={[styles.loadingOverlay, { backgroundColor: colors.background.secondary }]}>
          <ActivityIndicator size="small" color={colors.brand.primary} />
        </View>
      )}

      {isModalOpen && modalType !== null && selectedOptionIndex !== null && (
        <DemographicBreakdownModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          pollNumber={pollNumber}
          type={modalType}
          optionNumber={selectedOptionIndex + 1}
          selectedDate={selectedDate}
          locationFilter={locationFilter}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  chartContainer: {
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  optionsContainer: {
    maxHeight: 300,
  },
  optionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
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
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  noDataContainer: {
    padding: 40,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    textAlign: 'center',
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
});
