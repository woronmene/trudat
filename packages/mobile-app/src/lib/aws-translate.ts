import { TranslateClient, TranslateTextCommand } from '@aws-sdk/client-translate';

// AWS Translate configuration
interface AWSTranslateConfig {
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  enabled: boolean;
}

// Language mapping for AWS Translate
const AWS_LANGUAGE_CODES: Record<string, string> = {
  'English': 'en',
  'Spanish': 'es',
  'French': 'fr',
  'German': 'de',
  'Chinese': 'zh',
  'Italian': 'it',
  'Portuguese': 'pt',
  'Russian': 'ru',
  'Japanese': 'ja',
  'Korean': 'ko',
  'Arabic': 'ar',
  'Hindi': 'hi',
  'Pidgin': 'en', // Fallback to English
  'Swahili': 'sw',
};

// Translation cache for performance
const translationCache = new Map<string, string>();

export class AWSTranslateService {
  private client: TranslateClient | null = null;
  private config: AWSTranslateConfig;

  constructor() {
    this.config = {
      accessKeyId: process.env.AWS_TRANSLATE_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_TRANSLATE_SECRET_ACCESS_KEY || '',
      region: process.env.AWS_TRANSLATE_REGION || 'us-east-1',
      enabled: process.env.AWS_TRANSLATE_ENABLED === 'true',
    };

    if (this.config.enabled && this.config.accessKeyId && this.config.secretAccessKey) {
      this.initializeClient();
    }
  }

  private initializeClient() {
    try {
      this.client = new TranslateClient({
        region: this.config.region,
        credentials: {
          accessKeyId: this.config.accessKeyId,
          secretAccessKey: this.config.secretAccessKey,
        },
      });
      console.log('AWS Translate client initialized successfully');
    } catch (error) {
      console.error('Failed to initialize AWS Translate client:', error);
      this.client = null;
    }
  }

  /**
 * Translate dynamic user-generated content using AWS Translate
 * This is ONLY for content that doesn't have predefined translation keys
 * (e.g., user comments, forum posts, dynamic content)
 */
async translateText(text: string, targetLanguage: string): Promise<{
  translatedText: string;
  originalText: string;
  targetLanguage: string;
  isTranslated: boolean;
  confidence?: number;
  sourceLanguage?: string;
}> {
    // Check if AWS Translate is enabled
    if (!this.config.enabled || !this.client) {
      return {
        translatedText: text,
        originalText: text,
        targetLanguage,
        isTranslated: false,
      };
    }

    // Check cache first
    const cacheKey = `${text}:${targetLanguage}`;
    if (translationCache.has(cacheKey)) {
      return {
        translatedText: translationCache.get(cacheKey)!,
        originalText: text,
        targetLanguage,
        isTranslated: true,
        confidence: 1.0, // Cached translations get full confidence
      };
    }

    try {
      // Get AWS language code
      const awsTargetLanguage = AWS_LANGUAGE_CODES[targetLanguage];
      if (!awsTargetLanguage) {
        throw new Error(`Unsupported language: ${targetLanguage}`);
      }

      // Don't translate if target language is English and text appears to be English
      if (awsTargetLanguage === 'en' && this.isEnglishText(text)) {
        return {
          translatedText: text,
          originalText: text,
          targetLanguage,
          isTranslated: false,
        };
      }

      const command = new TranslateTextCommand({
        Text: text,
        SourceLanguageCode: 'auto', // AWS will auto-detect source language
        TargetLanguageCode: awsTargetLanguage,
      });

      const response = await this.client.send(command);

      if (response.TranslatedText) {
        // Cache the translation
        translationCache.set(cacheKey, response.TranslatedText);

        return {
          translatedText: response.TranslatedText,
          originalText: text,
          targetLanguage,
          isTranslated: true,
          confidence: response.AppliedSettings?.TranslationSettings?.Formality || 1.0,
          sourceLanguage: response.SourceLanguageCode,
        };
      } else {
        throw new Error('No translation received from AWS Translate');
      }
    } catch (error) {
      console.error('AWS Translate error:', error);
      
      // Fallback to demo translation for development
      if (process.env.NODE_ENV === 'development') {
        return this.fallbackTranslation(text, targetLanguage);
      }
      
      throw new Error(`Translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if text appears to be English
   */
  private isEnglishText(text: string): boolean {
    // Simple heuristic: check if text contains mostly English characters
    const englishPattern = /^[a-zA-Z\s.,!?;:'"()-]+$/;
    return englishPattern.test(text.trim());
  }

  /**
   * Fallback translation for development
   */
  private fallbackTranslation(text: string, targetLanguage: string) {
    const demoTranslations: Record<string, Record<string, string>> = {
      'Spanish': {
        'Hello': 'Hola',
        'How are you?': '¿Cómo estás?',
        'Thank you': 'Gracias',
        'Good morning': 'Buenos días',
        'Good night': 'Buenas noches',
        'Yes': 'Sí',
        'No': 'No',
        'Please': 'Por favor',
        'Sorry': 'Lo siento',
        'Good': 'Bueno',
        'Bad': 'Malo',
        'Great': 'Excelente',
        'Interesting': 'Interesante',
        'I agree': 'Estoy de acuerdo',
        'I disagree': 'No estoy de acuerdo',
        'This is good': 'Esto está bien',
        'This is bad': 'Esto está mal',
        'I like this': 'Me gusta esto',
        'I don\'t like this': 'No me gusta esto',
      },
      'French': {
        'Hello': 'Bonjour',
        'How are you?': 'Comment allez-vous?',
        'Thank you': 'Merci',
        'Good morning': 'Bonjour',
        'Good night': 'Bonne nuit',
        'Yes': 'Oui',
        'No': 'Non',
        'Please': 'S\'il vous plaît',
        'Sorry': 'Désolé',
        'Good': 'Bon',
        'Bad': 'Mauvais',
        'Great': 'Excellent',
        'Interesting': 'Intéressant',
        'I agree': 'Je suis d\'accord',
        'I disagree': 'Je ne suis pas d\'accord',
        'This is good': 'C\'est bien',
        'This is bad': 'C\'est mauvais',
        'I like this': 'J\'aime ça',
        'I don\'t like this': 'Je n\'aime pas ça',
      },
      'German': {
        'Hello': 'Hallo',
        'How are you?': 'Wie geht es dir?',
        'Thank you': 'Danke',
        'Good morning': 'Guten Morgen',
        'Good night': 'Gute Nacht',
        'Yes': 'Ja',
        'No': 'Nein',
        'Please': 'Bitte',
        'Sorry': 'Entschuldigung',
        'Good': 'Gut',
        'Bad': 'Schlecht',
        'Great': 'Großartig',
        'Interesting': 'Interessant',
        'I agree': 'Ich stimme zu',
        'I disagree': 'Ich stimme nicht zu',
        'This is good': 'Das ist gut',
        'This is bad': 'Das ist schlecht',
        'I like this': 'Das gefällt mir',
        'I don\'t like this': 'Das gefällt mir nicht',
      },
    };

    const translations = demoTranslations[targetLanguage];
    const translatedText = translations?.[text] || text;

    return {
      translatedText,
      originalText: text,
      targetLanguage,
      isTranslated: translations?.[text] ? true : false,
      confidence: translations?.[text] ? 0.8 : 0.0,
    };
  }

  /**
   * Clear translation cache
   */
  clearCache() {
    translationCache.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      size: translationCache.size,
      keys: Array.from(translationCache.keys()),
    };
  }

  /**
   * Check if AWS Translate is available
   */
  isAvailable(): boolean {
    return this.config.enabled && this.client !== null;
  }

  /**
   * Get supported languages
   */
  getSupportedLanguages(): string[] {
    return Object.keys(AWS_LANGUAGE_CODES);
  }
}

// Export singleton instance
export const awsTranslateService = new AWSTranslateService();
