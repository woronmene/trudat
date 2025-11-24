'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { X } from 'lucide-react';
import CategoryAutocomplete from './CategoryAutocomplete';

interface Category {
  id: string;
  name: string;
  description?: string;
  isApproved?: boolean;
}

interface CategorySelectorProps {
  selectedCategories: Category[];
  onCategoriesChange: (categories: Category[]) => void;
  maxCategories?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  showSelectedCount?: boolean;
}

export default function CategorySelector({
  selectedCategories,
  onCategoriesChange,
  maxCategories = 3,
  placeholder = 'Type to search categories...',
  disabled = false,
  className = '',
  showSelectedCount = true
}: CategorySelectorProps) {
  const { t } = useTranslation();
  const [categoryInputs, setCategoryInputs] = useState<string[]>(['', '', '']);

  // Initialize inputs with existing categories
  useEffect(() => {
    const inputs = ['', '', ''];
    selectedCategories.forEach((cat, index) => {
      if (index < 3) {
        inputs[index] = cat.name;
      }
    });
    setCategoryInputs(inputs);
  }, [selectedCategories]);

  const handleCategorySelect = (category: Category, index: number) => {
    // Check if category is already selected
    if (selectedCategories.some(cat => cat.id === category.id)) {
      return;
    }

    // Check if we've reached the limit
    if (selectedCategories.length >= maxCategories) {
      return;
    }

    const newCategories = [...selectedCategories, category];
    onCategoriesChange(newCategories);

    // Clear the input field
    const newInputs = [...categoryInputs];
    newInputs[index] = category.name;
    setCategoryInputs(newInputs);
  };

  const handleCategoryRemove = (categoryId: string) => {
    const newCategories = selectedCategories.filter(cat => cat.id !== categoryId);
    onCategoriesChange(newCategories);

    // Update inputs to reflect the removal
    const newInputs = ['', '', ''];
    newCategories.forEach((cat, index) => {
      if (index < 3) {
        newInputs[index] = cat.name;
      }
    });
    setCategoryInputs(newInputs);
  };

  const handleInputChange = (value: string, index: number) => {
    const newInputs = [...categoryInputs];
    newInputs[index] = value;
    setCategoryInputs(newInputs);
  };

  const isInputDisabled = (index: number) => {
    return disabled || selectedCategories.length >= maxCategories;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Selected Categories Display */}
      {selectedCategories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedCategories.map((category) => (
            <span
              key={category.id}
              className="flex items-center bg-blue-700/50 text-white px-3 py-1 rounded-full text-sm"
            >
              {category.name}
              <button
                type="button"
                onClick={() => handleCategoryRemove(category.id)}
                className="ml-2 text-red-400 hover:text-red-600"
                disabled={disabled}
              >
                <X className="w-4 h-4" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Category Input Fields */}
      <div className="space-y-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="relative">
            <CategoryAutocomplete
              value={categoryInputs[index]}
              onChange={(value) => handleInputChange(value, index)}
              onSelect={(category) => handleCategorySelect(category, index)}
              placeholder={`${placeholder} ${index + 1}`}
              disabled={isInputDisabled(index)}
              className="w-full"
            />
          </div>
        ))}
      </div>

      {/* Selection Count */}
      {showSelectedCount && (
        <p className="text-sm text-gray-400">
          {t('categories.selectedCount', { 
            params: { 
              selected: selectedCategories.length, 
              max: maxCategories 
            } 
          })}
        </p>
      )}

      {/* Help Text */}
      <p className="text-sm text-yellow-400">
        {t('categories.requiredForVoting')}
      </p>
    </div>
  );
}
