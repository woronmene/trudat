import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useSession } from 'next-auth/react';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { UserLevel } from '@prisma/client';
import { format } from 'date-fns';

interface HistoricalData {
  totalVotes: number;
  totalComments: number;
}

interface PollDisplayProps {
  poll: {
    id: string;
    title: string;
    description?: string;
    createdAt: Date;
    userPollNumber: string;
    isAnonymous: boolean;
    user: {
      id: string;
      name: string;
      username: string;
    };
    _count?: {
      comments: number;
    };
  };
  selectedDate?: Date;
  isShared?: boolean;
}

export default function MobilePollDisplay({
  poll,
  selectedDate = new Date(),
  isShared = false
}: PollDisplayProps) {
  const { data: session } = useSession();
  const { userLevel, canViewGeoMappedResults, canShareAnalytics } = useUserLevel();
  const [currentDate, setCurrentDate] = useState<Date>(selectedDate);
  const [historicalData, setHistoricalData] = useState<HistoricalData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentDate) {
      fetchHistoricalData(currentDate);
    }
  }, [currentDate]);

  const fetchHistoricalData = async (date: Date) => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/polls/${poll.id}/historical-data?date=${date.toISOString()}`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch historical data');
      }
      const data = await response.json();
      setHistoricalData(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load historical data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{poll.title}</Text>
        {poll.description && (
          <Text style={styles.description}>{poll.description}</Text>
        )}
        {!poll.isAnonymous && (
          <Text style={styles.author}>by {poll.user.name}</Text>
        )}
      </View>

      {isShared && (
        <View style={styles.dateInfo}>
          <Text style={styles.dateText}>
            Data as of {format(currentDate, 'MMM d, yyyy')}
          </Text>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
        </View>
      ) : historicalData ? (
        <View style={styles.dataContainer}>
          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>Total Votes</Text>
            <Text style={styles.dataValue}>{historicalData.totalVotes}</Text>
          </View>
          <View style={styles.dataItem}>
            <Text style={styles.dataLabel}>Total Comments</Text>
            <Text style={styles.dataValue}>{historicalData.totalComments}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No data available</Text>
        </View>
      )}

      {!isShared && (
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Available Features</Text>
          <View style={styles.featureItem}>
            <Text style={styles.featureLabel}>Geo-Mapped Results</Text>
            <Text style={styles.featureStatus}>
              {canViewGeoMappedResults ? 'Available' : 'Upgrade Required'}
            </Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureLabel}>Advanced Analytics</Text>
            <Text style={styles.featureStatus}>
              {canShareAnalytics ? 'Available' : 'Upgrade Required'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#666',
  },
  author: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  dateInfo: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dataContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  dataItem: {
    alignItems: 'center',
  },
  dataLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  dataValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
  },
  featuresContainer: {
    marginTop: 24,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  featureLabel: {
    fontSize: 16,
  },
  featureStatus: {
    fontSize: 14,
    color: '#666',
  },
}); 