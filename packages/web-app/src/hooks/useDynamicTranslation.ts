import { useState, useCallback } from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { type Language } from '@/lib/i18n/optimizedTranslationsV2';

interface TranslationState {
  [key: string]: {
    [language: string]: string;
  };
}

export function useDynamicTranslation() {
  const { language, translateDynamicContent } = useTranslation();
  const [translations, setTranslations] = useState<TranslationState>({});
  const [isTranslating, setIsTranslating] = useState<{ [key: string]: boolean }>({});

  const translateText = useCallback(async (
    text: string, 
    key: string, 
    targetLanguage?: Language
  ): Promise<string> => {
    if (!text || !text.trim()) return text;
    
    const lang = targetLanguage || language;
    
    // Don't translate if target language is English
    if (lang === 'English') {
      return text;
    }
    
    // Check if we already have this translation cached
    if (translations[key]?.[lang]) {
      return translations[key][lang];
    }

    // Check if we're already translating this text
    if (isTranslating[key]) {
      return text; // Return original while translating
    }

    // Start translation
    setIsTranslating(prev => ({ ...prev, [key]: true }));

    try {
      const translatedText = await translateDynamicContent(text, lang);
      
      // Cache the translation
      setTranslations(prev => ({
        ...prev,
        [key]: {
          ...prev[key],
          [lang]: translatedText
        }
      }));

      return translatedText;
    } catch (error) {
      console.warn('Failed to translate text:', text, error);
      return text; // Return original text if translation fails
    } finally {
      setIsTranslating(prev => ({ ...prev, [key]: false }));
    }
  }, [language, translateDynamicContent, translations, isTranslating]);

  const translatePoll = useCallback(async (poll: any): Promise<any> => {
    if (!poll) return poll;
    
    const translatedPoll = { ...poll };
    
    // Translate poll title
    if (poll.title) {
      translatedPoll.title = await translateText(poll.title, `poll_title_${poll.id}`);
    }
    
    // Translate poll description
    if (poll.description) {
      translatedPoll.description = await translateText(poll.description, `poll_desc_${poll.id}`);
    }
    
    // Translate poll options
    if (poll.options && Array.isArray(poll.options)) {
      translatedPoll.options = await Promise.all(
        poll.options.map(async (option: any, index: number) => ({
          ...option,
          text: await translateText(option.text, `poll_option_${poll.id}_${index}`)
        }))
      );
    }
    
    return translatedPoll;
  }, [translateText]);

  const translatePolls = useCallback(async (polls: any[]): Promise<any[]> => {
    if (!polls || !Array.isArray(polls)) return polls;
    
    return Promise.all(polls.map(poll => translatePoll(poll)));
  }, [translatePoll]);

  const clearTranslations = useCallback(() => {
    setTranslations({});
  }, []);

  return {
    translateText,
    translatePoll,
    translatePolls,
    clearTranslations,
    isTranslating,
    translations
  };
}
