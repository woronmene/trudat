type Translations = {
  [key: string]: string;
};

const translations: { [key: string]: Translations } = {
  en: {
    // Add your English translations here
  },
  // Add more languages as needed
};

let currentLanguage = 'en';

export function setLanguage(language: string) {
  currentLanguage = language;
}

export function t(key: string): string {
  return translations[currentLanguage]?.[key] || key;
}

export function getCurrentLanguage(): string {
  return currentLanguage;
} 