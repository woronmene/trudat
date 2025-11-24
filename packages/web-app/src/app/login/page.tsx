'use client';

import React, { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock } from 'lucide-react';
import { useOptimizedTranslation } from '@/lib/i18n/optimizedTranslationsV2';
import { useTheme } from '@/contexts/ThemeContext';

export default function LoginPage() {
  const { t } = useOptimizedTranslation();
  const { colors } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { data: session, status } = useSession();
  const { update } = useSession();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const MIN_PASSWORD_LENGTH = 8;

  useEffect(() => {
    if (session?.user) {
      router.push('/welcome');
    }
  }, [session, router]);

  // Show loading while checking authentication status
  if (status === 'loading') {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
      </div>
    );
  }

  // Don't render login form if already authenticated
  if (status === 'authenticated') {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Custom email validation to avoid browser tooltip and allow localization
      if (!emailRegex.test(email)) {
        setError(t('login.email.invalid'));
        return;
      }
      if (!password || password.length < MIN_PASSWORD_LENGTH) {
        setError(t('login.password.tooShort'));
        return;
      }
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(t('login.invalidCredentials'));
        return;
      }

      if (result?.ok) {
        const updatedSession = await update();
        router.push('/welcome');
      } else {
        setError(t('login.failed'));
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(t('login.unexpectedError'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0" style={{ backgroundColor: colors.background.primary }}>
      <div className="flex items-center justify-center min-h-screen w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="w-full max-w-md">
          <div className="py-6 sm:py-8 px-4 sm:px-10 shadow-xl rounded-lg" style={{ backgroundColor: colors.background.secondary }}>
            {error && (
              <div
                className="mb-4 px-4 py-2 rounded text-sm sm:text-base"
                style={{
                  backgroundColor: colors.status.error + '20',
                  border: `1px solid ${colors.status.error}`,
                  color: colors.text.primary
                }}
              >
                {error}
              </div>
            )}

            <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit} noValidate>
              <div>
                <label htmlFor="email" className="block text-sm sm:text-base font-medium" style={{ color: colors.text.secondary }}>
                  {t('login.email.label')}
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: colors.text.secondary }} />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onInvalid={(e) => e.preventDefault()}
                    className="appearance-none block w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
                    style={{ 
                      borderColor: colors.ui.border,
                      backgroundColor: colors.background.tertiary,
                      color: colors.text.primary,
                      '--placeholder-color': colors.text.secondary
                    }}
                    placeholder={t('login.email.placeholder')}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm sm:text-base font-medium" style={{ color: colors.text.secondary }}>
                  {t('login.password.label')}
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: colors.text.secondary }} />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="appearance-none block w-full pl-10 pr-3 py-2 sm:py-2.5 text-sm sm:text-base border rounded-lg focus:outline-none focus:ring-2 focus:border-transparent"
                    style={{ 
                      borderColor: colors.ui.border,
                      backgroundColor: colors.background.tertiary,
                      color: colors.text.primary,
                      '--placeholder-color': colors.text.secondary
                    }}
                    placeholder={t('login.password.placeholder')}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-3 w-3 sm:h-4 sm:w-4 rounded focus:ring-2"
                    style={{ 
                      borderColor: colors.ui.border,
                      backgroundColor: colors.background.tertiary,
                      color: colors.brand.primary
                    }}
                  />
                  <label htmlFor="remember-me" className="ml-2" style={{ color: colors.text.secondary }}>
                    {t('login.rememberMe')}
                  </label>
                </div>
                <div>
                  <Link href="/forgot-password" className="hover:opacity-80 transition-opacity" style={{ color: colors.brand.primary }}>
                    {t('login.forgotPassword')}
                  </Link>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center py-2 sm:py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm sm:text-base font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  style={{ 
                    backgroundColor: colors.brand.primary,
                    color: colors.text.primary,
                    '--tw-ring-color': colors.brand.primary
                  }}
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-t-2 border-b-2" style={{ borderColor: colors.text.primary }}></div>
                  ) : (
                    t('login.signIn')
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t" style={{ borderColor: colors.ui.border }}></div>
                </div>
                <div className="relative flex justify-center text-xs sm:text-sm">
                  <span className="px-2" style={{ backgroundColor: colors.background.secondary, color: colors.text.secondary }}>{t('login.orContinueWith')}</span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                <button
                  onClick={() => signIn('google', { callbackUrl: '/welcome' })}
                  className="w-full inline-flex justify-center py-2 px-4 border rounded-lg shadow-sm text-sm font-medium transition-colors"
                  style={{ 
                    borderColor: colors.ui.border,
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.secondary}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => signIn('facebook', { callbackUrl: '/' })}
                  className="w-full inline-flex justify-center py-2 px-4 border rounded-lg shadow-sm text-sm font-medium transition-colors"
                  style={{ 
                    borderColor: colors.ui.border,
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.secondary}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </button>
                <button
                  onClick={() => signIn('tiktok', { callbackUrl: '/welcome' })}
                  className="w-full inline-flex justify-center py-2 px-4 border rounded-lg shadow-sm text-sm font-medium transition-colors"
                  style={{ 
                    borderColor: colors.ui.border,
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.secondary}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </button>
              </div>
            </div>

            <p className="mt-6 text-center text-xs sm:text-sm" style={{ color: colors.text.secondary }}>
              {t('login.noAccount')}{' '}
              <Link href="/register" className="hover:opacity-80 transition-opacity" style={{ color: colors.brand.primary }}>
                {t('login.registerNow')}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 