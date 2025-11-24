import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { apiClient } from '@/api/client';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/contexts/MobileTranslationContext';

interface AnalyticsData {
  totalPolls: number;
  totalVotes: number;
  totalViews: number;
  averageEngagement: number;
  topPerformingPoll: {
    id: string;
    title: string;
    voteCount: number;
    viewCount: number;
  };
  recentActivity: {
    pollsCreated: number;
    votesReceived: number;
    commentsReceived: number;
  };
  monthlyStats: {
    month: string;
    polls: number;
    votes: number;
    views: number;
  }[];
}

export default function AnalyticsDashboardScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const navigation = useNavigation();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/analytics');
      setAnalytics(response.data);
      setError('');
    } catch (error: any) {
      console.error('Error fetching analytics:', error);
      setError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAnalytics();
    setRefreshing(false);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatPercentage = (num: number) => {
    return (num * 100).toFixed(1) + '%';
  };

  const StatCard = ({ title, value, icon, color, subtitle }: {
    title: string;
    value: string;
    icon: React.ReactNode;
    color: string;
    subtitle?: string;
  }) => (
    <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
          {icon}
        </View>
        <Text style={[styles.statTitle, { color: colors.text.secondary }]}>
          {title}
        </Text>
      </View>
      <Text style={[styles.statValue, { color: colors.text.primary }]}>
        {value}
      </Text>
      {subtitle && (
        <Text style={[styles.statSubtitle, { color: colors.text.secondary }]}>
          {subtitle}
        </Text>
      )}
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
          <Text style={[styles.title, { color: colors.text.primary }]}>Analytics</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={[styles.loadingText, { color: colors.text.primary }]}>
            Loading analytics...
          </Text>
        </View>
      </View>
    );
  }

  if (!analytics) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text.primary }]}>Analytics</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="bar-chart" size={64} color={colors.text.secondary} />
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
            No analytics available
          </Text>
          <Text style={[styles.emptyDescription, { color: colors.text.secondary }]}>
            Create some polls to see your analytics here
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
        <Text style={[styles.title, { color: colors.text.primary }]}>Analytics</Text>
        <View style={styles.placeholder} />
      </View>

      {error ? (
        <View style={[styles.errorContainer, { backgroundColor: colors.error + '20' }]}>
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      ) : null}

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }
      >
        {/* Overview Stats */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Overview
          </Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Polls"
              value={formatNumber(analytics.totalPolls)}
              icon={<Ionicons name="bar-chart" size={20} color="#3B82F6" />}
              color="#3B82F6"
            />
            <StatCard
              title="Total Votes"
              value={formatNumber(analytics.totalVotes)}
              icon={<Ionicons name="people" size={20} color="#10B981" />}
              color="#10B981"
            />
            <StatCard
              title="Total Views"
              value={formatNumber(analytics.totalViews)}
              icon={<Ionicons name="eye" size={20} color="#8B5CF6" />}
              color="#8B5CF6"
            />
            <StatCard
              title="Engagement Rate"
              value={formatPercentage(analytics.averageEngagement)}
              icon={<Ionicons name="trending-up" size={20} color="#F59E0B" />}
              color="#F59E0B"
              subtitle="Average engagement per poll"
            />
          </View>
        </View>

        {/* Top Performing Poll */}
        {analytics.topPerformingPoll && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
              Top Performing Poll
            </Text>
            <TouchableOpacity
              style={[styles.topPollCard, { backgroundColor: colors.background.secondary }]}
              onPress={() => navigation.navigate('PollDetail' as never, { pollNumber: analytics.topPerformingPoll.id } as never)}
            >
              <View style={styles.topPollHeader}>
                <Text style={[styles.topPollTitle, { color: colors.text.primary }]}>
                  {analytics.topPerformingPoll.title}
                </Text>
                <View style={[styles.topPollBadge, { backgroundColor: colors.brand.primary + '20' }]}>
                  <Text style={[styles.topPollBadgeText, { color: colors.brand.primary }]}>
                    Top
                  </Text>
                </View>
              </View>
              <View style={styles.topPollStats}>
                <View style={styles.topPollStat}>
                  <Ionicons name="people" size={16} color={colors.text.secondary} />
                  <Text style={[styles.topPollStatText, { color: colors.text.secondary }]}>
                    {formatNumber(analytics.topPerformingPoll.voteCount)} votes
                  </Text>
                </View>
                <View style={styles.topPollStat}>
                  <Ionicons name="eye" size={16} color={colors.text.secondary} />
                  <Text style={[styles.topPollStatText, { color: colors.text.secondary }]}>
                    {formatNumber(analytics.topPerformingPoll.viewCount)} views
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Recent Activity
          </Text>
          <View style={styles.activityGrid}>
            <View style={[styles.activityCard, { backgroundColor: colors.background.secondary }]}>
              <Ionicons name="bar-chart" size={24} color="#3B82F6" />
              <Text style={[styles.activityValue, { color: colors.text.primary }]}>
                {analytics.recentActivity.pollsCreated}
              </Text>
              <Text style={[styles.activityLabel, { color: colors.text.secondary }]}>
                Polls Created
              </Text>
            </View>
            <View style={[styles.activityCard, { backgroundColor: colors.background.secondary }]}>
              <Ionicons name="people" size={24} color="#10B981" />
              <Text style={[styles.activityValue, { color: colors.text.primary }]}>
                {formatNumber(analytics.recentActivity.votesReceived)}
              </Text>
              <Text style={[styles.activityLabel, { color: colors.text.secondary }]}>
                Votes Received
              </Text>
            </View>
            <View style={[styles.activityCard, { backgroundColor: colors.background.secondary }]}>
              <Ionicons name="share-social" size={24} color="#8B5CF6" />
              <Text style={[styles.activityValue, { color: colors.text.primary }]}>
                {analytics.recentActivity.commentsReceived}
              </Text>
              <Text style={[styles.activityLabel, { color: colors.text.secondary }]}>
                Comments
              </Text>
            </View>
          </View>
        </View>

        {/* Monthly Trends */}
        {analytics.monthlyStats.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
              Monthly Trends
            </Text>
            <View style={styles.trendsContainer}>
              {analytics.monthlyStats.slice(-3).map((stat, index) => (
                <View key={index} style={[styles.trendCard, { backgroundColor: colors.background.secondary }]}>
                  <Text style={[styles.trendMonth, { color: colors.text.primary }]}>
                    {stat.month}
                  </Text>
                  <View style={styles.trendStats}>
                    <View style={styles.trendStat}>
                      <Text style={[styles.trendValue, { color: colors.text.primary }]}>
                        {stat.polls}
                      </Text>
                      <Text style={[styles.trendLabel, { color: colors.text.secondary }]}>
                        Polls
                      </Text>
                    </View>
                    <View style={styles.trendStat}>
                      <Text style={[styles.trendValue, { color: colors.text.primary }]}>
                        {formatNumber(stat.votes)}
                      </Text>
                      <Text style={[styles.trendLabel, { color: colors.text.secondary }]}>
                        Votes
                      </Text>
                    </View>
                    <View style={styles.trendStat}>
                      <Text style={[styles.trendValue, { color: colors.text.primary }]}>
                        {formatNumber(stat.views)}
                      </Text>
                      <Text style={[styles.trendLabel, { color: colors.text.secondary }]}>
                        Views
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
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
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333333',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  statTitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statSubtitle: {
    fontSize: 10,
  },
  topPollCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333333',
  },
  topPollHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  topPollTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  topPollBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  topPollBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  topPollStats: {
    flexDirection: 'row',
  },
  topPollStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  topPollStatText: {
    fontSize: 12,
    marginLeft: 4,
  },
  activityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  activityCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#333333',
  },
  activityValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  activityLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  trendsContainer: {
    gap: 12,
  },
  trendCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333333',
  },
  trendMonth: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  trendStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trendStat: {
    alignItems: 'center',
    flex: 1,
  },
  trendValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  trendLabel: {
    fontSize: 12,
  },
});
