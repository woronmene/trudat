import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';

export default function ThemeLanguageTest() {
  const { colors, currentTheme, setTheme } = useTheme();
  const { t, language, setLanguage } = useTranslation();

  const themes = ['dark', 'light', 'rainbow'] as const;
  const languages = ['English', 'Spanish', 'French', 'German'] as const;

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <Text style={[styles.title, { color: colors.text.primary }]}>
        Theme & Language Test
      </Text>
      
      <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Current Theme: {currentTheme}
        </Text>
        <View style={styles.buttonRow}>
          {themes.map((theme) => (
            <TouchableOpacity
              key={theme}
              style={[
                styles.themeButton,
                { 
                  backgroundColor: currentTheme === theme ? colors.brand.primary : colors.background.tertiary,
                  borderColor: colors.ui.border
                }
              ]}
              onPress={() => setTheme(theme)}
            >
              <Text style={[
                styles.buttonText,
                { color: currentTheme === theme ? colors.text.inverse : colors.text.primary }
              ]}>
                {theme}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Current Language: {language}
        </Text>
        <View style={styles.buttonRow}>
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang}
              style={[
                styles.languageButton,
                { 
                  backgroundColor: language === lang ? colors.brand.primary : colors.background.tertiary,
                  borderColor: colors.ui.border
                }
              ]}
              onPress={() => setLanguage(lang)}
            >
              <Text style={[
                styles.buttonText,
                { color: language === lang ? colors.text.inverse : colors.text.primary }
              ]}>
                {lang}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Translation Test
        </Text>
        <Text style={[styles.translationText, { color: colors.text.secondary }]}>
          {t('pages.settings.title')}
        </Text>
        <Text style={[styles.translationText, { color: colors.text.secondary }]}>
          {t('settings.general')}
        </Text>
        <Text style={[styles.translationText, { color: colors.text.secondary }]}>
          {t('settings.notifications')}
        </Text>
        <Text style={[styles.translationText, { color: colors.text.secondary }]}>
          {t('marketplace.title')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  themeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  languageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  translationText: {
    fontSize: 16,
    marginBottom: 8,
  },
});
