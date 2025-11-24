'use client';

import React, { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { 
  ETHNICITY_CATEGORIES, 
  ALL_ETHNICITY_OPTIONS, 
  getEthnicityOption,
  convertLegacyEthnicity,
  type EthnicityOption 
} from '@/lib/ethnicity-config';

interface EthnicitySelectorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
  error?: string;
  showDescription?: boolean;
  variant?: 'simple' | 'categorized' | 'searchable';
}

export default function EthnicitySelector({
  value,
  onChange,
  placeholder = "Select ethnicity",
  className = "",
  required = false,
  error,
  showDescription = false,
  variant = 'categorized'
}: EthnicitySelectorProps) {
  const { colors, getTransparent } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Convert legacy values to new format
  const currentValue = value ? convertLegacyEthnicity(value) : '';
  const currentOption = currentValue ? getEthnicityOption(currentValue) : null;

  // Filter options based on search and category
  const filteredCategories = ETHNICITY_CATEGORIES.map(category => ({
    ...category,
    options: category.options.filter(option =>
      (selectedCategory === null || category.id === selectedCategory) &&
      (searchTerm === '' || 
       option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
       option.description?.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  })).filter(category => category.options.length > 0);

  const handleOptionSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    setSearchTerm('');
    setSelectedCategory(null);
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(selectedCategory === categoryId ? null : categoryId);
  };

  const renderSimpleSelector = () => (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full pl-10 pr-4 py-2 bg-white/5 border rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 ${
          error ? 'border-red-500' : 'border-white/10'
        } ${required && !value ? 'border-yellow-400' : ''}`}
      >
        <span className={value ? 'text-white' : 'text-white/50'}>
          {currentOption ? currentOption.label : placeholder}
        </span>
        {isOpen ? <ChevronUp className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4" /> : <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4" />}
      </button>

      {isOpen && (
        <div
          className="absolute z-50 w-full mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}
        >
          {ALL_ETHNICITY_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleOptionSelect(option.value)}
              className={`w-full px-4 py-2 text-left transition-colors`}
              style={{
                color: option.value === currentValue ? colors.text.inverse : colors.text.primary,
                backgroundColor: option.value === currentValue ? colors.brand.primary : 'transparent'
              }}
              onMouseEnter={(e) => { if (option.value !== currentValue) e.currentTarget.style.backgroundColor = getTransparent(colors.brand.primary, 0.12); }}
              onMouseLeave={(e) => { if (option.value !== currentValue) e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              <div className="flex items-center justify-between">
                <span>{option.label}</span>
                {showDescription && option.description && (
                  <Info className="w-4 h-4" title={option.description} style={{ color: colors.text.secondary }} />
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  const renderCategorizedSelector = () => (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full pl-10 pr-4 py-2 bg-white/5 border rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 ${
          error ? 'border-red-500' : 'border-white/10'
        } ${required && !value ? 'border-yellow-400' : ''}`}
      >
        <span className={value ? 'text-white' : 'text-white/50'}>
          {currentOption ? currentOption.label : placeholder}
        </span>
        {isOpen ? <ChevronUp className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4" /> : <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4" />}
      </button>

      {isOpen && (
        <div
          className="absolute z-50 w-full mt-1 rounded-lg shadow-lg max-h-80 overflow-y-auto"
          style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}
        >
          {/* Search Bar */}
          <div className="p-3" style={{ borderBottom: `1px solid ${colors.ui.border}` }}>
            <input
              type="text"
              placeholder="Search ethnicities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 rounded focus:outline-none"
              style={{
                backgroundColor: colors.background.tertiary,
                border: `1px solid ${colors.ui.border}`,
                color: colors.text.primary
              }}
            />
          </div>

          {/* Categories */}
          {filteredCategories.map((category) => (
            <div key={category.id} className="last:border-b-0" style={{ borderBottom: `1px solid ${colors.ui.divider}` }}>
              <button
                type="button"
                onClick={() => handleCategorySelect(category.id)}
                className="w-full px-4 py-2 text-left transition-colors"
                style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.background.secondary)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.background.tertiary)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium" style={{ color: colors.text.primary }}>{category.name}</div>
                    <div className="text-sm" style={{ color: colors.text.secondary }}>{category.description}</div>
                  </div>
                  {selectedCategory === category.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {(selectedCategory === null || selectedCategory === category.id) && (
                <div style={{ backgroundColor: colors.background.secondary }}>
                  {category.options.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleOptionSelect(option.value)}
                      className={`w-full px-6 py-2 text-left transition-colors`}
                      style={{
                        color: option.value === currentValue ? colors.text.inverse : colors.text.primary,
                        backgroundColor: option.value === currentValue ? colors.brand.primary : 'transparent'
                      }}
                      onMouseEnter={(e) => { if (option.value !== currentValue) e.currentTarget.style.backgroundColor = getTransparent(colors.brand.primary, 0.12); }}
                      onMouseLeave={(e) => { if (option.value !== currentValue) e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium">{option.label}</span>
                          {showDescription && option.description && (
                            <div className="text-sm mt-1" style={{ color: colors.text.secondary }}>{option.description}</div>
                          )}
                        </div>
                        {option.value === currentValue && (
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.text.inverse }}></div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSearchableSelector = () => (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full pl-10 pr-4 py-2 bg-white/5 border rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20 ${
          error ? 'border-red-500' : 'border-white/10'
        } ${required && !value ? 'border-yellow-400' : ''}`}
      >
        <span className={value ? 'text-white' : 'text-white/50'}>
          {currentOption ? currentOption.label : placeholder}
        </span>
        {isOpen ? <ChevronUp className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4" /> : <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4" />}
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-[#2A2D36] border border-white/10 rounded-lg shadow-lg max-h-80 overflow-y-auto">
          {/* Search Bar */}
          <div className="p-3 border-b border-white/10">
            <input
              type="text"
              placeholder="Search ethnicities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20"
            />
          </div>

          {/* Search Results */}
          <div className="max-h-60 overflow-y-auto">
            {ALL_ETHNICITY_OPTIONS
              .filter(option =>
                option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
                option.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                option.category.toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleOptionSelect(option.value)}
                  className={`w-full px-4 py-3 text-left hover:bg-white/10 transition-colors border-b border-white/5 last:border-b-0 ${
                    option.value === currentValue ? 'bg-indigo-600 text-white' : 'text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{option.label}</div>
                      {showDescription && option.description && (
                        <div className="text-sm text-white/70 mt-1">{option.description}</div>
                      )}
                      <div className="text-xs text-white/50 mt-1">
                        {ETHNICITY_CATEGORIES.find(cat => cat.id === option.category)?.name}
                      </div>
                    </div>
                    {option.value === currentValue && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div>
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="relative">
      {/* Icon */}
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50">
        <Info className="w-4 h-4" />
      </div>

      {/* Selector */}
      {variant === 'simple' && renderSimpleSelector()}
      {variant === 'categorized' && renderCategorizedSelector()}
      {variant === 'searchable' && renderSearchableSelector()}

      {/* Error Message */}
      {error && (
        <p className="text-sm text-red-400 mt-1">{error}</p>
      )}

      {/* Required Indicator */}
      {required && !value && (
        <p className="text-sm text-yellow-400 mt-1">Ethnicity is required for voting and analytics</p>
      )}

      {/* Description */}
      {currentOption && showDescription && currentOption.description && (
        <p className="text-sm text-white/70 mt-1">{currentOption.description}</p>
      )}
    </div>
  );
} 