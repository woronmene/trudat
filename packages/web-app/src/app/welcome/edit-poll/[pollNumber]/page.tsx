'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';
import { X, Plus } from 'lucide-react';

interface Poll {
  id: string;
  title: string;
  description?: string;
  options: {
    id: string;
    text: string;
  }[];
  visibility: string;
  category?: string;
}

export default function EditPollPage({ params }: { params: Promise<{ pollNumber: string }> }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<{ id: string; text: string }[]>([]);
  const [visibility, setVisibility] = useState('public');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pollNumber, setPollNumber] = useState<string>('');
  const [categorySearch, setCategorySearch] = useState('');

  useEffect(() => {
    const loadParams = async () => {
      const { pollNumber: pn } = await params;
      setPollNumber(pn);
    };
    loadParams();
  }, [params]);

  useEffect(() => {
    if (pollNumber && session?.user) {
      const fetchPoll = async () => {
      try {
          const response = await fetch(`/api/polls/${pollNumber}/edit`);
        if (!response.ok) {
          throw new Error('Failed to fetch poll');
        }
        const data = await response.json();
        setPoll(data);
        setTitle(data.title);
        setDescription(data.description || '');
        setOptions(data.options);
        setVisibility(data.visibility);
        setCategory(data.category || '');
      } catch (error) {
        console.error('Error fetching poll:', error);
        setError('Failed to load poll');
      } finally {
        setIsLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories');
        if (!response.ok) {
          throw new Error('Failed to fetch categories');
        }
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

      fetchPoll();
      fetchCategories();
    }
  }, [pollNumber, session]);

  const handleAddOption = () => {
    setOptions([...options, { id: Date.now().toString(), text: '' }]);
  };

  const handleRemoveOption = (id: string) => {
    setOptions(options.filter(option => option.id !== id));
  };

  const handleOptionChange = (id: string, text: string) => {
    setOptions(options.map(option => 
      option.id === id ? { ...option, text } : option
    ));
  };

  const handleAddCategory = async () => {
    if (!categorySearch.trim()) {
      toast.error('Category name is required');
      return;
    }

    const trimmedName = categorySearch.trim();
    if (trimmedName.length < 2) {
      toast.error('Category name must be at least 2 characters long');
      return;
    }

    if (trimmedName.length > 50) {
      toast.error('Category name must be less than 50 characters');
      return;
    }

    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          name: trimmedName,
          description: `Category for ${trimmedName}-related polls`
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create category');
      }

      const data = await response.json();
      setCategories([...categories, data.name]);
      setCategory(data.name);
      setCategorySearch('');
      
      if (data.isApproved) {
        toast.success('Category created successfully');
      } else {
        toast.success('Category created and pending approval');
      }
    } catch (error) {
      console.error('Error creating category:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create category');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/polls/${pollNumber}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description,
          options,
          visibility,
          category,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update poll');
      }

      toast.success('Poll updated successfully');
      router.push('/welcome');
    } catch (error) {
      console.error('Error updating poll:', error);
      toast.error('Failed to update poll');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] py-12">
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
          <h1 className="text-2xl font-semibold text-white mb-6">Edit Poll</h1>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-300">
                Title
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full rounded-md bg-[#2A2A2A] border border-[#333333] text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-300">
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="mt-1 block w-full rounded-md bg-[#2A2A2A] border border-[#333333] text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Options
              </label>
              <div className="space-y-2">
                {options.map((option) => (
                  <div key={option.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={option.text}
                      onChange={(e) => handleOptionChange(option.id, e.target.value)}
                      className="flex-1 rounded-md bg-[#2A2A2A] border border-[#333333] text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(option.id)}
                      className="p-2 text-red-500 hover:text-red-400"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="flex items-center gap-2 text-blue-500 hover:text-blue-400"
                >
                  <Plus className="w-5 h-5" />
                  Add Option
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Category
              </label>
              <div className="space-y-3">
                {/* Selected Category Display */}
                {category && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className="flex items-center bg-blue-700/50 text-white px-3 py-1 rounded-full text-sm">
                      {category}
                      <button
                        type="button"
                        onClick={() => setCategory('')}
                        className="ml-2 text-red-400 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </span>
                  </div>
                )}
                
                {/* Category Search Input */}
                <input
                  type="text"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="w-full rounded-md bg-[#2A2A2A] border border-[#333333] text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Search categories..."
                  disabled={!!category}
                />
                
                {/* Category Suggestions */}
                {categorySearch && !category && (
                  <div className="mt-2 bg-gray-800/90 rounded-lg shadow-lg p-2 max-h-40 overflow-y-auto">
                    {categories
                      .filter(cat => cat.toLowerCase().includes(categorySearch.toLowerCase()))
                      .map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setCategory(cat);
                            setCategorySearch('');
                          }}
                          className="block w-full text-left px-4 py-2 text-white hover:bg-blue-700/50 rounded-lg"
                        >
                          {cat}
                        </button>
                      ))}
                    {categories.filter(cat => cat.toLowerCase().includes(categorySearch.toLowerCase())).length === 0 && (
                      <div className="px-4 py-2 text-gray-400 text-sm">
                        No categories found
                      </div>
                    )}
                  </div>
                )}
                
                {/* Add New Category */}
                {categorySearch && categories.filter(cat => cat.toLowerCase().includes(categorySearch.toLowerCase())).length === 0 && !category && (
                  <button
                    type="button"
                    onClick={() => {
                      handleAddCategory();
                      setCategorySearch('');
                    }}
                    className="mt-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
                  >
                    Add "{categorySearch}" as new category
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Visibility
              </label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="mt-1 block w-full rounded-md bg-[#2A2A2A] border border-[#333333] text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div className="flex justify-end gap-4">
              <button
                type="button"
                onClick={() => router.push('/welcome')}
                className="px-4 py-2 text-gray-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
} 