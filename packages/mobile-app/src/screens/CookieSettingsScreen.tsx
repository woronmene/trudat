import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useCookieConsent } from '@/hooks/useCookieConsent';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export default function CookieSettingsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { preferences, updatePreferences, clearConsent } = useCookieConsent();
  const [localPreferences, setLocalPreferences] = useState(preferences || {
    essential: true,
    analytics: false,
    functional: false,
    marketing: false,
  });

  const handlePreferenceChange = (type: keyof typeof localPreferences) => {
    if (type === 'essential') return; // Essential cookies cannot be disabled
    
    setLocalPreferences(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  const handleSave = async () => {
    await updatePreferences(localPreferences);
    Alert.alert(t('cookies.saved'), '', [{ text: t('common.ok') }]);
  };

  const handleClearAll = () => {
    Alert.alert(
      t('cookies.clearAll'),
      t('cookies.description'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('cookies.clearAll'),
          style: 'destructive',
          onPress: async () => {
            await clearConsent();
            setLocalPreferences({
              essential: true,
              analytics: false,
              functional: false,
              marketing: false,
            });
          },
        },
      ]
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.ui.border,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text.primary,
      marginLeft: 12,
    },
    backButton: {
      padding: 8,
    },
    content: {
      flex: 1,
      padding: 16,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text.primary,
      marginBottom: 16,
    },
    cookieType: {
      borderWidth: 1,
      borderColor: colors.ui.border,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      backgroundColor: colors.background.secondary,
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
      color: colors.text.primary,
    },
    cookieSubtitle: {
      fontSize: 14,
      color: colors.text.secondary,
      marginBottom: 8,
    },
    cookieDescription: {
      fontSize: 14,
      color: colors.text.secondary,
      lineHeight: 20,
    },
    toggleButton: {
      width: 28,
      height: 28,
      borderRadius: 14,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toggleEnabled: {
      backgroundColor: colors.brand.primary,
      borderColor: colors.brand.primary,
    },
    toggleDisabled: {
      backgroundColor: 'transparent',
      borderColor: colors.ui.border,
    },
    actionButtons: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 24,
    },
    actionButton: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 8,
      alignItems: 'center',
    },
    clearButton: {
      backgroundColor: colors.text.secondary,
    },
    saveButton: {
      backgroundColor: colors.brand.primary,
    },
    actionButtonText: {
      fontSize: 16,
      fontWeight: '600',
    },
    clearButtonText: {
      color: colors.text.primary,
    },
    saveButtonText: {
      color: colors.background.primary,
    },
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('cookies.title')}</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Essential Cookies */}
        <View style={styles.section}>
          <View style={styles.cookieType}>
            <View style={styles.cookieHeader}>
              <View>
                <Text style={styles.cookieTitle}>{t('cookies.essential.title')}</Text>
                <Text style={styles.cookieSubtitle}>{t('cookies.essential.subtitle')}</Text>
              </View>
              <View style={[styles.toggleButton, styles.toggleEnabled]}>
                <Ionicons name="checkmark" size={16} color={colors.background.primary} />
              </View>
            </View>
            <Text style={styles.cookieDescription}>{t('cookies.essential.description')}</Text>
          </View>
        </View>

        {/* Analytics Cookies */}
        <View style={styles.section}>
          <View style={styles.cookieType}>
            <View style={styles.cookieHeader}>
              <View>
                <Text style={styles.cookieTitle}>{t('cookies.analytics.title')}</Text>
                <Text style={styles.cookieSubtitle}>{t('cookies.analytics.subtitle')}</Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  localPreferences.analytics ? styles.toggleEnabled : styles.toggleDisabled
                ]}
                onPress={() => handlePreferenceChange('analytics')}
              >
                {localPreferences.analytics && <Ionicons name="checkmark" size={16} color={colors.background.primary} />}
              </TouchableOpacity>
            </View>
            <Text style={styles.cookieDescription}>{t('cookies.analytics.description')}</Text>
          </View>
        </View>

        {/* Functional Cookies */}
        <View style={styles.section}>
          <View style={styles.cookieType}>
            <View style={styles.cookieHeader}>
              <View>
                <Text style={styles.cookieTitle}>{t('cookies.functional.title')}</Text>
                <Text style={styles.cookieSubtitle}>{t('cookies.functional.subtitle')}</Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  localPreferences.functional ? styles.toggleEnabled : styles.toggleDisabled
                ]}
                onPress={() => handlePreferenceChange('functional')}
              >
                {localPreferences.functional && <Ionicons name="checkmark" size={16} color={colors.background.primary} />}
              </TouchableOpacity>
            </View>
            <Text style={styles.cookieDescription}>{t('cookies.functional.description')}</Text>
          </View>
        </View>

        {/* Marketing Cookies */}
        <View style={styles.section}>
          <View style={styles.cookieType}>
            <View style={styles.cookieHeader}>
              <View>
                <Text style={styles.cookieTitle}>{t('cookies.marketing.title')}</Text>
                <Text style={styles.cookieSubtitle}>{t('cookies.marketing.subtitle')}</Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  localPreferences.marketing ? styles.toggleEnabled : styles.toggleDisabled
                ]}
                onPress={() => handlePreferenceChange('marketing')}
              >
                {localPreferences.marketing && <Ionicons name="checkmark" size={16} color={colors.background.primary} />}
              </TouchableOpacity>
            </View>
            <Text style={styles.cookieDescription}>{t('cookies.marketing.description')}</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.clearButton]}
            onPress={handleClearAll}
          >
            <Text style={[styles.actionButtonText, styles.clearButtonText]}>{t('cookies.clearAll')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.saveButton]}
            onPress={handleSave}
          >
            <Text style={[styles.actionButtonText, styles.saveButtonText]}>{t('cookies.save')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
