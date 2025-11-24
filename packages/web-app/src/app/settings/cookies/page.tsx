'use client';

import React, { useState } from 'react';
import { useCookieConsent } from '@/hooks/useCookieConsent';
import { useTranslation } from '@/contexts/TranslationContext';
import { Check, X, Settings, AlertCircle, Info } from 'lucide-react';
import Link from 'next/link';

export default function CookieSettingsPage() {
  const { t } = useTranslation();
  const { preferences, updatePreferences, clearConsent, getConsentDate, isLoaded } = useCookieConsent();
  const [localPreferences, setLocalPreferences] = useState(preferences || {
    essential: true,
    analytics: false,
    functional: false,
    marketing: false,
  });
  const [showSuccess, setShowSuccess] = useState(false);

  const handlePreferenceChange = (type: keyof typeof localPreferences) => {
    if (type === 'essential') return; // Essential cookies cannot be disabled
    
    setLocalPreferences(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  const handleSave = () => {
    updatePreferences(localPreferences);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleClearAll = () => {
    clearConsent();
    setLocalPreferences({
      essential: true,
      analytics: false,
      functional: false,
      marketing: false,
    });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const consentDate = isLoaded ? getConsentDate() : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <Settings className="w-8 h-8 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {t('cookies.title')}
                </h1>
              </div>
              <Link href="/settings" className="text-sm px-3 py-2 rounded border border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10">
                {t('navigation.backToSettings')}
              </Link>
            </div>
            <p className="text-gray-600 dark:text-gray-300">
              {t('cookies.description')}
            </p>
            {isLoaded && consentDate && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {t('cookies.lastUpdated', { date: consentDate.toLocaleDateString() })}
              </p>
            )}
          </div>

          {/* Success Message */}
          {showSuccess && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6 flex items-center gap-2">
              <Check className="w-5 h-5" />
              <span>
                {t('cookies.saved')}
              </span>
            </div>
          )}

          {/* Cookie Types */}
          <div className="space-y-6">
            {/* Essential Cookies */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <Check className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {t('cookies.essential.title')}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {t('cookies.essential.subtitle')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>
              <p className="text-gray-600 dark:text-gray-300">
                {t('cookies.essential.description')}
              </p>
            </div>

            {/* Analytics Cookies */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                    <Info className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {t('cookies.analytics.title')}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {t('cookies.analytics.subtitle')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handlePreferenceChange('analytics')}
                  className={`w-6 h-6 rounded border-2 transition-colors ${
                    localPreferences.analytics 
                      ? 'bg-green-600 border-green-600' 
                      : 'bg-transparent border-gray-400'
                  }`}
                >
                  {localPreferences.analytics && <Check className="w-4 h-4 text-white" />}
                </button>
              </div>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                {t('cookies.analytics.description')}
              </p>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>
                    {t('cookies.example')}
                  </strong>
                  {t('cookies.analytics.exampleList')}
                </p>
              </div>
            </div>

            {/* Functional Cookies */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                    <Settings className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {t('cookies.functional.title')}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {t('cookies.functional.subtitle')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handlePreferenceChange('functional')}
                  className={`w-6 h-6 rounded border-2 transition-colors ${
                    localPreferences.functional 
                      ? 'bg-purple-600 border-purple-600' 
                      : 'bg-transparent border-gray-400'
                  }`}
                >
                  {localPreferences.functional && <Check className="w-4 h-4 text-white" />}
                </button>
              </div>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                {t('cookies.functional.description')}
              </p>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>
                    {t('cookies.example')}
                  </strong>
                  {t('cookies.functional.exampleList')}
                </p>
              </div>
            </div>

            {/* Marketing Cookies */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
                    <AlertCircle className="w-6 h-6 text-white" suppressHydrationWarning />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {t('cookies.marketing.title')}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {t('cookies.marketing.subtitle')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handlePreferenceChange('marketing')}
                  className={`w-6 h-6 rounded border-2 transition-colors ${
                    localPreferences.marketing 
                      ? 'bg-orange-600 border-orange-600' 
                      : 'bg-transparent border-gray-400'
                  }`}
                >
                  {localPreferences.marketing && <Check className="w-4 h-4 text-white" />}
                </button>
              </div>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                {t('cookies.marketing.description')}
              </p>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>
                    {t('cookies.example')}
                  </strong>
                  {t('cookies.marketing.exampleList')}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleClearAll}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <X className="w-5 h-5" />
                {t('cookies.clearAll')}
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2 flex-1"
              >
                <Check className="w-5 h-5" />
                {t('cookies.save')}
              </button>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {t('cookies.additionalInfo.title')}
            </h3>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
              <p>
                {t('cookies.additionalInfo.point1')}
              </p>
              <p>
                {t('cookies.additionalInfo.point2')}
              </p>
              <p>
                {t('cookies.additionalInfo.point3')}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              {/* Link to legal cookies removed per request */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
