'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { FiPlus, FiTrash2, FiMapPin, FiX, FiPlusCircle, FiUpload, FiInfo, FiGlobe, FiXCircle } from 'react-icons/fi';
import type { IconType } from 'react-icons';
import { toast } from 'react-hot-toast';
import SimilarPollsAlert from '@/components/SimilarPollsAlert';
import LocationPicker from '@/components/LocationPicker';
import { validateVideoUrl } from '@/lib/video-utils';
import { PROFESSIONAL_COLORS, getAvailableColors, getTranslatedColorName } from '@/lib/utils/pollColors';
import { useSentinelFeatures, isFeatureDisabled } from '@/hooks/useSentinelFeatures';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface PollOption {
  id: string;
  text: string;
  color: string;
}

interface Category {
  id: string;
  name: string;
}

interface UserSettings {
  youtubeOnlyVideos?: boolean;
}

interface ExtendedUser {
  id: string;
  email: string;
  name: string;
  role: {
    id: string;
    name: string;
    permissions: { id: string; name: string; }[];
  };
  twoFactorEnabled: boolean;
  settings?: UserSettings;
}

const DEFAULT_END_DATE_MONTHS = 60; // 5 years default end date

const IconWrapper = ({ Icon, className }: { Icon: IconType; className?: string }) => {
  return <Icon className={className} />;
};

export default function CreatePollPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { colors } = useTheme();
  const { disabledFeatures, isLoading: sentinelLoading } = useSentinelFeatures();
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    options: [
      { id: '1', text: '', color: PROFESSIONAL_COLORS[0].value },
      { id: '2', text: '', color: PROFESSIONAL_COLORS[1].value },
    ],
    locationFilterType: 'GLOBAL' as 'GLOBAL' | 'INCLUDE' | 'EXCLUDE',
    locationFilterLocations: [] as string[],
    isAnonymous: false,
    youtubeUrl: '',
    imageUrl: '',
    uploadedImage: null as File | null,
    imagePreview: null as string | null,
    endDate: (() => {
      const date = new Date();
      date.setMonth(date.getMonth() + DEFAULT_END_DATE_MONTHS);
      return date.toISOString().split('T')[0];
    })(),
  });
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categorySearch, setCategorySearch] = useState('');
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<UserSettings | undefined>(session?.user?.settings);

  // Check if poll creation is disabled via sentinel
  const isPollCreationDisabled = isFeatureDisabled('poll_creation', disabledFeatures);

  useEffect(() => {
    // Fetch categories
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories?isCreatingPoll=true');
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    // Filter categories based on search
    const filtered = categories?.filter(category =>
      category?.name?.toLowerCase().includes(categorySearch.toLowerCase())
    ) || [];
    setFilteredCategories(filtered);
  }, [categorySearch, categories]);

  // Show loading state while sentinel features are loading
  if (sentinelLoading) {
    return (
      <div className="loading-container flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 mx-auto mb-4" style={{ borderColor: colors.brand.primary }}></div>
          <p style={{ color: colors.text.secondary }}>Loading...</p>
        </div>
      </div>
    );
  }

  // Show disabled message if poll creation is disabled
  if (isPollCreationDisabled) {
    return (
      <div className="loading-container flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="rounded-lg p-8 max-w-md" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
            <div className="flex items-center justify-center mb-4">
              <svg className="h-8 w-8" style={{ color: colors.status.warning }} viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-xl font-semibold mb-2" style={{ color: colors.text.primary }}>{t('createPoll.error')}</h1>
            <p style={{ color: colors.text.secondary }}>This feature is currently unavailable. Please try again later.</p>
          </div>
        </div>
      </div>
    );
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value.length <= 160) {
      setFormData({ ...formData, title: e.target.value });
    }
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData({ ...formData, description: e.target.value });
  };

  const handleOptionChange = (id: string, field: 'text' | 'color', value: string) => {
    setFormData(prev => {
      const updatedOptions = prev.options.map(option => {
        if (option.id === id) {
          // If changing color, ensure it's not already used
          if (field === 'color') {
            const isColorUsed = prev.options.some(
              opt => opt.id !== id && opt.color === value
            );
            if (isColorUsed) {
              return option; // Don't update if color is already used
            }
          }
          return { ...option, [field]: value };
        }
        return option;
      });
      return { ...prev, options: updatedOptions };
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

  const handleLocationFilterChange = (type: 'GLOBAL' | 'INCLUDE' | 'EXCLUDE') => {
    setFormData({ ...formData, locationFilterType: type });
  };

  const handleCategoryChange = async (categoryId: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      }
      if (prev.length >= 3) {
        toast.error(t('createPoll.categories.maxReached'));
        return prev;
      }
      return [...prev, categoryId];
    });
    setCategorySearch(''); // Clear search after selection
  };

  const handleCreateCategory = async () => {
    if (!categorySearch.trim()) {
      toast.error(t('validation.categoryNameRequired'));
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
          toast.success(t('common.success.categorySelected'));
          setCategorySearch('');
          return;
        }
        throw new Error(data.error || t('common.error.failedToUpdate'));
      }

      setCategories(prev => [...prev, data]);
      handleCategoryChange(data.id);
      toast.success(data.isApproved ? t('common.success.categoryCreated') : t('common.success.categoryCreatedPending'));
      setCategorySearch('');
    } catch (error: any) {
      console.error('Error creating category:', error);
      toast.error(error.message || t('common.error.unexpectedError'));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
        toast.error(t('validation.invalidFileType'));
        return;
      }

      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error(t('validation.fileTooLarge'));
        return;
      }

      setFormData(prev => ({
        ...prev,
        uploadedImage: file,
        imageUrl: '', // Clear image URL when uploading
        imagePreview: URL.createObjectURL(file)
      }));
    }
  };

  // Handle drag and drop for image upload
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      
      // Validate file type
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
        toast.error(t('validation.invalidFileType'));
        return;
      }

      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error(t('validation.fileTooLarge'));
        return;
      }

      setFormData(prev => ({
        ...prev,
        uploadedImage: file,
        imageUrl: '', // Clear image URL when uploading
        imagePreview: URL.createObjectURL(file)
      }));
    }
  };

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      imageUrl: e.target.value,
      uploadedImage: null, // Clear uploaded image when using URL
      imagePreview: null
    }));
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      uploadedImage: null,
      imageUrl: '',
      imagePreview: null
    }));
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, endDate: e.target.value });
  };

  // Calculate default end date for display
  const getDefaultEndDate = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + DEFAULT_END_DATE_MONTHS);
    return date.toISOString().split('T')[0];
  };

  const validateForm = () => {
    console.log('Validating form with data:', {
      title: formData.title,
      options: formData.options,
      endDate: formData.endDate,
      youtubeUrl: formData.youtubeUrl,
      youtubeUrlTrimmed: formData.youtubeUrl?.trim()
    });

    if (!formData.title.trim()) {
      setError(t('validation.titleRequired'));
      return false;
    }

    if (formData.options.some(opt => !opt.text.trim())) {
      setError(t('validation.allOptionsRequired'));
      return false;
    }

    if (!formData.endDate) {
      setError(t('validation.endDateRequired'));
      return false;
    }

    // Only validate YouTube URL if it's not empty
    if (formData.youtubeUrl && formData.youtubeUrl.trim() && !validateVideoUrl(formData.youtubeUrl.trim(), settings?.youtubeOnlyVideos ?? true)) {
      setError(settings?.youtubeOnlyVideos 
        ? 'Please enter a valid YouTube URL'
        : 'Please enter a valid video URL'
      );
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    try {
      let finalImageUrl = formData.imageUrl;

      // Upload image if one was selected
      if (formData.uploadedImage) {
        const formDataToSend = new FormData();
        formDataToSend.append('image', formData.uploadedImage);

        const uploadResponse = await fetch('/api/polls/upload-image', {
          method: 'POST',
          body: formDataToSend,
        });

        if (!uploadResponse.ok) {
          const error = await uploadResponse.json();
          throw new Error(error.error || t('common.error.failedToUpdate'));
        }

        const { imageUrl } = await uploadResponse.json();
        finalImageUrl = imageUrl;
      }

      const pollData = {
          title: formData.title,
          description: formData.description,
          options: formData.options.map(opt => ({
            text: opt.text,
            color: opt.color
          })),
          visibility: 'public',
          status: 'draft',
          categoryIds: selectedCategories,
          isAnonymous: formData.isAnonymous,
          allowComments: true,
          allowMultipleVotes: false,
          youtubeVideoUrl: formData.youtubeUrl || null,
          imageUrl: finalImageUrl || null,
          endDate: formData.endDate,
          locationFilterType: formData.locationFilterType,
          locationFilterLocations: formData.locationFilterLocations,
      };
      const response = await fetch('/api/polls/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pollData),
      });

      let data;
      let responseText = '';
      
      try {
        // Get the response text first
        responseText = await response.text();
        // Then try to parse it as JSON
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Failed to parse response:', parseError);
        console.error('Raw response text:', responseText);
        throw new Error('Invalid response from server');
      }
      
      if (!response.ok) {
        console.error('Poll creation failed:', {
          status: response.status,
          statusText: response.statusText,
          responseText: responseText,
          parsedData: data,
          error: data?.error || 'No error message provided'
        });
        throw new Error(data?.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      toast.success(t('common.success.pollCreated'));
      router.push(`/dashboard`);
    } catch (error: any) {
      console.error('Error creating poll:', error);
      setError(error.message || t('common.error.unexpectedError'));
      toast.error(error.message || t('common.error.unexpectedError'));
    } finally {
      setIsLoading(false);
    }
  };

  // Get available colors for each option (excluding already used colors)
  const getAvailableColorsForOption = (optionId: string) => {
    const usedColors = formData.options
      .filter(opt => opt.id !== optionId)
      .map(opt => opt.color);
    return getAvailableColors(usedColors);
  };

  return (
    <div className="page-container p-8">
      <div className="max-w-2xl mx-auto">
        <div className="backdrop-blur-lg rounded-2xl p-8 shadow-xl" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>{t('pages.createPoll.title')}</h1>

          {error && (
            <div className="px-4 py-3 rounded-lg mb-4" style={{ backgroundColor: colors.status.error + '20', borderColor: colors.status.error, borderWidth: '1px', color: colors.text.primary }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                {t('createPoll.question.label')}
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={handleTitleChange}
                className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                style={{ 
                  backgroundColor: colors.background.input, 
                  borderColor: colors.ui.border, 
                  color: colors.text.primary, 
                  borderWidth: '1px',
                  '--tw-ring-color': colors.brand.primary
                }}
                placeholder={t('createPoll.question.placeholder')}
                maxLength={160}
              />
              <div className="text-right text-sm mt-1" style={{ color: colors.text.tertiary }}>
                {formData.title.length}/160
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                {t('createPoll.description.label')}
              </label>
              <textarea
                value={formData.description}
                onChange={handleDescriptionChange}
                className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                style={{ 
                  backgroundColor: colors.background.input, 
                  borderColor: colors.ui.border, 
                  color: colors.text.primary, 
                  borderWidth: '1px',
                  '--tw-ring-color': colors.brand.primary
                }}
                placeholder={t('createPoll.description.placeholder')}
                rows={3}
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                {t('createPoll.endDate.label')}
              </label>
              <input
                type="date"
                value={formData.endDate || ''}
                onChange={handleEndDateChange}
                min={new Date().toISOString().split('T')[0]}
                max={getDefaultEndDate()}
                className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                style={{ 
                  backgroundColor: colors.background.input, 
                  borderColor: colors.ui.border, 
                  color: colors.text.primary, 
                  borderWidth: '1px',
                  '--tw-ring-color': colors.brand.primary
                }}
                required
              />
              <p className="mt-1 text-sm" style={{ color: colors.text.tertiary }}>
                {t('createPoll.endDate.help', { months: DEFAULT_END_DATE_MONTHS })}
              </p>
            </div>

            {/* Media Links */}
            <div className="space-y-4">
              {/* Video Platform Information - Moved to top */}
              {settings?.youtubeOnlyVideos && (
                <div className="rounded-lg p-4 mb-4" style={{ backgroundColor: colors.background.tertiary, borderColor: colors.ui.border, borderWidth: '1px' }}>
                  <div className="flex items-start space-x-4">
                    <div className="flex-1">
                      <h4 className="font-medium mb-2" style={{ color: colors.brand.primary }}>{t('createPoll.videoPlatform.title')}</h4>
                      <div className="space-y-4">
                        <div>
                          <h5 className="text-sm font-medium mb-1" style={{ color: colors.text.primary }}>{t('createPoll.videoPlatform.currentPlatform')}</h5>
                          <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
                            <li>{t('createPoll.videoPlatform.benefits.moderation')}</li>
                            <li>{t('createPoll.videoPlatform.benefits.quality')}</li>
                            <li>{t('createPoll.videoPlatform.benefits.accessibility')}</li>
                            <li>{t('createPoll.videoPlatform.benefits.reliability')}</li>
                          </ul>
                        </div>
                        <div>
                          <h5 className="text-sm font-medium mb-1" style={{ color: colors.text.primary }}>{t('createPoll.videoPlatform.comingSoon.title')}</h5>
                          <p className="text-sm mb-2" style={{ color: colors.text.tertiary }}>
                            {t('createPoll.videoPlatform.comingSoon.description')}
                          </p>
                          <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.tertiary }}>
                            <li>{t('createPoll.videoPlatform.comingSoon.vimeo')}</li>
                            <li>{t('createPoll.videoPlatform.comingSoon.dailymotion')}</li>
                            <li>{t('createPoll.videoPlatform.comingSoon.more')}</li>
                          </ul>
                          <p className="mt-2 text-sm" style={{ color: colors.text.tertiary }}>
                              {t('createPoll.videoPlatform.feedback')}
                            </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {settings?.youtubeOnlyVideos ? t('createPoll.videoUrl.youtubeLabel') : t('createPoll.videoUrl.label')}
                </label>
                <input
                  type="url"
                  value={formData.youtubeUrl}
                  onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                  style={{ 
                    backgroundColor: colors.background.input, 
                    borderColor: colors.ui.border, 
                    color: colors.text.primary, 
                    borderWidth: '1px',
                    '--tw-ring-color': colors.brand.primary
                  }}
                  placeholder={settings?.youtubeOnlyVideos 
                    ? t('createPoll.videoUrl.youtubePlaceholder')
                    : t('createPoll.videoUrl.placeholder')
                  }
                />
                {settings?.youtubeOnlyVideos && (
                  <p className="mt-1 text-sm" style={{ color: colors.text.tertiary }}>
                    {t('createPoll.videoUrl.youtubeOnly')}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('createPoll.image.label')}
                </label>
                <div className="space-y-4">
                  {/* Image Upload */}
                  <div className="flex items-center justify-center w-full">
                    <label 
                      className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer"
                      style={{ borderColor: colors.ui.border }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = colors.brand.primary}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = colors.ui.border}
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
                            toast.error(t('createPoll.image.invalidType'));
                            return;
                          }

                          // Validate file size (2MB)
                          if (file.size > 2 * 1024 * 1024) {
                            toast.error(t('createPoll.image.fileTooLarge'));
                            return;
                          }

                          setFormData(prev => ({
                            ...prev,
                            uploadedImage: file,
                            imageUrl: '', // Clear image URL when uploading
                            imagePreview: URL.createObjectURL(file)
                          }));
                        }
                      }}
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <FiUpload className="w-8 h-8 mb-4" style={{ color: colors.text.tertiary }} />
                        <p className="mb-2 text-sm" style={{ color: colors.text.tertiary }}>
                          <span className="font-semibold">{t('createPoll.image.uploadText')}</span>
                        </p>
                        <p className="text-xs" style={{ color: colors.text.tertiary }}>{t('createPoll.image.fileTypes')}</p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={!!formData.imageUrl}
                      />
                    </label>
                  </div>

                  {/* Image URL Input */}
                  <div>
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={handleImageUrlChange}
                      className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                      style={{ 
                        backgroundColor: colors.background.input, 
                        borderColor: colors.ui.border, 
                        color: colors.text.primary, 
                        borderWidth: '1px',
                        '--tw-ring-color': colors.brand.primary
                      }}
                      placeholder={t('createPoll.image.urlPlaceholder')}
                      disabled={!!formData.uploadedImage}
                    />
                  </div>

                  {/* Image Preview */}
                  {(formData.imagePreview || formData.imageUrl) && (
                    <div className="relative">
                      <img
                        src={formData.imagePreview || formData.imageUrl}
                        alt="Preview"
                        className="max-h-48 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 p-1 bg-red-500 rounded-full hover:bg-red-600"
                      >
                        <FiX className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Similar Polls Alert */}
            <SimilarPollsAlert
              title={formData.title}
              onSelectPoll={(pollNumber) => router.push(`/polls/${pollNumber}`)}
            />

            {/* Options */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                {t('createPoll.options.label')}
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
                        className="flex-1 px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                        style={{ 
                          backgroundColor: colors.background.input, 
                          borderColor: colors.ui.border, 
                          color: colors.text.primary, 
                          borderWidth: '1px',
                          '--tw-ring-color': colors.brand.primary
                        }}
                        placeholder={`${t('createPoll.addOption')} ${index + 1}`}
                      />
                      <select
                        value={option.color}
                        onChange={(e) => handleOptionChange(option.id, 'color', e.target.value)}
                        className="px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                        style={{ 
                          backgroundColor: colors.background.input, 
                          borderColor: colors.ui.border, 
                          color: colors.text.primary, 
                          borderWidth: '1px',
                          '--tw-ring-color': colors.brand.primary
                        }}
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
                          className="p-2"
                          style={{ color: colors.text.tertiary }}
                          onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
                          onMouseLeave={(e) => e.currentTarget.style.color = colors.text.tertiary}
                        >
                          <IconWrapper Icon={FiTrash2} className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  );
                })}
                {formData.options.length < 4 && (
                  <button
                    type="button"
                    onClick={addOption}
                    className="flex items-center space-x-2"
                    style={{ color: colors.text.tertiary }}
                    onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
                    onMouseLeave={(e) => e.currentTarget.style.color = colors.text.tertiary}
                  >
                    <IconWrapper Icon={FiPlus} className="w-5 h-5" />
                    <span>{t('createPoll.addOption')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Location Filter */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                {t('createPoll.locationFilter.label')}
              </label>
              <div className="space-y-3">
                {/* Informational text about location filtering */}
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.brand.primary + '10', borderColor: colors.brand.primary + '20', borderWidth: '1px' }}>
                  <div className="flex items-start gap-2">
                    <FiInfo className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: colors.brand.primary }} />
                    <div className="text-sm" style={{ color: colors.brand.primary }}>
                      <p className="font-medium mb-1">{t('createPoll.locationFilter.important')}</p>
                      <p>{t('createPoll.locationFilter.description')}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={() => handleLocationFilterChange('GLOBAL')}
                    className="px-4 py-2 rounded-lg"
                    style={{
                      backgroundColor: formData.locationFilterType === 'GLOBAL' ? colors.brand.primary : colors.background.input,
                      color: formData.locationFilterType === 'GLOBAL' ? colors.background.primary : colors.text.secondary,
                      borderColor: colors.ui.border,
                      borderWidth: '1px'
                    }}
                    onMouseEnter={(e) => {
                      if (formData.locationFilterType !== 'GLOBAL') {
                        e.currentTarget.style.backgroundColor = colors.background.tertiary;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (formData.locationFilterType !== 'GLOBAL') {
                        e.currentTarget.style.backgroundColor = colors.background.input;
                      }
                    }}
                  >
                    {t('createPoll.locationFilter.global')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLocationFilterChange('INCLUDE')}
                    className="px-4 py-2 rounded-lg"
                    style={{
                      backgroundColor: formData.locationFilterType === 'INCLUDE' ? colors.brand.primary : colors.background.input,
                      color: formData.locationFilterType === 'INCLUDE' ? colors.background.primary : colors.text.secondary,
                      borderColor: colors.ui.border,
                      borderWidth: '1px'
                    }}
                    onMouseEnter={(e) => {
                      if (formData.locationFilterType !== 'INCLUDE') {
                        e.currentTarget.style.backgroundColor = colors.background.tertiary;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (formData.locationFilterType !== 'INCLUDE') {
                        e.currentTarget.style.backgroundColor = colors.background.input;
                      }
                    }}
                  >
                    {t('createPoll.locationFilter.include')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLocationFilterChange('EXCLUDE')}
                    className="px-4 py-2 rounded-lg"
                    style={{
                      backgroundColor: formData.locationFilterType === 'EXCLUDE' ? colors.brand.primary : colors.background.input,
                      color: formData.locationFilterType === 'EXCLUDE' ? colors.background.primary : colors.text.secondary,
                      borderColor: colors.ui.border,
                      borderWidth: '1px'
                    }}
                    onMouseEnter={(e) => {
                      if (formData.locationFilterType !== 'EXCLUDE') {
                        e.currentTarget.style.backgroundColor = colors.background.tertiary;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (formData.locationFilterType !== 'EXCLUDE') {
                        e.currentTarget.style.backgroundColor = colors.background.input;
                      }
                    }}
                  >
                    {t('createPoll.locationFilter.exclude')}
                  </button>
                </div>
                
                {/* Location Filter Explanations */}
                <div className="mt-3 space-y-2 text-sm" style={{ color: colors.text.secondary }}>
                  {formData.locationFilterType === 'GLOBAL' && (
                    <div className="p-3 rounded-lg" style={{ backgroundColor: colors.status.success + '10', borderColor: colors.status.success + '20', borderWidth: '1px' }}>
                      <div className="flex items-start gap-2">
                        <FiGlobe className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: colors.status.success }} />
                        <div>
                          <p className="font-medium mb-1" style={{ color: colors.status.success }}>{t('createPoll.locationFilter.globalResults.title')}</p>
                          <p style={{ color: colors.text.primary, fontWeight: '500' }}>{t('createPoll.locationFilter.globalResults.description')}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {formData.locationFilterType === 'INCLUDE' && (
                    <div className="p-3 rounded-lg" style={{ backgroundColor: colors.brand.primary + '10', borderColor: colors.brand.primary + '20', borderWidth: '1px' }}>
                      <div className="flex items-start gap-2">
                        <FiMapPin className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: colors.brand.primary }} />
                        <div>
                          <p className="font-medium mb-1" style={{ color: colors.brand.primary }}>{t('createPoll.locationFilter.includeResults.title')}</p>
                          <p style={{ color: colors.text.primary }}>{t('createPoll.locationFilter.includeResults.description')}</p>
                          <p className="text-xs mt-1" style={{ color: colors.text.secondary }}>{t('createPoll.locationFilter.includeResults.example')}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {formData.locationFilterType === 'EXCLUDE' && (
                    <div className="p-3 rounded-lg" style={{ backgroundColor: colors.status.warning + '10', borderColor: colors.status.warning + '20', borderWidth: '1px' }}>
                      <div className="flex items-start gap-2">
                        <FiXCircle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: colors.status.warning }} />
                        <div>
                          <p className="font-medium mb-1" style={{ color: colors.status.warning }}>{t('createPoll.locationFilter.excludeResults.title')}</p>
                          <p style={{ color: colors.text.primary }}>{t('createPoll.locationFilter.excludeResults.description')}</p>
                          <p className="text-xs mt-1" style={{ color: colors.text.secondary }}>{t('createPoll.locationFilter.excludeResults.example')}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                {/* Location Picker */}
                {formData.locationFilterType !== 'GLOBAL' && (
                  <LocationPicker
                    selectedLocations={formData.locationFilterLocations}
                    onLocationsChange={(locations) => setFormData({ ...formData, locationFilterLocations: locations })}
                    maxLocations={4}
                    placeholder={t('createPoll.locationFilter.searchPlaceholder')}
                  />
                )}
              </div>
            </div>

            {/* Categories */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                {t('createPoll.categories.label')}
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {selectedCategories.map((catId) => {
                  const cat = categories.find((c) => c.id === catId);
                  if (!cat) return null;
                  return (
                    <span key={cat.id} className="flex items-center px-3 py-1 rounded-full text-sm" style={{ backgroundColor: colors.brand.primary + '50', color: colors.background.primary }}>
                      {cat.name}
                      <button
                        type="button"
                        onClick={() => handleCategoryChange(cat.id)}
                        className="ml-2"
                        style={{ color: colors.status.error }}
                        onMouseEnter={(e) => e.currentTarget.style.color = colors.status.error + 'CC'}
                        onMouseLeave={(e) => e.currentTarget.style.color = colors.status.error}
                      >
                        <FiX className="w-4 h-4" />
                      </button>
                    </span>
                  );
                })}
              </div>
              <input
                type="text"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                style={{ 
                  backgroundColor: colors.background.input, 
                  borderColor: colors.ui.border, 
                  color: colors.text.primary, 
                  borderWidth: '1px',
                  '--tw-ring-color': colors.brand.primary
                }}
                placeholder={t('createPoll.categories.searchPlaceholder')}
                disabled={selectedCategories.length >= 3}
              />
              {/* Category Suggestions */}
              {categorySearch && filteredCategories.length > 0 && (
                <div className="mt-2 rounded-lg shadow-lg p-2 max-h-40 overflow-y-auto" style={{ backgroundColor: colors.background.card }}>
                  {filteredCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.id)}
                      className="block w-full text-left px-4 py-2 rounded-lg"
                      style={{ color: colors.text.primary }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}
              {/* Add New Category */}
              {categorySearch && filteredCategories.length === 0 && selectedCategories.length < 3 && (
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  className="mt-2 px-4 py-2 rounded-lg"
                  style={{ backgroundColor: colors.status.success, color: colors.background.primary }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.status.success + 'CC'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.status.success}
                >
                  {t('createPoll.categories.addNew', { category: categorySearch })}
                </button>
              )}
            </div>

            {/* Anonymous Poll Option */}
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isAnonymous}
                  onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
                  className="rounded shadow-sm"
                  style={{ 
                    borderColor: colors.ui.border, 
                    color: colors.brand.primary,
                    '--tw-ring-color': colors.brand.primary
                  }}
                />
                <span className="ml-2 text-sm" style={{ color: colors.text.primary }}>
                  {t('createPoll.anonymousPoll.label')}
                </span>
              </label>
              <p className="mt-1 text-sm ml-6" style={{ color: colors.text.tertiary }}>
                {t('createPoll.anonymousPoll.description')}
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="submit"
                className="w-full py-3 rounded-lg font-semibold text-lg disabled:opacity-50"
                style={{ backgroundColor: colors.brand.primary, color: colors.background.primary }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary + 'CC'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary}
                disabled={isLoading}
              >
                {isLoading ? t('createPoll.submitting') : t('createPoll.submit')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}