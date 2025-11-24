import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Linking, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { LegalPage, normalizeLanguageCode, getLanguageDisplayInfo } from '@trudat/shared/lib/legal-content';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Legal'>;

interface LegalPageData {
  id: string;
  title: string;
  content: string;
  webUrl: string;
}

interface LegalContentResponse {
  success: boolean;
  content?: {
    page: LegalPage;
    language: string;
    content: string;
    title: string;
    lastUpdated: string;
    isActive: boolean;
  };
  error?: string;
}

const legalPages: LegalPageData[] = [
  {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    content: 'Our privacy policy explains how we collect, use, and protect your personal information.',
    webUrl: 'https://trudat.ai/legal/privacy-policy'
  },
  {
    id: 'terms-of-service',
    title: 'Terms of Service',
    content: 'Our terms of service outline the rules and guidelines for using our platform.',
    webUrl: 'https://trudat.ai/legal/terms-of-service'
  },
  {
    id: 'data-protection',
    title: 'Data Protection',
    content: 'Learn about how we protect your data and your rights regarding personal information.',
    webUrl: 'https://trudat.ai/legal/data-protection'
  },
  {
    id: 'cookies',
    title: 'Cookie Policy',
    content: 'Information about how we use cookies and similar technologies.',
    webUrl: 'https://trudat.ai/legal/cookies'
  },
  {
    id: 'accessibility',
    title: 'Accessibility Statement',
    content: 'Our commitment to making our platform accessible to all users.',
    webUrl: 'https://trudat.ai/legal/accessibility'
  }
];

export default function LegalScreen() {
  const { colors } = useTheme();
  const { t, language } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const [selectedPage, setSelectedPage] = useState<LegalPageData | null>(null);
  const [legalContent, setLegalContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLegalContent = async (pageId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const normalizedLang = normalizeLanguageCode(language);
      const response = await fetch(
        `https://trudat.ai/api/legal?page=${pageId}&lang=${normalizedLang}&platform=mobile`
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch legal content: ${response.status}`);
      }
      
      const data: LegalContentResponse = await response.json();
      
      if (data.success && data.content) {
        setLegalContent(data.content.content);
      } else {
        throw new Error(data.error || 'Failed to load legal content');
      }
      
    } catch (err) {
      console.error('Error fetching legal content:', err);
      setError(err instanceof Error ? err.message : 'Failed to load content');
      
      // Fallback to default content
      const page = legalPages.find(p => p.id === pageId);
      if (page) {
        setLegalContent(page.content);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageSelect = (page: LegalPageData) => {
    setSelectedPage(page);
    fetchLegalContent(page.id);
  };

  const handleOpenWebPage = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Failed to open URL:', error);
      Alert.alert('Error', 'Failed to open web page');
    }
  };

  const handleBack = () => {
    if (selectedPage) {
      setSelectedPage(null);
      setLegalContent('');
      setError(null);
    } else {
      navigation.goBack();
    }
  };

  const renderPageList = () => (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {t('legal.title', 'Legal Documents')}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          {t('legal.subtitle', 'Review our legal documents and policies')}
        </Text>

        {legalPages.map((page) => (
          <TouchableOpacity
            key={page.id}
            style={[styles.pageCard, { backgroundColor: colors.background.card, borderColor: colors.ui.border }]}
            onPress={() => handlePageSelect(page)}
          >
            <View style={styles.pageHeader}>
              <Text style={[styles.pageTitle, { color: colors.text.primary }]}>
                {page.title}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
            </View>
            <Text style={[styles.pageDescription, { color: colors.text.secondary }]}>
              {page.content}
            </Text>
          </TouchableOpacity>
        ))}

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.text.muted }]}>
            {t('legal.footer', 'For the most up-to-date legal documents, visit our website')}
          </Text>
          <TouchableOpacity
            style={[styles.websiteButton, { backgroundColor: colors.brand.primary }]}
            onPress={() => handleOpenWebPage('https://trudat.ai/legal')}
          >
            <Text style={[styles.websiteButtonText, { color: colors.text.inverse }]}>
              {t('legal.visitWebsite', 'Visit Website')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  const renderPageContent = () => (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {selectedPage?.title}
        </Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Language indicator */}
        <View style={styles.languageIndicator}>
          <Text style={[styles.languageText, { color: colors.text.muted }]}>
            {normalizeLanguageCode(language).toUpperCase()}
          </Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.brand.primary} />
            <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
              {t('legal.loading', 'Loading content...')}
            </Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="warning" size={48} color={colors.status.error} />
            <Text style={[styles.errorTitle, { color: colors.text.primary }]}>
              {t('legal.error', 'Error Loading Content')}
            </Text>
            <Text style={[styles.errorMessage, { color: colors.text.secondary }]}>
              {error}
            </Text>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: colors.brand.primary }]}
              onPress={() => selectedPage && fetchLegalContent(selectedPage.id)}
            >
              <Text style={[styles.retryButtonText, { color: colors.text.inverse }]}>
                {t('legal.retry', 'Try Again')}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.contentContainer, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.contentText, { color: colors.text.primary }]}>
              {legalContent}
            </Text>
          </View>
        )}

        {/* Web link */}
        <View style={styles.webLinkContainer}>
          <Text style={[styles.webLinkText, { color: colors.text.muted }]}>
            {t('legal.webVersion', 'For the full document, visit our website')}
          </Text>
          <TouchableOpacity
            style={[styles.webLinkButton, { borderColor: colors.brand.primary }]}
            onPress={() => selectedPage && handleOpenWebPage(selectedPage.webUrl)}
          >
            <Text style={[styles.webLinkButtonText, { color: colors.brand.primary }]}>
              {t('legal.openWeb', 'Open in Browser')}
            </Text>
            <Ionicons name="open-outline" size={16} color={colors.brand.primary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );

  return selectedPage ? renderPageContent() : renderPageList();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  pageCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  pageDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    marginTop: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  websiteButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  websiteButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  languageIndicator: {
    alignItems: 'center',
    marginBottom: 16,
  },
  languageText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 32,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  contentContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 24,
  },
  webLinkContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  webLinkText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  webLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  webLinkButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
});