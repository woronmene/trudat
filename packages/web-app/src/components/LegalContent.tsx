'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { LegalPage, normalizeLanguageCode } from '@trudat/shared/lib/legal-content';

interface LegalContentProps {
  type: LegalPage;
  children: React.ReactNode;
}

interface LegalContentData {
  page: LegalPage;
  language: string;
  content: string;
  title: string;
  lastUpdated: string;
  isActive: boolean;
}

export default function LegalContent({ type, children }: LegalContentProps) {
  const { t, language } = useTranslation();
  const { colors } = useTheme();
  const [legalData, setLegalData] = useState<LegalContentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLegalContent = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Normalize language code
        const normalizedLang = normalizeLanguageCode(language);
        
        // Fetch from unified API
        const response = await fetch(
          `/api/legal?page=${type}&lang=${normalizedLang}&platform=web`
        );
        
        if (!response.ok) {
          throw new Error(`Failed to fetch legal content: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success && data.content) {
          setLegalData(data.content);
        } else {
          throw new Error(data.error || 'Failed to load legal content');
        }
        
      } catch (err) {
        console.error('Error fetching legal content:', err);
        setError(err instanceof Error ? err.message : 'Failed to load content');
        
        // Fallback to default content
        setLegalData({
          page: type,
          language: language,
          content: getDefaultContent(type),
          title: getDefaultTitle(type),
          lastUpdated: new Date().toISOString(),
          isActive: true
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchLegalContent();
  }, [type, language]);

  const getDefaultTitle = (pageType: LegalPage): string => {
    // Prefer i18n titles; fall back to English literals
    switch (pageType) {
      case 'privacy-policy':
        return t('legal.privacyPolicy.title') || 'Privacy Policy';
      case 'terms-of-service':
        return t('legal.termsOfService.title') || 'Terms of Service';
      case 'data-protection':
        return t('legal.dataProtection.title') || 'Data Protection';
      case 'cookies':
        return 'Legal';
      case 'accessibility':
        return 'Legal';
      default:
        return 'Legal';
    }
  };

  const getDefaultContent = (pageType: LegalPage): string => {
    const title = getDefaultTitle(pageType);
    const introMap: Record<LegalPage, string> = {
      'privacy-policy': t('legal.privacyPolicy.intro') || 'This Privacy Policy explains how we collect, use, and protect your information.',
      'terms-of-service': t('legal.termsOfService.intro') || 'These Terms of Service govern your use of our platform.',
      'data-protection': t('legal.dataProtection.intro') || 'We are committed to protecting your personal data in accordance with applicable laws.',
      'cookies': '',
      'accessibility': ''
    };

    // Optional section IDs per page (used mainly for Hebrew localized defaults)
    const sectionKeys: Record<LegalPage, string[]> = {
      'privacy-policy': ['intro', 'collection', 'use', 'rights', 'contact'],
      'terms-of-service': ['intro', 'acceptance', 'platformRules', 'limitations', 'governingLaw', 'contact'],
      'data-protection': ['intro', 'principles', 'security', 'retention', 'thirdParties', 'contact'],
      'cookies': ['intro', 'whatAreCookies', 'types', 'manage', 'contact'],
      'accessibility': ['intro']
    };

    const sectionsHtml = sectionKeys[pageType]
      .map((id) => {
        const base = `legal.${
          pageType === 'privacy-policy'
            ? 'privacyPolicy'
            : pageType === 'terms-of-service'
              ? 'termsOfService'
              : pageType === 'data-protection'
                ? 'dataProtection'
                : pageType === 'cookies'
                  ? 'cookies'
                  : 'accessibility'
        }.sections.${id}`;
        const heading = t(`${base}.title`);
        const body = t(`${base}.body`);
        // Only render section if translation seems available
        const hasContent = heading !== `${base}.title` || body !== `${base}.body`;
        if (!hasContent && id !== 'intro') return '';
        return `
          <section class=\"bg-[#2A2A2A] rounded-lg p-6 shadow-lg\">
            ${heading !== `${base}.title` ? `<h2 class=\"text-xl font-semibold text-white mb-3\">${heading}</h2>` : ''}
            <p class=\"text-gray-300 leading-relaxed\">${body !== `${base}.body` ? body : introMap[pageType]}</p>
          </section>
        `;
      })
      .join('\n');

    return `
      <div class=\"space-y-6\">
        <section class=\"bg-[#2A2A2A] rounded-lg p-6 shadow-lg\">
          <h1 class=\"text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2\">${title}</h1>
          <p class=\"text-gray-300 leading-relaxed\">${introMap[pageType]}</p>
          </section>
        ${sectionsHtml}
        </div>
    `;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <main className="max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
          <div className="prose max-w-none">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: colors.text.primary }}></div>
              <span className="ml-3" style={{ color: colors.text.secondary }}>Loading legal content...</span>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error && !legalData) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <main className="max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
          <div className="prose max-w-none">
            <div className="text-center">
              <h1 className="text-3xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Error Loading Content
              </h1>
              <p className="text-lg" style={{ color: colors.text.secondary }}>
                {error}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 rounded-md text-white"
                style={{ backgroundColor: colors.brand.primary }}
              >
                Try Again
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose max-w-none">
          {/* Language indicator */}
          <div className="mb-6 text-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-700 text-gray-300">
              {normalizeLanguageCode(language).toUpperCase()}
            </span>
          </div>
          
          {/* Last updated info */}
          {legalData && (
            <div className="mb-8 text-center">
              <p className="text-sm" style={{ color: colors.text.muted }}>
                {t('legal.lastUpdated', { date: new Date(legalData.lastUpdated).toLocaleDateString() }) || `Last updated: ${new Date(legalData.lastUpdated).toLocaleDateString()}`}
              </p>
            </div>
          )}
          
          {/* Legal content */}
          {legalData && (
            <div 
              className="legal-content"
              dangerouslySetInnerHTML={{ __html: legalData.content }}
            />
          )}
          
          {/* Error notice if there was an error but we have fallback content */}
          {error && legalData && (
            <div className="mt-8 p-4 rounded-md bg-yellow-900/20 border border-yellow-500/30">
              <p className="text-sm text-yellow-300">
                ⚠️ Using default content due to loading error. Please refresh the page to try again.
              </p>
            </div>
          )}
        </div>
      </main>
      
      {/* Render children (like navigation, etc.) */}
      {children}
    </div>
  );
}