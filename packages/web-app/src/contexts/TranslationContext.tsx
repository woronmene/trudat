'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useOptimizedTranslation } from '@/lib/i18n/optimizedTranslationsV2';
import { type Language } from '@/lib/i18n/optimizedTranslationsV2';

interface TranslationContextType {
  t: (key: string, params?: { [key: string]: string | number }) => string;
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  isLoading: boolean;
  enabledLanguages: Language[];
  isValidLanguage: (lang: string) => lang is Language;
  translateDynamicContent: (text: string, targetLanguage: Language) => Promise<string>;
  clearTranslationCache: () => void;
  isInitialized: boolean;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

interface TranslationProviderProps {
  children: ReactNode;
  initialEnabledLanguages?: string[];
}

export function TranslationProvider({ children, initialEnabledLanguages }: TranslationProviderProps) {
  const translationData = useOptimizedTranslation(initialEnabledLanguages);

  return (
    <TranslationContext.Provider value={translationData}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation(): TranslationContextType {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
} 