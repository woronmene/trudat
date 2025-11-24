import { useState, useEffect } from 'react';

export interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  functional: boolean;
  marketing: boolean;
}

export function useCookieConsent() {
  const [preferences, setPreferences] = useState<CookiePreferences | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load preferences from localStorage
    const stored = localStorage.getItem('cookie-consent');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setPreferences(parsed);
      } catch (error) {
        console.error('Failed to parse cookie preferences:', error);
      }
    }
    setIsLoaded(true);
  }, []);

  const updatePreferences = (newPreferences: CookiePreferences) => {
    setPreferences(newPreferences);
    localStorage.setItem('cookie-consent', JSON.stringify(newPreferences));
    localStorage.setItem('cookie-consent-date', new Date().toISOString());
  };

  const hasConsent = (type: keyof CookiePreferences): boolean => {
    if (!preferences) return false;
    return preferences[type];
  };

  const canUseAnalytics = (): boolean => {
    return hasConsent('analytics');
  };

  const canUseFunctional = (): boolean => {
    return hasConsent('functional');
  };

  const canUseMarketing = (): boolean => {
    return hasConsent('marketing');
  };

  const clearConsent = () => {
    localStorage.removeItem('cookie-consent');
    localStorage.removeItem('cookie-consent-date');
    setPreferences(null);
  };

  const getConsentDate = (): Date | null => {
    const dateStr = localStorage.getItem('cookie-consent-date');
    return dateStr ? new Date(dateStr) : null;
  };

  return {
    preferences,
    isLoaded,
    updatePreferences,
    hasConsent,
    canUseAnalytics,
    canUseFunctional,
    canUseMarketing,
    clearConsent,
    getConsentDate,
  };
}
