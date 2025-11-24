import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { englishTranslations } from '@/lib/i18n/languagePacks';
import { Language } from '@/lib/i18n/optimizedTranslationsV2';
import { useSession } from '@/hooks/useSession';

interface TranslationContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, options?: { defaultValue?: string }) => string;
  isLoading: boolean;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export function MobileTranslationProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [language, setLanguageState] = useState<Language>('English');
  const [translations, setTranslations] = useState<{ [key: string]: string }>(englishTranslations);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLanguage();
  }, [session]);

  const loadLanguage = async () => {
    try {
      // Priority 1: User session preference (if logged in)
      if (session?.user?.preferredLanguage && isValidLanguage(session.user.preferredLanguage)) {
        setLanguageState(session.user.preferredLanguage as Language);
        await AsyncStorage.setItem('userLanguage', session.user.preferredLanguage);
        await loadTranslations(session.user.preferredLanguage as Language);
        setIsLoading(false);
        return;
      }

      // Priority 2: Local storage
      const savedLanguage = await AsyncStorage.getItem('userLanguage');
      if (savedLanguage && isValidLanguage(savedLanguage)) {
        setLanguageState(savedLanguage as Language);
        await loadTranslations(savedLanguage as Language);
        setIsLoading(false);
        return;
      }

      // Priority 3: Default to English
      setLanguageState('English');
      setTranslations(englishTranslations);
      await AsyncStorage.setItem('userLanguage', 'English');
    } catch (error) {
      console.warn('Failed to load language from storage:', error);
      setLanguageState('English');
      setTranslations(englishTranslations);
    } finally {
      setIsLoading(false);
    }
  };

  const setLanguage = async (newLanguage: Language) => {
    try {
      setLanguageState(newLanguage);
      await AsyncStorage.setItem('userLanguage', newLanguage);
      await loadTranslations(newLanguage);
      
      // If user is logged in, sync with server
      if (session?.user) {
        try {
          await fetch('/api/user/preferences', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              preferredLanguage: newLanguage,
            }),
          });
        } catch (error) {
          console.warn('Failed to sync language with server:', error);
        }
      }
    } catch (error) {
      console.warn('Failed to save language to storage:', error);
    }
  };

  const loadTranslations = async (lang: Language) => {
    try {
      if (lang === 'English') {
        setTranslations(englishTranslations);
        return;
      }

      // For now, we'll use English translations for all languages
      // In a full implementation, you would load the specific language pack
      setTranslations(englishTranslations);
    } catch (error) {
      console.warn('Failed to load translations for language:', lang, error);
      setTranslations(englishTranslations);
    }
  };

  const t = (key: string, options?: { defaultValue?: string }) => {
    const translation = translations[key];
    if (translation) {
      return translation;
    }
    return options?.defaultValue || key;
  };

  return (
    <TranslationContext.Provider value={{ language, setLanguage, t, isLoading }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a MobileTranslationProvider');
  }
  return context;
}

function isValidLanguage(lang: string): boolean {
  const validLanguages: Language[] = [
    'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 
    'Dutch', 'Russian', 'Chinese', 'Japanese', 'Korean', 'Arabic', 'Hindi'
  ];
  return validLanguages.includes(lang as Language);
}
