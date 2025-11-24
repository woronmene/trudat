'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';
import { X, Plus, ArrowLeft, Upload } from 'lucide-react';
import Link from 'next/link';
import { getTranslatedColorName } from '@/lib/utils/pollColors';
import { useTranslation } from '@/contexts/TranslationContext';

interface Poll {
  id: string;
  title: string;
  description?: string;
  options: {
    id: string;
    text: string;
    color: string;
  }[];
  visibility: string;
  category?: string;
  categories?: { id: string; name: string }[];
  endDate?: string;
  youtubeUrl?: string;
  isAnonymous?: boolean;
  imageUrl?: string;
}

interface Category {
  id: string;
  name: string;
}

const OPTION_COLORS = [
  { name: 'Red', value: '#ef4444' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Yellow', value: '#eab308' },
  { name: 'Purple', value: '#a855f7' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Teal', value: '#14b8a6' },
];

export default function EditPollPage({ params }: { params: Promise<{ pollNumber: string }> }) {
  const { data: session } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [pollNumber, setPollNumber] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<{ id: string; text: string; color: string }[]>([]);
  const [visibility, setVisibility] = useState('public');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [endDate, setEndDate] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  
  // Debug effect to monitor selectedCategories changes
  useEffect(() => {
  }, [selectedCategories]);
  
  // Image state
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Category management
  const [categories, setCategories] = useState<Category[]>([]);
  const [categorySearch, setCategorySearch] = useState('');

  useEffect(() => {
    const loadParams = async () => {
      try {
        const { pollNumber: pollNum } = await params;
        setPollNumber(pollNum);
        
        const fetchPoll = async () => {
          const response = await fetch(`/api/polls/${pollNum}`);
          if (!response.ok) {
            throw new Error('Failed to fetch poll');
          }
          const data = await response.json();
          setPoll(data);
          setTitle(data.title || '');
          setDescription(data.description || '');
          setOptions(data.options || []);
          setVisibility(data.visibility || 'public');
          // Handle end date - ensure it's in the correct format for the date input
          if (data.endDate) {
            const endDateObj = new Date(data.endDate);
            if (!isNaN(endDateObj.getTime())) {
              const formattedDate = endDateObj.toISOString().split('T')[0];
              setEndDate(formattedDate);
            } else {
              setEndDate('');
            }
          } else {
            setEndDate('');
          }
          setYoutubeUrl(data.youtubeUrl || '');
          setIsAnonymous(data.isAnonymous || false);
          setImageUrl(data.imageUrl || '');
          
          // Set image preview if imageUrl exists
          if (data.imageUrl) {
            setImagePreview(data.imageUrl);
          } else {
            setImagePreview(null);
          }
          
          // Handle category - we'll set this after fetching categories
          setSelectedCategories([]);
          
          // Return the poll data so we can use it in category mapping
          return data;
        };

        const fetchCategories = async () => {
          const response = await fetch('/api/categories?isCreatingPoll=true');
          if (response.ok) {
            const data = await response.json();
            setCategories(data);
            return data;
          }
          return [];
        };

        // Fetch both poll and categories, then map categories
        const [pollData, categoriesData] = await Promise.all([fetchPoll(), fetchCategories()]);
        
        // Now map the poll's categories to category IDs
        if (pollData?.categories && pollData.categories.length > 0) {
          const categoryIds = pollData.categories.map(cat => cat.id);
          setSelectedCategories(categoryIds);
        } else if (pollData?.category && categoriesData.length > 0) {
          // Fallback to single category for backward compatibility
          // Try exact match first
          let categoryObj = categoriesData.find((cat: Category) => cat.name === pollData.category);
          // If not found, try case-insensitive match
          if (!categoryObj) {
            categoryObj = categoriesData.find((cat: Category) => 
              cat.name.toLowerCase() === pollData.category.toLowerCase()
            );
          }
          if (categoryObj) {
            setSelectedCategories([categoryObj.id]);
          } else {
            // If category not found, add it as a temporary category
            setCategories(prev => [...prev, { id: 'temp', name: pollData.category! }]);
            setSelectedCategories(['temp']);
          }
        } else {
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    loadParams();
  }, [params]);

  const handleAddOption = () => {
    if (options.length >= 4) return;
    const newOption = {
      id: `temp-${Date.now()}`,
      text: '',
      color: OPTION_COLORS[options.length % OPTION_COLORS.length].value
    };
    setOptions([...options, newOption]);
  };

  const handleRemoveOption = (id: string) => {
    if (options.length <= 2) return;
    setOptions(options.filter(opt => opt.id !== id));
  };

  const handleOptionChange = (id: string, field: 'text' | 'color', value: string) => {
    setOptions(options.map(opt => 
      opt.id === id ? { ...opt, [field]: value } : opt
    ));
  };

  const handleCategoryChange = async (categoryId: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      }
      if (prev.length >= 3) {
        toast.error('You can only select up to 3 categories');
        return prev;
      }
      return [...prev, categoryId];
    });
    setCategorySearch(''); // Clear search after selection
  };

  const handleCreateCategory = async () => {
    if (!categorySearch.trim()) {
      toast.error('Please enter a category name');
      return;
    }

    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: categorySearch.trim(),
          description: `Category for ${categorySearch.trim()}`
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        // If the category already exists, use the existing one
        if (data.category) {
          setCategories(prev => [...prev, data.category]);
          handleCategoryChange(data.category.id);
          toast.success('Category selected');
          setCategorySearch('');
          return;
        }
        throw new Error(data.error || 'Failed to create category');
      }

      setCategories(prev => [...prev, data]);
      handleCategoryChange(data.id);
      toast.success(data.isApproved ? 'Category created successfully' : 'Category created and pending approval');
      setCategorySearch('');
    } catch (error: any) {
      console.error('Error creating category:', error);
      toast.error(error.message);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
        toast.error('Invalid file type. Please upload a JPEG, PNG, or GIF image.');
        return;
      }

      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size exceeds 2MB limit.');
        return;
      }

      setUploadedImage(file);
      setImageUrl(''); // Clear image URL when uploading
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageUrl(e.target.value);
    setUploadedImage(null); // Clear uploaded image when using URL
    setImagePreview(null);
  };

  const removeImage = () => {
    setUploadedImage(null);
    setImageUrl('');
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Validate form
    if (!title.trim()) {
      toast.error('Title is required');
      setIsSubmitting(false);
      return;
    }

    if (options.some(opt => !opt.text.trim())) {
      toast.error('All options must have text');
      setIsSubmitting(false);
      return;
    }

    if (!endDate || endDate.trim() === '') {
      toast.error('End date is required');
      setIsSubmitting(false);
      return;
    }

    // Validate that end date is in the future
    const endDateObj = new Date(endDate + 'T00:00:00'); // Ensure it's treated as local time
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // Today at midnight local time
    if (isNaN(endDateObj.getTime())) {
      toast.error('Invalid end date format');
      setIsSubmitting(false);
      return;
    }
    
    if (endDateObj <= today) {
      toast.error('End date must be in the future');
      setIsSubmitting(false);
      return;
    }

    if (selectedCategories.length === 0) {
      toast.error('Please select at least one category');
      setIsSubmitting(false);
      return;
    }

    try {
      let finalImageUrl = imageUrl;

      // Upload image if one was selected
      if (uploadedImage) {
        const formData = new FormData();
        formData.append('image', uploadedImage);

        const uploadResponse = await fetch('/api/polls/upload-image', {
          method: 'POST',
          body: formData,
        });

        if (!uploadResponse.ok) {
          throw new Error('Failed to upload image');
        }

        const uploadData = await uploadResponse.json();
        finalImageUrl = uploadData.imageUrl;
      }

      const requestBody = {
        title: title.trim(),
        description: description.trim(),
        options: options.map(opt => ({ text: opt.text.trim(), color: opt.color })),
        visibility,
        categoryIds: selectedCategories,
        endDate,
        youtubeUrl: youtubeUrl.trim() || null,
        isAnonymous,
        imageUrl: finalImageUrl || null,
      };
      const response = await fetch(`/api/polls/${pollNumber}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const data = await response.json();
        console.error('Server response error:', data);
        throw new Error(data.error || 'Failed to update poll');
      }

      toast.success('Poll updated successfully');
      router.push('/manage-polls');
    } catch (error) {
      console.error('Error updating poll:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update poll');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--brand-primary)' }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1A1C23] p-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/manage-polls"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Manage Polls
          </Link>
          <h1 className="text-3xl font-bold text-white">Edit Poll</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Poll Question (max 160 characters)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={160}
              className="w-full px-4 py-3 bg-white/10 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              placeholder="Enter your poll question..."
            />
            <div className="text-xs text-gray-400 mt-1">{title.length}/160</div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-white/10 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              placeholder="Add more context to your poll..."
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              End Date (Required)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
              }}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-3 bg-white/10 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
            <div className="text-xs text-gray-400 mt-1">
              Polls must have an end date. Maximum duration is 60 months.
            </div>
          </div>

          {/* YouTube URL */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Video URL (optional)
            </label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="w-full px-4 py-3 bg-white/10 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>

          {/* Poll Image */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Poll Image
            </label>
            <div className="space-y-4">
              {/* Image Upload */}
              <div className="flex items-center justify-center w-full">
                <label 
                  className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-blue-500"
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    const files = e.dataTransfer.files;
                    if (files.length > 0) {
                      const file = files[0];
                      
                      // Validate file type
                      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
                        toast.error('Invalid file type. Please upload a JPEG, PNG, or GIF image.');
                        return;
                      }

                      // Validate file size (2MB)
                      if (file.size > 2 * 1024 * 1024) {
                        toast.error('File size exceeds 2MB limit.');
                        return;
                      }

                      setUploadedImage(file);
                      setImageUrl(''); // Clear image URL when uploading
                      setImagePreview(URL.createObjectURL(file));
                    }
                  }}
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-4 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-400">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-400">PNG, JPG, GIF up to 2MB</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={!!imageUrl}
                  />
                </label>
              </div>

              {/* Image URL Input */}
              <div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={handleImageUrlChange}
                  className="w-full px-4 py-3 bg-white/10 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                  placeholder="Or enter an image URL"
                  disabled={!!uploadedImage}
                />
              </div>

              {/* Image Preview */}
              {(imagePreview || imageUrl) && (
                <div className="relative">
                  <img
                    src={imagePreview || imageUrl}
                    alt="Preview"
                    className="max-h-48 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 p-1 bg-red-500 rounded-full hover:bg-red-600"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Options */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Options (2-4)
            </label>
            <div className="space-y-3">
              {options.map((option, index) => (
                <div key={option.id} className="flex items-center gap-3">
                  <input
                    type="text"
                    value={option.text}
                    onChange={(e) => handleOptionChange(option.id, 'text', e.target.value)}
                    className="flex-1 px-4 py-3 bg-white/10 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                    placeholder={`Option ${index + 1}`}
                  />
                  <select
                    value={option.color}
                    onChange={(e) => handleOptionChange(option.id, 'color', e.target.value)}
                    className="px-3 py-3 bg-white/10 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                  >
                    {OPTION_COLORS.map((color) => (
                      <option key={color.value} value={color.value}>
                        {getTranslatedColorName(color.value, t)}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(option.id)}
                    className="p-3 text-red-400 hover:text-red-300 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
            {options.length < 4 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="mt-3 flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            )}
          </div>

          {/* Categories */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Categories (up to 3)
            </label>
            
            {/* Selected Categories Display */}
            
            {/* Debug info */}
            <div className="mb-4 p-2 bg-gray-800 rounded text-xs text-gray-400">
              <div>Selected Categories: {selectedCategories.length}</div>
              <div>Available Categories: {categories.length}</div>
              <div>Poll Category: {poll?.category || 'None'}</div>
              <div>Selected Categories Array: {JSON.stringify(selectedCategories)}</div>
              <div>Categories Array: {JSON.stringify(categories.map(cat => ({ id: cat.id, name: cat.name })))}</div>
            </div>
            
            {selectedCategories.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedCategories.map((categoryId) => {
                  const category = categories.find(cat => cat.id === categoryId);
                  return (
                    <div
                      key={categoryId}
                      className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1 rounded-full text-sm"
                    >
                      <span>{category?.name || categoryId}</span>
                      <button
                        type="button"
                        onClick={() => handleCategoryChange(categoryId)}
                        className="text-blue-200 hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Category Selection */}
            <div className="space-y-3">
              <label className="block text-white text-sm font-medium mb-2">
                Categories (Select up to 3)
              </label>
              
              {/* Selected Categories Display */}
              <div className="flex flex-wrap gap-2 mb-2">
                {selectedCategories.map((catId) => {
                  const cat = categories.find((c) => c.id === catId);
                  if (!cat) return null;
                  return (
                    <span key={cat.id} className="flex items-center bg-blue-700/50 text-white px-3 py-1 rounded-full text-sm">
                      {cat.name}
                      <button
                        type="button"
                        onClick={() => handleCategoryChange(cat.id)}
                        className="ml-2 text-red-400 hover:text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </span>
                  );
                })}
              </div>
              
              {/* Category Search Input */}
                <input
                  type="text"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                className="w-full px-4 py-3 bg-white/10 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                  placeholder="Search categories..."
                disabled={selectedCategories.length >= 3}
              />
              
              {/* Category Suggestions */}
              {categorySearch && (
                <div className="mt-2 bg-gray-800/90 rounded-lg shadow-lg p-2 max-h-40 overflow-y-auto">
                    {categories
                      .filter(cat => 
                        !selectedCategories.includes(cat.id) &&
                        cat.name.toLowerCase().includes(categorySearch.toLowerCase())
                      )
                      .slice(0, 10) // Limit to first 10 matches for performance
                      .map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => handleCategoryChange(category.id)}
                        className="block w-full text-left px-4 py-2 text-white hover:bg-blue-700/50 rounded-lg"
                        >
                          {category.name}
                        </button>
                      ))}
                    {categories.filter(cat => 
                      !selectedCategories.includes(cat.id) &&
                      cat.name.toLowerCase().includes(categorySearch.toLowerCase())
                    ).length === 0 && (
                      <div className="px-4 py-2 text-gray-400 text-sm">
                        No categories found
                      </div>
                    )}
                  </div>
                )}

              {/* Add New Category */}
              {categorySearch && categories.filter(cat => 
                !selectedCategories.includes(cat.id) &&
                cat.name.toLowerCase().includes(categorySearch.toLowerCase())
              ).length === 0 && selectedCategories.length < 3 && (
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  className="mt-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
                >
                  Add "{categorySearch}" as new category
                </button>
              )}
            </div>
          </div>

          {/* Settings */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isAnonymous"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-white/10 border-gray-600 rounded focus:ring-blue-500"
              />
              <label htmlFor="isAnonymous" className="text-sm text-gray-300">
                Create as Anonymous Poll
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Updating...' : 'Update Poll'}
            </button>
            <Link
              href="/manage-polls"
              className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
} 