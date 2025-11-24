'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FiUser, FiMail, FiPhone, FiMapPin, FiCalendar, FiBookmark, FiAlertCircle, FiCheckCircle, FiCheck, FiX } from 'react-icons/fi';
import { BsGenderAmbiguous } from 'react-icons/bs';
import { FaUserFriends } from 'react-icons/fa';
import { MdSecurity } from 'react-icons/md';
import { isWhatsAppInstalled } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ProfileFormData {
  username: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  location: string;
  ethnicity: string;
  twoFactorEnabled: boolean;
  twoFactorMethod: string;
  selectedCategories: string[];
}

interface Category {
  id: string;
  name: string;
  description?: string;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationMethod, setVerificationMethod] = useState<'whatsapp' | 'sms' | null>(null);
  const [formData, setFormData] = useState<ProfileFormData>({
    username: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    gender: 'prefer_not_to_say',
    location: '',
    ethnicity: '',
    twoFactorEnabled: false,
    twoFactorMethod: 'email',
    selectedCategories: []
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [isVerifyingPhone, setIsVerifyingPhone] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/user/profile');
        if (response.ok) {
          const userData = await response.json();
          setFormData(prev => ({
            ...prev,
            username: userData.username || '',
            email: userData.email || '',
            phoneNumber: userData.phoneNumber || '',
            dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth).toISOString().split('T')[0] : '',
            gender: userData.gender || 'prefer_not_to_say',
            location: userData.location || '',
            ethnicity: userData.ethnicity || '',
            selectedCategories: userData.categories?.map((cat: any) => cat.id) || []
          }));
          setIsPhoneVerified(userData.phoneVerified || false);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    if (session?.user) {
      fetchUserData();
    }
  }, [session]);

  useEffect(() => {
    if (status === 'authenticated') {
      const fetchUserData = async () => {
        try {
          const [userResponse, categoriesResponse] = await Promise.all([
            fetch('/api/user/profile'),
            fetch('/api/discussion/categories')
          ]);

          if (userResponse.ok) {
            const userData = await userResponse.json();
            setFormData(prev => ({
              ...prev,
              ...userData,
              selectedCategories: userData.categories?.map((cat: Category) => cat.id) || []
            }));
          }

          if (categoriesResponse.ok) {
            const categoriesData = await categoriesResponse.json();
            setCategories(categoriesData.categories);
          }
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      };

      fetchUserData();
    }
  }, [status]);

  useEffect(() => {
    // Check for categories from the categories page
    const selectedCategories = localStorage.getItem('selectedCategories');
    if (selectedCategories) {
      setFormData(prev => ({
        ...prev,
        selectedCategories: JSON.parse(selectedCategories)
      }));
      // Clear the stored categories
      localStorage.removeItem('selectedCategories');
    }
  }, []);

  // Format phone number to international format
  const formatPhoneNumber = (value: string) => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    
    // If empty, return empty string
    if (!digits) return '';
    
    // If doesn't start with +, add it
    if (!value.startsWith('+')) {
      return `+${digits}`;
    }
    
    return value;
  };

  const handlePhoneChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedNumber = formatPhoneNumber(e.target.value);
    setFormData(prev => ({ ...prev, phoneNumber: formattedNumber }));

    // If phone number is changed, show verification notice
    if (formattedNumber !== session?.user?.phoneNumber) {
      setIsPhoneVerified(false);
      setVerificationMethod(null);
    }
  };

  const handleStartVerification = async () => {
    try {
      const useWhatsApp = isWhatsAppInstalled();
      setVerificationMethod(useWhatsApp ? 'whatsapp' : 'sms');

      const response = await fetch(`/api/${verificationMethod}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: formData.phoneNumber }),
      });

      if (!response.ok) {
        throw new Error('Failed to send verification code');
      }

      setIsVerifyingPhone(true);
      setSuccess(`Verification code sent via ${verificationMethod === 'whatsapp' ? 'WhatsApp' : 'SMS'}`);
    } catch (err) {
      setError('Failed to send verification code. Please try again.');
    }
  };

  const handleVerifyPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/${verificationMethod}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          phoneNumber: formData.phoneNumber, 
          code: verificationCode 
        }),
      });

      if (!response.ok) {
        throw new Error('Invalid verification code');
      }

      setIsPhoneVerified(true);
      setIsVerifyingPhone(false);
      setVerificationCode('');
      setSuccess('Phone number verified successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    }
  };

  const handleCategoryToggle = (categoryId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedCategories: prev.selectedCategories.includes(categoryId)
        ? prev.selectedCategories.filter(id => id !== categoryId)
        : [...prev.selectedCategories, categoryId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('ethnicity', formData.ethnicity);
      formDataToSend.append('gender', formData.gender);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('categories', JSON.stringify(formData.selectedCategories));

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        body: formDataToSend
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update profile');
      }

      const result = await response.json();

      toast.success('Profile updated successfully');
      router.refresh();
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err instanceof Error ? err.message : 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#8FAADC] to-[#6B8AC4] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-[#1A1A1A] to-[#2A2A2A] text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-bold">Profile Settings</h1>
            <Link href="/dashboard/profile/change-email" className="text-[#9BB3BF] hover:text-white transition-colors">
              Change Email Address
            </Link>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Update Your Profile</CardTitle>
              <CardDescription>
                Keep your profile information up to date.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="ethnicity">{t('dashboard.profile.ethnicity')}</Label>
                    <Input
                      id="ethnicity"
                      name="ethnicity"
                      value={formData.ethnicity}
                      onChange={handleChange}
                      placeholder="Enter your ethnicity"
                      disabled={isLoading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender">{t('dashboard.profile.gender')}</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value as ProfileFormData['gender'] }))}
                      disabled={isLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select your gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                        <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">{t('dashboard.profile.location')}</Label>
                    <Input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter your location"
                      disabled={isLoading}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>{t('dashboard.profile.selectedCategories')}</Label>
                    <div className="flex flex-wrap gap-2">
                      {formData.selectedCategories.map((category, index) => (
                        <div
                          key={index}
                          className="bg-secondary text-secondary-foreground px-3 py-1 rounded-full text-sm"
                        >
                          {category}
                        </div>
                      ))}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push('/dashboard/categories')}
                      className="mt-2"
                    >
                      Add/Change Categories
                    </Button>
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Updating...' : 'Update Profile'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 