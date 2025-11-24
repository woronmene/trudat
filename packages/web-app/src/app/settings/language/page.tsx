'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Globe, Check, ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { type Language } from '@/lib/i18n/useTranslation';
import Link from 'next/link';

const languages: { code: Language; name: string; flag: string; nativeName: string }[] = [
  { code: 'English', name: 'English', flag: '🇺🇸', nativeName: 'English' },
  { code: 'Spanish', name: 'Spanish', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'French', name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'German', name: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'Chinese', name: 'Chinese', flag: '🇨🇳', nativeName: '中文' },
  { code: 'Italian', name: 'Italian', flag: '🇮🇹', nativeName: 'Italiano' },
  { code: 'Pidgin', name: 'Pidgin', flag: '🇳🇬', nativeName: 'Pidgin' },
  { code: 'Swahili', name: 'Swahili', flag: '🇹🇿', nativeName: 'Kiswahili' },
  { code: 'Portuguese', name: 'Portuguese', flag: '🇵🇹', nativeName: 'Português' },
  { code: 'Russian', name: 'Russian', flag: '🇷🇺', nativeName: 'Русский' },
  { code: 'Japanese', name: 'Japanese', flag: '🇯🇵', nativeName: '日本語' },
  { code: 'Korean', name: 'Korean', flag: '🇰🇷', nativeName: '한국어' },
  { code: 'Arabic', name: 'Arabic', flag: '🇸🇦', nativeName: 'العربية' },
  { code: 'Hindi', name: 'Hindi', flag: '🇮🇳', nativeName: 'हिन्दी' },
  { code: 'Hebrew', name: 'Hebrew', flag: '🇮🇱', nativeName: 'עברית' },
];

export default function LanguageSettingsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { language, setLanguage, t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!session?.user) {
    router.push('/login');
    return null;
  }

  const handleLanguageChange = async (newLanguage: Language) => {
    if (newLanguage === language) return;
    
    setLoading(true);
    try {
      // Update the language in the context
      await setLanguage(newLanguage);
      
      // Show success message
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error changing language:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#1A1C23' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Link 
              href="/settings"
              className="inline-flex items-center text-sm text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('navigation.backToSettings')}
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-600 rounded-lg">
              <Globe className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">
                {t('settings.selectLanguage')}
              </h1>
              <p className="text-gray-400 mt-2">
                {t('settings.selectLanguageDescription')}
              </p>
            </div>
          </div>
        </div>

        {/* Success Alert */}
        {success && (
          <Alert className="mb-6 bg-green-900/20 border-green-500/30">
            <Check className="h-4 w-4 text-green-400" />
            <AlertDescription className="text-green-200">
              Language updated successfully! The changes will apply to all pages and features.
            </AlertDescription>
          </Alert>
        )}

        <div className="max-w-4xl mx-auto">
          {/* Current Language */}
          <Card className="bg-gray-800 border-gray-700 mb-6">
            <CardHeader>
              <CardTitle className="text-white">{t('settings.currentLanguage')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-3 p-4 bg-gray-700 rounded-lg">
                <span className="text-2xl">
                  {languages.find(lang => lang.code === language)?.flag}
                </span>
                <div>
                  <p className="text-white font-medium">
                    {languages.find(lang => lang.code === language)?.nativeName}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {languages.find(lang => lang.code === language)?.name}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Language Options */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">{t('settings.availableLanguages')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    disabled={loading || lang.code === language}
                    className={`p-4 rounded-lg border transition-all duration-200 text-left ${
                      lang.code === language
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600 hover:border-gray-500'
                    } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{lang.flag}</span>
                      <div>
                        <p className="font-medium">{lang.nativeName}</p>
                        <p className="text-sm opacity-75">{lang.name}</p>
                      </div>
                      {lang.code === language && (
                        <Check className="w-5 h-5 ml-auto" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Information */}
          <Card className="bg-gray-800 border-gray-700 mt-6">
            <CardContent className="p-6">
              <div className="flex items-start space-x-3">
                <Globe className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {t('settings.languageInfoTitle')}
                  </h3>
                  <ul className="text-gray-300 space-y-2 text-sm">
                    <li>{t('settings.languageInfo.immediate')}</li>
                    <li>{t('settings.languageInfo.saved')}</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
