'use client';

import React, { useEffect } from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { usePathname, useRouter } from 'next/navigation';

interface SmartLanguagePageProps {
  pageType: 'privacy-policy' | 'terms-of-service' | 'data-protection';
  children: React.ReactNode;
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
  'Hindi': '/hi',
  'Hebrew': '/he',
};

export default function SmartLanguagePage({ pageType, children }: SmartLanguagePageProps) {
  const { language } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();

  const isOnTranslatedPage = pathname.includes('/es') || pathname.includes('/fr') ||
    pathname.includes('/de') || pathname.includes('/zh') || pathname.includes('/it') ||
    pathname.includes('/pidgin') || pathname.includes('/sw') || pathname.includes('/pt') ||
    pathname.includes('/ru') || pathname.includes('/ja') || pathname.includes('/ko') ||
    pathname.includes('/ar') || pathname.includes('/hi') || pathname.includes('/he');

  let basePath = '';
  switch (pageType) {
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

  useEffect(() => {
    if (language !== 'English' && !isOnTranslatedPage) {
      const languagePath = (languagePaths as Record<string, string | undefined>)[language];
      if (languagePath) {
        const translatedPageUrl = `${basePath}${languagePath}`;
        if (pathname !== translatedPageUrl) {
          router.replace(translatedPageUrl);
        }
      }
    }
  }, [language, isOnTranslatedPage, basePath, pathname, router]);

  return <>{children}</>;
}
