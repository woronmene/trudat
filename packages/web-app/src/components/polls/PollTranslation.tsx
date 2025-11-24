'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { Languages, RotateCcw } from 'lucide-react';

interface PollTranslationProps {
  originalText: string;
  className?: string;
  showTooltip?: boolean;
  tooltipPosition?: 'top' | 'bottom' | 'left' | 'right';
}

export function PollTranslation({ 
  originalText, 
  className = '', 
  showTooltip = true,
  tooltipPosition = 'top'
}: PollTranslationProps) {
  const { language, t } = useTranslation();
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isTranslated, setIsTranslated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTooltipState, setShowTooltipState] = useState(false);

  const handleTranslate = async () => {
    if (isTranslated) {
      // Show original
      setIsTranslated(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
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
  if (isEnglish) {
    return <span className={className}>{displayText}</span>;
  }

  const tooltipClasses = {
    top: 'absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    bottom: 'absolute top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'absolute right-full top-1/2 transform -translate-y-1/2 mr-2',
    right: 'absolute left-full top-1/2 transform -translate-y-1/2 ml-2'
  };

  return (
    <span 
      className="group relative inline-block"
      onMouseEnter={() => showTooltip && setShowTooltipState(true)}
      onMouseLeave={() => showTooltip && setShowTooltipState(false)}
    >
      <span className={className}>{displayText}</span>
      
      {/* Translation button - appears on hover */}
      <button
        onClick={handleTranslate}
        disabled={isLoading}
        className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 rounded hover:bg-gray-700 text-gray-400 hover:text-white inline-flex items-center"
        title={isTranslated ? t('translation.showOriginal') : t('translation.translate')}
      >
        {isLoading ? (
          <RotateCcw className="w-3 h-3 animate-spin" />
        ) : (
          <Languages className="w-3 h-3" />
        )}
      </button>

      {/* Translation tooltip */}
      {showTooltip && showTooltipState && (
        <div className={`${tooltipClasses[tooltipPosition]} z-50`}>
          <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 shadow-lg border border-gray-700 max-w-xs">
            <div className="flex items-center gap-2 mb-1">
              <Languages className="w-3 h-3 text-blue-400" />
              <span className="font-medium">{t('translation.quickTranslate')}</span>
            </div>
            {isTranslated ? (
              <div>
                <div className="text-gray-300 mb-1">{t('translation.original')}</div>
                <div className="text-white mb-2">{originalText}</div>
                <div className="text-gray-300 mb-1">{t('translation.translated')}</div>
                <div className="text-white">{translatedText}</div>
              </div>
            ) : (
              <div>
                <button
                  onClick={handleTranslate}
                  disabled={isLoading}
                  className="text-blue-400 hover:text-blue-300 text-xs underline"
                >
                  {isLoading ? t('translation.translating') : t('translation.translateNow')}
                </button>
              </div>
            )}
            {error && (
              <div className="text-red-400 text-xs mt-1">
                {error}
              </div>
            )}
          </div>
          {/* Tooltip arrow */}
          <div className={`absolute ${tooltipPosition === 'top' ? 'top-full left-1/2 transform -translate-x-1/2' : 
            tooltipPosition === 'bottom' ? 'bottom-full left-1/2 transform -translate-x-1/2' :
            tooltipPosition === 'left' ? 'left-full top-1/2 transform -translate-y-1/2' :
            'right-full top-1/2 transform -translate-y-1/2'}`}>
            <div className={`w-0 h-0 border-4 border-transparent ${
              tooltipPosition === 'top' ? 'border-t-gray-900' :
              tooltipPosition === 'bottom' ? 'border-b-gray-900' :
              tooltipPosition === 'left' ? 'border-l-gray-900' :
              'border-r-gray-900'
            }`}></div>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && !showTooltip && (
        <span className="block mt-1 text-xs text-red-400 bg-red-900/20 px-2 py-1 rounded">
          {error}
        </span>
      )}
    </span>
  );
}
