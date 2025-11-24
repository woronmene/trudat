'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FiPlus, FiTrash2, FiCheck, FiYoutube, FiX } from 'react-icons/fi';
import SimilarPollsAlert from '@/components/SimilarPollsAlert';
import { PROFESSIONAL_COLORS, getAvailableColors, getTranslatedColorName } from '@/lib/utils/pollColors';
import { useTranslation } from '@/contexts/TranslationContext';

interface Category {
  id: string;
  name: string;
  description?: string;
}

interface PollOption {
  id: string;
  text: string;
  color: string;
}

interface PollFormData {
  title: string;
  options: PollOption[];
  youtubeVideoUrl: string;
  endDate: string | null;
  primaryCategoryId: string | null;
  categoryIds: string[];
}

export default function CreatePollPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [formData, setFormData] = useState<PollFormData>({
    title: '',
    options: [
      { id: '1', text: '', color: PROFESSIONAL_COLORS[0].value },
      { id: '2', text: '', color: PROFESSIONAL_COLORS[1].value },
    ],
    youtubeVideoUrl: '',
    endDate: null,
    primaryCategoryId: null,
    categoryIds: []
  });
  const [error, setError] = useState<string>('');
  const [defaultEndDateMonths, setDefaultEndDateMonths] = useState<number>(60);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    // Fetch default end date setting and categories
    const fetchData = async () => {
      try {
        const [settingsResponse, categoriesResponse] = await Promise.all([
          fetch('/api/public/settings'),
          fetch('/api/categories')
        ]);

        if (settingsResponse.ok) {
          const settingsData = await settingsResponse.json();
          setDefaultEndDateMonths(settingsData.defaultPollEndDateMonths);
        }

        if (categoriesResponse.ok) {
          const categoriesData = await categoriesResponse.json();
          setCategories(categoriesData.filter((cat: string) => cat !== 'All'));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length <= 160) {
      setFormData({ ...formData, title: e.target.value });
    }
  };

  const handleYoutubeUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, youtubeVideoUrl: e.target.value });
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, endDate: e.target.value });
  };

  const handlePrimaryCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const categoryId = e.target.value;
    setFormData({ ...formData, primaryCategoryId: categoryId || null });
  };

  const handleCategoryChange = (categoryId: string) => {
    setFormData(prev => {
      const categoryIds = prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter(id => id !== categoryId)
        : [...prev.categoryIds, categoryId];
      return { ...prev, categoryIds };
    });
  };

  const handleOptionChange = (id: string, field: 'text' | 'color', value: string) => {
    setFormData({
      ...formData,
      options: formData.options.map(option =>
        option.id === id ? { ...option, [field]: value } : option
      ),
    });
  };

  const addOption = () => {
    if (formData.options.length < 4) {
      // Get used colors
      const usedColors = formData.options.map(opt => opt.color);
      const availableColors = getAvailableColors(usedColors);
      
      // Use the first available color, or default to first professional color
      const newColor = availableColors.length > 0 ? availableColors[0].value : PROFESSIONAL_COLORS[0].value;
      
      setFormData({
        ...formData,
        options: [
          ...formData.options,
          { id: Date.now().toString(), text: '', color: newColor },
        ],
      });
    }
  };

  const removeOption = (id: string) => {
    if (formData.options.length > 2) {
      setFormData({
        ...formData,
        options: formData.options.filter(option => option.id !== id),
      });
    }
  };

  const handleSelectSimilarPoll = (pollNumber: string) => {
    router.push(`/polls/${pollNumber}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate form
    if (!formData.title.trim()) {
      setError('Please enter a poll question');
      return;
    }

    if (formData.options.some(opt => !opt.text.trim())) {
      setError('Please fill in all options');
      return;
    }

    try {
      const response = await fetch('/api/polls/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create poll');
      }

      const poll = await response.json();
      toast.success('Poll created successfully');
      router.push(`/polls/${poll.id}`);
    } catch (error: any) {
      setError(error.message);
      toast.error(error.message);
    }
  };

  // Calculate default end date for display
  const getDefaultEndDate = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + defaultEndDateMonths);
    return date.toISOString().split('T')[0];
  };

  // Get available colors for each option (excluding already used colors)
  const getAvailableColorsForOption = (optionId: string) => {
    const usedColors = formData.options
      .filter(opt => opt.id !== optionId)
      .map(opt => opt.color);
    return getAvailableColors(usedColors);
  };

  return (
    <div className="min-h-screen bg-[#1A1C23] p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-xl">
          <h1 className="text-3xl font-bold text-white mb-8">Create Poll</h1>

          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Poll Question (max 160 characters)
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={handleTitleChange}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20"
                placeholder="Enter your poll question"
                maxLength={160}
              />
              <div className="text-right text-white/50 text-sm mt-1">
                {formData.title.length}/160
              </div>
              
              {/* Similar Polls Alert */}
              <div className="mt-4">
                <SimilarPollsAlert 
                  title={formData.title} 
                  onSelectPoll={handleSelectSimilarPoll} 
                />
              </div>
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Primary Category
              </label>
              <select
                value={formData.primaryCategoryId || ''}
                onChange={handlePrimaryCategoryChange}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-white/20"
              >
                <option value="">Select a primary category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Additional Categories
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map(category => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleCategoryChange(category.id)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      formData.categoryIds.includes(category.id)
                        ? 'bg-white/20 text-white'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={formData.endDate || ''}
                onChange={handleEndDateChange}
                min={new Date().toISOString().split('T')[0]}
                max={getDefaultEndDate()}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20"
              />
              <p className="mt-1 text-sm text-white/50">
                If not specified, poll will end in {defaultEndDateMonths} months
              </p>
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                YouTube Video URL (Optional)
              </label>
              <input
                type="url"
                value={formData.youtubeVideoUrl}
                onChange={handleYoutubeUrlChange}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20"
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Poll Options
              </label>
              <div className="space-y-3">
                {formData.options.map((option, index) => {
                  const availableColors = getAvailableColorsForOption(option.id);
                  return (
                    <div key={option.id} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={option.text}
                        onChange={(e) => handleOptionChange(option.id, 'text', e.target.value)}
                        className="flex-1 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/20"
                        placeholder={`Option ${index + 1}`}
                      />
                      <select
                        value={option.color}
                        onChange={(e) => handleOptionChange(option.id, 'color', e.target.value)}
                        className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-white/20"
                      >
                        {availableColors.map((color) => (
                          <option key={color.value} value={color.value}>
                            {getTranslatedColorName(color.value, t)}
                          </option>
                        ))}
                      </select>
                      {formData.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(option.id)}
                          className="p-2 text-red-400 hover:text-red-300"
                        >
                          <FiTrash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {formData.options.length < 4 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-3 flex items-center text-white/80 hover:text-white"
                >
                  <FiPlus className="w-5 h-5 mr-1" />
                  Add Option
                </button>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Create Poll
            </button>
          </form>
        </div>
      </div>
    </div>
  );
} 