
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
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

interface TranslationProviderProps {
  children: ReactNode;
}

export function TranslationProvider({ children }: TranslationProviderProps) {
  const translationData = useOptimizedTranslation();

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