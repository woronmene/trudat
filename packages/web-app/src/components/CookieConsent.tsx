'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { X, Settings, Check, AlertCircle } from 'lucide-react';

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  functional: boolean;
  marketing: boolean;
}

interface CookieConsentProps {
  onAccept?: (preferences: CookiePreferences) => void;
  onDecline?: () => void;
}

export default function CookieConsent({ onAccept, onDecline }: CookieConsentProps) {
  const { t, language } = useTranslation();
  const [showBanner, setShowBanner] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true, // Always required
    analytics: false,
    functional: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      essential: true,
      analytics: true,
      functional: true,
      marketing: true,
    };
    
    localStorage.setItem('cookie-consent', JSON.stringify(allAccepted));
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setShowBanner(false);
    onAccept?.(allAccepted);
  };

  const handleDecline = () => {
    const essentialOnly: CookiePreferences = {
      essential: true,
      analytics: false,
      functional: false,
      marketing: false,
    };
    
    localStorage.setItem('cookie-consent', JSON.stringify(essentialOnly));
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setShowBanner(false);
    onDecline?.();
  };

  const handleSavePreferences = () => {
    localStorage.setItem('cookie-consent', JSON.stringify(preferences));
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
    setShowBanner(false);
    setShowSettings(false);
    onAccept?.(preferences);
  };

  const handlePreferenceChange = (type: keyof CookiePreferences) => {
    if (type === 'essential') return; // Essential cookies cannot be disabled
    
    setPreferences(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  if (!showBanner) return null;

  return (
    <>
      {/* Cookie Banner */}
      {!showSettings && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white p-4 z-50 border-t border-gray-700">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold text-lg">
                  {language === 'Arabic' ? 'ملفات تعريف الارتباط' : 'Cookie Notice'}
                </h3>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">
                {language === 'Arabic' 
                  ? 'نحن نستخدم ملفات تعريف الارتباط لتحسين تجربتك وتحليل استخدام الموقع. يمكنك اختيار أنواع ملفات تعريف الارتباط التي تريد السماح بها.'
                  : 'We use cookies to enhance your experience and analyze site usage. You can choose which types of cookies to allow.'
                }
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <button
                onClick={() => setShowSettings(true)}
                className="px-4 py-2 text-sm border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
              >
                <Settings className="w-4 h-4" />
                {language === 'Arabic' ? 'الإعدادات' : 'Settings'}
              </button>
              <button
                onClick={handleDecline}
                className="px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                {language === 'Arabic' ? 'رفض' : 'Decline'}
              </button>
              <button
                onClick={handleAcceptAll}
                className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                {language === 'Arabic' ? 'قبول الكل' : 'Accept All'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">
                  {language === 'Arabic' ? 'إعدادات ملفات تعريف الارتباط' : 'Cookie Settings'}
                </h2>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Essential Cookies */}
                <div className="border border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-white">
                        {language === 'Arabic' ? 'ملفات تعريف الارتباط الأساسية' : 'Essential Cookies'}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {language === 'Arabic' 
                          ? 'مطلوبة لتشغيل الموقع بشكل صحيح'
                          : 'Required for the website to function properly'
                        }
                      </p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                        <Check className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300">
                    {language === 'Arabic'
                      ? 'هذه الملفات ضرورية لتشغيل الموقع ولا يمكن تعطيلها.'
                      : 'These cookies are essential for the website to work and cannot be disabled.'
                    }
                  </p>
                </div>

                {/* Analytics Cookies */}
                <div className="border border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-white">
                        {language === 'Arabic' ? 'ملفات تعريف الارتباط التحليلية' : 'Analytics Cookies'}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {language === 'Arabic' 
                          ? 'تساعدنا في فهم كيفية استخدام الموقع'
                          : 'Help us understand how the website is used'
                        }
                      </p>
                    </div>
                    <button
                      onClick={() => handlePreferenceChange('analytics')}
                      className={`w-6 h-6 rounded border-2 transition-colors ${
                        preferences.analytics 
                          ? 'bg-blue-600 border-blue-600' 
                          : 'bg-transparent border-gray-600'
                      }`}
                    >
                      {preferences.analytics && <Check className="w-4 h-4 text-white" />}
                    </button>
                  </div>
                  <p className="text-sm text-gray-300">
                    {language === 'Arabic'
                      ? 'نستخدم Google Analytics لتتبع استخدام الموقع وتحسين تجربتك.'
                      : 'We use Google Analytics to track website usage and improve your experience.'
                    }
                  </p>
                </div>

                {/* Functional Cookies */}
                <div className="border border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-white">
                        {language === 'Arabic' ? 'ملفات تعريف الارتباط الوظيفية' : 'Functional Cookies'}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {language === 'Arabic' 
                          ? 'تمكين الميزات المتقدمة'
                          : 'Enable advanced features'
                        }
                      </p>
                    </div>
                    <button
                      onClick={() => handlePreferenceChange('functional')}
                      className={`w-6 h-6 rounded border-2 transition-colors ${
                        preferences.functional 
                          ? 'bg-blue-600 border-blue-600' 
                          : 'bg-transparent border-gray-600'
                      }`}
                    >
                      {preferences.functional && <Check className="w-4 h-4 text-white" />}
                    </button>
                  </div>
                  <p className="text-sm text-gray-300">
                    {language === 'Arabic'
                      ? 'تخزين تفضيلاتك وإعدادات اللغة والوظائف المتقدمة.'
                      : 'Store your preferences, language settings, and advanced features.'
                    }
                  </p>
                </div>

                {/* Marketing Cookies */}
                <div className="border border-gray-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-white">
                        {language === 'Arabic' ? 'ملفات تعريف الارتباط التسويقية' : 'Marketing Cookies'}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {language === 'Arabic' 
                          ? 'تخصيص الإعلانات والمحتوى'
                          : 'Personalize ads and content'
                        }
                      </p>
                    </div>
                    <button
                      onClick={() => handlePreferenceChange('marketing')}
                      className={`w-6 h-6 rounded border-2 transition-colors ${
                        preferences.marketing 
                          ? 'bg-blue-600 border-blue-600' 
                          : 'bg-transparent border-gray-600'
                      }`}
                    >
                      {preferences.marketing && <Check className="w-4 h-4 text-white" />}
                    </button>
                  </div>
                  <p className="text-sm text-gray-300">
                    {language === 'Arabic'
                      ? 'تستخدم لتخصيص الإعلانات والمحتوى بناءً على اهتماماتك.'
                      : 'Used to personalize advertisements and content based on your interests.'
                    }
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-6 pt-6 border-t border-gray-700">
                <button
                  onClick={handleDecline}
                  className="px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                >
                  {language === 'Arabic' ? 'رفض الكل' : 'Decline All'}
                </button>
                <button
                  onClick={handleAcceptAll}
                  className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                >
                  {language === 'Arabic' ? 'قبول الكل' : 'Accept All'}
                </button>
                <button
                  onClick={handleSavePreferences}
                  className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 rounded-lg transition-colors flex-1"
                >
                  {language === 'Arabic' ? 'حفظ التفضيلات' : 'Save Preferences'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
