import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { Switch } from 'react-native-paper';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { FEATURE_FLAGS } from '@trudat/shared';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from '@/hooks/useSession';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import NotificationPreferencesPanel from '../components/settings/NotificationPreferencesPanel';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

export default function SettingsScreen() {
  const { colors, currentTheme, setTheme } = useTheme();
  const { data: session, signOut } = useSession();
  const { t } = useTranslation();
  const { isFeatureEnabled } = useFeatureFlags();
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState<'general' | 'subscription' | 'notifications' | 'help'>('general');
  const userLevel = session?.user?.userLevel || 'bronze';
  const subscriptionStatus = {
    bronze: { label: 'Free', color: '#6B7280' },
    silver: { label: 'Silver', color: '#C0C0C0' },
    gold: { label: 'Gold', color: '#FFD700' },
    platinum: { label: 'Platinum', color: '#3B82F6' }
  }[userLevel];

  const handleSignOut = async () => {
    Alert.alert(
      t('settings.signOut'),
      t('settings.confirmSignOut'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('settings.signOut'), style: 'destructive', onPress: async () => {
          await signOut();
        }}
      ]
    );
  };

  const handleSubscriptionManagement = () => {
    navigation.navigate('SubscriptionManagement');
  };

  const handleSubscriptionCompare = () => {
    navigation.navigate('SubscriptionCompare');
  };


  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <View style={styles.tabContent}>
            {/* Profile Section */}
            <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{t('pages.profile.title')}</Text>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingLabel, { color: colors.text.primary }]}>{t('profile.username.label')}</Text>
                  <Text style={[styles.settingValue, { color: colors.text.secondary }]}>
                    {session?.user?.username || 'Not set'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Preferences Section */}
            <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{t('settings.preferences')}</Text>
              
              <TouchableOpacity
                style={styles.settingItem}
                onPress={() => navigation.navigate('CookieSettings' as never)}
              >
                <View style={styles.settingInfo}>
                  <Ionicons name="settings" size={20} color={colors.text.primary} />
                  <Text style={[styles.settingLabel, { color: colors.text.primary, marginLeft: 12 }]}>
                    {t('settings.manageCookies')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.settingItem}
                onPress={() => navigation.navigate('LanguageSettings' as never)}
              >
                <View style={styles.settingInfo}>
                  <Ionicons name="language" size={20} color={colors.text.primary} />
                  <Text style={[styles.settingLabel, { color: colors.text.primary, marginLeft: 12 }]}>
                    {t('settings.selectLanguage')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.settingItem}
                onPress={() => navigation.navigate('ThemeLanguageTest' as never)}
              >
                <View style={styles.settingInfo}>
                  <Ionicons name="color-palette" size={20} color={colors.text.primary} />
                  <Text style={[styles.settingLabel, { color: colors.text.primary, marginLeft: 12 }]}>
                    Test Theme & Language
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            {/* Theme Section */}
            <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{t('settings.theme')}</Text>
              
              <View style={{ paddingHorizontal: 16, marginBottom: 24 }}>
                {[
                  { 
                    id: 'dark', 
                    name: 'Dark', 
                    description: t('settings.themeDarkDescription'),
                    color: '#1A1C23'
                  },
                  { 
                    id: 'light', 
                    name: 'Light', 
                    description: t('settings.themeLightDescription'),
                    color: '#FFFFFF'
                  },
                  { 
                    id: 'rainbow', 
                    name: 'Rainbow', 
                    description: t('settings.themeRainbowDescription'),
                    color: '#8B5CF6'
                  },
                ].map((theme) => (
                  <TouchableOpacity
                    key={theme.id}
                    style={{
                      padding: 16,
                      borderRadius: 12,
                      marginBottom: 12,
                      backgroundColor: colors.background.card,
                      borderWidth: 2,
                      borderColor: currentTheme === theme.id ? colors.brand.primary : colors.ui.border,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                    onPress={() => {
                      Alert.alert(
                        t('settings.changeTheme'),
                        t('settings.changeThemeConfirm', { themeName: theme.name }),
                        [
                          { text: t('common.cancel'), style: 'cancel' },
                          { text: t('settings.changeThemeButton'), onPress: () => setTheme(theme.id as 'dark' | 'light' | 'rainbow') }
                        ]
                      );
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                      <View 
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 12,
                          backgroundColor: theme.color,
                          borderWidth: 2,
                          borderColor: colors.ui.border,
                          marginRight: 12,
                        }}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={{ 
                          color: colors.text.primary, 
                          fontWeight: '600', 
                          fontSize: 16,
                          marginBottom: 2
                        }}>
                          {theme.name}
                        </Text>
                        <Text style={{ 
                          color: colors.text.secondary, 
                          fontSize: 14,
                          lineHeight: 18
                        }}>
                          {theme.description}
                        </Text>
                      </View>
                    </View>
                    {currentTheme === theme.id && (
                      <View 
                        style={{
                          width: 24,
                          height: 24,
                          borderRadius: 12,
                          backgroundColor: colors.brand.primary,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ color: colors.text.inverse, fontSize: 16, fontWeight: 'bold' }}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Sign Out */}
            <TouchableOpacity
              style={[styles.signOutButton, { backgroundColor: colors.text.secondary }]}
              onPress={handleSignOut}
            >
              <Ionicons name="log-out" size={20} color={colors.text.primary} />
              <Text style={[styles.signOutText, { color: colors.text.primary }]}>{t('settings.signOut')}</Text>
            </TouchableOpacity>
          </View>
        );

      case 'subscription':
        return (
          <View style={styles.tabContent}>
            {/* Subscription Status */}
            <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{t('settings.subscription')}</Text>
              
              <View style={styles.settingItem}>
                <View style={styles.settingInfo}>
                  <Text style={[styles.settingLabel, { color: colors.text.primary }]}>{t('settings.currentPlan')}</Text>
                  <View style={styles.subscriptionInfo}>
                    <Text style={[styles.settingValue, { color: subscriptionStatus.color }]}>
                      {subscriptionStatus.label}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Subscription Actions */}
            <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{t('settings.subscriptionActions')}</Text>
              
              <TouchableOpacity
                style={styles.settingItem}
                onPress={handleSubscriptionCompare}
              >
                <View style={styles.settingInfo}>
                  <Ionicons name="bar-chart" size={20} color={colors.text.primary} />
                  <Text style={[styles.settingLabel, { color: colors.text.primary, marginLeft: 12 }]}>
                    {t('settings.comparePlans')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.settingItem}
                onPress={handleSubscriptionManagement}
              >
                <View style={styles.settingInfo}>
                  <Ionicons name="card" size={20} color={colors.text.primary} />
                  <Text style={[styles.settingLabel, { color: colors.text.primary, marginLeft: 12 }]}>
                    {t('settings.upgradePlan')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'notifications':
        return (
          <View style={styles.tabContent}>
            <NotificationPreferencesPanel embedded={true} />
          </View>
        );

      case 'help':
        return (
          <View style={styles.tabContent}>
            {/* Help & Support */}
            <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{t('settings.helpSupport')}</Text>
              
              <TouchableOpacity
                style={styles.settingItem}
                onPress={() => navigation.navigate('Contact' as never)}
              >
                <View style={styles.settingInfo}>
                  <Ionicons name="mail" size={20} color={colors.text.primary} />
                  <Text style={[styles.settingLabel, { color: colors.text.primary, marginLeft: 12 }]}>
                    {t('contact.sendMessage')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            {/* Legal & Information */}
            <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{t('settings.legalInformation')}</Text>
              
              <TouchableOpacity
                style={styles.settingItem}
                onPress={() => navigation.navigate('Legal' as never)}
              >
                <View style={styles.settingInfo}>
                  <Ionicons name="shield" size={20} color={colors.text.primary} />
                  <Text style={[styles.settingLabel, { color: colors.text.primary, marginLeft: 12 }]}>
                    {t('settings.legalInformation')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.settingItem}
                onPress={() => navigation.navigate('AboutUs' as never)}
              >
                <View style={styles.settingInfo}>
                  <Ionicons name="information-circle" size={20} color={colors.text.primary} />
                  <Text style={[styles.settingLabel, { color: colors.text.primary, marginLeft: 12 }]}>
                    {t('settings.aboutUs')}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>{t('pages.settings.title')}</Text>
      </View>

      {/* Tab Navigation */}
      <View style={[styles.tabContainer, { backgroundColor: colors.background.secondary }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScrollView}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'general' && { backgroundColor: colors.brand.primary }
            ]}
            onPress={() => setActiveTab('general')}
          >
            <Ionicons 
              name="settings" 
              size={16} 
              color={activeTab === 'general' ? colors.text.inverse : colors.text.secondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === 'general' ? colors.text.inverse : colors.text.secondary }
            ]}>
              {t('settings.general')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'subscription' && { backgroundColor: colors.brand.primary }
            ]}
            onPress={() => setActiveTab('subscription')}
          >
            <Ionicons 
              name="crown" 
              size={16} 
              color={activeTab === 'subscription' ? colors.text.inverse : colors.text.secondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === 'subscription' ? colors.text.inverse : colors.text.secondary }
            ]}>
              {t('settings.subscription')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'notifications' && { backgroundColor: colors.brand.primary }
            ]}
            onPress={() => setActiveTab('notifications')}
          >
            <Ionicons 
              name="notifications" 
              size={16} 
              color={activeTab === 'notifications' ? colors.text.inverse : colors.text.secondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === 'notifications' ? colors.text.inverse : colors.text.secondary }
            ]}>
              {t('settings.notifications')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'help' && { backgroundColor: colors.brand.primary }
            ]}
            onPress={() => setActiveTab('help')}
          >
            <Ionicons 
              name="help-circle" 
              size={16} 
              color={activeTab === 'help' ? colors.text.inverse : colors.text.secondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === 'help' ? colors.text.inverse : colors.text.secondary }
            ]}>
              {t('settings.help')}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Tab Content */}
      <ScrollView style={styles.content}>
        {renderTabContent()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  tabContainer: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabScrollView: {
    paddingHorizontal: 16,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    marginVertical: 8,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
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
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingValue: {
    fontSize: 14,
    marginLeft: 'auto',
  },
  subscriptionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
  },
  upgradeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 8,
  },
  upgradeButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
}); 