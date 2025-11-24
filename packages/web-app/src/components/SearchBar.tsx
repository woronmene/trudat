'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { FiSearch } from 'react-icons/fi';
import { useSearch } from '@/contexts/SearchContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

export function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { searchQuery, setSearchQuery, isSearching, setIsSearching } = useSearch();
  const { t } = useTranslation();
  const { colors, isLoading } = useTheme();
  const [localQuery, setLocalQuery] = useState('');
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch by only rendering after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Clear search when navigating away from search page
  useEffect(() => {
    if (pathname !== '/search') {
      setSearchQuery('');
      setIsSearching(false);
      setLocalQuery('');
    }
  }, [pathname, setSearchQuery, setIsSearching]);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Handle input change with debouncing
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalQuery(value);

    // Clear any existing timer
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    // Set a new timer
    const timer = setTimeout(() => {
      if (value.trim()) {
        setSearchQuery(value);
        setIsSearching(true);
        router.push(`/search?q=${encodeURIComponent(value)}`);
      } else {
        setSearchQuery('');
        setIsSearching(false);
      }
    }, 800); // Increased to 800ms for better typing experience

    setDebounceTimer(timer);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [debounceTimer]);

  // Handle form submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (localQuery.trim()) {
      setSearchQuery(localQuery);
      setIsSearching(true);
      router.push(`/search?q=${encodeURIComponent(localQuery)}`);
    }
  };

  // Handle keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const input = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (input) {
          input.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted || isLoading) {
    return (
      <div className="relative flex-1 max-w-xs">
        <div className="relative flex items-center">
          <div 
            className="w-full px-3 py-2 pl-8 pr-10 text-sm rounded-lg animate-pulse h-10"
            style={{ 
              backgroundColor: 'var(--bg-secondary, #2A2A2A)', 
              color: 'var(--text-primary, #FFFFFF)' 
            }}
          ></div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSearch} className="relative flex-1 max-w-xs">
      <div className="relative flex items-center">
        <input
          type="text"
          value={localQuery}
          onChange={handleInputChange}
          placeholder={t('search.placeholder')}
          className="w-full px-3 py-2 pl-8 pr-10 text-sm rounded-lg focus:outline-none focus:ring-2 transition-colors"
          style={{ 
            backgroundColor: colors.background.secondary, 
            color: colors.text.primary,
            border: `1px solid ${colors.ui.border}`,
            focusRingColor: colors.brand.primary
          }}
        />
        <FiSearch 
          className="absolute left-2.5 top-1/2 transform -translate-y-1/2" 
          style={{ color: colors.text.secondary }}
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 transform -translate-y-1/2 transition-colors"
          style={{ color: colors.text.secondary }}
          onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
          onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          title={t('search.submit')}
        >
          <FiSearch className="w-4 h-4" />
        </button>
        <kbd 
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs hidden sm:block"
          style={{ color: colors.text.secondary }}
        >
          ⌘K
        </kbd>
      </div>
    </form>
  );
} 