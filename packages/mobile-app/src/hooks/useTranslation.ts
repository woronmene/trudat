import { useLanguage } from '@/context/LanguageContext';
import { translations, Language } from '@/lib/i18n/translations';

export function useTranslation() {
  const { currentLanguage, isRTL } = useLanguage();

  const t = (key: string): string => {
    if (!currentLanguage) return key;
    
    const translation = translations[key]?.[currentLanguage as Language];
    if (!translation) {
      console.warn(`Missing translation for key: ${key} in language: ${currentLanguage}`);
      return key;
    }
    
    return translation.value;
  };

  return {
    t,
    isRTL,
    currentLanguage,
    isLoading: false,
  };
} 