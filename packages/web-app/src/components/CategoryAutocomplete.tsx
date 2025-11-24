'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { Search, Plus, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Category {
  id: string;
  name: string;
  description?: string;
  isApproved?: boolean;
}

interface CategoryAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (category: Category) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function CategoryAutocomplete({
  value,
  onChange,
  onSelect,
  placeholder = 'Type to search categories...',
  disabled = false,
  className = ''
}: CategoryAutocompleteProps) {
  const { t } = useTranslation();
  const [suggestions, setSuggestions] = useState<Category[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (searchTerm: string) => {
      if (!searchTerm.trim()) {
        setSuggestions([]);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(`/api/categories?search=${encodeURIComponent(searchTerm)}`);
        if (response.ok) {
          const data = await response.json();
          setSuggestions(data.filter((cat: Category) => cat.isApproved !== false));
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setIsLoading(false);
      }
    }, 300),
    []
  );

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    
    if (newValue.trim()) {
      debouncedSearch(newValue);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Handle suggestion selection
  const handleSuggestionClick = (category: Category) => {
    onSelect(category);
    onChange(category.name);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  // Handle creating new category
  const handleCreateCategory = async () => {
    if (!value.trim()) {
      toast.error(t('categories.nameRequired'));
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: value.trim(),
          description: `Category for ${value.trim()}`
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        // If category already exists, use the existing one
        if (data.category) {
          onSelect(data.category);
          onChange(data.category.name);
          toast.success(t('categories.categorySelected'));
          setShowSuggestions(false);
          setSuggestions([]);
          return;
        }
        throw new Error(data.error || t('categories.createError'));
      }

      onSelect(data);
      onChange(data.name);
      toast.success(data.isApproved ? t('categories.createdSuccess') : t('categories.createdPending'));
      setShowSuggestions(false);
      setSuggestions([]);
    } catch (error: any) {
      console.error('Error creating category:', error);
      toast.error(error.message);
    } finally {
      setIsCreating(false);
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions.length > 0) {
        handleSuggestionClick(suggestions[0]);
      } else if (value.trim()) {
        handleCreateCategory();
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        inputRef.current && 
        !inputRef.current.contains(event.target as Node) &&
        suggestionsRef.current && 
        !suggestionsRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => value.trim() && setShowSuggestions(true)}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 disabled:opacity-50"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setSuggestions([]);
              setShowSuggestions(false);
            }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          {isLoading ? (
            <div className="p-3 text-center text-gray-400">
              {t('categories.searching')}...
            </div>
          ) : suggestions.length > 0 ? (
            <>
              {suggestions.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSuggestionClick(category)}
                  className="w-full px-4 py-2 text-left text-white hover:bg-gray-700 focus:bg-gray-700 focus:outline-none"
                >
                  {category.name}
                </button>
              ))}
              {value.trim() && !suggestions.find(cat => cat.name.toLowerCase() === value.toLowerCase()) && (
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  disabled={isCreating}
                  className="w-full px-4 py-2 text-left text-green-400 hover:bg-gray-700 focus:bg-gray-700 focus:outline-none border-t border-gray-700 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  {isCreating ? t('categories.creating') : t('categories.createNew', { params: { name: value } })}
                </button>
              )}
            </>
          ) : value.trim() ? (
            <button
              type="button"
              onClick={handleCreateCategory}
              disabled={isCreating}
              className="w-full px-4 py-2 text-left text-green-400 hover:bg-gray-700 focus:bg-gray-700 focus:outline-none flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {isCreating ? t('categories.creating') : t('categories.createNew', { params: { name: value } })}
            </button>
          ) : (
            <div className="p-3 text-center text-gray-400">
              {t('categories.startTyping')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
