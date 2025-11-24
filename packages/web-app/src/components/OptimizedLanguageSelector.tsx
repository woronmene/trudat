'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOptimizedTranslation, type Language } from '@/lib/i18n/optimizedTranslationsV2';

interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
  region?: string;
}

const languages: LanguageOption[] = [
  { code: 'English', name: 'English', nativeName: 'English', flag: '🇺🇸', region: 'United States' },
  { code: 'Spanish', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', region: 'Spain' },
  { code: 'French', name: 'French', nativeName: 'Français', flag: '🇫🇷', region: 'France' },
  { code: 'German', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', region: 'Germany' },
  { code: 'Chinese', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', region: 'China' },
  { code: 'Italian', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', region: 'Italy' },
  { code: 'Pidgin', name: 'Pidgin', nativeName: 'Pidgin', flag: '🇳🇬', region: 'Nigeria' },
  { code: 'Swahili', name: 'Swahili', nativeName: 'Kiswahili', flag: '🇹🇿', region: 'Tanzania' },
  { code: 'Portuguese', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', region: 'Portugal' },
  { code: 'Russian', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', region: 'Russia' },
  { code: 'Japanese', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', region: 'Japan' },
  { code: 'Korean', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', region: 'South Korea' },
  { code: 'Arabic', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', region: 'Saudi Arabia' },
  { code: 'Hindi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', region: 'India' },
];

interface OptimizedLanguageSelectorProps {
  className?: string;
  variant?: 'dropdown' | 'inline' | 'modal';
  showSearch?: boolean;
  showFlags?: boolean;
  showNativeNames?: boolean;
  maxHeight?: string;
  onLanguageChange?: (language: Language) => void;
}

export default function OptimizedLanguageSelector({
  className = '',
  variant = 'dropdown',
  showSearch = true,
  showFlags = true,
  showNativeNames = true,
  maxHeight = '300px',
  onLanguageChange,
}: OptimizedLanguageSelectorProps) {
  const { language, setLanguage, isLoading, enabledLanguages } = useOptimizedTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  // Filter languages to only show enabled ones
  const availableLanguages = React.useMemo(() => 
    languages.filter(lang => enabledLanguages.includes(lang.code)), 
    [enabledLanguages]
  );

  const currentLanguage = React.useMemo(() => 
    availableLanguages.find(lang => lang.code === language), [language, availableLanguages]
  );

  // Filter languages based on search term
  const filteredLanguages = React.useMemo(() => {
    if (!searchTerm) return availableLanguages;
    
    const term = searchTerm.toLowerCase();
    return availableLanguages.filter(lang => 
      lang.name.toLowerCase().includes(term) ||
      lang.nativeName.toLowerCase().includes(term) ||
      lang.region?.toLowerCase().includes(term)
    );
  }, [searchTerm, availableLanguages]);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Focus search input when dropdown opens
  React.useEffect(() => {
    if (isOpen && showSearch && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isOpen, showSearch]);

  const handleLanguageChange = async (newLanguage: Language) => {
    if (newLanguage === language) return;
    
    try {
      await setLanguage(newLanguage);
      onLanguageChange?.(newLanguage);
      setIsOpen(false);
      setSearchTerm('');
    } catch (error) {
      console.error('Failed to change language:', error);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setSearchTerm('');
    }
  };

  if (variant === 'inline') {
    return (
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {availableLanguages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            disabled={isLoading}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
              language === lang.code
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:shadow-sm'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            {showFlags && <span className="text-base">{lang.flag}</span>}
            <span>{showNativeNames ? lang.nativeName : lang.name}</span>
          </button>
        ))}
      </div>
    );
  }

  if (variant === 'modal') {
    return (
      <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${className}`}>
        <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6 max-w-md w-full mx-4 max-h-[80vh] overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Select Language</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          
          {showSearch && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search languages..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}
          
          <div className="overflow-y-auto" style={{ maxHeight }}>
            {filteredLanguages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                disabled={isLoading}
                className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                  language === lang.code
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center space-x-3">
                  {showFlags && <span className="text-xl">{lang.flag}</span>}
                  <div className="text-left">
                    <div className="font-medium">{showNativeNames ? lang.nativeName : lang.name}</div>
                    {showNativeNames && lang.nativeName !== lang.name && (
                      <div className="text-sm opacity-75">{lang.name}</div>
                    )}
                  </div>
                </div>
                {language === lang.code && <Check className="w-5 h-5" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Default dropdown variant
  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isLoading}
        className={`flex items-center space-x-2 px-4 py-2 bg-[#1A1A1A] border border-[#333333] rounded-lg text-white hover:bg-[#2A2A2A] transition-colors ${
          isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        {showFlags && currentLanguage && <span>{currentLanguage.flag}</span>}
        <span>{currentLanguage?.nativeName || currentLanguage?.name || 'Select Language'}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-[#1A1A1A] border border-[#333333] rounded-lg shadow-lg z-50">
          {showSearch && (
            <div className="p-3 border-b border-[#333333]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search languages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 text-sm"
                />
              </div>
            </div>
          )}
          
          <div className="overflow-y-auto" style={{ maxHeight }}>
            {filteredLanguages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                disabled={isLoading}
                className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors ${
                  language === lang.code
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center space-x-3">
                  {showFlags && <span className="text-lg">{lang.flag}</span>}
                  <div>
                    <div className="font-medium">{showNativeNames ? lang.nativeName : lang.name}</div>
                    {showNativeNames && lang.nativeName !== lang.name && (
                      <div className="text-sm opacity-75">{lang.name}</div>
                    )}
                  </div>
                </div>
                {language === lang.code && <Check className="w-5 h-5" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
