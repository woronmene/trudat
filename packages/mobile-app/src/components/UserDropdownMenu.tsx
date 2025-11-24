import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { FEATURE_FLAGS } from '@trudat/shared';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

interface UserDropdownMenuProps {
  visible: boolean;
  onClose: () => void;
  anchorPosition?: { x: number; y: number };
}

export default function UserDropdownMenu({ 
  visible, 
  onClose, 
  anchorPosition 
}: UserDropdownMenuProps) {
  const { colors } = useTheme();
  const { data: session, signOut } = useSession();
  const { isFeatureEnabled } = useFeatureFlags();
  const navigation = useNavigation();
  const [isExpanded, setIsExpanded] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const isMarketplaceEnabledByAdmin = isFeatureEnabled(FEATURE_FLAGS.MARKETPLACE_ENABLED);

  useEffect(() => {
    if (visible) {
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  const handleMenuItemPress = (action: () => void) => {
    onClose();
    setTimeout(action, 200);
  };

  const menuItems = [
    {
      id: 'profile',
      title: 'Profile',
      icon: User,
      onPress: () => navigation.navigate('Profile' as never),
      enabled: true,
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: Settings,
      onPress: () => navigation.navigate('Settings' as never),
      enabled: true,
    },
    {
      id: 'marketplace',
      title: 'Marketplace',
      icon: ShoppingBag,
      onPress: () => navigation.navigate('Marketplace' as never),
      enabled: isMarketplaceEnabledByAdmin,
      badge: isMarketplaceEnabledByAdmin ? 'Available' : 'N/A',
    },
  ];

  const handleSignOut = () => {
    signOut();
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <Animated.View
          style={[
            styles.dropdown,
            {
              backgroundColor: colors.background.secondary,
              borderColor: colors.ui.border,
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  }),
                },
              ],
              opacity: slideAnim,
            },
          ]}
        >
          {/* User Info Header */}
          <View style={[styles.userHeader, { borderBottomColor: colors.ui.border }]}>
            <View style={[styles.userAvatar, { backgroundColor: colors.primary }]}>
              <Ionicons name="person" size={20} color="#fff" />
            </View>
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.text.primary }]}>
                {session?.user?.username || 'User'}
              </Text>
              <Text style={[styles.userEmail, { color: colors.text.secondary }]}>
                {session?.user?.email || ''}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setIsExpanded(!isExpanded)}
              style={styles.expandButton}
            >
              {isExpanded ? (
                <Ionicons name="chevron-up" size={16} color={colors.text.secondary} />
              ) : (
                <Ionicons name="chevron-down" size={16} color={colors.text.secondary} />
              )}
            </TouchableOpacity>
          </View>

          {/* Menu Items */}
          <View style={styles.menuItems}>
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.menuItem,
                  { 
                    opacity: item.enabled ? 1 : 0.6,
                    borderBottomColor: colors.ui.border,
                  },
                ]}
                onPress={item.enabled ? () => handleMenuItemPress(item.onPress) : undefined}
                disabled={!item.enabled}
              >
                <View style={styles.menuItemContent}>
                  <View style={[styles.menuIcon, { backgroundColor: colors.primary + '20' }]}>
                    <item.icon size={18} color={item.enabled ? colors.primary : colors.text.secondary} />
                  </View>
                  <View style={styles.menuText}>
                    <Text style={[styles.menuTitle, { color: colors.text.primary }]}>
                      {item.title}
                    </Text>
                    {item.badge && (
                      <Text style={[styles.menuBadge, { color: colors.text.secondary }]}>
                        {item.badge}
                      </Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Sign Out Button */}
          <TouchableOpacity
            style={[styles.signOutButton, { borderTopColor: colors.ui.border }]}
            onPress={handleSignOut}
          >
            <Ionicons name="log-out" size={18} color={colors.error} />
            <Text style={[styles.signOutText, { color: colors.error }]}>
              Sign Out
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 100,
    paddingRight: 20,
  },
  dropdown: {
    width: 280,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
  },
  expandButton: {
    padding: 4,
  },
  menuItems: {
    paddingVertical: 8,
  },
  menuItem: {
    borderBottomWidth: 1,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuText: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  menuBadge: {
    fontSize: 12,
    marginTop: 2,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
  },
}); 