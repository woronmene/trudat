import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { getPollAnalytics } from '../../api/polls';

interface PollAnalyticsDisplayProps {
  pollNumber: string;
  onAnalyticsUpdate?: (analytics: any) => void;
}

interface AnalyticsData {
  pollNumber: string;
  summary: {
    totalVotes: number;
    uniqueVoters: number;
    sentimentChanges: number;
    volatility: number;
    lastUpdated: string;
  };
  countries: Array<{
    country: string;
    region: string;
    totalVotes: number;
    uniqueVoters: number;
    percentage: string;
  }>;
  genderBreakdown: {
    male: number;
    female: number;
    other: number;
  };
  ageBreakdown: {
    under18: number;
    age18to24: number;
    age25to34: number;
    age35to44: number;
    age45to54: number;
    age55to64: number;
  age65Plus: number;
  };
}

export default function PollAnalyticsDisplay({ 
  pollNumber, 
  onAnalyticsUpdate 
}: PollAnalyticsDisplayProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, [pollNumber]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await getPollAnalytics(pollNumber);
      setAnalytics(data);
      
      if (onAnalyticsUpdate) {
        onAnalyticsUpdate(data);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!analytics) {
    return (
      <View style={styles.container}>
        <Text style={styles.noDataText}>No analytics data available</Text>
      </View>
    );
  }

  const getAgeGroupLabel = (key: string) => {
    const labels: { [key: string]: string } = {
      under18: 'Under 18',
      age18to24: '18-24',
      age25to34: '25-34',
      age35to44: '35-44',
      age45to54: '45-54',
      age55to64: '55-64',
      age65Plus: '65+'
    };
    return labels[key] || key;
  };

  return (
    <ScrollView style={styles.container}>
      {/* Summary Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Poll Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{analytics.summary.totalVotes}</Text>
            <Text style={styles.summaryLabel}>Total Votes</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{analytics.summary.uniqueVoters}</Text>
            <Text style={styles.summaryLabel}>Unique Voters</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{analytics.summary.sentimentChanges}</Text>
            <Text style={styles.summaryLabel}>Sentiment Changes</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{analytics.summary.volatility.toFixed(1)}%</Text>
            <Text style={styles.summaryLabel}>Volatility</Text>
          </View>
        </View>
      </View>

      {/* Countries Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Votes by Country</Text>
        {analytics.countries.map((country, index) => (
          <View key={index} style={styles.countryItem}>
            <View style={styles.countryHeader}>
              <Text style={styles.countryName}>{country.country}</Text>
              <Text style={styles.countryPercentage}>{country.percentage}%</Text>
            </View>
            <View style={styles.countryDetails}>
              <Text style={styles.countryDetail}>
                Total: {country.totalVotes} | Unique: {country.uniqueVoters}
              </Text>
              <Text style={styles.countryRegion}>{country.region}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Gender Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Gender Distribution</Text>
        <View style={styles.breakdownGrid}>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownValue}>{analytics.genderBreakdown.male}</Text>
            <Text style={styles.breakdownLabel}>Male</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownValue}>{analytics.genderBreakdown.female}</Text>
            <Text style={styles.breakdownLabel}>Female</Text>
          </View>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownValue}>{analytics.genderBreakdown.other}</Text>
            <Text style={styles.breakdownLabel}>Other</Text>
          </View>
        </View>
      </View>

      {/* Age Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Age Distribution</Text>
        <View style={styles.ageGrid}>
          {Object.entries(analytics.ageBreakdown).map(([ageGroup, count]) => (
            <View key={ageGroup} style={styles.ageItem}>
              <Text style={styles.ageValue}>{count}</Text>
              <Text style={styles.ageLabel}>{getAgeGroupLabel(ageGroup)}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Last Updated */}
      <View style={styles.footer}>
        <Text style={styles.lastUpdated}>
          Last updated: {new Date(analytics.summary.lastUpdated).toLocaleString()}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 10,
    color: '#666',
  },
  errorText: {
    textAlign: 'center',
    color: '#e74c3c',
    fontSize: 16,
  },
  noDataText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
  },
  section: {
    backgroundColor: 'white',
    margin: 10,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 15,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  countryItem: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  countryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  countryPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  countryDetails: {
    marginTop: 5,
  },
  countryDetail: {
    fontSize: 14,
    color: '#666',
  },
  countryRegion: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  breakdownGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  breakdownItem: {
    alignItems: 'center',
  },
  breakdownValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  breakdownLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  ageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  ageItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 15,
  },
  ageValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  ageLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  footer: {
    padding: 15,
    alignItems: 'center',
  },
  lastUpdated: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
}); 