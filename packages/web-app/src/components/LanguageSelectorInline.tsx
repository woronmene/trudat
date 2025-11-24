'use client';

import React from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { Languages } from 'lucide-react';
import { getEnabledLanguageOptions } from '@/lib/i18n/languageConfig';

export function LanguageSelectorInline() {
  const { t, language, setLanguage, enabledLanguages } = useTranslation();

  // Get enabled languages from shared config
  const languages = getEnabledLanguageOptions(enabledLanguages);

  return (
    <div className="flex items-center gap-2">
      <Languages className="w-4 h-4 text-gray-400" />
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="bg-transparent text-sm text-gray-300 border border-gray-600 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}
