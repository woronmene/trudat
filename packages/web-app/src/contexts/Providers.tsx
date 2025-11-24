'use client';

import React, { ReactNode } from 'react';
import { SessionProvider } from 'next-auth/react';
import { ThemeProvider } from './ThemeContext';
import { AuthProvider } from './AuthContext';
import { TranslationProvider } from './TranslationContext';
import { LanguageProvider } from './LanguageContext';
import { UserLevelProvider } from './UserLevelContext';
import { SearchProvider } from './SearchContext';
import { SentinelProvider } from './SentinelContext';

interface ProvidersProps {
  children: ReactNode;
  session: any;
  enabledLanguages?: string[];
  initialTheme?: 'dark' | 'light' | 'rainbow';
}

export function Providers({ children, session, enabledLanguages, initialTheme = 'dark' }: ProvidersProps) {
  return (
    <SessionProvider session={session}>
      <ThemeProvider initialTheme={initialTheme}>
        <AuthProvider>
          <TranslationProvider initialEnabledLanguages={enabledLanguages}>
            <LanguageProvider>
              <UserLevelProvider>
                <SearchProvider>
                  <SentinelProvider>
                    {children}
                  </SentinelProvider>
                </SearchProvider>
              </UserLevelProvider>
            </LanguageProvider>
          </TranslationProvider>
        </AuthProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
