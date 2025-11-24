'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FiInfo, FiSave, FiArrowLeft } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip';
import debounce from 'lodash/debounce';

interface Category {
  id: string;
  name: string;
}

export default function CategoriesPage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<string[]>(['', '', '']);
  const [suggestions, setSuggestions] = useState<Category[]>([]);
  const [activeField, setActiveField] = useState<number | null>(null);

  // Fetch current categories on component mount
  useEffect(() => {
    const fetchCurrentCategories = async () => {
      try {
        const response = await fetch('/api/user/profile');
        if (!response.ok) return;
        const data = await response.json();
        
        // Fill the categories array with existing categories
        const currentCategories = data.categories?.map((cat: Category) => cat.name) || [];
        setCategories([
          currentCategories[0] || '',
          currentCategories[1] || '',
          currentCategories[2] || ''
        ]);
      } catch (error) {
        console.error('Error in category fetch:', error);
      }
    };

    if (session?.user) {
      fetchCurrentCategories();
    }
  }, [session]);

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (value: string) => {
      if (!value.trim()) {
        setSuggestions([]);
        return;
      }

      try {
        const response = await fetch(`/api/categories?search=${encodeURIComponent(value)}`);
        if (!response.ok) return;
        const data = await response.json();
        setSuggestions(data);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      }
    }, 300),
    []
  );

  const handleCategoryChange = (index: number, value: string) => {
    const newCategories = [...categories];
    newCategories[index] = value;
    setCategories(newCategories);
    setActiveField(index);
    debouncedSearch(value);
  };

  const handleSuggestionClick = (suggestion: Category) => {
    if (activeField !== null) {
      const newCategories = [...categories];
      newCategories[activeField] = suggestion.name;
      setCategories(newCategories);
      setSuggestions([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Filter out empty categories
      const nonEmptyCategories = categories.filter(cat => cat.trim());
      
      // Create or get category IDs
      const categoryPromises = nonEmptyCategories.map(async (categoryName) => {
        // First try to find the category
        const searchResponse = await fetch(`/api/categories?search=${encodeURIComponent(categoryName)}`);
        if (!searchResponse.ok) {
          const errorData = await searchResponse.json();
          throw new Error(errorData.error || 'Failed to search categories');
        }
        
        const existingCategories = await searchResponse.json();
        const existingCategory = existingCategories.find((cat: Category) => 
          cat.name.toLowerCase() === categoryName.toLowerCase()
        );

        if (existingCategory) {
          return existingCategory.id;
        }

        // If category doesn't exist, create it
        const createResponse = await fetch('/api/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: categoryName }),
        });
        
        if (!createResponse.ok) {
          const errorData = await createResponse.json();
          throw new Error(errorData.error || `Failed to create category: ${categoryName}`);
        }
        
        const newCategory = await createResponse.json();
        return newCategory.id;
      });

      const categoryIds = await Promise.all(categoryPromises);

      // Update user profile with categories
      const formData = new FormData();
      formData.append('categories', JSON.stringify(categoryIds));

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update categories');
      }

      // Update session before navigation
      await update();
      toast.success('Categories updated successfully');
      
      // Use router.push with a small delay to ensure state updates are complete
      setTimeout(() => {
        router.push('/profile');
      }, 100);
    } catch (error) {
      console.error('Error updating categories:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update categories');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/profile" className="text-white/50 hover:text-white transition-colors">
            <FiArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-3xl font-bold">Select Your Categories</h1>
        </div>

        <div className="bg-[#2A2A2A] rounded-lg p-6 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FiInfo className="text-indigo-400" />
            <div className="text-white/70 space-y-2">
              <p>Select up to 3 and we will find relevant polls just <span className="font-bold">For You</span>.</p>
              <p>Categories include <span className="italic">Technology, Food, Comedy, Health, Travel</span> and much more.</p>
              <p>Type in your category and if we don't have it, we will add it.</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {categories.map((category, index) => (
            <div key={index} className="space-y-2">
              <label className="block text-white text-sm font-medium">
                Category {index + 1}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={category}
                  onChange={(e) => handleCategoryChange(index, e.target.value)}
                  onFocus={() => setActiveField(index)}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder={`Enter category ${index + 1}`}
                />
                {activeField === index && suggestions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-[#2A2A2A] rounded-lg shadow-lg border border-white/10">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion.id}
                        type="button"
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full px-4 py-2 text-left text-white hover:bg-white/5 transition-colors"
                      >
                        {suggestion.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className={`px-6 py-2 rounded-lg bg-indigo-600 text-white font-medium flex items-center space-x-2 ${
                loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-700'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-t-2 border-b-2 border-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FiSave className="w-5 h-5" />
                  <span>Save Categories</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 