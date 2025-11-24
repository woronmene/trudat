'use client';

import { SessionProvider } from 'next-auth/react';
import { UserLevelProvider } from '@/contexts/UserLevelContext';
import { TranslationProvider } from '@/contexts/TranslationContext';
import { SearchProvider } from '@/contexts/SearchContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { SentinelProvider } from '@/contexts/SentinelContext';
import { Toaster } from 'react-hot-toast';

interface ProvidersProps {
  children: React.ReactNode;
  session: any;
}

export function Providers({ children, session }: ProvidersProps) {
  return (
    <SessionProvider session={session}>
      <ThemeProvider>
        <TranslationProvider>
          <SearchProvider>
            <UserLevelProvider>
              <SentinelProvider>
                {children}
              </SentinelProvider>
            </UserLevelProvider>
          </SearchProvider>
        </TranslationProvider>
      </ThemeProvider>
    </SessionProvider>
  );
} 