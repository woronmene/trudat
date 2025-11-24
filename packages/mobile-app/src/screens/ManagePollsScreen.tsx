import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { apiClient } from '@/api/client';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/contexts/MobileTranslationContext';

interface Poll {
  id: string;
  secureHash: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  endDate: string;
  voteCount: number;
  commentCount: number;
  isAnonymous: boolean;
  options: Array<{
    id: string;
    text: string;
    color: string;
  }>;
}

export default function ManagePollsScreen() {
  const { colors, currentTheme } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const navigation = useNavigation();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchPolls();
  }, []);

  const fetchPolls = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/polls/my-polls');
      setPolls(response.data);
      setError('');
    } catch (error: any) {
      console.error('Error fetching polls:', error);
      setError('Failed to load polls');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPolls();
    setRefreshing(false);
  };

  const handleEditPoll = (poll: Poll) => {
    navigation.navigate('EditPoll' as never, { pollNumber: poll.secureHash } as never);
  };

  const handleViewPoll = (poll: Poll) => {
    navigation.navigate('PollDetail' as never, { pollNumber: poll.secureHash } as never);
  };

  const handleViewAnalytics = (poll: Poll) => {
    navigation.navigate('PollAnalytics' as never, { pollId: poll.secureHash } as never);
  };

  const handleDeletePoll = (poll: Poll) => {
    Alert.alert(
      'Delete Poll',
      `Are you sure you want to delete "${poll.title}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.delete(`/api/polls/${poll.secureHash}`);
              Alert.alert('Success', 'Poll deleted successfully');
              fetchPolls(); // Refresh the list
            } catch (error: any) {
              console.error('Error deleting poll:', error);
              Alert.alert('Error', 'Failed to delete poll');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return '#10B981';
      case 'draft':
        return '#F59E0B';
      case 'ended':
        return '#EF4444';
      default:
        return colors.text.secondary;
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const isPollEnded = (endDate: string) => {
    return new Date(endDate) < new Date();
  };

  const renderPollItem = ({ item: poll }: { item: Poll }) => (
    <View style={[styles.pollCard, { backgroundColor: colors.background.secondary }]}>
      <View style={styles.pollHeader}>
        <View style={styles.pollTitleContainer}>
          <Text style={[styles.pollTitle, { color: colors.text.primary }]} numberOfLines={2}>
            {poll.title}
          </Text>
          {poll.isAnonymous && (
            <View style={[styles.anonymousBadge, { 
              backgroundColor: colors.brand.primary + '20',
              borderWidth: 1,
              borderColor: currentTheme === 'dark' ? '#ffffff' : colors.brand.primary
            }]}>
              <Text style={[styles.anonymousText, { 
                color: currentTheme === 'dark' ? '#ffffff' : colors.brand.primary
              }]}>
                Anonymous
              </Text>
            </View>
          )}
        </View>
        <View style={[styles.statusBadge, { 
          backgroundColor: getStatusColor(poll.status) + '20',
          borderWidth: 1,
          borderColor: currentTheme === 'dark' ? '#ffffff' : getStatusColor(poll.status)
        }]}>
          <Text style={[styles.statusText, { 
            color: currentTheme === 'dark' ? '#ffffff' : getStatusColor(poll.status)
          }]}>
            {getStatusText(poll.status)}
          </Text>
        </View>
      </View>

      {poll.description && (
        <Text style={[styles.pollDescription, { color: colors.text.secondary }]} numberOfLines={2}>
          {poll.description}
        </Text>
      )}

      <View style={styles.pollStats}>
        <View style={styles.statItem}>
          <Ionicons name="people" size={16} color={colors.text.secondary} />
          <Text style={[styles.statText, { color: colors.text.secondary }]}>
            {poll.voteCount} votes
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="calendar" size={16} color={colors.text.secondary} />
          <Text style={[styles.statText, { color: colors.text.secondary }]}>
            Ends {formatDate(poll.endDate)}
          </Text>
        </View>
      </View>

      <View style={styles.pollActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
          onPress={() => handleViewPoll(poll)}
        >
          <Ionicons name="eye" size={16} color={colors.text.inverse} />
          <Text style={[styles.actionButtonText, { color: colors.text.inverse }]}>
            View
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.ui.border }]}
          onPress={() => handleEditPoll(poll)}
          disabled={isPollEnded(poll.endDate)}
        >
          <Ionicons name="create" size={16} color={colors.text.primary} />
          <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>
            Edit
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.ui.border }]}
          onPress={() => handleViewAnalytics(poll)}
        >
          <Ionicons name="bar-chart" size={16} color={colors.text.primary} />
          <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>
            Analytics
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.error + '20' }]}
          onPress={() => handleDeletePoll(poll)}
        >
          <Ionicons name="trash" size={16} color={colors.error} />
          <Text style={[styles.actionButtonText, { color: colors.error }]}>
            Delete
          </Text>
        </TouchableOpacity>
      </View>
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
          <Text style={[styles.title, { color: colors.text.primary }]}>Manage Polls</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={[styles.loadingText, { color: colors.text.primary }]}>
            Loading your polls...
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
        <Text style={[styles.title, { color: colors.text.primary }]}>Manage Polls</Text>
        <View style={styles.placeholder} />
      </View>

      {error ? (
        <View style={[styles.errorContainer, { backgroundColor: colors.error + '20' }]}>
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      ) : null}

      {polls.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
            No polls yet
          </Text>
          <Text style={[styles.emptyDescription, { color: colors.text.secondary }]}>
            Create your first poll to get started
          </Text>
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: colors.brand.primary }]}
            onPress={() => navigation.navigate('CreatePoll' as never)}
          >
            <Text style={[styles.createButtonText, { color: colors.text.inverse }]}>
              Create Poll
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={polls}
          renderItem={renderPollItem}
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
    marginBottom: 24,
  },
  createButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  pollCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333333',
  },
  pollHeader: {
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
  pollStats: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 12,
    marginLeft: 4,
  },
  pollActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    marginHorizontal: 2,
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
});
