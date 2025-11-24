import { useTranslation } from '@/contexts/MobileTranslationContext';
import { type Language } from '@/lib/i18n/translations';

export function useUserLanguage() {
  const { language } = useTranslation();
  
  return {
    language,
    isRTL: language === 'Arabic',
    getLanguageCode: (): string => {
      const languageMap: Record<Language, string> = {
        'English': 'en',
        'Spanish': 'es',
        'French': 'fr',
        'German': 'de',
        'Chinese': 'zh',
        'Italian': 'it',
        'Pidgin': 'en', // Pidgin uses English as base
        'Swahili': 'sw',
        'Portuguese': 'pt',
        'Russian': 'ru',
        'Japanese': 'ja',
        'Korean': 'ko',
        'Arabic': 'ar',
        'Hindi': 'hi'
      };
      
      return languageMap[language] || 'en';
    }
  };
} 