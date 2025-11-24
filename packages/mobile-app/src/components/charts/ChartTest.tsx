import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import ChartWrapper from './ChartWrapper';

// Test component to verify custom chart implementation
const ChartTest: React.FC = () => {
  const { colors } = useTheme();

  // Test data
  const testData = {
    labels: ['Option A', 'Option B', 'Option C', 'Option D'],
    datasets: [{
      data: [25, 45, 30, 15]
    }]
  };

  const testDataLarge = {
    labels: ['Very Long Option Name That Should Wrap', 'Short', 'Medium Length Option', 'Another Long Option Name'],
    datasets: [{
      data: [1000, 2500, 1800, 3200]
    }]
  };

  const testDataSmall = {
    labels: ['A', 'B'],
    datasets: [{
      data: [5, 8]
    }]
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <Text style={[styles.title, { color: colors.text.primary }]}>
        Custom Chart Implementation Test
      </Text>

      {/* Test 1: Basic Chart */}
      <View style={[styles.testSection, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.testTitle, { color: colors.text.primary }]}>
          Test 1: Basic Chart
        </Text>
        <ChartWrapper
          data={testData}
          height={200}
          showValues={true}
          showTooltips={true}
          animation={true}
        />
      </View>

      {/* Test 2: Large Values */}
      <View style={[styles.testSection, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.testTitle, { color: colors.text.primary }]}>
          Test 2: Large Values
        </Text>
        <ChartWrapper
          data={testDataLarge}
          height={200}
          showValues={true}
          showTooltips={true}
          animation={true}
        />
      </View>

      {/* Test 3: Small Values */}
      <View style={[styles.testSection, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.testTitle, { color: colors.text.primary }]}>
          Test 3: Small Values
        </Text>
        <ChartWrapper
          data={testDataSmall}
          height={200}
          showValues={true}
          showTooltips={true}
          animation={true}
        />
      </View>

      {/* Test 4: No Data */}
      <View style={[styles.testSection, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.testTitle, { color: colors.text.primary }]}>
          Test 4: No Data
        </Text>
        <ChartWrapper
          data={{ labels: [], datasets: [{ data: [] }] }}
          height={200}
          showValues={true}
          showTooltips={true}
          animation={true}
        />
      </View>

      {/* Test 5: Custom Colors */}
      <View style={[styles.testSection, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.testTitle, { color: colors.text.primary }]}>
          Test 5: Custom Colors
        </Text>
        <ChartWrapper
          data={testData}
          height={200}
          chartConfig={{
            color: () => '#FF6B6B',
            labelColor: () => colors.text.primary,
            backgroundColor: colors.background.secondary,
          }}
          showValues={true}
          showTooltips={true}
          animation={true}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  testSection: {
    marginBottom: 20,
    padding: 16,
    borderRadius: 12,
  },
  testTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
});

export default ChartTest;
