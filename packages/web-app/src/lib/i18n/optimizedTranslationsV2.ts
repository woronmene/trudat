import { useState, useEffect, useCallback, useMemo } from 'react';
import { awsTranslateService } from '@/lib/aws-translate';
import { loadLanguagePack, englishTranslations } from './languagePacks';
import { useSession } from 'next-auth/react';

export type Language = 'English' | 'Spanish' | 'French' | 'German' | 'Chinese' | 'Italian' | 'Pidgin' | 'Swahili' | 'Portuguese' | 'Russian' | 'Japanese' | 'Korean' | 'Arabic' | 'Hindi' | 'Hebrew';

interface TranslationCache {
  [language: string]: {
    translations: { [key: string]: string };
    timestamp: number;
    ttl: number;
  };
}

// Translation cache with TTL
const translationCache: TranslationCache = {};
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Language code mapping for AWS Translate
const languageCodeMap: { [key: string]: string } = {
  'en': 'English',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'zh': 'Chinese',
  'it': 'Italian',
  'pt': 'Portuguese',
  'ru': 'Russian',
  'ja': 'Japanese',
  'ko': 'Korean',
  'ar': 'Arabic',
  'hi': 'Hindi',
  'sw': 'Swahili',
  'pidgin': 'Pidgin'
};

// Helper function to get browser language
const getBrowserLanguage = (): Language => {
  if (typeof window === 'undefined') return 'English';
  
  const browserLang = navigator.language || navigator.languages?.[0] || 'en';
  const langCode = browserLang.split('-')[0].toLowerCase();
  
  // Map browser language codes to our supported languages
  const languageMap: { [key: string]: Language } = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'zh': 'Chinese',
    'it': 'Italian',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'ja': 'Japanese',
    'ko': 'Korean',
    'ar': 'Arabic',
    'hi': 'Hindi',
    'sw': 'Swahili',
    'he': 'Hebrew'
  };
  
  return languageMap[langCode] || 'English';
};

export function useOptimizedTranslation(initialEnabledLanguages?: string[]) {
  const { data: session } = useSession();
  const [currentLanguage, setCurrentLanguage] = useState<Language>('English');
  const [translations, setTranslations] = useState<{ [key: string]: string }>(englishTranslations);
  const [isLoading, setIsLoading] = useState(false);
  const [enabledLanguages, setEnabledLanguages] = useState<Language[]>(
    initialEnabledLanguages || ['English']
  );
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize language from multiple sources with priority order
  useEffect(() => {
    const initializeLanguage = () => {
      if (typeof window === 'undefined') return;
      
      try {
        // Priority 1: localStorage (user's last choice - highest priority)
        const storedLanguage = localStorage.getItem('userLanguage');
        if (storedLanguage && isValidLanguage(storedLanguage)) {
          setCurrentLanguage(storedLanguage as Language);
          setIsInitialized(true);
          return;
        }
        
        // Priority 2: User session preference (if logged in)
        if (session?.user?.language && isValidLanguage(session.user.language)) {
          setCurrentLanguage(session.user.language as Language);
          // Save to localStorage for future use
          localStorage.setItem('userLanguage', session.user.language);
          setIsInitialized(true);
          return;
        }
        
        // Priority 3: Browser language
        const browserLang = getBrowserLanguage();
        if (browserLang !== 'English') {
          setCurrentLanguage(browserLang);
          // Save browser language to localStorage for future use
          localStorage.setItem('userLanguage', browserLang);
          setIsInitialized(true);
          return;
        }
        
        // Priority 4: Default to English
        setCurrentLanguage('English');
        setIsInitialized(true);
      } catch (error) {
        console.warn('Failed to load language from storage:', error);
        // Fallback to English
        setCurrentLanguage('English');
        setIsInitialized(true);
      }
    };
    
    initializeLanguage();
  }, [session]);

  // Update language when session changes (user logs in/out)
  useEffect(() => {
    if (session?.user?.language && isValidLanguage(session.user.language)) {
      // User logged in with a language preference
      const userLanguage = session.user.language as Language;
      const storedLanguage = localStorage.getItem('userLanguage');
      
      // Only update if localStorage doesn't have a user preference
      // This ensures user's last choice takes priority
      if (!storedLanguage || storedLanguage === userLanguage) {
        setCurrentLanguage(userLanguage);
        localStorage.setItem('userLanguage', userLanguage);
      }
    }
  }, [session?.user?.language]);

  // Only fetch enabled languages if not provided initially
  useEffect(() => {
    if (initialEnabledLanguages) {
      // Use server-provided languages, no need to fetch
      return;
    }

    const fetchEnabledLanguages = async () => {
      try {
        const response = await fetch('/api/public/enabled-languages');
        if (response.ok) {
          const data = await response.json();
          setEnabledLanguages(data.enabledLanguages);
        }
      } catch (error) {
        console.error('Failed to fetch enabled languages:', error);
      }
    };

    fetchEnabledLanguages();
  }, [initialEnabledLanguages]);

  // Load ONLY the selected language pack when language changes
  useEffect(() => {
    const loadTranslations = async () => {
      setIsLoading(true);
      
      try {
        // Check cache first
        const cached = translationCache[currentLanguage];
        if (cached && Date.now() - cached.timestamp < cached.ttl) {
          setTranslations(cached.translations);
          setIsLoading(false);
          return;
        }

        // Load ONLY the selected language pack (not all enabled languages)
        const languageTranslations = await loadLanguagePack(currentLanguage);
        
        // Cache the translations
        translationCache[currentLanguage] = {
          translations: languageTranslations,
          timestamp: Date.now(),
          ttl: CACHE_TTL
        };

        setTranslations(languageTranslations);
        
      } catch (error) {
        console.error(`Failed to load language pack for ${currentLanguage}:`, error);
        // Fallback to English
        setTranslations(englishTranslations);
      } finally {
        setIsLoading(false);
      }
    };

    loadTranslations();
  }, [currentLanguage]);

  const humanizeKey = (rawKey: string): string => {
    try {
      const lastSegment = rawKey.split('.').pop() || rawKey;
      const withSpaces = lastSegment
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .replace(/\b([a-z])/g, (m) => m.toUpperCase());
      return withSpaces;
    } catch {
      return rawKey;
    }
  };

  const t = useCallback((key: string, params?: { [key: string]: string | number }): string => {
    // First try to get from current translations
    let translation = translations[key];
    
    // If not found in current translations, try English fallback
    if (!translation && currentLanguage !== 'English') {
      translation = englishTranslations[key];
    }
    
    // If still not found, try defaultValue param, else return the key
    if (!translation) {
      const defaultValue = (params && typeof params['defaultValue'] === 'string') ? String(params['defaultValue']) : undefined;
      if (defaultValue && defaultValue.trim() !== '') {
        return defaultValue;
      }
      // Humanize as a last resort so we never show raw keys in English
      if (currentLanguage === 'English') {
        return humanizeKey(key);
      }
      // Only warn in development
      if (process.env.NODE_ENV === 'development') {
        console.warn(`Translation key not found: ${key} for language: ${currentLanguage}`);
      }
      return key;
    }
    
    // Handle parameter interpolation
    if (params) {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        // Skip empty parameter keys to avoid invalid regex
        if (paramKey && paramKey.trim() !== '') {
          translation = translation.replace(new RegExp(`{${paramKey}}`, 'g'), String(paramValue));
        }
      });
    }
    
    return translation;
  }, [translations, currentLanguage]);

  const changeLanguage = useCallback(async (newLanguage: Language) => {
    if (newLanguage === currentLanguage) return;
    // Check if language is enabled
    if (!enabledLanguages.includes(newLanguage)) {
      console.warn(`❌ Language ${newLanguage} is not enabled`);
      console.warn(`✅ Available languages:`, enabledLanguages);
      return;
    }
    // Clear cache for the new language to force fresh load
    if (translationCache[newLanguage]) {
      delete translationCache[newLanguage];
    }
    
    // Save to localStorage for persistence (highest priority)
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('userLanguage', newLanguage);
      } catch (error) {
        console.warn('Failed to save language to localStorage:', error);
      }
    }
    
    // Update user preferences on server if user is logged in
    if (session?.user) {
      try {
        const response = await fetch('/api/user/preferences', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ language: newLanguage }),
        });
        if (!response.ok) {
          console.warn('Failed to save user language preference to server');
        } else {
        }
      } catch (error) {
        console.warn('Error saving user language preference to server:', error);
      }
    }
    
    setCurrentLanguage(newLanguage);
  }, [currentLanguage, enabledLanguages, session]);

  // Function to clear all translation cache
  const clearTranslationCache = useCallback(() => {
    Object.keys(translationCache).forEach(key => {
      delete translationCache[key];
    });
  }, []);

  // Function to translate dynamic content using AWS Translate
  const translateDynamicContent = useCallback(async (text: string, targetLanguage: Language): Promise<string> => {
    if (targetLanguage === 'English' || !text.trim()) {
      return text;
    }

    try {
      const result = await awsTranslateService.translateText(text, targetLanguage);
      return result.translatedText;
    } catch (error) {
      console.warn('Failed to translate dynamic content:', text, error);
      return text;
    }
  }, []);

  const isValidLanguage = useCallback((lang: string): lang is Language => {
    return ['English', 'Spanish', 'French', 'German', 'Chinese', 'Italian', 'Pidgin', 'Swahili', 'Portuguese', 'Russian', 'Japanese', 'Korean', 'Arabic', 'Hindi', 'Hebrew'].includes(lang);
  }, []);

  return {
    t,
    language: currentLanguage,
    setLanguage: changeLanguage,
    isLoading,
    enabledLanguages,
    isValidLanguage,
    translateDynamicContent,
    clearTranslationCache,
    isInitialized
  };
}
