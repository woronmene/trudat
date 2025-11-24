import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { MobileThemeProvider } from '@/contexts/MobileThemeContext';
import AppNavigator from '@/navigation/AppNavigator';
import { AuthProvider } from '@/contexts/AuthContext';
import { MobileTranslationProvider } from '@/contexts/MobileTranslationContext';
import CookieConsent from '@/components/CookieConsent';

export default function App() {
  return (
    <AuthProvider>
      <MobileTranslationProvider>
        <MobileThemeProvider>
          <NavigationContainer>
            <AppNavigator />
            <CookieConsent />
          </NavigationContainer>
        </MobileThemeProvider>
      </MobileTranslationProvider>
    </AuthProvider>
  );
} 