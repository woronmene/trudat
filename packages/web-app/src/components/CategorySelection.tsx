'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { X as FiX, Plus as FiPlus } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Category {
  id: string;
  name: string;
  description?: string | null;
  isApproved: boolean;
}

interface CategorySelectionProps {
  selectedCategories: Category[];
  onCategoriesChange: (categories: Category[]) => void;
  currentPollId?: string;
  isCreatingPoll?: boolean;
}

export default function CategorySelection({
  selectedCategories,
  onCategoriesChange,
  currentPollId,
  isCreatingPoll = false
}: CategorySelectionProps) {
  const { data: session } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateConfirm, setShowCreateConfirm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    fetchCategories();
  }, [currentPollId, isCreatingPoll]);

  const fetchCategories = async () => {
    try {
      const params = new URLSearchParams();
      if (currentPollId) params.append('currentPollId', currentPollId);
      if (isCreatingPoll) params.append('isCreatingPoll', 'true');
      
      const response = await fetch(`/api/categories?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      toast.error('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error('Category name is required');
      return;
    }

    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategoryName }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create category');
      }

      const newCategory = await response.json();
      setCategories([...categories, newCategory]);
      
      if (newCategory.isApproved) {
        onCategoriesChange([...selectedCategories, newCategory]);
        toast.success('Category created successfully');
      } else {
        toast.success('Category created and pending approval');
      }
      
      setNewCategoryName('');
      setShowCreateConfirm(false);
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedCategories.some(selected => selected.id === category.id) &&
    category.isApproved
  );

  const handleCategorySelect = (category: Category) => {
    if (selectedCategories.length >= 3) {
      toast.error('You can only select up to 3 categories');
      return;
    }
    onCategoriesChange([...selectedCategories, category]);
    setSearchTerm('');
  };

  const handleCategoryRemove = (categoryId: string) => {
    onCategoriesChange(selectedCategories.filter(cat => cat.id !== categoryId));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Check if we should show create confirmation
    const exactMatch = categories.some(
      cat => cat.name.toLowerCase() === value.toLowerCase()
    );
    
    if (value.trim() && !exactMatch) {
      setNewCategoryName(value);
      setShowCreateConfirm(true);
    } else {
      setShowCreateConfirm(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 bg-gray-700/50 rounded-lg animate-pulse" />
        <div className="h-24 bg-gray-700/50 rounded-lg animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearchChange}
          placeholder="Search or create a category..."
          className="w-full px-4 py-2 rounded-lg bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {searchTerm && (
          <button
            onClick={() => {
              setSearchTerm('');
              setShowCreateConfirm(false);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
          >
            <FiX className="w-5 h-5" />
          </button>
        )}
      </div>

      {showCreateConfirm && (
        <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
          <p className="text-white mb-2">Create new category "{newCategoryName}"?</p>
          <p className="text-gray-400 text-sm mb-4">
            {session?.user ? 'The category will need admin approval before it can be used.' : 'Please sign in to create a category.'}
          </p>
          <div className="flex space-x-2">
            <button
              onClick={handleCreateCategory}
              disabled={!session?.user}
              className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create
            </button>
            <button
              onClick={() => {
                setShowCreateConfirm(false);
                setNewCategoryName('');
              }}
              className="px-4 py-2 rounded-lg bg-gray-600 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {searchTerm && !showCreateConfirm && filteredCategories.length > 0 && (
        <div className="max-h-48 overflow-y-auto rounded-lg border border-gray-700 bg-gray-800">
          {filteredCategories.map(category => (
            <button
              key={category.id}
              onClick={() => handleCategorySelect(category)}
              className="w-full px-4 py-2 text-left text-white hover:bg-gray-700 focus:outline-none focus:bg-gray-700"
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {searchTerm && !showCreateConfirm && filteredCategories.length === 0 && (
        <div className="text-gray-400 text-sm">
          No categories found. Type to create a new one.
        </div>
      )}

      {selectedCategories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedCategories.map(category => (
            <div
              key={category.id}
              className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600 text-white"
            >
              <span>{category.name}</span>
              <button
                onClick={() => handleCategoryRemove(category.id)}
                className="hover:text-red-300 focus:outline-none"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 