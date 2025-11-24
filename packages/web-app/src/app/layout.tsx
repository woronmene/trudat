import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/contexts/Providers';
import ClientHeader from '@/components/ClientHeader';
import Footer from '@/components/Footer';
import { Toaster } from '@/components/ui/toaster';
import { getSafeServerSession } from '@/lib/safe-session';
import Script from 'next/script';
import CookieConsent from '@/components/CookieConsent';
import { suppressInjectScriptErrors } from '@/lib/suppress-inject-script-errors';
import { getEnabledLanguages } from '@/lib/server-data';
import { cookies } from 'next/headers';
import '@/lib/alertOverride'; // Override global alerts with TruDat custom alerts

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Empowering community sentiments',
  description: 'Create and participate in polls with real-time analytics',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, enabledLanguages] = await Promise.all([
    getSafeServerSession(),
    getEnabledLanguages()
  ]);

  // Server-side theme read to prevent initial theme flash
  const cookieStore = await cookies();
  const themeCookie = cookieStore.get('theme')?.value;
  const initialTheme = ['dark', 'light', 'rainbow'].includes(themeCookie || '') ? (themeCookie as 'dark' | 'light' | 'rainbow') : 'dark';

  return (
    <html lang="en" className={initialTheme} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: suppressInjectScriptErrors }} />
        <script dangerouslySetInnerHTML={{ __html: `
          (function(){
            try {
              var isProd = (typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'production') || (typeof window !== 'undefined' && window.__NEXT_DATA__ && window.__NEXT_DATA__.buildId);
              if (isProd) {
                var noop = function(){};
                console.log = noop;
                console.debug = noop;
                console.trace = noop;
                console.time = noop;
                console.timeEnd = noop;
              }
            } catch (e) {}
          })();
        ` }} />
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            try {
              // Get theme from localStorage or use server-provided initial theme
              const theme = localStorage.getItem('theme') || '${initialTheme}';
              if (['dark', 'light', 'rainbow'].includes(theme)) {
                // Set document class immediately
                document.documentElement.className = theme;
                
                // Apply comprehensive theme colors immediately to prevent flash
                const themes = {
                  dark: {
                    '--bg-primary': '#1A1C23',
                    '--bg-secondary': '#2A2A2A',
                    '--bg-tertiary': '#3A3A3A',
                    '--bg-card': '#2A2A2A',
                    '--bg-input': '#3A3A3A',
                    '--bg-overlay': 'rgba(0, 0, 0, 0.8)',
                    '--text-primary': '#FFFFFF',
                    '--text-secondary': '#9BB3BF',
                    '--text-tertiary': '#6B7280',
                    '--text-muted': '#4B5563',
                    '--text-inverse': '#000000',
                    '--ui-border': '#333333',
                    '--ui-border-hover': '#404040',
                    '--ui-divider': '#374151',
                    '--ui-shadow': 'rgba(0, 0, 0, 0.3)',
                    '--brand-primary': '#3B82F6',
                    '--brand-secondary': '#1E40AF',
                    '--brand-accent': '#60A5FA',
                    '--status-success': '#10B981',
                    '--status-error': '#EF4444',
                    '--status-warning': '#F59E0B',
                    '--status-info': '#3B82F6'
                  },
                  light: {
                    '--bg-primary': '#FFFFFF',
                    '--bg-secondary': '#F8FAFC',
                    '--bg-tertiary': '#F1F5F9',
                    '--bg-card': '#FFFFFF',
                    '--bg-input': '#FFFFFF',
                    '--bg-overlay': 'rgba(0, 0, 0, 0.5)',
                    '--text-primary': '#0F172A',
                    '--text-secondary': '#334155',
                    '--text-tertiary': '#64748B',
                    '--text-muted': '#94A3B8',
                    '--text-inverse': '#FFFFFF',
                    '--ui-border': '#E2E8F0',
                    '--ui-border-hover': '#CBD5E1',
                    '--ui-divider': '#E2E8F0',
                    '--ui-shadow': 'rgba(0, 0, 0, 0.1)',
                    '--brand-primary': '#3B82F6',
                    '--brand-secondary': '#1E40AF',
                    '--brand-accent': '#60A5FA',
                    '--status-success': '#10B981',
                    '--status-error': '#EF4444',
                    '--status-warning': '#F59E0B',
                    '--status-info': '#3B82F6'
                  },
                  rainbow: {
                    '--bg-primary': '#FEF7FF',
                    '--bg-secondary': '#F3E8FF',
                    '--bg-tertiary': '#EDE9FE',
                    '--bg-card': '#FFFFFF',
                    '--bg-input': '#FFFFFF',
                    '--bg-overlay': 'rgba(139, 92, 246, 0.8)',
                    '--text-primary': '#1E1B4B',
                    '--text-secondary': '#4338CA',
                    '--text-tertiary': '#6366F1',
                    '--text-muted': '#8B5CF6',
                    '--text-inverse': '#FFFFFF',
                    '--ui-border': '#C4B5FD',
                    '--ui-border-hover': '#A78BFA',
                    '--ui-divider': '#DDD6FE',
                    '--ui-shadow': 'rgba(139, 92, 246, 0.3)',
                    '--brand-primary': '#8B5CF6',
                    '--brand-secondary': '#7C3AED',
                    '--brand-accent': '#A78BFA',
                    '--status-success': '#10B981',
                    '--status-error': '#EF4444',
                    '--status-warning': '#F59E0B',
                    '--status-info': '#3B82F6'
                  }
                };
                const themeColors = themes[theme];
                if (themeColors) {
                  const root = document.documentElement;
                  Object.entries(themeColors).forEach(([key, value]) => {
                    root.style.setProperty(key, value);
                  });
                }
              }
            } catch (e) {
              // Fallback to initial theme if anything fails
              document.documentElement.className = '${initialTheme}';
            }
          })();
        ` }} />
      </head>
      <body className={`${inter.className}`} style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} suppressHydrationWarning>
        <Providers session={session} enabledLanguages={enabledLanguages} initialTheme={initialTheme}>
          <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <ClientHeader />
            <main className="flex-grow pt-16 px-4 md:px-8 lg:px-16" style={{ backgroundColor: 'var(--bg-primary)' }}>
              {children}
            </main>
            <Footer />
          </div>
          <Toaster position="top-right" />
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}