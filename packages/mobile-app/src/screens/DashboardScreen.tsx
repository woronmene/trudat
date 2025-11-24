import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { FEATURE_FLAGS } from '@trudat/shared';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/contexts/MobileTranslationContext';

export default function DashboardScreen() {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const { isFeatureEnabled, refreshFeatureFlags } = useFeatureFlags();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);
  const [pollCounts, setPollCounts] = useState({ draft: 0, live: 0, ended: 0, archived: 0 });
  const [userStats, setUserStats] = useState({ pollsCreated: 0, votesCast: 0, comments: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const isMarketplaceEnabledByAdmin = isFeatureEnabled(FEATURE_FLAGS.MARKETPLACE_ENABLED);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshFeatureFlags();
    await fetchDashboardData();
    setRefreshing(false);
  };

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch poll counts
      const pollsResponse = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/polls/my-polls`);
      if (pollsResponse.ok) {
        const pollsData = await pollsResponse.json();
        const counts = { draft: 0, live: 0, ended: 0, archived: 0 };
        pollsData.forEach((poll: any) => {
          if (counts[poll.status] !== undefined) counts[poll.status]++;
        });
        setPollCounts(counts);
        setUserStats(prev => ({ ...prev, pollsCreated: pollsData.length }));
      }

      // Fetch user stats (votes and comments)
      const statsResponse = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/user/stats`);
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setUserStats(prev => ({
          ...prev,
          votesCast: statsData.votesCast || 0,
          comments: statsData.comments || 0
        }));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchDashboardData();
    }
  }, [session]);

  const featureCards = [
    {
      id: 'marketplace',
      title: 'Marketplace',
      description: 'Buy and sell polls with other users',
      icon: ShoppingBag,
      color: '#10B981',
      enabled: isMarketplaceEnabledByAdmin,
      onPress: () => navigation.navigate('Marketplace' as never),
      badge: isMarketplaceEnabledByAdmin ? 'Available' : 'N/A',
      badgeColor: isMarketplaceEnabledByAdmin ? colors.success : colors.warning,
    },
    {
      id: 'analytics',
      title: 'Poll Analytics',
      description: 'View detailed insights and trends for your polls',
      icon: BarChart3,
      color: '#3B82F6',
      enabled: true,
      onPress: () => navigation.navigate('Analytics' as never),
      badge: 'Available',
      badgeColor: colors.success,
    },
    {
      id: 'community',
      title: 'Community',
      description: 'Connect with other users and share insights',
      icon: Users,
      color: '#8B5CF6',
      enabled: true,
      onPress: () => navigation.navigate('Community' as never),
      badge: 'Available',
      badgeColor: colors.success,
    },
  ];

  // User level info (matching web dashboard)
  const getUserLevelInfo = () => {
    const userLevel = session?.user?.userLevel || 'BRONZE';
    const levelInfo = {
      BRONZE: { name: 'Bronze', color: '#CD7F32', features: ['Basic features', '1 poll limit'] },
      SILVER: { name: 'Silver', color: '#C0C0C0', features: ['Geo data access', 'Extended analytics', '3 poll limit'] },
      GOLD: { name: 'Gold', color: '#FFD700', features: ['Sharing capabilities', 'Advanced analytics', 'Priority support', '10 poll limit'] },
      PLATINUM: { name: 'Platinum', color: '#E5E4E2', features: ['Admin features', 'Unlimited access', 'Dedicated support', '30 poll limit'] }
    };
    return levelInfo[userLevel.toUpperCase() as keyof typeof levelInfo] || levelInfo.BRONZE;
  };

  const levelInfo = getUserLevelInfo();

  const dashboardItems = [
    {
      id: 'create-poll',
      title: t('navigation.createPoll'),
      description: t('dashboard.quickActions.createPollDescription', { defaultValue: 'Create a new poll to gather insights' }),
      icon: 'add-circle',
      onPress: () => navigation.navigate('CreatePoll' as never),
      show: true,
      color: colors.brand.primary
    },
    {
      id: 'manage-polls',
      title: t('dashboard.managePolls.title', { defaultValue: 'Manage Polls' }),
      description: t('dashboard.managePolls.description', { defaultValue: 'View and manage your polls' }),
      icon: 'settings',
      onPress: () => navigation.navigate('ManagePolls' as never),
      show: true,
      color: colors.success
    },
    {
      id: 'bookmarks',
      title: t('navigation.bookmarks'),
      description: t('dashboard.bookmarks.description', { defaultValue: 'View your saved polls and bookmarks' }),
      icon: 'bookmark',
      onPress: () => navigation.navigate('Bookmarks' as never),
      show: true,
      color: colors.warning
    },
    {
      id: 'vote-history',
      title: t('dashboard.voteHistory.title', { defaultValue: 'Vote History' }),
      description: t('dashboard.voteHistory.description', { defaultValue: 'Track your voting activity and history' }),
      icon: 'time',
      onPress: () => navigation.navigate('VoteHistory' as never),
      show: true,
      color: colors.info
    },
    {
      id: 'analytics',
      title: t('dashboard.analytics.title', { defaultValue: 'Analytics' }),
      description: t('dashboard.analytics.description', { defaultValue: 'View detailed insights and trends' }),
      icon: 'bar-chart',
      onPress: () => navigation.navigate('AnalyticsDashboard' as never),
      show: ['SILVER', 'GOLD', 'PLATINUM'].includes(session?.user?.userLevel || 'BRONZE'),
      color: colors.brand.secondary
    },
    {
      id: 'notifications',
      title: t('navigation.notifications'),
      description: t('dashboard.notifications.description', { defaultValue: 'View your notifications' }),
      icon: 'notifications',
      onPress: () => navigation.navigate('Notifications' as never),
      show: true,
      color: colors.brand.primary
    }
  ];

  const quickActions = [
    {
      id: 'create-poll',
      title: 'Create Poll',
      icon: 'add-circle',
      onPress: () => navigation.navigate('CreatePoll' as never),
    },
    {
      id: 'scan-qr',
      title: 'Scan QR',
      icon: 'qr-code',
      onPress: () => navigation.navigate('Scanner' as never),
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: 'settings',
      onPress: () => navigation.navigate('Settings' as never),
    },
    {
      id: 'profile',
      title: 'Profile',
      icon: 'person',
      onPress: () => navigation.navigate('Profile' as never),
    },
  ];

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.welcomeText, { color: colors.text.secondary }]}>
          Welcome back,
        </Text>
        <Text style={[styles.userName, { color: colors.text.primary }]}>
          {session?.user?.username || 'User'}
        </Text>
        
        {/* User Level Badge */}
        <View style={[styles.levelBadge, { backgroundColor: levelInfo.color + '20', borderColor: levelInfo.color }]}>
          <Ionicons name="star" size={16} color={levelInfo.color} />
          <Text style={[styles.levelText, { color: levelInfo.color }]}>
            {levelInfo.name} Member
          </Text>
        </View>
      </View>

      {/* Main Dashboard Items */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Dashboard
        </Text>
        <View style={styles.cardsGrid}>
          {dashboardItems.filter(item => item.show).map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.dashboardCard,
                { backgroundColor: colors.background.secondary }
              ]}
              onPress={item.onPress}
            >
              <View style={[styles.cardIcon, { backgroundColor: item.color + '20' }]}>
                <Ionicons name={item.icon as any} size={24} color={item.color} />
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                  {item.title}
                </Text>
                <Text style={[styles.cardDescription, { color: colors.text.secondary }]}>
                  {item.description}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Feature Cards */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Features
        </Text>
        <View style={styles.cardsGrid}>
          {featureCards.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.featureCard,
                { 
                  backgroundColor: colors.background.secondary,
                  opacity: card.enabled ? 1 : 0.6,
                },
              ]}
              onPress={card.enabled ? card.onPress : undefined}
              disabled={!card.enabled}
            >
              <View style={[styles.cardIcon, { backgroundColor: card.color + '20' }]}>
                <card.icon size={24} color={card.color} />
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                  {card.title}
                </Text>
                <Text style={[styles.cardDescription, { color: colors.text.secondary }]}>
                  {card.description}
                </Text>
              </View>
              <View style={[styles.cardBadge, { backgroundColor: card.badgeColor + '20' }]}>
                <Text style={[styles.badgeText, { color: card.badgeColor }]}>
                  {card.badge}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Quick Actions
        </Text>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={[
                styles.quickActionCard,
                { backgroundColor: colors.background.tertiary }
              ]}
              onPress={action.onPress}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.primary + '20' }]}>
                <action.icon size={20} color={colors.primary} />
              </View>
              <Text style={[styles.actionTitle, { color: colors.text.primary }]}>
                {action.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Poll Status Overview */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Your Polls
        </Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.statNumber, { color: colors.warning }]}>{pollCounts.draft}</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Draft</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.statNumber, { color: colors.success }]}>{pollCounts.live}</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Live</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.statNumber, { color: colors.info }]}>{pollCounts.ended}</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Ended</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.statNumber, { color: colors.text.tertiary }]}>{pollCounts.archived}</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Archived</Text>
          </View>
        </View>
      </View>

      {/* Stats Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Your Activity
        </Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>{userStats.pollsCreated}</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Polls Created</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>{userStats.votesCast}</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Votes Cast</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>{userStats.comments}</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Comments</Text>
          </View>
        </View>
      </View>

      {/* Feature Notifications */}
      {!isMarketplaceEnabledByAdmin && (
        <View style={styles.section}>
          <View style={[styles.notificationCard, { backgroundColor: colors.warning + '20' }]}>
            <Ionicons name="notifications" size={20} color={colors.warning} />
            <View style={styles.notificationContent}>
              <Text style={[styles.notificationTitle, { color: colors.warning }]}>
                New Features Coming Soon
              </Text>
              <Text style={[styles.notificationText, { color: colors.text.secondary }]}>
                Marketplace feature is not available. Stay tuned for updates!
              </Text>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 40,
  },
  welcomeText: {
    fontSize: 16,
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 8,
    gap: 4,
  },
  levelText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    padding: 20,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  cardsGrid: {
    gap: 12,
  },
  dashboardCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 18,
  },
  cardBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionCard: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
  },
  notificationContent: {
    flex: 1,
    marginLeft: 12,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  notificationText: {
    fontSize: 14,
    lineHeight: 18,
  },
}); 