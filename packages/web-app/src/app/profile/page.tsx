'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FiUser, FiMail, FiSave, FiInfo, FiX } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip';
import { User } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { ALL_ETHNICITY_OPTIONS, getEthnicityLabel } from '@/lib/ethnicity-config';

interface UserProfile {
  username: string;
  email: string;
  phoneNumber: string;
  firstName?: string;
  lastName?: string;
  phoneVerified: boolean;
  image?: string;
  ethnicity?: string;
  gender?: string;
  dateOfBirth?: string;
  preferredCategories?: string[];
}

interface ValidationErrors {
  image?: string;
  dateOfBirth?: string;
  gender?: string;
}

interface UserData {
  id: string;
  email: string;
  username: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  emailVerified?: Date | null;
  phoneVerified?: Date | null;
  userLevel: string;
}

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const { colors, isLoading: themeLoading } = useTheme();
  const [formData, setFormData] = useState({
    email: '',
    username: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    emailVerified: null,
    phoneVerified: null,
    userLevel: 'bronze',
    ethnicity: '',
    gender: '',
    dateOfBirth: '',
    preferredCategories: [] as string[]
  });
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isDirty, setIsDirty] = useState(false);
  const [categories, setCategories] = useState<Array<{id: string, name: string}>>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [hasLoadedProfile, setHasLoadedProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [filteredCategories, setFilteredCategories] = useState<Array<{id: string, name: string}>>([]);

  // Calculate profile completion percentage
  const calculateCompletion = () => {
    // Count fields that are actually available in the current API
    const fields = [
      formData.username,
      formData.email,
      formData.phoneNumber,
      formData.firstName,
      formData.lastName,
      formData.ethnicity,
      formData.gender,
      formData.dateOfBirth,
      formData.preferredCategories?.length ? 'categories' : '',
    ];
    const completedFields = fields.filter(Boolean).length;
    return Math.round((completedFields / fields.length) * 100);
  };

  const completionPercentage = calculateCompletion();

  const getGenderLabel = (value: string): string => {
    switch (value) {
      case 'MALE':
        return 'Male';
      case 'FEMALE':
        return 'Female';
      case 'OTHER':
        return 'Other';
      default:
        return '';
    }
  };

  const normalizeGender = (value: any): 'MALE' | 'FEMALE' | 'OTHER' | '' => {
    if (!value || typeof value !== 'string') return '';
    const v = value.trim().toUpperCase();
    if (v === 'MALE' || v === 'M') return 'MALE';
    if (v === 'FEMALE' || v === 'F') return 'FEMALE';
    if (v === 'OTHER' || v === 'O' || v === 'NON_BINARY' || v === 'NON-BINARY') return 'OTHER';
    return '';
  };

  const fetchCategories = async () => {
    // Prevent multiple simultaneous calls
    if (categoriesLoading) {
      return;
    }

    try {
      setCategoriesLoading(true);
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      const rawList = Array.isArray(data) ? data : (Array.isArray(data.categories) ? data.categories : []);
      const normalized = rawList
        .map((c: any) => ({ id: c?.id || c?._id || c?.value || '', name: c?.name || c?.label || c?.title || '' }))
        .filter((c: any) => c.id && c.name);
      setCategories(normalized);
    } catch (error) {
      console.error('Error fetching categories:', error);
        toast.error(t('profile.categoriesFailed'));
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    const fetchProfile = async () => {
      // Only fetch if we haven't loaded the profile yet and user is not actively editing
      if (hasLoadedProfile || isDirty) {
        return;
      }

      try {
        const response = await fetch('/api/user/profile');
        if (!response.ok) throw new Error('Failed to fetch profile');
        const data = await response.json();
        
        // The API returns { success: true, user: user }
        const userData = data.user;
        


        setFormData({
          email: userData.email || '',
          username: userData.username || '',
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          phoneNumber: userData.phoneNumber || '',
          emailVerified: userData.emailVerifiedAt || null,
          phoneVerified: userData.phoneVerifiedAt || null,
          userLevel: userData.userLevel || 'bronze',
          ethnicity: userData.ethnicity || '',
          gender: normalizeGender(userData.gender),
          dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth).toISOString().split('T')[0] : '',
          preferredCategories: Array.isArray(userData.preferredCategories)
            ? userData.preferredCategories.map((c: any) => typeof c === 'string' ? c : (c?.id || c?._id || c?.value)).filter(Boolean)
            : []
        });
        setHasLoadedProfile(true);
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error(t('profile.loadFailed'));
      }
    };

    // Only fetch profile once when component mounts and user is logged in
    if (session?.user && !hasLoadedProfile && !isDirty) {
      fetchProfile();
    }
  }, [session?.user, hasLoadedProfile, isDirty]); // Add proper dependencies

  // Separate useEffect for categories to avoid conflicts
  useEffect(() => {
    const loadCategories = async () => {
      if (session?.user && !categoriesLoading) {
        await fetchCategories();
      }
    };

    loadCategories();
  }, [session?.user]); // Only depend on session.user

  useEffect(() => {
    const filterCategories = () => {
      const searchTerm = categorySearch.toLowerCase();
      setFilteredCategories(
        categories.filter((cat) =>
          cat.name.toLowerCase().includes(searchTerm) &&
          !formData.preferredCategories?.includes(cat.id)
        )
      );
    };

    filterCategories();
  }, [categorySearch, categories, formData.preferredCategories]);

  const handleCategoryToggle = (categoryId: string) => {
    setFormData(prev => {
      const currentCategories = prev.preferredCategories || [];
      const isSelected = currentCategories.includes(categoryId);
      
      if (isSelected) {
        // Remove category
        const updated = {
          ...prev,
          preferredCategories: currentCategories.filter(id => id !== categoryId)
        };
        // Persist immediately
        persistPreferredCategories(updated.preferredCategories);
        return updated;
      } else {
        // Add category (if under limit)
        if (currentCategories.length >= 3) {
          toast.error(t('profile.maxCategories'));
          return prev;
        }
        const updated = {
          ...prev,
          preferredCategories: [...currentCategories, categoryId]
        };
        // Persist immediately
        persistPreferredCategories(updated.preferredCategories);
        return updated;
      }
    });
    setCategorySearch(''); // Clear search after selection
    setIsDirty(true);
  };

  const persistPreferredCategories = async (categoryIds: string[]) => {
    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferredCategories: categoryIds })
      });
      if (!response.ok) {
        throw new Error('Failed to save preferred categories');
      }
    } catch (error) {
      console.error('Error saving preferred categories:', error);
      toast.error(t('profile.updateFailed'));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    // Image validation
    if (imageFile) {
      if (imageFile.size > 5 * 1024 * 1024) { // 5MB
        newErrors.image = t('profile.imageSizeError');
      }
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(imageFile.type)) {
        newErrors.image = t('profile.imageTypeError');
      }
    }

    // Demographics validation - optional but with warnings
    if (formData.dateOfBirth) {
      const parsedDate = new Date(formData.dateOfBirth);
      if (isNaN(parsedDate.getTime())) {
        newErrors.dateOfBirth = t('profile.invalidDate');
      } else {
        // Check if date is in the future
        if (parsedDate > new Date()) {
          newErrors.dateOfBirth = t('profile.futureDate');
        }
        // Check if date is too far in the past (e.g., more than 150 years ago)
        const minDate = new Date();
        minDate.setFullYear(minDate.getFullYear() - 150);
        if (parsedDate < minDate) {
          newErrors.dateOfBirth = t('profile.invalidDateRange');
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'dateOfBirth' ? value : value
    }));
    setIsDirty(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size and type
      if (file.size > 5 * 1024 * 1024) {
        toast.error(t('profile.imageSizeError'));
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
        toast.error(t('profile.imageTypeError'));
        return;
      }

      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setIsDirty(true);
      
      // Clear error when user selects a valid image
      if (errors.image) {
        setErrors(prev => ({ ...prev, image: undefined }));
      }
    }
  };

  const handleCreateCategory = async () => {
    if (!categorySearch.trim()) {
      toast.error(t('profile.categoryNameEmpty'));
      return;
    }

    if (categories.some(cat => cat.name.toLowerCase() === categorySearch.toLowerCase())) {
      toast.error(t('profile.categoryExists'));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: categorySearch.trim() }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create category');
      }

      const newCategory = await response.json();
      setCategories(prev => [...prev, newCategory]);
      setFormData(prev => ({
        ...prev,
        preferredCategories: [...prev.preferredCategories, newCategory.id]
      }));
      setCategorySearch('');
      toast.success(t('profile.categoryCreated'));
    } catch (error) {
      console.error('Error creating category:', error);
      toast.error(error instanceof Error ? error.message : t('profile.updateFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error(t('profile.fixErrors'));
      return;
    }

    setLoading(true);

    try {
      let response;
      
      if (imageFile) {
        // Upload with image using FormData
        const formDataToSend = new FormData();
        formDataToSend.append('firstName', formData.firstName);
        formDataToSend.append('lastName', formData.lastName);
        formDataToSend.append('ethnicity', formData.ethnicity || '');
        formDataToSend.append('gender', formData.gender || '');
        if (formData.dateOfBirth) {
          formDataToSend.append('dateOfBirth', formData.dateOfBirth);
        }
        if (formData.preferredCategories) {
          formDataToSend.append('preferredCategories', JSON.stringify(formData.preferredCategories));
        }
        formDataToSend.append('image', imageFile);

        response = await fetch('/api/user/profile', {
        method: 'PUT',
        body: formDataToSend,
      });
      } else {
        // Upload without image using JSON
        response = await fetch('/api/user/profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            firstName: formData.firstName,
            lastName: formData.lastName,
            ethnicity: formData.ethnicity,
            gender: formData.gender,
            dateOfBirth: formData.dateOfBirth,
            preferredCategories: formData.preferredCategories,
          }),
        });
      }

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update profile');
      }

      const data = await response.json();

      // Update local form data with response data
      setFormData(prev => ({
        ...prev,
        firstName: data.user.firstName || '',
        lastName: data.user.lastName || '',
        image: data.user.image || ''
      }));
      
      // Clear image file and preview after successful upload
      setImageFile(null);
      setImagePreview('');
      
      // Reset flags after successful save
      setHasLoadedProfile(false);
      setIsDirty(false);
      
      toast.success(t('profile.updateSuccess'));
      setLoading(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error instanceof Error ? error.message : t('profile.updateFailed'));
      setLoading(false);
    }
  };

  // Show loading state while theme is initializing to prevent flash
  if (themeLoading) {
    return (
      <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-t-2 border-b-2 border-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Profile Completion Banner */}
        {completionPercentage < 100 && (
          <div className="rounded-xl p-6 mb-8 shadow-lg" style={{ backgroundColor: colors.status.warning, color: colors.text.inverse }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{t('profile.completeProfile')}</h2>
                  <p className="text-sm opacity-90">
                    {t('profile.completeDescription')}
                  </p>
                  <div className="mt-2">
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-white bg-opacity-20 rounded-full h-2">
                        <div 
                          className="bg-white h-2 rounded-full transition-all duration-300"
                          style={{ width: `${completionPercentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold">{completionPercentage}%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">
                  {completionPercentage < 50 ? t('profile.gettingStarted') :
                   completionPercentage < 75 ? t('profile.almostThere') :
                   completionPercentage < 100 ? t('profile.nearlyComplete') : t('profile.complete')}
                </p>
                <p className="text-xs opacity-75 mt-1">
                  {9 - Math.round((completionPercentage / 100) * 9)} {t('profile.fieldsRemaining')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Demographics Warning Banner */}
        {(!formData.gender || !formData.dateOfBirth) && (
          <div className="rounded-xl p-6 mb-8 shadow-lg" style={{ backgroundColor: colors.status.info, color: colors.text.inverse }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.text.inverse + '20' }}>
                  <FiInfo className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{t('profile.completeDemographics')}</h2>
                  <p className="text-sm opacity-90">
                    {t('profile.demographicsDescription')}
                  </p>
                  <div className="mt-2 flex items-center space-x-4 text-sm">
                    {!formData.gender && (
                      <span className="px-3 py-1 rounded-full" style={{ backgroundColor: colors.text.inverse + '20' }}>
                        {t('profile.genderMissing')}
                      </span>
                    )}
                    {!formData.dateOfBirth && (
                      <span className="px-3 py-1 rounded-full" style={{ backgroundColor: colors.text.inverse + '20' }}>
                        {t('profile.ageMissing')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">{t('profile.requiredForVoting')}</p>
                <p className="text-xs opacity-75 mt-1">
                  {t('profile.mobileAppOnly')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Profile Header */}
        <div className="rounded-xl p-6 mb-8 shadow-lg" style={{ backgroundColor: colors.background.card }}>
          <div className="flex items-center space-x-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full overflow-hidden" style={{ background: `linear-gradient(135deg, ${colors.brand.primary}, ${colors.brand.secondary})` }}>
                {(imagePreview || formData.image) ? (
                  <img
                    src={imagePreview || formData.image}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FiUser className="w-12 h-12" style={{ color: colors.text.inverse }} />
                  </div>
                )}
              </div>
              <label className="absolute bottom-0 right-0 rounded-full p-2 cursor-pointer transition-colors" style={{ backgroundColor: colors.background.primary }}>
                <FiUser className="w-4 h-4" style={{ color: colors.text.primary }} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2" style={{ color: colors.text.primary }}>{t('profile.settings')}</h1>
              <p style={{ color: colors.text.secondary }}>
                {t('profile.updateDescription')}
              </p>
              {errors.image && (
                <p className="text-sm mt-2" style={{ color: colors.status.error }}>{errors.image}</p>
              )}
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <TooltipProvider>
          <div className="rounded-xl p-6 shadow-lg" style={{ backgroundColor: colors.background.card }}>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* First Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>{t('profile.firstName.label')}</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.secondary }} />
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName || ''}
                    onChange={handleChange}
                    placeholder={t('profile.firstName.label')}
                    className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.background.input,
                      borderColor: colors.ui.border,
                      color: colors.text.primary,
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                  />
                </div>
              </div>

              {/* Last Name */}
              <div className="space-y-2">
                <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>{t('profile.lastName.label')}</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.secondary }} />
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName || ''}
                    onChange={handleChange}
                    placeholder={t('profile.lastName.label')}
                    className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.background.input,
                      borderColor: colors.ui.border,
                      color: colors.text.primary,
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                  />
                </div>
              </div>

              {/* Username (Read-only) */}
              <div className="space-y-2">
                <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>{t('profile.username.label')}</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.secondary }} />
                  <input
                    type="text"
                    value={formData.username}
                    disabled
                    className="w-full pl-10 pr-4 py-2 rounded-lg cursor-not-allowed"
                    style={{ 
                      backgroundColor: colors.background.input,
                      borderColor: colors.ui.border,
                      color: colors.text.secondary,
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                  />
                </div>
                <p className="text-sm" style={{ color: colors.text.secondary }}>{t('profile.usernameCannotChange')}</p>
              </div>

              {/* Email (Read-only) */}
              <div className="space-y-2">
                <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>{t('profile.email.label')}</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.secondary }} />
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full pl-10 pr-4 py-2 rounded-lg cursor-not-allowed"
                    style={{ 
                      backgroundColor: colors.background.input,
                      borderColor: colors.ui.border,
                      color: colors.text.secondary,
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                  />
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm" style={{ color: colors.text.secondary }}>{t('profile.emailCannotChange')}</p>
                  <Link 
                    href="/profile/email"
                    className="text-sm transition-colors"
                    style={{ color: colors.brand.primary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = colors.brand.hover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = colors.brand.primary;
                    }}
                  >
                    {t('profile.changeEmail')}
                  </Link>
                </div>
              </div>

              {/* Phone Number (Read-only) */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>{t('profile.phone.label')}</label>
                  <Tooltip content={t('profile.phoneTooltip')}>
                    <FiInfo className="cursor-help" style={{ color: colors.text.secondary }} />
                  </Tooltip>
                </div>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.secondary }} />
                  <input
                    type="tel"
                    value={formData.phoneNumber}
                    disabled
                    className="w-full pl-10 pr-4 py-2 rounded-lg cursor-not-allowed"
                    style={{ 
                      backgroundColor: colors.background.input,
                      borderColor: colors.ui.border,
                      color: colors.text.secondary,
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                  />
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-sm" style={{ color: colors.text.secondary }}>
                    {formData.phoneVerified ? t('profile.phoneVerified') : t('profile.phoneNotVerified')}
                  </p>
                  <Link 
                    href="/profile/phone"
                    className="text-sm transition-colors"
                    style={{ color: colors.brand.primary }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = colors.brand.hover;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = colors.brand.primary;
                    }}
                  >
                    {formData.phoneVerified ? t('profile.changePhone') : t('profile.verifyPhone')}
                  </Link>
                </div>
              </div>

              {/* Ethnicity */}
              <div className="space-y-2">
                <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>{t('profile.ethnicity.label')}</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.secondary }} />
                  <select
                    name="ethnicity"
                    value={formData.ethnicity || ''}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.background.input,
                      borderColor: colors.ui.border,
                      color: colors.text.primary,
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                  >
                    <option value="">{t('profile.selectEthnicity')}</option>
                    {ALL_ETHNICITY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>
                  {t('profile.gender.label')} <span style={{ color: colors.status.warning }}>*</span>
                </label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.secondary }} />
                  <select
                    name="gender"
                    value={formData.gender || ''}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.background.input,
                      borderColor: colors.ui.border,
                      color: colors.text.primary,
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                  >
                    <option value="">{t('profile.selectGender')}</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                {errors.gender && (
                  <p className="text-sm" style={{ color: colors.status.error }}>{errors.gender}</p>
                )}
                <p className="text-sm" style={{ color: colors.status.warning }}>{t('profile.requiredForAnalytics')}</p>
              </div>

              {/* Date of Birth */}
              <div className="space-y-2">
                <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>
                  {t('profile.dateOfBirth.label')} <span style={{ color: colors.status.warning }}>*</span>
                </label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.secondary }} />
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth || ''}
                    onChange={handleChange}
                    placeholder="Enter your date of birth"
                    className="w-full pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                    style={{ 
                      backgroundColor: colors.background.input,
                      borderColor: errors.dateOfBirth ? colors.status.error : colors.ui.border,
                      color: colors.text.primary,
                      borderWidth: '1px',
                      borderStyle: 'solid'
                    }}
                  />
                </div>
                {errors.dateOfBirth && (
                  <p className="text-sm" style={{ color: colors.status.error }}>{errors.dateOfBirth}</p>
                )}
                <p className="text-sm" style={{ color: colors.status.warning }}>{t('profile.requiredForAnalytics')}</p>
              </div>

              {/* Preferred Categories */}
              <div className="space-y-2">
                <label className="block text-sm font-medium" style={{ color: colors.text.primary }}>
                  {t('profile.preferredCategories')}
                </label>
                {categoriesLoading ? (
                  <div className="text-sm" style={{ color: colors.text.secondary }}>{t('profile.loadingCategories')}</div>
                ) : (
                  <>
                    {/* Selected Categories Display */}
                    <div className="flex flex-wrap gap-2 mb-2">
                      {formData.preferredCategories?.map((catId) => {
                        const cat = categories.find((c) => c.id === catId);
                        if (!cat) return null;
                        return (
                          <span key={cat.id} className="flex items-center px-3 py-1 rounded-full text-sm" style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                            {cat.name}
                            <button
                              type="button"
                              onClick={() => handleCategoryToggle(cat.id)}
                              className="ml-2 transition-colors"
                              style={{ color: colors.text.inverse + '80' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = colors.status.error;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = colors.text.inverse + '80';
                              }}
                            >
                              <FiX className="w-4 h-4" />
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
                      className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                      style={{ 
                        backgroundColor: colors.background.input,
                        borderColor: colors.ui.border,
                        color: colors.text.primary,
                        borderWidth: '1px',
                        borderStyle: 'solid'
                      }}
                      placeholder={t('profile.searchCategories')}
                      disabled={formData.preferredCategories?.length >= 3}
                    />
                    
                    {/* Category Suggestions */}
                    {categorySearch && filteredCategories.length > 0 && (
                      <div className="mt-2 rounded-lg shadow-lg p-2 max-h-40 overflow-y-auto" style={{ backgroundColor: colors.background.hover }}>
                        {filteredCategories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleCategoryToggle(cat.id)}
                            className="block w-full text-left px-4 py-2 rounded-lg transition-colors"
                            style={{ color: colors.text.primary }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = colors.brand.primary + '20';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    )}
                    
                    {/* Add New Category */}
                    {categorySearch && filteredCategories.length === 0 && formData.preferredCategories?.length < 3 && (
                      <button
                        type="button"
                        onClick={handleCreateCategory}
                        className="mt-2 px-4 py-2 rounded-lg transition-colors"
                        style={{ backgroundColor: colors.status.success, color: colors.text.inverse }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = colors.status.success + 'CC';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = colors.status.success;
                        }}
                      >
                        {t('profile.addNewCategory').replace('{categoryName}', categorySearch)}
                      </button>
                    )}
                    
                    {/* Selected Count */}
                    {formData.preferredCategories && formData.preferredCategories.length > 0 && (
                      <p className="text-sm" style={{ color: colors.text.secondary }}>
                        {t('profile.selectedCount')} {formData.preferredCategories.length}/3
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading || !isDirty}
                  className={`px-6 py-2 rounded-lg font-medium flex items-center space-x-2 transition-colors ${
                    (loading || !isDirty) ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  style={{ 
                    backgroundColor: (loading || !isDirty) ? colors.brand.primary + '50' : colors.brand.primary,
                    color: colors.text.inverse
                  }}
                  onMouseEnter={(e) => {
                    if (!loading && isDirty) {
                      e.currentTarget.style.backgroundColor = colors.brand.hover;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading && isDirty) {
                      e.currentTarget.style.backgroundColor = colors.brand.primary;
                    }
                  }}
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-t-2 border-b-2 rounded-full animate-spin" style={{ borderColor: colors.text.inverse }} />
                      <span>{t('profile.saving')}</span>
                    </>
                  ) : (
                    <>
                      <FiSave className="w-5 h-5" />
                      <span>{t('profile.save')}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </TooltipProvider>
      </div>
    </div>
  );
} 