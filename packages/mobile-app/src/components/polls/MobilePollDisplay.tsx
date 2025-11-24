import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Share, Alert } from 'react-native';
import { format } from 'date-fns';
import { useSession } from 'next-auth/react';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { Share2 } from 'lucide-react';

interface HistoricalData {
  date: string;
  totalVotes: number;
  totalComments: number;
  options: Array<{
    id: string;
    text: string;
    votes: number;
  }>;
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

  const handleShare = async () => {
    try {
      // Create the share message
      const shareMessage = `Join the discussion on "${poll.title}"!\n\n${poll.description || ''}\n\nData as of ${format(currentDate, 'MMM d, yyyy')}\n\n${window.location.href}`;

      // Use React Native's Share API
      const result = await Share.share({
        title: poll.title,
        message: shareMessage,
        url: window.location.href
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type of result.activityType
          console.log('Shared with activity type:', result.activityType);
        } else {
          // Shared
          console.log('Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
        console.log('Share dismissed');
      }
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Error', 'Failed to share poll');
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
        <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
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

      <TouchableOpacity
        style={styles.shareButton}
        onPress={handleShare}
      >
        <Share2 size={24} color="white" />
        <Text style={styles.shareButtonText}>Share Poll</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.background.primary,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#CCCCCC',
    marginBottom: 8,
  },
  author: {
    fontSize: 14,
    color: '#999999',
  },
  dateInfo: {
    backgroundColor: '#2A2A2A',
    padding: 8,
    borderRadius: 8,
    marginBottom: 16,
  },
  dateText: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dataContainer: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  dataItem: {
    marginBottom: 12,
  },
  dataLabel: {
    fontSize: 14,
    color: '#999999',
    marginBottom: 4,
  },
  dataValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#999999',
    fontSize: 16,
  },
  featuresContainer: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureLabel: {
    fontSize: 14,
    color: '#CCCCCC',
  },
  featureStatus: {
    fontSize: 14,
    color: '#4A90E2',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90E2',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  shareButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
}); 