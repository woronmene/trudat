'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from '@/contexts/TranslationContext';
import { usePathname } from 'next/navigation';

interface TranslatedPageLinkProps {
  pageType: 'about' | 'privacy-policy' | 'terms-of-service' | 'data-protection';
}

const languagePaths = {
  'Spanish': '/es',
  'French': '/fr',
  'German': '/de',
  'Chinese': '/zh',
  'Italian': '/it',
  'Pidgin': '/pidgin',
  'Swahili': '/sw',
  'Portuguese': '/pt',
  'Russian': '/ru',
  'Japanese': '/ja',
  'Korean': '/ko',
  'Arabic': '/ar',
};

const languageNames = {
  'Spanish': 'Español',
  'French': 'Français',
  'German': 'Deutsch',
  'Chinese': '中文',
  'Italian': 'Italiano',
  'Pidgin': 'Pidgin',
  'Swahili': 'Kiswahili',
  'Portuguese': 'Português',
  'Russian': 'Русский',
  'Japanese': '日本語',
  'Korean': '한국어',
  'Arabic': 'العربية',
};

const languageFlags = {
  'Spanish': '🇪🇸',
  'French': '🇫🇷',
  'German': '🇩🇪',
  'Chinese': '🇨🇳',
  'Italian': '🇮🇹',
  'Pidgin': '🇳🇬',
  'Swahili': '🇹🇿',
  'Portuguese': '🇵🇹',
  'Russian': '🇷🇺',
  'Japanese': '🇯🇵',
  'Korean': '🇰🇷',
  'Arabic': '🇸🇦',
};

export default function TranslatedPageLink({ pageType }: TranslatedPageLinkProps) {
  const { language } = useTranslation();
  const pathname = usePathname();

  // Don't show if language is English or if we're already on a translated page
  if (language === 'English' || pathname.includes('/es') || pathname.includes('/fr') || 
      pathname.includes('/de') || pathname.includes('/zh') || pathname.includes('/it') || 
      pathname.includes('/pidgin') || pathname.includes('/sw') || pathname.includes('/pt') || 
      pathname.includes('/ru') || pathname.includes('/ja') || pathname.includes('/ko') || 
      pathname.includes('/ar')) {
    return null;
  }

  const languagePath = languagePaths[language as keyof typeof languagePaths];
  const languageName = languageNames[language as keyof typeof languageNames];
  const languageFlag = languageFlags[language as keyof typeof languageFlags];

  if (!languagePath) {
    return null;
  }

  // Determine the base path based on page type
  let basePath = '';
  switch (pageType) {
    case 'about':
      basePath = '/about-us';
      break;
    case 'privacy-policy':
      basePath = '/legal/privacy-policy';
      break;
    case 'terms-of-service':
      basePath = '/legal/terms-of-service';
      break;
    case 'data-protection':
      basePath = '/legal/data-protection';
      break;
  }

  const translatedPageUrl = `${basePath}${languagePath}`;

  return (
    <div className="mb-6 p-4 bg-blue-600 rounded-lg border border-blue-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{languageFlag}</span>
          <div>
            <p className="text-white font-medium">
              View this page in {languageName}
            </p>
            <p className="text-blue-100 text-sm">
              Ver esta página en {languageName}
            </p>
          </div>
        </div>
        <Link
          href={translatedPageUrl}
          className="px-4 py-2 bg-white text-blue-600 rounded-md font-medium hover:bg-blue-50 transition-colors"
        >
          View Page
        </Link>
      </div>
    </div>
  );
}
