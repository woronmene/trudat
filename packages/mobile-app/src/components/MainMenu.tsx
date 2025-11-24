import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { FEATURE_FLAGS } from '@trudat/shared';
import { useSession } from '@/hooks/useSession';

export default function MainMenu() {
  const { colors } = useTheme();
  const { isFeatureEnabled } = useFeatureFlags();
  const navigation = useNavigation();
  const { session } = useSession();
  const [unreadCount, setUnreadCount] = useState(0);
  
  const isMarketplaceEnabledByAdmin = isFeatureEnabled(FEATURE_FLAGS.MARKETPLACE_ENABLED);
  const isAdsEnabled = true; // Show menu; approval workflow handles visibility of user ads

  useEffect(() => {
    if (session?.user) {
      fetchUnreadCount();
      // Set up smart polling for unread notifications
      // Mobile users are considered active, so poll every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [session]);

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch('/api/notifications/unread-count', {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.success) {
        setUnreadCount(data.count);
      }
    } catch (error) {
      console.error('Failed to fetch unread notifications count:', error);
      // Don't update count on error to avoid showing incorrect data
    }
  };

  return (
    <View style={styles.container}>

      {/* Notifications */}
      {session?.user && (
        <TouchableOpacity
          style={[styles.menuItem, { backgroundColor: colors.background.secondary }]}
          onPress={() => navigation.navigate('Notifications' as never)}
        >
          <View style={[styles.menuIcon, { backgroundColor: colors.primary }]}>
            <Ionicons name="notifications" size={20} color="#fff" />
            {unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.menuContent}>
            <Text style={[styles.menuTitle, { color: colors.text.primary }]}>
              Notifications
            </Text>
            <Text style={[styles.menuDescription, { color: colors.text.secondary }]}>
              {unreadCount > 0 ? `${unreadCount} unread message${unreadCount > 1 ? 's' : ''}` : 'No new messages'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
      )}

      {/* Marketplace */}
      <TouchableOpacity
        style={[styles.menuItem, { backgroundColor: colors.background.secondary }]}
        onPress={() => navigation.navigate('Marketplace' as never)}
      >
        <View style={[styles.menuIcon, { backgroundColor: isMarketplaceEnabledByAdmin ? colors.primary : colors.text.secondary }]}>
          <Ionicons name="bag" size={20} color="#fff" />
        </View>
        <View style={styles.menuContent}>
          <Text style={[styles.menuTitle, { color: colors.text.primary }]}>
            Marketplace
          </Text>
                            <Text style={[styles.menuDescription, { color: colors.text.secondary }]}>
                    {isMarketplaceEnabledByAdmin 
                      ? 'Buy and sell polls'
                      : 'Feature not available'
                    }
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
      </TouchableOpacity>

      {/* Advertise */}
      <TouchableOpacity
        style={[styles.menuItem, { backgroundColor: colors.background.secondary }]}
        onPress={() => navigation.navigate('Advertise' as never)}
      >
        <View style={[styles.menuIcon, { backgroundColor: isAdsEnabled ? colors.primary : colors.text.secondary }]}>
          <Ionicons name="megaphone" size={20} color="#fff" />
        </View>
        <View style={styles.menuContent}>
          <Text style={[styles.menuTitle, { color: colors.text.primary }]}>Advertise</Text>
          <Text style={[styles.menuDescription, { color: colors.text.secondary }]}>Buy & manage ads on TruDat</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.text.secondary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 14,
    lineHeight: 18,
  },
}); 