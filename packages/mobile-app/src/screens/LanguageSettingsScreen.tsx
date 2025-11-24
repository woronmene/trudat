import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useSession } from '@/hooks/useSession';
import { Ionicons } from '@expo/vector-icons';
import { Language } from '@/lib/i18n/optimizedTranslationsV2';

const languages: { code: Language; name: string; flag: string; nativeName: string }[] = [
  { code: 'English', name: 'English', flag: '🇺🇸', nativeName: 'English' },
  { code: 'Spanish', name: 'Spanish', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'French', name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'German', name: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'Italian', name: 'Italian', flag: '🇮🇹', nativeName: 'Italiano' },
  { code: 'Portuguese', name: 'Portuguese', flag: '🇵🇹', nativeName: 'Português' },
  { code: 'Dutch', name: 'Dutch', flag: '🇳🇱', nativeName: 'Nederlands' },
  { code: 'Russian', name: 'Russian', flag: '🇷🇺', nativeName: 'Русский' },
  { code: 'Chinese', name: 'Chinese', flag: '🇨🇳', nativeName: '中文' },
  { code: 'Japanese', name: 'Japanese', flag: '🇯🇵', nativeName: '日本語' },
  { code: 'Korean', name: 'Korean', flag: '🇰🇷', nativeName: '한국어' },
  { code: 'Arabic', name: 'Arabic', flag: '🇸🇦', nativeName: 'العربية' },
  { code: 'Hindi', name: 'Hindi', flag: '🇮🇳', nativeName: 'हिन्दी' },
];

export default function LanguageSettingsScreen() {
  const { data: session } = useSession();
  const { colors } = useTheme();
  const { t, language, setLanguage } = useTranslation();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleLanguageChange = async (newLanguage: Language) => {
    if (newLanguage === language) return;

    setLoading(true);
    try {
      // Update language preference on server
      const response = await fetch('/api/user/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          preferredLanguage: newLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update language preference');
      }

      // Update local language
      setLanguage(newLanguage);
      setSuccess(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      Alert.alert(
        t('settings.error') || 'Error',
        t('settings.languageUpdateError') || 'Failed to update language preference'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.ui.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
          {t('settings.selectLanguage')}
        </Text>
      </View>

      {/* Success Alert */}
      {success && (
        <View style={[styles.successAlert, { backgroundColor: colors.success + '20', borderColor: colors.success }]}>
          <Ionicons name="checkmark-circle" size={20} color={colors.success} />
          <Text style={[styles.successText, { color: colors.success }]}>
            {t('settings.languageUpdated') || 'Language updated successfully!'}
          </Text>
        </View>
      )}

      <ScrollView style={styles.content}>
        {/* Current Language */}
        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            {t('settings.currentLanguage') || 'Current Language'}
          </Text>
          
          <View style={styles.currentLanguageItem}>
            <Text style={styles.flag}>
              {languages.find(lang => lang.code === language)?.flag || '🇺🇸'}
            </Text>
            <View style={styles.languageInfo}>
              <Text style={[styles.languageName, { color: colors.text.primary }]}>
                {languages.find(lang => lang.code === language)?.nativeName || 'English'}
              </Text>
              <Text style={[styles.languageCode, { color: colors.text.secondary }]}>
                {language}
              </Text>
            </View>
            <View style={[styles.activeIndicator, { backgroundColor: colors.brand.primary }]}>
              <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
            </View>
          </View>
        </View>

        {/* Available Languages */}
        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            {t('settings.availableLanguages') || 'Available Languages'}
          </Text>
          
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.languageItem,
                { borderBottomColor: colors.ui.border },
                lang.code === language && { backgroundColor: colors.brand.primary + '20' }
              ]}
              onPress={() => handleLanguageChange(lang.code)}
              disabled={loading}
            >
              <Text style={styles.flag}>{lang.flag}</Text>
              <View style={styles.languageInfo}>
                <Text style={[styles.languageName, { color: colors.text.primary }]}>
                  {lang.nativeName}
                </Text>
                <Text style={[styles.languageCode, { color: colors.text.secondary }]}>
                  {lang.name}
                </Text>
              </View>
              {lang.code === language ? (
                <View style={[styles.activeIndicator, { backgroundColor: colors.brand.primary }]}>
                  <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
                </View>
              ) : (
                <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Language Information */}
        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            {t('settings.languageInfoTitle') || 'Language Settings Information'}
          </Text>
          
          <View style={styles.infoItem}>
            <Ionicons name="information-circle" size={16} color={colors.brand.primary} />
            <Text style={[styles.infoText, { color: colors.text.secondary }]}>
              {t('settings.languageInfo.immediate') || 'Language changes apply immediately'}
            </Text>
          </View>
          
          <View style={styles.infoItem}>
            <Ionicons name="save" size={16} color={colors.brand.primary} />
            <Text style={[styles.infoText, { color: colors.text.secondary }]}>
              {t('settings.languageInfo.saved') || 'Your preference will also be saved for future visits'}
            </Text>
          </View>
          
          <View style={styles.infoItem}>
            <Ionicons name="globe" size={16} color={colors.brand.primary} />
            <Text style={[styles.infoText, { color: colors.text.secondary }]}>
              {t('settings.languageInfo.description') || 'Choose your preferred language for the platform'}
            </Text>
          </View>
        </View>

        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={colors.brand.primary} />
            <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
              {t('settings.updatingLanguage') || 'Updating language...'}
            </Text>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  successAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  successText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  section: {
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  currentLanguageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  flag: {
    fontSize: 24,
    marginRight: 16,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  languageCode: {
    fontSize: 14,
  },
  activeIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 12,
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
});
