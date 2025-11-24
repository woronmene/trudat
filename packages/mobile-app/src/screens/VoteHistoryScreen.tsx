import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { apiClient } from '@/api/client';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

interface VoteHistoryItem {
  id: string;
  pollNumber: string;
  pollTitle: string;
  pollDescription: string;
  votedOption: {
    text: string;
    color: string;
  };
  votedAt: string;
  pollEndDate: string;
  totalVotes: number;
  location: {
    latitude: number;
    longitude: number;
    city?: string;
    country?: string;
  };
  isAnonymous: boolean;
}

export default function VoteHistoryScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [voteHistory, setVoteHistory] = useState<VoteHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchVoteHistory();
  }, []);

  const fetchVoteHistory = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/user/vote-history');
      const items = response.data?.items || [];
      const mapped = items.map((it: any) => ({
        id: it.id,
        pollNumber: it.pollNumber,
        pollTitle: it.pollTitle,
        pollDescription: '',
        votedOption: { text: it.optionText, color: colors.brand.primary },
        votedAt: it.createdAt,
        pollEndDate: new Date().toISOString(),
        totalVotes: 0,
        location: { latitude: 0, longitude: 0 },
        isAnonymous: false,
      }));
      setVoteHistory(mapped);
      setError('');
    } catch (error: any) {
      console.error('Error fetching vote history:', error);
      setError(t('voteHistory.loading'));
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchVoteHistory();
    setRefreshing(false);
  };

  const handleViewPoll = (pollNumber: string) => {
    navigation.navigate('PollDetail' as never, { pollNumber } as never);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getLocationText = (location: VoteHistoryItem['location']) => {
    if (location.city && location.country) {
      return `${location.city}, ${location.country}`;
    } else if (location.city) {
      return location.city;
    } else if (location.country) {
      return location.country;
    } else {
      return 'Location unavailable';
    }
  };

  const isPollEnded = (endDate: string) => {
    return new Date(endDate) < new Date();
  };

  const renderVoteItem = ({ item: vote }: { item: VoteHistoryItem }) => (
    <View style={[styles.voteCard, { backgroundColor: colors.background.secondary }]}>
      <View style={styles.voteHeader}>
        <View style={styles.pollTitleContainer}>
          <Text style={[styles.pollTitle, { color: colors.text.primary }]} numberOfLines={2}>
            {vote.pollTitle}
          </Text>
          {vote.isAnonymous && (
            <View style={[styles.anonymousBadge, { backgroundColor: colors.brand.primary + '20' }]}>
              <Text style={[styles.anonymousText, { color: colors.brand.primary }]}>
                Anonymous
              </Text>
            </View>
          )}
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: isPollEnded(vote.pollEndDate) ? '#EF444420' : '#10B98120' }
        ]}>
          <Text style={[
            styles.statusText,
            { color: isPollEnded(vote.pollEndDate) ? '#EF4444' : '#10B981' }
          ]}>
            {isPollEnded(vote.pollEndDate) ? 'Ended' : 'Active'}
          </Text>
        </View>
      </View>

      {vote.pollDescription && (
        <Text style={[styles.pollDescription, { color: colors.text.secondary }]} numberOfLines={2}>
          {vote.pollDescription}
        </Text>
      )}

      <View style={styles.voteInfo}>
        <View style={styles.voteOption}>
          <View
            style={[
              styles.optionColor,
              { backgroundColor: vote.votedOption.color }
            ]}
          />
          <Text style={[styles.voteOptionText, { color: colors.text.primary }]}>
            {t('voteHistory.yourVote')}: {vote.votedOption.text}
          </Text>
        </View>
      </View>

      <View style={styles.voteStats}>
        <View style={styles.statItem}>
          <Ionicons name="people" size={16} color={colors.text.secondary} />
          <Text style={[styles.statText, { color: colors.text.secondary }]}>
            {vote.totalVotes} {t('voteHistory.totalVotes')}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="calendar" size={16} color={colors.text.secondary} />
          <Text style={[styles.statText, { color: colors.text.secondary }]}>
            {t('voteHistory.votedAt', { date: formatDate(vote.votedAt), time: formatTime(vote.votedAt) })}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="location" size={16} color={colors.text.secondary} />
          <Text style={[styles.statText, { color: colors.text.secondary }]}>
            {t('voteHistory.locationUnavailable')}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.viewButton, { backgroundColor: colors.brand.primary }]}
        onPress={() => handleViewPoll(vote.pollNumber)}
      >
        <Ionicons name="eye" size={16} color={colors.text.inverse} />
        <Text style={[styles.viewButtonText, { color: colors.text.inverse }]}>
          {t('voteHistory.viewPoll')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text.primary }]}>{t('voteHistory.title')}</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={[styles.loadingText, { color: colors.text.primary }]}>
            {t('voteHistory.loading')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text.primary }]}>{t('voteHistory.title')}</Text>
        <View style={styles.placeholder} />
      </View>

      {error ? (
        <View style={[styles.errorContainer, { backgroundColor: colors.error + '20' }]}>
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      ) : null}

      {voteHistory.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
            {t('voteHistory.empty')}
          </Text>
          <Text style={[styles.emptyDescription, { color: colors.text.secondary }]}>
            {t('forums.recentlyArchived.description')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={voteHistory}
          renderItem={renderVoteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.brand.primary]}
              tintColor={colors.brand.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    margin: 16,
    padding: 12,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
  },
  voteCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333333',
  },
  voteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  pollTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  pollTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  anonymousBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  anonymousText: {
    fontSize: 10,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pollDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  voteInfo: {
    marginBottom: 12,
  },
  voteOption: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  voteOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  voteStats: {
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statText: {
    fontSize: 12,
    marginLeft: 4,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
});
