'use client';

import React from 'react';
import Link from 'next/link';

interface LanguageSelectorProps {
  currentPath: string;
  pageType: 'about' | 'legal';
}

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸', path: '' },
  { code: 'es', name: 'Español', flag: '🇪🇸', path: '/es' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', path: '/fr' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪', path: '/de' },
  { code: 'zh', name: '中文', flag: '🇨🇳', path: '/zh' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹', path: '/it' },
  { code: 'pidgin', name: 'Pidgin', flag: '🇳🇬', path: '/pidgin' },
  { code: 'sw', name: 'Kiswahili', flag: '🇹🇿', path: '/sw' },
  { code: 'pt', name: 'Português', flag: '🇵🇹', path: '/pt' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺', path: '/ru' },
  { code: 'ja', name: '日本語', flag: '🇯🇵', path: '/ja' },
  { code: 'ko', name: '한국어', flag: '🇰🇷', path: '/ko' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', path: '/ar' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳', path: '/hi' },
];

export default function LanguageSelector({ currentPath, pageType }: LanguageSelectorProps) {
  const basePath = pageType === 'about' ? '/about-us' : currentPath.split('/').slice(0, -1).join('/');
  
  return (
    <div className="mb-8 p-4 bg-[#2A2A2A] rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-4">Available Languages / Langues Disponibles / Idiomas Disponibles</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {languages.map((lang) => {
          const isCurrent = currentPath.includes(lang.path) || (lang.code === 'en' && !currentPath.includes('/'));
          const href = lang.code === 'en' ? basePath : `${basePath}${lang.path}`;
          
          return (
            <Link
              key={lang.code}
              href={href}
              className={`flex items-center space-x-2 p-2 rounded-md transition-colors ${
                isCurrent 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-[#3A3A3A] text-gray-300 hover:bg-[#4A4A4A] hover:text-white'
              }`}
            >
              <span className="text-lg">{lang.flag}</span>
              <span className="text-sm font-medium">{lang.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
