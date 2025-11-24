import { useSession } from 'next-auth/react';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { awsTranslateService } from '@/lib/aws-translate';

export type Language = 'English' | 'Spanish' | 'French' | 'German' | 'Chinese' | 'Italian' | 'Pidgin' | 'Swahili' | 'Portuguese' | 'Russian' | 'Japanese' | 'Korean' | 'Arabic' | 'Hindi' | 'Hebrew';

interface TranslationValue {
  value: string;
  singular?: string;
  plural?: string;
}

// Critical translations for immediate functionality - only English initially
const criticalTranslations: { [key: string]: string } = {
  'common.loading': 'Loading...',
  'common.error': 'Error',
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'navigation.settings': 'Settings',
  'home.title': 'Beyond Polls, Beyond Words',
  'home.subtitle': 'Ask, vote, and see what people really think — in real time',
  'home.noPolls': 'No polls available yet',
  'navigation.home': 'Home',
  'navigation.dashboard': 'Dashboard',
  'comments.title': 'Comments',
  'language.selector': 'Language',
  'search.placeholder': 'Search polls...',
  'search.submit': 'Search'
};

// Language-specific critical translations
const languageSpecificCritical: { [lang: string]: { [key: string]: string } } = {
  'Spanish': {
    'common.loading': 'Cargando...',
    'common.error': 'Error',
    'common.cancel': 'Cancelar',
    'common.save': 'Guardar',
    'navigation.settings': 'Configuración',
    'home.title': 'Más Allá de las Encuestas, Más Allá de las Palabras',
    'home.subtitle': 'Pregunta, vota y descubre lo que piensa la gente — en tiempo real',
    'home.noPolls': 'Aún no hay encuestas disponibles',
    'navigation.home': 'Inicio',
    'navigation.dashboard': 'Panel',
    'comments.title': 'Comentarios',
    'language.selector': 'Idioma',
    'search.placeholder': 'Buscar encuestas...',
    'search.submit': 'Buscar'
  },
  'French': {
    'common.loading': 'Chargement...',
    'common.error': 'Erreur',
    'common.cancel': 'Annuler',
    'common.save': 'Enregistrer',
    'navigation.settings': 'Paramètres',
    'home.title': 'Au-delà des Sondages, Au-delà des Mots',
    'home.subtitle': 'Posez des questions, votez et voyez l\'opinion des gens — en temps réel',
    'home.noPolls': 'Aucun sondage disponible pour le moment',
    'navigation.home': 'Accueil',
    'navigation.dashboard': 'Tableau de bord',
    'comments.title': 'Commentaires',
    'language.selector': 'Langue',
    'search.placeholder': 'Rechercher des sondages...',
    'search.submit': 'Rechercher'
  },
  'German': {
    'common.loading': 'Laden...',
    'common.error': 'Fehler',
    'common.cancel': 'Abbrechen',
    'common.save': 'Speichern',
    'navigation.settings': 'Einstellungen',
    'home.title': 'Jenseits von Umfragen, Jenseits von Worten',
    'home.subtitle': 'Fragen stellen, abstimmen und Meinungen in Echtzeit sehen',
    'home.noPolls': 'Noch keine Umfragen verfügbar',
    'navigation.home': 'Startseite',
    'navigation.dashboard': 'Dashboard',
    'comments.title': 'Kommentare',
    'language.selector': 'Sprache',
    'search.placeholder': 'Umfragen suchen...',
    'search.submit': 'Suchen'
  },
  'Chinese': {
    'common.loading': '加载中...',
    'common.error': '错误',
    'common.cancel': '取消',
    'common.save': '保存',
    'navigation.settings': '设置',
    'home.title': '超越投票，超越言语',
    'home.subtitle': '提问、投票，并实时了解大家的想法',
    'home.noPolls': '目前没有可用的投票',
    'navigation.home': '首页',
    'navigation.dashboard': '仪表板',
    'comments.title': '评论',
    'language.selector': '语言',
    'search.placeholder': '搜索投票...',
    'search.submit': '搜索'
  },
  'Italian': {
    'common.loading': 'Caricamento...',
    'common.error': 'Errore',
    'common.cancel': 'Annulla',
    'common.save': 'Salva',
    'navigation.settings': 'Impostazioni',
    'home.title': 'Oltre i Sondaggi, Oltre le Parole',
    'home.subtitle': 'Chiedi, vota e scopri cosa pensano le persone — in tempo reale',
    'home.noPolls': 'Nessun sondaggio disponibile',
    'navigation.home': 'Home',
    'navigation.dashboard': 'Dashboard',
    'comments.title': 'Commenti',
    'language.selector': 'Lingua',
    'search.placeholder': 'Cerca sondaggi...',
    'search.submit': 'Cerca'
  },
  'Pidgin': {
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'navigation.settings': 'Settings',
    'home.title': 'Beyond Polls, Beyond Words',
    'home.subtitle': 'Ask, vote, and see wetin people dey reason — for real time',
    'home.noPolls': 'No poll dey yet',
    'navigation.home': 'Home',
    'navigation.dashboard': 'Dashboard',
    'comments.title': 'Comments',
    'language.selector': 'Language',
    'search.placeholder': 'Search polls...',
    'search.submit': 'Search'
  },
  'Swahili': {
    'common.loading': 'Inapakia...',
    'common.error': 'Hitilafu',
    'common.cancel': 'Ghairi',
    'common.save': 'Hifadhi',
    'navigation.settings': 'Mipangilio',
    'home.title': 'Zaidi ya Uchaguzi, Zaidi ya Maneno',
    'home.subtitle': 'Uliza, piga kura, na uone watu wanachofikiri — papo hapo',
    'home.noPolls': 'Hakuna kura zilizopo kwa sasa',
    'navigation.home': 'Nyumbani',
    'navigation.dashboard': 'Dashibodi',
    'comments.title': 'Maoni',
    'language.selector': 'Lugha',
    'search.placeholder': 'Tafuta kura...',
    'search.submit': 'Tafuta'
  },
  'Portuguese': {
    'common.loading': 'Carregando...',
    'common.error': 'Erro',
    'common.cancel': 'Cancelar',
    'common.save': 'Salvar',
    'navigation.settings': 'Configurações',
    'home.title': 'Além das Pesquisas, Além das Palavras',
    'home.subtitle': 'Pergunte, vote e veja o que as pessoas pensam — em tempo real',
    'home.noPolls': 'Ainda não há pesquisas disponíveis',
    'navigation.home': 'Início',
    'navigation.dashboard': 'Painel',
    'comments.title': 'Comentários',
    'language.selector': 'Idioma',
    'search.placeholder': 'Pesquisar pesquisas...',
    'search.submit': 'Pesquisar'
  },
  'Russian': {
    'common.loading': 'Загрузка...',
    'common.error': 'Ошибка',
    'common.cancel': 'Отмена',
    'common.save': 'Сохранить',
    'navigation.settings': 'Настройки',
    'home.title': 'За пределами опросов, за пределами слов',
    'home.subtitle': 'Задавайте вопросы, голосуйте и узнавайте мнение — в реальном времени',
    'home.noPolls': 'Пока нет доступных опросов',
    'navigation.home': 'Главная',
    'navigation.dashboard': 'Панель управления',
    'comments.title': 'Комментарии',
    'language.selector': 'Язык',
    'search.placeholder': 'Поиск опросов...',
    'search.submit': 'Искать'
  },
  'Japanese': {
    'common.loading': '読み込み中...',
    'common.error': 'エラー',
    'common.cancel': 'キャンセル',
    'common.save': '保存',
    'navigation.settings': '設定',
    'home.title': '投票を超えて、言葉を超えて',
    'home.subtitle': '質問して投票し、人々の考えをリアルタイムで確認',
    'home.noPolls': '利用可能な投票はまだありません',
    'navigation.home': 'ホーム',
    'navigation.dashboard': 'ダッシュボード',
    'comments.title': 'コメント',
    'language.selector': '言語',
    'search.placeholder': '投票を検索...',
    'search.submit': '検索'
  },
  'Korean': {
    'common.loading': '로딩 중...',
    'common.error': '오류',
    'common.cancel': '취소',
    'common.save': '저장',
    'navigation.settings': '설정',
    'home.title': '투표를 넘어서, 말을 넘어서',
    'home.subtitle': '질문하고 투표하며 사람들의 생각을 실시간으로 확인',
    'home.noPolls': '아직 이용 가능한 투표가 없습니다',
    'navigation.home': '홈',
    'navigation.dashboard': '대시보드',
    'comments.title': '댓글',
    'language.selector': '언어',
    'search.placeholder': '투표 검색...',
    'search.submit': '검색'
  },
  'Arabic': {
    'common.loading': 'جاري التحميل...',
    'common.error': 'خطأ',
    'common.cancel': 'إلغاء',
    'common.save': 'حفظ',
    'navigation.settings': 'الإعدادات',
    'home.title': 'ما وراء الاستطلاعات، ما وراء الكلمات',
    'home.subtitle': 'اسأل وصوّت واكتشف آراء الناس — في الوقت الفعلي',
    'home.noPolls': 'لا توجد استطلاعات متاحة بعد',
    'navigation.home': 'الرئيسية',
    'navigation.dashboard': 'لوحة التحكم',
    'comments.title': 'التعليقات',
    'language.selector': 'اللغة',
    'search.placeholder': 'ابحث عن الاستطلاعات...',
    'search.submit': 'بحث'
  },
  'Hindi': {
    'common.loading': 'लोडिंग...',
    'common.error': 'त्रुटि',
    'common.cancel': 'रद्द करें',
    'common.save': 'सहेजें',
    'navigation.settings': 'सेटिंग्स',
    'home.title': 'वॉटिंग को ओवर करें, शब्दों को ओवर करें',
    'home.subtitle': 'प्रश्न पूछें, वॉट करें और लोगों की बात देखें — वास्तविक समय में',
    'home.noPolls': 'अभी तक कोई वॉटिंग उपलब्ध नहीं है',
    'navigation.home': 'होम',
    'navigation.dashboard': 'डैशबोर्ड',
    'comments.title': 'टिप्पणियाँ',
    'language.selector': 'भाषा',
    'search.placeholder': 'वॉटिंग खोजें...',
    'search.submit': 'खोजें'
  }
};

// Enhanced caching system with TTL
interface CacheEntry {
  data: { [key: string]: TranslationValue };
  timestamp: number;
  ttl: number; // 5 minutes default
}

const translationCache: Map<string, CacheEntry> = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Language detection utilities
const getBrowserLanguage = (): Language => {
  if (typeof window === 'undefined') return 'English';
  
  const browserLang = navigator.language || navigator.languages?.[0] || 'en';
  const languageMap: Record<string, Language> = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'zh': 'Chinese',
    'it': 'Italian',
    'sw': 'Swahili',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'ja': 'Japanese',
    'ko': 'Korean',
    'ar': 'Arabic',
    'hi': 'Hindi'
  };
  
  const baseLang = browserLang.split('-')[0];
  return languageMap[baseLang] || 'English';
};

// Load language-specific translations dynamically
const loadLanguageSpecificTranslations = async (language: Language): Promise<{ [key: string]: TranslationValue }> => {
  try {
    // Check cache first
    const cacheKey = `translations_${language}`;
    const cached = translationCache.get(cacheKey);
    
    if (cached && (Date.now() - cached.timestamp) < cached.ttl) {
      return cached.data;
    }

    // Try to load full translations from compiled file
    try {
    const translationsModule = await import('../../../scripts/compiled/src/lib/i18n/translations.js');
    
    if (translationsModule && translationsModule.translations) {
      const languageTranslations: { [key: string]: TranslationValue } = {};
      
        // Extract translations for the current language
      Object.entries(translationsModule.translations).forEach(([key, langData]: [string, any]) => {
        if (langData && langData[language] && langData[language].value) {
          languageTranslations[key] = {
            value: langData[language].value,
            singular: langData[language].singular,
            plural: langData[language].plural
          };
        }
      });
      
        // Cache the full language-specific translations
      if (Object.keys(languageTranslations).length > 0) {
        translationCache.set(cacheKey, {
          data: languageTranslations,
          timestamp: Date.now(),
          ttl: CACHE_TTL
        });
        return languageTranslations;
      }
      }
    } catch (error) {
      console.warn(`Failed to load full translations for ${language}, falling back to critical translations:`, error);
    }

    // Fallback to critical translations for the language
    const languageTranslations: { [key: string]: TranslationValue } = {};
    const langCritical = languageSpecificCritical[language] || {};
    
    // Convert to TranslationValue format
    Object.entries(langCritical).forEach(([key, value]) => {
      languageTranslations[key] = { value };
    });
    
    // Cache the critical translations
    if (Object.keys(languageTranslations).length > 0) {
      translationCache.set(cacheKey, {
        data: languageTranslations,
        timestamp: Date.now(),
        ttl: CACHE_TTL
      });
      return languageTranslations;
    }
  } catch (error) {
    console.warn(`Failed to load translations for ${language}:`, error);
  }
  
  // Final fallback to empty object
  return {};
};

// Clear translation cache
export const clearTranslationCache = () => {
  translationCache.clear();
};

// Preload essential translations for better performance
export const preloadEssentialTranslations = async (language: Language) => {
  try {
    await loadLanguageSpecificTranslations(language);
  } catch (error) {
    console.warn('Failed to preload translations:', error);
    return {};
  }
};

// Optimized hook with better performance
export const useOptimizedTranslation = () => {
  const { data: session } = useSession();
  const [translations, setTranslations] = useState<{ [key: string]: TranslationValue }>({});
  const [language, setLanguageState] = useState<Language>('English');
  const [isLoading, setIsLoading] = useState(false);
  const [lastLoadedLanguage, setLastLoadedLanguage] = useState<Language | null>(null);

  // Initialize language from multiple sources
  useEffect(() => {
    const initializeLanguage = () => {
      // Priority order: session > localStorage > browser > default
      if (session?.user?.language && isValidLanguage(session.user.language)) {
        setLanguageState(session.user.language as Language);
        return;
      }
      
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('userLanguage');
        if (stored && isValidLanguage(stored)) {
          setLanguageState(stored as Language);
          return;
        }
        
        const browserLang = getBrowserLanguage();
        if (isValidLanguage(browserLang)) {
          setLanguageState(browserLang);
          return;
        }
      }
      
      // Default fallback
      setLanguageState('English');
    };
    
    initializeLanguage();
  }, [session]);

  // Load translations only when language changes
  useEffect(() => {
    if (language === lastLoadedLanguage) return;
    
    const loadLanguageTranslations = async () => {
      setIsLoading(true);
      try {
        const langTranslations = await loadLanguageSpecificTranslations(language);
        setTranslations(langTranslations);
        setLastLoadedLanguage(language);
      } catch (error) {
        console.error('Failed to load translations:', error);
        // Fallback to critical translations
        setTranslations({});
      } finally {
        setIsLoading(false);
      }
    };

    loadLanguageTranslations();
  }, [language, lastLoadedLanguage]);

  // Memoized translation function for better performance
  const t = useCallback((key: string, params?: { [key: string]: string | number }): string => {
    // First try to get translation from current language
    const translation = translations[key];
    if (translation) {
      let result = translation.value;

      // Optimized parameter replacement
      if (params) {
        result = Object.entries(params).reduce((str, [param, value]) => {
          return str.replace(new RegExp(`{{${param}}}`, 'g'), String(value));
        }, result);
      }

      return result;
    }

    // Fallback to critical translations for current language
    const langCritical = languageSpecificCritical[language];
    if (langCritical && langCritical[key]) {
      let result = langCritical[key];

      // Apply parameters to fallback translation too
      if (params) {
        result = Object.entries(params).reduce((str, [param, value]) => {
          return str.replace(new RegExp(`{{${param}}}`, 'g'), String(value));
        }, result);
      }

      return result;
    }

    // Fallback to English critical translations
    if (criticalTranslations[key]) {
      let result = criticalTranslations[key];

      // Apply parameters to fallback translation too
      if (params) {
        result = Object.entries(params).reduce((str, [param, value]) => {
          return str.replace(new RegExp(`{{${param}}}`, 'g'), String(value));
        }, result);
      }

      return result;
    }

    // Final fallback - return the key itself (better than empty string)
    // Only warn in development
    if (process.env.NODE_ENV === 'development') {
      console.warn(`Translation key not found: ${key}`);
    }
    
    return key;
  }, [translations, language]);

  // Optimized language setter with persistence
  const setLanguage = useCallback(async (newLanguage: Language) => {
    if (newLanguage === language) return;
    
    setLanguageState(newLanguage);
    
    // Save to localStorage
    if (typeof window !== 'undefined') {
        localStorage.setItem('userLanguage', newLanguage);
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
          console.warn('Failed to save user language preference');
        }
      } catch (error) {
        console.warn('Error saving user language preference:', error);
      }
    }
  }, [language, session]);

  const isValidLanguage = (lang: string): lang is Language => {
    return ['English', 'Spanish', 'French', 'German', 'Chinese', 'Italian', 'Pidgin', 'Swahili', 'Portuguese', 'Russian', 'Japanese', 'Korean', 'Arabic', 'Hindi'].includes(lang);
  };

  // Function to translate dynamic content (polls, options) using AWS Translate
  const translateDynamicContent = useCallback(async (text: string, targetLanguage: Language): Promise<string> => {
    // Don't translate if target language is English or if text is empty
    if (targetLanguage === 'English' || !text.trim()) {
      return text;
    }

    try {
      const result = await awsTranslateService.translateText(text, targetLanguage);
      return result.translatedText;
    } catch (error) {
      console.warn(`Failed to translate dynamic content: ${text}`, error);
      return text; // Return original text if translation fails
    }
  }, []);

  return {
    t,
    language,
    setLanguage,
    isLoading,
    isValidLanguage,
    translateDynamicContent
  };
};

export default useOptimizedTranslation;
