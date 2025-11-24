'use client';

import React, { createContext, useContext, useState } from 'react';
import { Language } from '@/lib/i18n/translations';

const RTL_LANGUAGES: Language[] = ['Arabic'];

interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (lang: Language) => void;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('English');
  const isRTL = RTL_LANGUAGES.includes(currentLanguage);

  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage: setCurrentLanguage, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
} 