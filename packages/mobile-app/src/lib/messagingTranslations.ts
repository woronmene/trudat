import { type Language } from '@/contexts/MobileTranslationContext';

export interface MessageTranslation {
  key: string;
  message: string;
  params?: Record<string, string | number>;
}

/**
 * Robust messaging translation function that integrates with the centralized translation system
 * @param messageKey - The translation key for the message
 * @param language - The target language
 * @param params - Optional parameters for dynamic content
 * @returns Translated message
 */
export function translateMessage(
  messageKey: string,
  language: Language = 'English',
  params?: Record<string, string | number>
): string {
  try {
    // Get translation from centralized system
    const translation = translations[messageKey]?.[language];
    
    if (translation) {
      let message = translation.value;
      
      // Replace parameters if provided
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          const regex = new RegExp(`%{${key}}`, 'g');
          message = message.replace(regex, String(value));
        });
      }
      
      return message;
    }

    // Fallback to English
    const englishTranslation = translations[messageKey]?.['English'];
    if (englishTranslation) {
      let message = englishTranslation.value;
      
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          const regex = new RegExp(`%{${key}}`, 'g');
          message = message.replace(regex, String(value));
        });
      }
      
      return message;
    }

    // Final fallback
    return messageKey;
  } catch (error) {
    console.error('Error translating message:', error);
    return messageKey;
  }
}

/**
 * Get messaging-related translation with robust error handling
 * @param key - The messaging translation key
 * @param language - The target language
 * @param params - Optional parameters
 * @returns Translated text
 */
export function getMessagingTranslation(
  key: string,
  language: Language = 'English',
  params?: Record<string, string | number>
): string {
  const fullKey = `messaging.${key}`;
  return translateMessage(fullKey, language, params);
}

/**
 * Get notification-related translation with robust error handling
 * @param key - The notification translation key
 * @param language - The target language
 * @param params - Optional parameters
 * @returns Translated text
 */
export function getNotificationTranslation(
  key: string,
  language: Language = 'English',
  params?: Record<string, string | number>
): string {
  const fullKey = `notifications.${key}`;
  return translateMessage(fullKey, language, params);
}

/**
 * Check if a messaging translation key exists
 * @param key - The translation key
 * @returns Boolean indicating if translation exists
 */
export function hasMessagingTranslation(key: string): boolean {
  const fullKey = `messaging.${key}`;
  return !!translations[fullKey];
}

/**
 * Check if a notification translation key exists
 * @param key - The translation key
 * @returns Boolean indicating if translation exists
 */
export function hasNotificationTranslation(key: string): boolean {
  const fullKey = `notifications.${key}`;
  return !!translations[fullKey];
}

/**
 * Get all available messaging translation keys
 * @returns Array of messaging translation keys
 */
export function getAvailableMessagingKeys(): string[] {
  return Object.keys(translations)
    .filter(key => key.startsWith('messaging.'))
    .map(key => key.replace('messaging.', ''));
}

/**
 * Get all available notification translation keys
 * @returns Array of notification translation keys
 */
export function getAvailableNotificationKeys(): string[] {
  return Object.keys(translations)
    .filter(key => key.startsWith('notifications.'))
    .map(key => key.replace('notifications.', ''));
}

/**
 * Format a message with parameters safely
 * @param template - The message template
 * @param params - Parameters to replace
 * @returns Formatted message
 */
export function formatMessage(
  template: string,
  params: Record<string, string | number>
): string {
  try {
    let message = template;
    
    Object.entries(params).forEach(([key, value]) => {
      const regex = new RegExp(`%{${key}}`, 'g');
      message = message.replace(regex, String(value));
    });
    
    return message;
  } catch (error) {
    console.error('Error formatting message:', error);
    return template;
  }
}

/**
 * Get user status translation
 * @param status - The user status ('online', 'offline', 'lastSeen')
 * @param language - The target language
 * @param params - Optional parameters (e.g., time for lastSeen)
 * @returns Translated status text
 */
export function getUserStatusTranslation(
  status: 'online' | 'offline' | 'lastSeen',
  language: Language = 'English',
  params?: Record<string, string | number>
): string {
  const key = status === 'lastSeen' ? 'lastSeen' : status;
  return getMessagingTranslation(key, language, params);
}

/**
 * Get message action translation
 * @param action - The message action ('sendMessage', 'typeMessage', etc.)
 * @param language - The target language
 * @returns Translated action text
 */
export function getMessageActionTranslation(
  action: string,
  language: Language = 'English'
): string {
  return getMessagingTranslation(action, language);
}

/**
 * Get conversation-related translation
 * @param key - The conversation translation key
 * @param language - The target language
 * @returns Translated text
 */
export function getConversationTranslation(
  key: string,
  language: Language = 'English'
): string {
  return getMessagingTranslation(key, language);
}

/**
 * Validate translation parameters
 * @param template - The message template
 * @param params - The parameters to validate
 * @returns Boolean indicating if parameters are valid
 */
export function validateTranslationParams(
  template: string,
  params: Record<string, string | number>
): boolean {
  try {
    const requiredParams = new Set<string>();
    const regex = /%{([^}]+)}/g;
    let match;
    
    while ((match = regex.exec(template)) !== null) {
      requiredParams.add(match[1]);
    }
    
    const providedParams = new Set(Object.keys(params));
    
    for (const required of requiredParams) {
      if (!providedParams.has(required)) {
        console.warn(`Missing required parameter: ${required}`);
        return false;
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error validating translation parameters:', error);
    return false;
  }
}

/**
 * Get translation with fallback chain
 * @param key - The translation key
 * @param language - The target language
 * @param fallbackLanguages - Array of fallback languages
 * @param params - Optional parameters
 * @returns Translated text
 */
export function getTranslationWithFallback(
  key: string,
  language: Language = 'English',
  fallbackLanguages: Language[] = ['English'],
  params?: Record<string, string | number>
): string {
  // Try primary language
  const primaryTranslation = translateMessage(key, language, params);
  if (primaryTranslation !== key) {
    return primaryTranslation;
  }
  
  // Try fallback languages
  for (const fallbackLang of fallbackLanguages) {
    if (fallbackLang !== language) {
      const fallbackTranslation = translateMessage(key, fallbackLang, params);
      if (fallbackTranslation !== key) {
        return fallbackTranslation;
      }
    }
  }
  
  // Return key as final fallback
  return key;
}
