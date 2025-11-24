/**
 * Unified Legal Content Management
 * 
 * This module provides a centralized way to manage legal content
 * across all platforms (web, mobile, admin) with consistent
 * language handling and caching.
 */

export type LegalPage = 'terms-of-service' | 'privacy-policy' | 'data-protection' | 'cookies' | 'accessibility';

export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ru' | 'ja' | 'ko' | 'zh' | 'ar' | 'hi' | 'pidgin' | 'sw' | 'he';

export interface LegalContent {
  page: LegalPage;
  language: LanguageCode;
  content: string;
  title: string;
  lastUpdated: Date;
  isActive: boolean;
}

export interface LegalContentResponse {
  success: boolean;
  content?: LegalContent;
  error?: string;
}

// Language mapping from platform-specific codes to unified codes
export const LANGUAGE_CODE_MAP: Record<string, LanguageCode> = {
  // Web app language names to codes
  'English': 'en',
  'Spanish': 'es',
  'French': 'fr',
  'German': 'de',
  'Italian': 'it',
  'Portuguese': 'pt',
  'Russian': 'ru',
  'Japanese': 'ja',
  'Korean': 'ko',
  'Chinese': 'zh',
  'Arabic': 'ar',
  'Hindi': 'hi',
  'Pidgin': 'pidgin',
  'Swahili': 'sw',
  'Hebrew': 'he',
  
  // Admin app codes (already correct)
  'en': 'en',
  'es': 'es',
  'fr': 'fr',
  'de': 'de',
  'it': 'it',
  'pt': 'pt',
  'ru': 'ru',
  'ja': 'ja',
  'ko': 'ko',
  'zh': 'zh',
  'ar': 'ar',
  'hi': 'hi',
  'pidgin': 'pidgin',
  'sw': 'sw',
  'he': 'he',
};

// Reverse mapping for display
export const LANGUAGE_DISPLAY_MAP: Record<LanguageCode, { name: string; flag: string; nativeName: string }> = {
  'en': { name: 'English', flag: '🇺🇸', nativeName: 'English' },
  'es': { name: 'Spanish', flag: '🇪🇸', nativeName: 'Español' },
  'fr': { name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  'de': { name: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  'it': { name: 'Italian', flag: '🇮🇹', nativeName: 'Italiano' },
  'pt': { name: 'Portuguese', flag: '🇵🇹', nativeName: 'Português' },
  'ru': { name: 'Russian', flag: '🇷🇺', nativeName: 'Русский' },
  'ja': { name: 'Japanese', flag: '🇯🇵', nativeName: '日本語' },
  'ko': { name: 'Korean', flag: '🇰🇷', nativeName: '한국어' },
  'zh': { name: 'Chinese', flag: '🇨🇳', nativeName: '中文' },
  'ar': { name: 'Arabic', flag: '🇸🇦', nativeName: 'العربية' },
  'hi': { name: 'Hindi', flag: '🇮🇳', nativeName: 'हिन्दी' },
  'pidgin': { name: 'Pidgin', flag: '🇳🇬', nativeName: 'Pidgin' },
  'sw': { name: 'Swahili', flag: '🇹🇿', nativeName: 'Kiswahili' },
  'he': { name: 'Hebrew', flag: '🇮🇱', nativeName: 'עברית' },
};

// Page titles in English (can be translated later)
export const LEGAL_PAGE_TITLES: Record<LegalPage, string> = {
  'terms-of-service': 'Terms of Service',
  'privacy-policy': 'Privacy Policy',
  'data-protection': 'Data Protection',
  'cookies': 'Cookie Policy',
  'accessibility': 'Accessibility Statement',
};

/**
 * Normalize language code from any platform format to unified format
 */
export function normalizeLanguageCode(input: string): LanguageCode {
  const normalized = LANGUAGE_CODE_MAP[input] || 'en';
  return normalized;
}

/**
 * Get display information for a language code
 */
export function getLanguageDisplayInfo(code: LanguageCode) {
  return LANGUAGE_DISPLAY_MAP[code];
}

/**
 * Get all supported languages
 */
export function getSupportedLanguages(): Array<{ code: LanguageCode; name: string; flag: string; nativeName: string }> {
  return Object.entries(LANGUAGE_DISPLAY_MAP).map(([code, info]) => ({
    code: code as LanguageCode,
    ...info
  }));
}

/**
 * Generate database key for legal content
 */
export function generateLegalContentKey(page: LegalPage, language: LanguageCode): string {
  return `legal_page_${page}_${language}`;
}

/**
 * Parse database key to extract page and language
 */
export function parseLegalContentKey(key: string): { page: LegalPage; language: LanguageCode } | null {
  const match = key.match(/^legal_page_(.+)_(.+)$/);
  if (!match) return null;
  
  const page = match[1] as LegalPage;
  const language = match[2] as LanguageCode;
  
  if (!Object.values(LEGAL_PAGE_TITLES).includes(page) || !LANGUAGE_DISPLAY_MAP[language]) {
    return null;
  }
  
  return { page, language };
}

/**
 * Validate legal content
 */
export function validateLegalContent(content: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!content || content.trim().length === 0) {
    errors.push('Content cannot be empty');
  }
  
  if (content.length > 100000) { // 100KB limit
    errors.push('Content is too long (max 100KB)');
  }
  
  // Check for basic HTML structure
  if (!content.includes('<') && !content.includes('>')) {
    errors.push('Content should contain HTML markup');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Default legal content templates
 */
export const DEFAULT_LEGAL_CONTENT: Record<LegalPage, string> = {
  'terms-of-service': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Terms of Service</h1>
        <p class="text-gray-300 leading-relaxed">
          Welcome to TruDat. These Terms of Service govern your use of our platform.
        </p>
      </section>
      
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Acceptance of Terms</h2>
        <p class="text-gray-300 leading-relaxed">
          By accessing and using TruDat, you accept and agree to be bound by the terms and provision of this agreement.
        </p>
      </section>
    </div>
  `,
  
  'privacy-policy': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Privacy Policy</h1>
        <p class="text-gray-300 leading-relaxed">
          At TruDat, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your information.
        </p>
      </section>
      
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Information We Collect</h2>
        <p class="text-gray-300 leading-relaxed">
          We collect information you provide directly to us, such as when you create an account or use our services.
        </p>
      </section>
    </div>
  `,
  
  'data-protection': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Data Protection</h1>
        <p class="text-gray-300 leading-relaxed">
          TruDat is committed to protecting your personal data in accordance with applicable data protection laws.
        </p>
      </section>
      
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Your Rights</h2>
        <p class="text-gray-300 leading-relaxed">
          You have the right to access, rectify, erase, and port your personal data.
        </p>
      </section>
    </div>
  `,
  
  'cookies': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Cookie Policy</h1>
        <p class="text-gray-300 leading-relaxed">
          This Cookie Policy explains how TruDat uses cookies and similar technologies.
        </p>
      </section>
      
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">What Are Cookies</h2>
        <p class="text-gray-300 leading-relaxed">
          Cookies are small text files that are placed on your device when you visit our website.
        </p>
      </section>
    </div>
  `,
  
  'accessibility': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Accessibility Statement</h1>
        <p class="text-gray-300 leading-relaxed">
          TruDat is committed to ensuring digital accessibility for people of all abilities.
        </p>
      </section>
      
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Our Commitment</h2>
        <p class="text-gray-300 leading-relaxed">
          We strive to continually improve the user experience for everyone and apply relevant accessibility standards.
        </p>
      </section>
    </div>
  `,
};
