// Shared language configuration for web-app
// This is the single source of truth for language definitions

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  flag?: string;
}

// All available languages with their native names
export const ALL_LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'English', name: 'English', nativeName: 'English' },
  { code: 'Spanish', name: 'Spanish', nativeName: 'Español' },
  { code: 'French', name: 'French', nativeName: 'Français' },
  { code: 'German', name: 'German', nativeName: 'Deutsch' },
  { code: 'Chinese', name: 'Chinese', nativeName: '中文' },
  { code: 'Italian', name: 'Italian', nativeName: 'Italiano' },
  { code: 'Portuguese', name: 'Portuguese', nativeName: 'Português' },
  { code: 'Russian', name: 'Russian', nativeName: 'Русский' },
  { code: 'Japanese', name: 'Japanese', nativeName: '日本語' },
  { code: 'Korean', name: 'Korean', nativeName: '한국어' },
  { code: 'Arabic', name: 'Arabic', nativeName: 'العربية' },
  { code: 'Hindi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'Pidgin', name: 'Pidgin', nativeName: 'Pidgin' },
  { code: 'Swahili', name: 'Swahili', nativeName: 'Kiswahili' },
  { code: 'Hebrew', name: 'Hebrew', nativeName: 'עברית', flag: '🇮🇱' },
];

// Helper function to get language options filtered by enabled languages
export function getEnabledLanguageOptions(enabledLanguages: string[]): LanguageOption[] {
  return ALL_LANGUAGE_OPTIONS.filter(lang => 
    enabledLanguages.includes(lang.code)
  );
}

// Helper function to get language name by code
export function getLanguageName(code: string, useNativeName: boolean = false): string {
  const language = ALL_LANGUAGE_OPTIONS.find(lang => lang.code === code);
  if (!language) return code;
  return useNativeName ? language.nativeName : language.name;
}
