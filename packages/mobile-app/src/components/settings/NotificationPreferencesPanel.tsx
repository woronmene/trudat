import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { Ionicons } from '@expo/vector-icons';
import { Switch } from 'react-native-paper';

interface NotificationPreferences {
  pollReactions: boolean;
  pollComments: boolean;
  pollShares: boolean;
  pollUpdates: boolean;
  pollTrends: boolean;
  adApprovals: boolean;
  adRejections: boolean;
  subscriptionUpdates: boolean;
  marketplaceNotifications: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
}

interface NotificationPreferencesPanelProps {
  embedded?: boolean;
}

export default function NotificationPreferencesPanel({ embedded = false }: NotificationPreferencesPanelProps) {
  const { data: session } = useSession();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      const response = await fetch('/api/notifications/preferences');
      if (!response.ok) throw new Error(t('notifications.error.loadFailed') || 'Failed to fetch preferences');
      const data = await response.json();
      setPreferences(data);
    } catch (error) {
      Alert.alert(
        t('notifications.error.loadFailed') || 'Error',
        t('notifications.error.loadFailed') || 'Failed to load notification preferences'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreference = async (key: keyof NotificationPreferences, value: boolean) => {
    if (!preferences) return;

    try {
      const response = await fetch('/api/notifications/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          [key]: value,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update preference');
      }

      setPreferences(prev => prev ? { ...prev, [key]: value } : null);
    } catch (error) {
      Alert.alert(
        t('notifications.error.updateFailed') || 'Error',
        t('notifications.error.updateFailed') || 'Failed to update notification preference'
      );
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
          {t('common.loading')}
        </Text>
      </View>
    );
  }

  if (!preferences) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          {t('notifications.error.loadFailed') || 'Failed to load preferences'}
        </Text>
      </View>
    );
  }

  const notificationSections = [
    {
      title: t('settings.pollNotificationsTitle') || 'Poll Notifications',
      items: [
        {
          key: 'pollReactions' as keyof NotificationPreferences,
          label: t('settings.pollReactions') || 'Poll Reactions',
          icon: 'thumbs-up' as const,
          description: t('settings.pollReactionsDescription') || 'Get notified when someone reacts to your polls'
        },
        {
          key: 'pollComments' as keyof NotificationPreferences,
          label: t('settings.pollComments') || 'Poll Comments',
          icon: 'chatbubble' as const,
          description: t('settings.pollCommentsDescription') || 'Get notified when someone comments on your polls'
        },
        {
          key: 'pollShares' as keyof NotificationPreferences,
          label: t('settings.pollShares') || 'Poll Shares',
          icon: 'share' as const,
          description: t('settings.pollSharesDescription') || 'Get notified when someone shares your polls'
        },
        {
          key: 'pollUpdates' as keyof NotificationPreferences,
          label: t('settings.pollUpdates') || 'Poll Updates',
          icon: 'refresh' as const,
          description: t('settings.pollUpdatesDescription') || 'Get notified about poll status changes'
        },
        {
          key: 'pollTrends' as keyof NotificationPreferences,
          label: t('settings.pollTrends') || 'Poll Trends',
          icon: 'trending-up' as const,
          description: t('settings.pollTrendsDescription') || 'Get notified when your polls are trending'
        }
      ]
    },
    {
      title: t('settings.marketplaceNotifications') || 'Marketplace',
      items: [
        {
          key: 'marketplaceNotifications' as keyof NotificationPreferences,
          label: t('settings.marketplaceNotifications') || 'Marketplace Notifications',
          icon: 'storefront' as const,
          description: t('settings.marketplaceNotificationsDescription') || 'Get notified about marketplace activities'
        }
      ]
    },
    {
      title: t('settings.deliveryMethods') || 'Delivery Methods',
      items: [
        {
          key: 'emailNotifications' as keyof NotificationPreferences,
          label: t('settings.emailNotifications') || 'Email Notifications',
          icon: 'mail' as const,
          description: t('settings.emailNotificationsDescription') || 'Receive notifications via email'
        },
        {
          key: 'pushNotifications' as keyof NotificationPreferences,
          label: t('settings.pushNotifications') || 'Push Notifications',
          icon: 'notifications' as const,
          description: t('settings.pushNotificationsDescription') || 'Receive push notifications on your device'
        },
        {
          key: 'inAppNotifications' as keyof NotificationPreferences,
          label: t('settings.inAppNotifications') || 'In-App Notifications',
          icon: 'notifications-circle' as const,
          description: t('settings.inAppNotificationsDescription') || 'Show notifications within the app'
        }
      ]
    }
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {notificationSections.map((section, sectionIndex) => (
        <View key={sectionIndex} style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            {section.title}
          </Text>
          
          {section.items.map((item, itemIndex) => (
            <View key={item.key} style={styles.preferenceItem}>
              <View style={styles.preferenceInfo}>
                <View style={styles.preferenceHeader}>
                  <Ionicons 
                    name={item.icon} 
                    size={20} 
                    color={colors.text.primary} 
                    style={styles.preferenceIcon}
                  />
                  <Text style={[styles.preferenceLabel, { color: colors.text.primary }]}>
                    {item.label}
                  </Text>
                </View>
                <Text style={[styles.preferenceDescription, { color: colors.text.secondary }]}>
                  {item.description}
                </Text>
              </View>
              
              <Switch
                value={preferences[item.key]}
                onValueChange={(value) => updatePreference(item.key, value)}
                color={colors.brand.primary}
                style={styles.switch}
              />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  preferenceInfo: {
    flex: 1,
    marginRight: 16,
  },
  preferenceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  preferenceIcon: {
    marginRight: 12,
  },
  preferenceLabel: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  preferenceDescription: {
    fontSize: 14,
    lineHeight: 18,
    marginLeft: 32,
  },
  switch: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
  },
});
