import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/MobileThemeContext';

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  functional: boolean;
  marketing: boolean;
}

interface CookieConsentProps {
  onAccept?: (preferences: CookiePreferences) => void;
  onDecline?: () => void;
}

const { width } = Dimensions.get('window');

export default function CookieConsent({ onAccept, onDecline }: CookieConsentProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true, // Always required
    analytics: false,
    functional: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    checkConsentStatus();
  }, []);

  const checkConsentStatus = async () => {
    try {
      const consent = await AsyncStorage.getItem('cookie-consent');
      if (!consent) {
        setShowBanner(true);
      }
    } catch (error) {
      console.error('Error checking consent status:', error);
      setShowBanner(true);
    }
  };

  const saveConsent = async (newPreferences: CookiePreferences) => {
    try {
      await AsyncStorage.setItem('cookie-consent', JSON.stringify(newPreferences));
      await AsyncStorage.setItem('cookie-consent-date', new Date().toISOString());
    } catch (error) {
      console.error('Error saving consent:', error);
    }
  };

  const handleAcceptAll = async () => {
    const allAccepted: CookiePreferences = {
      essential: true,
      analytics: true,
      functional: true,
      marketing: true,
    };
    
    await saveConsent(allAccepted);
    setShowBanner(false);
    onAccept?.(allAccepted);
  };

  const handleDecline = async () => {
    const essentialOnly: CookiePreferences = {
      essential: true,
      analytics: false,
      functional: false,
      marketing: false,
    };
    
    await saveConsent(essentialOnly);
    setShowBanner(false);
    onDecline?.();
  };

  const handleSavePreferences = async () => {
    await saveConsent(preferences);
    setShowBanner(false);
    setShowSettings(false);
    onAccept?.(preferences);
  };

  const handlePreferenceChange = (type: keyof CookiePreferences) => {
    if (type === 'essential') return; // Essential cookies cannot be disabled
    
    setPreferences(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  if (!showBanner) return null;

  const styles = StyleSheet.create({
    banner: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      padding: 16,
      zIndex: 1000,
    },
    bannerContent: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
    },
    bannerText: {
      flex: 1,
      marginRight: 12,
    },
    bannerTitle: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginLeft: 8,
    },
    description: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    buttonContainer: {
      flexDirection: 'row',
      gap: 8,
    },
    button: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
    },
    settingsButton: {
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    declineButton: {
      backgroundColor: colors.muted,
    },
    acceptButton: {
      backgroundColor: colors.primary,
    },
    buttonText: {
      fontSize: 14,
      fontWeight: '500',
    },
    settingsButtonText: {
      color: colors.text,
    },
    declineButtonText: {
      color: colors.text,
    },
    acceptButtonText: {
      color: colors.background,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: colors.background,
      borderRadius: 12,
      width: width - 32,
      maxHeight: '90%',
      padding: 20,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
    },
    closeButton: {
      padding: 4,
    },
    cookieType: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      padding: 16,
      marginBottom: 16,
    },
    cookieHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    cookieTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    cookieSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 8,
    },
    cookieDescription: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    toggleButton: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toggleEnabled: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    toggleDisabled: {
      backgroundColor: 'transparent',
      borderColor: colors.border,
    },
    actionButtons: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 20,
      paddingTop: 20,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    actionButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
    },
    declineActionButton: {
      backgroundColor: colors.muted,
    },
    acceptActionButton: {
      backgroundColor: colors.primary,
    },
    saveActionButton: {
      backgroundColor: colors.success,
    },
    actionButtonText: {
      fontSize: 14,
      fontWeight: '500',
    },
  });

  return (
    <>
      {/* Cookie Banner */}
      {!showSettings && (
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <View style={styles.bannerText}>
              <View style={styles.bannerTitle}>
                <Ionicons name="alert-circle" size={20} color={colors.primary} />
                <Text style={styles.title}>{t('cookies.noticeTitle')}</Text>
              </View>
              <Text style={styles.description}>{t('cookies.noticeDescription')}</Text>
            </View>
            
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.settingsButton]}
                onPress={() => setShowSettings(true)}
              >
                <Ionicons name="settings" size={16} color={colors.text} />
                <Text style={[styles.buttonText, styles.settingsButtonText]}>{t('cookies.settings')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.declineButton]}
                onPress={handleDecline}
              >
                <Text style={[styles.buttonText, styles.declineButtonText]}>{t('cookies.decline')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.acceptButton]}
                onPress={handleAcceptAll}
              >
                <Text style={[styles.buttonText, styles.acceptButtonText]}>{t('cookies.accept')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Cookie Settings Modal */}
      <Modal
        visible={showSettings}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('cookies.title')}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setShowSettings(false)}
                >
                  <Ionicons name="close" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

              {/* Essential Cookies */}
              <View style={styles.cookieType}>
                <View style={styles.cookieHeader}>
                  <View>
                    <Text style={styles.cookieTitle}>{t('cookies.essential.title')}</Text>
                    <Text style={styles.cookieSubtitle}>{t('cookies.essential.subtitle')}</Text>
                  </View>
                  <View style={[styles.toggleButton, styles.toggleEnabled]}>
                    <Ionicons name="checkmark" size={16} color={colors.background} />
                  </View>
                </View>
                <Text style={styles.cookieDescription}>{t('cookies.essential.description')}</Text>
              </View>

              {/* Analytics Cookies */}
              <View style={styles.cookieType}>
                <View style={styles.cookieHeader}>
                  <View>
                    <Text style={styles.cookieTitle}>{t('cookies.analytics.title')}</Text>
                    <Text style={styles.cookieSubtitle}>{t('cookies.analytics.subtitle')}</Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.toggleButton,
                      preferences.analytics ? styles.toggleEnabled : styles.toggleDisabled
                    ]}
                    onPress={() => handlePreferenceChange('analytics')}
                  >
                    {preferences.analytics && <Ionicons name="checkmark" size={16} color={colors.background} />}
                  </TouchableOpacity>
                </View>
                <Text style={styles.cookieDescription}>{t('cookies.analytics.description')}</Text>
              </View>

              {/* Functional Cookies */}
              <View style={styles.cookieType}>
                <View style={styles.cookieHeader}>
                  <View>
                    <Text style={styles.cookieTitle}>{t('cookies.functional.title')}</Text>
                    <Text style={styles.cookieSubtitle}>{t('cookies.functional.subtitle')}</Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.toggleButton,
                      preferences.functional ? styles.toggleEnabled : styles.toggleDisabled
                    ]}
                    onPress={() => handlePreferenceChange('functional')}
                  >
                    {preferences.functional && <Ionicons name="checkmark" size={16} color={colors.background} />}
                  </TouchableOpacity>
                </View>
                <Text style={styles.cookieDescription}>{t('cookies.functional.description')}</Text>
              </View>

              {/* Marketing Cookies */}
              <View style={styles.cookieType}>
                <View style={styles.cookieHeader}>
                  <View>
                    <Text style={styles.cookieTitle}>{t('cookies.marketing.title')}</Text>
                    <Text style={styles.cookieSubtitle}>{t('cookies.marketing.subtitle')}</Text>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.toggleButton,
                      preferences.marketing ? styles.toggleEnabled : styles.toggleDisabled
                    ]}
                    onPress={() => handlePreferenceChange('marketing')}
                  >
                    {preferences.marketing && <Ionicons name="checkmark" size={16} color={colors.background} />}
                  </TouchableOpacity>
                </View>
                <Text style={styles.cookieDescription}>{t('cookies.marketing.description')}</Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.declineActionButton]}
                  onPress={handleDecline}
                >
                  <Text style={[styles.actionButtonText, styles.declineButtonText]}>{t('cookies.declineAll')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.acceptActionButton]}
                  onPress={handleAcceptAll}
                >
                  <Text style={[styles.actionButtonText, styles.acceptButtonText]}>{t('cookies.acceptAll')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.saveActionButton]}
                  onPress={handleSavePreferences}
                >
                  <Text style={[styles.actionButtonText, styles.acceptButtonText]}>{t('cookies.save')}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
