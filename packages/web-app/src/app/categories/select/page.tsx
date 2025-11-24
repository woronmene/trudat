'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FiSearch, FiPlus, FiCheck, FiX } from 'react-icons/fi';
import { toast } from 'react-hot-toast';

interface Category {
  id: string;
  name: string;
  approved: boolean;
}

export default function CategorySelectionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get('returnUrl') || '/profile';
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load categories');
    }
  };

  const handleCategorySelect = (category: Category) => {
    if (selectedCategories.length >= 3 && !selectedCategories.find(c => c.id === category.id)) {
      toast.error('You can only select up to 3 categories');
      return;
    }

    setSelectedCategories(prev => {
      const exists = prev.find(c => c.id === category.id);
      if (exists) {
        return prev.filter(c => c.id !== category.id);
      }
      return [...prev, category];
    });
  };

  const handleSuggestCategory = async () => {
    if (!searchTerm.trim()) {
      toast.error('Please enter a category name');
      return;
    }

    if (categories.some(c => c.name.toLowerCase() === searchTerm.toLowerCase())) {
      toast.error('This category already exists');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/categories/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: searchTerm })
      });

      if (!response.ok) throw new Error('Failed to suggest category');
      
      const newCategory = await response.json();
      setCategories(prev => [...prev, newCategory]);
      setSearchTerm(''); // Clear search term after suggestion
      toast.success('Category suggested successfully');
    } catch (error) {
      console.error('Error suggesting category:', error);
      toast.error('Failed to suggest category');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (selectedCategories.length === 0) {
      toast.error('Please select at least one category');
      return;
    }
    
    // Store selected categories in localStorage
    localStorage.setItem('selectedCategories', JSON.stringify(selectedCategories));
    router.push(returnUrl);
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white p-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Select Categories</h1>
        <p className="text-white/70 mb-6">Choose up to 3 categories that interest you</p>

        {/* Selected Categories Display */}
        {selectedCategories.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-medium mb-2">Selected Categories</h2>
            <div className="flex flex-wrap gap-2">
              {selectedCategories.map(category => (
                <span key={category.id} className="flex items-center bg-indigo-600 text-white px-3 py-1 rounded-full text-sm">
                  {category.name}
                  <button
                    onClick={() => handleCategorySelect(category)}
                    className="ml-2 text-red-200 hover:text-red-400"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Category Search Input */}
        <div className="mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search categories..."
            className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20"
            disabled={selectedCategories.length >= 3}
          />
        </div>

        {/* Category Suggestions */}
        {searchTerm && (
          <div className="mb-6 bg-gray-800/90 rounded-lg shadow-lg p-2 max-h-40 overflow-y-auto">
            {filteredCategories
              .filter(category => !selectedCategories.find(c => c.id === category.id))
              .map(category => (
                <button
                  key={category.id}
                  onClick={() => handleCategorySelect(category)}
                  className="block w-full text-left px-4 py-2 text-white hover:bg-indigo-700/50 rounded-lg"
                >
                  {category.name}
                </button>
              ))}
            {filteredCategories.filter(category => !selectedCategories.find(c => c.id === category.id)).length === 0 && (
              <div className="px-4 py-2 text-gray-400 text-sm">
                No categories found
              </div>
            )}
          </div>
        )}

        {/* Suggest New Category */}
        {searchTerm && filteredCategories.filter(category => !selectedCategories.find(c => c.id === category.id)).length === 0 && selectedCategories.length < 3 && (
          <div className="mb-6">
            <button
              onClick={handleSuggestCategory}
              disabled={loading}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Suggesting...' : `Add "${searchTerm}" as new category`}
            </button>
          </div>
        )}

        {/* Continue Button */}
        <div className="flex justify-end">
          <button
            onClick={handleContinue}
            disabled={selectedCategories.length === 0}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
} 