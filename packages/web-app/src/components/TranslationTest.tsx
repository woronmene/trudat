'use client';

import React from 'react';
import { useTranslation } from '@/contexts/TranslationContext';

export default function TranslationTest() {
  const { t, language, setLanguage, isLoading } = useTranslation();

  const testKeys = [
    'common.loading',
    'common.error',
    'common.success',
    'navigation.home',
    'navigation.dashboard',
    'comments.title',
    'comments.submit',
    'test.missing.key'
  ];

  return (
    <div className="p-4 border rounded-lg bg-gray-100">
      <h2 className="text-lg font-bold mb-4">Translation System Test</h2>
      
      <div className="mb-4">
        <p><strong>Current Language:</strong> {language}</p>
        <p><strong>Loading:</strong> {isLoading ? 'Yes' : 'No'}</p>
      </div>

      <div className="mb-4">
        <h3 className="font-semibold mb-2">Test Translations:</h3>
        {testKeys.map(key => (
          <div key={key} className="mb-1">
            <span className="text-sm text-gray-600">{key}:</span> 
            <span className="ml-2">{t(key)}</span>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <h3 className="font-semibold mb-2">Language Switcher:</h3>
        <div className="flex gap-2">
          {['English', 'Spanish', 'French', 'German'].map(lang => (
            <button
              key={lang}
              onClick={() => setLanguage(lang as any)}
              className={`px-3 py-1 rounded text-sm ${
                language === lang 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
