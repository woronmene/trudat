'use client';

import React, { useState } from 'react';
import { Languages, RotateCcw } from 'lucide-react';

interface CommentTranslationProps {
  originalText: string;
  className?: string;
}

export function CommentTranslation({ originalText, className = '' }: CommentTranslationProps) {
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isTranslated, setIsTranslated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<string>('English');

  // Get user's language preference from localStorage or default to English
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedLanguage = localStorage.getItem('userLanguage');
      if (storedLanguage) {
        setLanguage(storedLanguage);
      }
    }
  }, []);

  // Debug logging
  const handleTranslate = async () => {
    if (isTranslated) {
      // Show original
      setIsTranslated(false);
      setError(null);
      return;
    }

    // Check if language is available
    if (!language) {
      setError('Language not available');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // AWS Translate for dynamic user-generated content only
      // Static UI elements use the existing translation system
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: originalText,
          targetLanguage: language,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Translation failed');
      }

      // Check if translation was actually performed
      if (data.isTranslated === false) {
        setError('Translation not available for this text');
        return;
      }

      setTranslatedText(data.translatedText);
      setIsTranslated(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Translation failed';
      setError(errorMessage);
      console.error('Translation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const displayText = isTranslated ? translatedText : originalText;
  const isEnglish = language === 'English';

  // Don't show translate button if the content is already in English and user's language is English
  // or if language is not available
  if (isEnglish || !language) {
    return <span className={className}>{displayText}</span>;
  }

  return (
    <>
      <span className={className}>{displayText}</span>
      
      {/* Translation button - appears on hover */}
      <button
        onClick={handleTranslate}
        disabled={isLoading}
        className="ml-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-white inline-flex items-center"
        title={isTranslated ? 'Show Original' : 'Translate'}
      >
        {isLoading ? (
          <RotateCcw className="w-3 h-3 animate-spin" />
        ) : (
          <Languages className="w-3 h-3" />
        )}
      </button>

      {/* Error message */}
      {error && (
        <span className="block mt-1 text-xs text-red-400 bg-red-900/20 px-2 py-1 rounded">
          {error}
        </span>
      )}
    </>
  );
}
