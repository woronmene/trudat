import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import SubscriptionUpgrade from '@/components/SubscriptionUpgrade';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'SubscriptionManagement'>;

interface UsageStats {
  polls: {
    total: number;
    limit: number;
  };
  features: {
    analytics: boolean;
    apiAccess: boolean;
    prioritySupport: boolean;
  };
}

export default function SubscriptionManagementScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const navigation = useNavigation<NavigationProp>();
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  const userLevel = session?.user?.userLevel?.toLowerCase() || 'silver';

  useEffect(() => {
    fetchUsageStats();
  }, []);

  const fetchUsageStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/subscription/usage');
      if (response.ok) {
        const data = await response.json();
        setUsageStats(data);
      }
    } catch (error) {
      console.error('Error fetching usage stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = () => {
    navigation.navigate('SubscriptionCompare');
  };

  const handleDowngrade = () => {
    Alert.alert(
      'Downgrade Subscription',
      'Are you sure you want to downgrade your subscription? You will lose access to premium features.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Downgrade', style: 'destructive', onPress: () => {
          // Handle downgrade logic
          console.log('Downgrade subscription');
        }}
      ]
    );
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Subscription',
      'Are you sure you want to cancel your subscription? You will lose access to all premium features.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Cancel Subscription', style: 'destructive', onPress: () => {
          // Handle cancellation logic
          console.log('Cancel subscription');
        }}
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.loadingText, { color: colors.text.primary }]}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text.primary }]}>Subscription Management</Text>
        
        {/* Current Plan */}
        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Current Plan</Text>
          <Text style={[styles.planName, { color: colors.text.primary }]}>
            {userLevel.charAt(0).toUpperCase() + userLevel.slice(1)}
          </Text>
        </View>

        {/* Usage Stats */}
        {usageStats && (
          <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Usage</Text>
            
            <View style={styles.usageItem}>
              <Text style={[styles.usageLabel, { color: colors.text.primary }]}>Polls Created</Text>
              <Text style={[styles.usageValue, { color: colors.text.secondary }]}>
                {usageStats.polls.total} / {usageStats.polls.limit}
              </Text>
            </View>

            <View style={styles.usageItem}>
              <Text style={[styles.usageLabel, { color: colors.text.primary }]}>Analytics</Text>
              <Text style={[styles.featureStatus, { color: usageStats.features.analytics ? colors.text.secondary : colors.text.secondary }]}>
                {usageStats.features.analytics ? 'Available' : 'Not Available'}
              </Text>
            </View>

            <View style={styles.usageItem}>
              <Text style={[styles.usageLabel, { color: colors.text.primary }]}>API Access</Text>
              <Text style={[styles.featureStatus, { color: usageStats.features.apiAccess ? colors.text.secondary : colors.text.secondary }]}>
                {usageStats.features.apiAccess ? 'Available' : 'Not Available'}
              </Text>
            </View>

            <View style={styles.usageItem}>
              <Text style={[styles.usageLabel, { color: colors.text.primary }]}>Priority Support</Text>
              <Text style={[styles.featureStatus, { color: usageStats.features.prioritySupport ? colors.text.secondary : colors.text.secondary }]}>
                {usageStats.features.prioritySupport ? 'Available' : 'Not Available'}
              </Text>
            </View>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionsContainer}>
          <SubscriptionUpgrade
            currentTier={userLevel}
            onUpgradeSuccess={() => {
              // Refresh the screen to show updated subscription
              fetchUsageStats();
            }}
          />

          {userLevel !== 'bronze' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.text.secondary }]}
              onPress={handleDowngrade}
            >
              <BarChartIcon size={20} color={colors.text.primary} />
              <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>
                Downgrade Plan
              </Text>
            </TouchableOpacity>
          )}

          {userLevel !== 'bronze' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.text.secondary }]}
              onPress={handleCancel}
            >
              <Ionicons name="alert-circle" size={20} color={colors.text.primary} />
              <Text style={[styles.actionButtonText, { color: colors.text.primary }]}>
                Cancel Subscription
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  planName: {
    fontSize: 20,
    fontWeight: '600',
  },
  usageItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  usageLabel: {
    fontSize: 16,
  },
  usageValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  featureStatus: {
    fontSize: 16,
    fontWeight: '600',
  },
  actionsContainer: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
}); 