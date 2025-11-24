import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useSession } from '@/hooks/useSession';

export default function WelcomeScreen() {
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session, status } = useSession();
  const [useDashboardAsDefault, setUseDashboardAsDefault] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const [isLoadingPolls, setIsLoadingPolls] = useState(true);
  const [hasRedirected, setHasRedirected] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      navigation.navigate('Login' as never);
    }
  }, [status, navigation]);

  useEffect(() => {
    // Load user preference from AsyncStorage
    const loadPreference = async () => {
      try {
        // You might want to use AsyncStorage here instead of localStorage
        // const savedPreference = await AsyncStorage.getItem('useDashboardAsDefault');
        // if (savedPreference) {
        //   setUseDashboardAsDefault(JSON.parse(savedPreference));
        // }
      } catch (error) {
        console.error('Error loading preference:', error);
      }
    };
    loadPreference();
  }, []);

  useEffect(() => {
    // Fetch user's poll count when session is available
    if (session?.user) {
      fetchUserPolls();
    }
  }, [session]);

  useEffect(() => {
    // Check if we should redirect to dashboard
    if (session?.user && !isLoadingPolls && !hasRedirected) {
      const needsProfileUpdate = !session.user?.phoneVerified || !session.user?.emailVerified;
      const hasPolls = pollCount > 0;
      const bothComplete = !needsProfileUpdate && hasPolls;
      
      // Redirect if user has set dashboard as default OR if both profile and polls are complete
      if (useDashboardAsDefault || bothComplete) {
        setHasRedirected(true);
        navigation.navigate('Dashboard' as never);
      }
    }
  }, [session, pollCount, isLoadingPolls, useDashboardAsDefault, hasRedirected, navigation]);

  const fetchUserPolls = async () => {
    try {
      setIsLoadingPolls(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/polls/my-polls`);
      if (response.ok) {
        const data = await response.json();
        setPollCount(data.length);
      }
    } catch (error) {
      console.error('Error fetching user polls:', error);
    } finally {
      setIsLoadingPolls(false);
    }
  };

  const handleCheckboxChange = () => {
    const newValue = !useDashboardAsDefault;
    setUseDashboardAsDefault(newValue);
    // You might want to use AsyncStorage here instead of localStorage
    // AsyncStorage.setItem('useDashboardAsDefault', JSON.stringify(newValue));
  };

  if (status === 'loading' || isLoadingPolls) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
          {t('welcome.loading')}
        </Text>
      </View>
    );
  }

  if (!session?.user) {
    return null;
  }

  const needsProfileUpdate = !session.user?.phoneVerified || !session.user?.emailVerified;
  const hasPolls = pollCount > 0;
  const bothComplete = !needsProfileUpdate && hasPolls;

  // If both are complete, automatically redirect to dashboard
  if (bothComplete) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
          {t('welcome.redirecting')}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text.primary }]}>
            {t('welcome.title')}
          </Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            {t('welcome.subtitle')}
          </Text>
        </View>

        {/* Cards */}
        <View style={styles.cardsContainer}>
          {/* Update Profile Card - Only show if profile is incomplete */}
          {needsProfileUpdate && (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}
              onPress={() => navigation.navigate('ProfileUpdate' as never)}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconContainer, { backgroundColor: colors.brand.primary + '20' }]}>
                  <Ionicons name="person" size={32} color={colors.brand.primary} />
                </View>
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                  {t('welcome.updateProfile.title')}
                </Text>
              </View>
              <Text style={[styles.cardDescription, { color: colors.text.secondary }]}>
                {t('welcome.updateProfile.description')}
              </Text>
              
              <View style={[styles.warningBox, { backgroundColor: colors.warning + '20', borderColor: colors.warning + '30' }]}>
                <Text style={[styles.warningTitle, { color: colors.warning }]}>
                  {t('welcome.updateProfile.incomplete')}
                </Text>
                <View style={styles.warningList}>
                  {!session.user?.emailVerified && (
                    <Text style={[styles.warningItem, { color: colors.warning }]}>
                      • {t('welcome.updateProfile.verifyEmail')}
                    </Text>
                  )}
                  {!session.user?.phoneVerified && (
                    <Text style={[styles.warningItem, { color: colors.warning }]}>
                      • {t('welcome.updateProfile.verifyPhone')}
                    </Text>
                  )}
                </View>
              </View>

              <View style={[styles.button, { backgroundColor: colors.brand.primary }]}>
                <Text style={[styles.buttonText, { color: colors.text.inverse }]}>
                  {t('welcome.updateProfile.completeButton')}
                </Text>
                <Ionicons name="arrow-forward" size={20} color={colors.text.inverse} />
              </View>
            </TouchableOpacity>
          )}

          {/* Create Poll Card - Only show if user has no polls */}
          {pollCount === 0 && (
            <TouchableOpacity
              style={[styles.card, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}
              onPress={() => navigation.navigate('CreatePoll' as never)}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconContainer, { backgroundColor: colors.success + '20' }]}>
                  <Ionicons name="add-circle" size={32} color={colors.success} />
                </View>
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                  {t('welcome.createPoll.title')}
                </Text>
              </View>
              <Text style={[styles.cardDescription, { color: colors.text.secondary }]}>
                {t('welcome.createPoll.description')}
              </Text>

              <View style={[styles.button, { backgroundColor: colors.success }]}>
                <Text style={[styles.buttonText, { color: colors.text.inverse }]}>
                  {t('welcome.createPoll.createButton')}
                </Text>
                <Ionicons name="arrow-forward" size={20} color={colors.text.inverse} />
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Default Page Preference */}
        <View style={[styles.preferencesCard, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}>
          <TouchableOpacity style={styles.checkboxContainer} onPress={handleCheckboxChange}>
            <View style={[styles.checkbox, { borderColor: colors.ui.border }]}>
              {useDashboardAsDefault && (
                <Ionicons name="checkmark" size={16} color={colors.brand.primary} />
              )}
            </View>
            <View style={styles.checkboxTextContainer}>
              <Text style={[styles.checkboxLabel, { color: colors.text.primary }]}>
                {t('welcome.preferences.title')}
              </Text>
              <Text style={[styles.checkboxDescription, { color: colors.text.tertiary }]}>
                {t('welcome.preferences.description')}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Links */}
        <View style={styles.quickLinksContainer}>
          <Text style={[styles.quickLinksTitle, { color: colors.text.secondary }]}>
            {t('welcome.quickLinks.title')}
          </Text>
          <View style={styles.quickLinksGrid}>
            <TouchableOpacity
              style={[styles.quickLinkButton, { backgroundColor: colors.background.tertiary, borderColor: colors.brand.primary }]}
              onPress={() => navigation.navigate('Dashboard' as never)}
            >
              <Text style={[styles.quickLinkText, { color: colors.text.primary }]}>
                {t('welcome.quickLinks.dashboard')}
              </Text>
            </TouchableOpacity>

            {hasPolls && (
              <TouchableOpacity
                style={[styles.quickLinkButton, { backgroundColor: colors.background.tertiary, borderColor: colors.warning }]}
                onPress={() => navigation.navigate('ManagePolls' as never)}
              >
                <Text style={[styles.quickLinkText, { color: colors.text.primary }]}>
                  {t('welcome.quickLinks.myPolls', { count: pollCount })}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.quickLinkButton, { backgroundColor: colors.background.tertiary, borderColor: colors.success }]}
              onPress={() => navigation.navigate('Benefits' as never)}
            >
              <Text style={[styles.quickLinkText, { color: colors.text.primary }]}>
                {t('welcome.quickLinks.benefits')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickLinkButton, { backgroundColor: colors.background.tertiary, borderColor: colors.brand.secondary }]}
              onPress={() => navigation.navigate('HelpSupport' as never)}
            >
              <Text style={[styles.quickLinkText, { color: colors.text.primary }]}>
                {t('welcome.quickLinks.help')}
              </Text>
            </TouchableOpacity>
          </View>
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
    padding: 20,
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
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    maxWidth: 300,
  },
  cardsContainer: {
    marginBottom: 24,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  cardHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cardDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 22,
  },
  warningBox: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  warningList: {
    gap: 4,
  },
  warningItem: {
    fontSize: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  preferencesCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxTextContainer: {
    flex: 1,
  },
  checkboxLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  checkboxDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
  quickLinksContainer: {
    alignItems: 'center',
  },
  quickLinksTitle: {
    fontSize: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  quickLinksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  quickLinkButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minWidth: 120,
    alignItems: 'center',
  },
  quickLinkText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
