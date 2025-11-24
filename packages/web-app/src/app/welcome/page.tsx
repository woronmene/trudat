'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { User, Plus, ArrowRight, CheckCircle } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';

export default function Welcome() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [useDashboardAsDefault, setUseDashboardAsDefault] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const [isLoadingPolls, setIsLoadingPolls] = useState(true);
  const [hasRedirected, setHasRedirected] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    // Load user preference from localStorage
    const savedPreference = localStorage.getItem('useDashboardAsDefault');
    if (savedPreference) {
      setUseDashboardAsDefault(JSON.parse(savedPreference));
    }
  }, []);

  useEffect(() => {
    // Fetch user's poll count when session is available
    if (session?.user) {
      fetchUserPolls();
    }
  }, [session]);

  useEffect(() => {
    // Check if we should redirect to dashboard
    if (session?.user && !isLoadingPolls && !hasRedirected) {
      const needsProfileUpdate = !session.user?.phoneVerified || !session.user?.emailVerified;
      const hasPolls = pollCount > 0;
      const bothComplete = !needsProfileUpdate && hasPolls;
      
      // Redirect if user has set dashboard as default OR if both profile and polls are complete
      if (useDashboardAsDefault || bothComplete) {
        setHasRedirected(true);
        router.push('/dashboard');
      }
    }
  }, [session, pollCount, isLoadingPolls, useDashboardAsDefault, hasRedirected, router]);

  const fetchUserPolls = async () => {
    try {
      setIsLoadingPolls(true);
      const response = await fetch('/api/polls/my-polls');
      if (response.ok) {
        const data = await response.json();
        setPollCount(data.length);
      }
    } catch (error) {
      console.error('Error fetching user polls:', error);
    } finally {
      setIsLoadingPolls(false);
    }
  };

  const handleCheckboxChange = (checked: boolean) => {
    setUseDashboardAsDefault(checked);
    localStorage.setItem('useDashboardAsDefault', JSON.stringify(checked));
  };

  if (status === 'loading' || isLoadingPolls) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 mx-auto mb-4" style={{ borderColor: colors.brand.primary }}></div>
          <p style={{ color: colors.text.secondary }}>{t('welcome.loading')}</p>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  const needsProfileUpdate = !session.user?.phoneVerified || !session.user?.emailVerified;
  const hasPolls = pollCount > 0;
  const bothComplete = !needsProfileUpdate && hasPolls;

  // If both are complete, automatically redirect to dashboard
  if (bothComplete) {
    // This will be handled by the useEffect above, but we can show a brief loading state
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 mx-auto mb-4" style={{ borderColor: colors.brand.primary }}></div>
          <p style={{ color: colors.text.secondary }}>{t('welcome.redirecting')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: colors.background.primary }}>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4" style={{ color: colors.text.primary }}>
            {t('welcome.title')}
          </h1>
          <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.text.secondary }}>
            {t('welcome.subtitle')}
          </p>
        </div>

        {/* Determine if we should show one or two cards */}
        {(() => {
          const showProfileCard = needsProfileUpdate;
          const showPollCard = pollCount === 0;
          const cardCount = (showProfileCard ? 1 : 0) + (showPollCard ? 1 : 0);
          
          return (
            <div className={`grid gap-8 mb-12 ${cardCount === 1 ? 'grid-cols-1 max-w-md mx-auto' : 'grid-cols-1 md:grid-cols-2'}`}>
              {/* Update Profile Card - Only show if profile is incomplete */}
              {needsProfileUpdate && (
                <Card className="hover:shadow-lg transition-all duration-300" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
                  <CardHeader className="text-center">
                    <div className="mx-auto mb-4 w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.brand.primary + '20' }}>
                      <User className="w-8 h-8" style={{ color: colors.brand.primary }} />
                    </div>
                    <CardTitle className="text-2xl font-bold" style={{ color: colors.text.primary }}>
                      {t('welcome.updateProfile.title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="mb-6" style={{ color: colors.text.secondary }}>
                      {t('welcome.updateProfile.description')}
                    </p>
                    <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: colors.warning + '20', borderColor: colors.warning + '30', border: '1px solid' }}>
                      <h4 className="font-semibold mb-2" style={{ color: colors.warning }}>{t('welcome.updateProfile.incomplete')}</h4>
                      <ul className="text-sm space-y-1" style={{ color: colors.warning }}>
                        {!session.user?.emailVerified && <li>• {t('welcome.updateProfile.verifyEmail')}</li>}
                        {!session.user?.phoneVerified && <li>• {t('welcome.updateProfile.verifyPhone')}</li>}
                      </ul>
                    </div>
                    <Button asChild className="w-full text-white" style={{ backgroundColor: colors.brand.primary }}>
                      <Link href="/profile">
                        {t('welcome.updateProfile.completeButton')}
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Create Poll Card - Only show if user has no polls */}
              {pollCount === 0 && (
                <Card className="hover:shadow-lg transition-all duration-300" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
                  <CardHeader className="text-center">
                    <div className="mx-auto mb-4 w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.success + '30' }}>
                      <Plus className="w-8 h-8" style={{ color: colors.text.primary }} />
                    </div>
                    <CardTitle className="text-2xl font-bold" style={{ color: colors.text.primary }}>
                      {t('welcome.createPoll.title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="mb-6" style={{ color: colors.text.secondary }}>
                      {t('welcome.createPoll.description')}
                    </p>
                    <Button asChild className="w-full text-white" style={{ backgroundColor: colors.success }}>
                      <Link href="/create-poll">
                        {t('welcome.createPoll.createButton')}
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          );
        })()}

        {/* Default Page Preference */}
        <div className="rounded-lg shadow-md p-6 max-w-md mx-auto" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border, border: '1px solid' }}>
          <div className="flex items-center space-x-3">
            <Checkbox
              id="dashboard-default"
              checked={useDashboardAsDefault}
              onCheckedChange={handleCheckboxChange}
              style={{ borderColor: colors.ui.border }}
              className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
            />
            <label 
              htmlFor="dashboard-default" 
              className="text-sm font-medium cursor-pointer"
              style={{ color: colors.text.primary }}
            >
              {t('welcome.preferences.title')}
            </label>
          </div>
          <p className="text-xs mt-2 ml-6" style={{ color: colors.text.tertiary }}>
            {t('welcome.preferences.description')}
          </p>
        </div>

        {/* Quick Links */}
        <div className="text-center mt-8">
          <p className="mb-4" style={{ color: colors.text.secondary }}>{t('welcome.quickLinks.title')}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild className="font-semibold px-6 py-3 rounded-lg transition-all duration-200 hover:shadow-md" style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary, borderColor: colors.brand.primary, border: '1px solid' }}>
              <Link href="/dashboard">
                {t('welcome.quickLinks.dashboard')}
              </Link>
            </Button>
            {hasPolls && (
              <Button asChild className="font-semibold px-6 py-3 rounded-lg transition-all duration-200 hover:shadow-md" style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary, borderColor: colors.warning, border: '1px solid' }}>
                <Link href="/my-polls">
                  {t('welcome.quickLinks.myPolls', { count: pollCount })}
                </Link>
              </Button>
            )}
            <Button asChild className="font-semibold px-6 py-3 rounded-lg transition-all duration-200 hover:shadow-md" style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary, borderColor: colors.success, border: '1px solid' }}>
              <Link href="/benefits">
                {t('welcome.quickLinks.benefits')}
              </Link>
            </Button>
            <Button asChild className="font-semibold px-6 py-3 rounded-lg transition-all duration-200 hover:shadow-md" style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary, borderColor: colors.brand.secondary, border: '1px solid' }}>
              <Link href="/help">
                {t('welcome.quickLinks.help')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}