'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { FiArrowRight, FiLock, FiTrendingUp, FiMap, FiBarChart } from 'react-icons/fi';
import { getAnalyticsAccess, canAccessAdvancedAnalytics } from '@/lib/analytics-access';
import AnalyticsWrapper from '@/components/AnalyticsWrapper';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface UserPoll {
  id: string;
  title: string;
  secureHash: string;
  isAnonymous: boolean;
  createdAt: string;
  status: string;
  totalVotes: number;
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const pollNumber = searchParams.get('pollNumber');

  const [userPolls, setUserPolls] = useState<UserPoll[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;

    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/analytics');
      return;
    }

    if (session?.user) {
      fetchUserPolls();
    }
  }, [session, status, router]);

  const fetchUserPolls = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/user/polls');
      if (!response.ok) {
        throw new Error('Failed to fetch user polls');
      }

      const data = await response.json();
      setUserPolls(data.polls || []);
    } catch (error) {
      console.error('Error fetching user polls:', error);
      setError('Failed to load your polls');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePollAnalytics = (pollNumber: string) => {
    router.push(`/analytics?pollNumber=${pollNumber}`);
  };

  const getUserLevel = () => {
    return session?.user?.userLevel?.toLowerCase() || 'bronze';
  };

  const getAnalyticsAccessInfo = () => {
    const userLevel = getUserLevel();
    const analyticsAccess = getAnalyticsAccess(userLevel);
    
    return {
      canAccessAdvanced: analyticsAccess.advanced,
      canAccessBasic: analyticsAccess.basic,
      canAccessThirdParty: analyticsAccess.thirdParty,
      userLevel: userLevel
    };
  };

  const accessInfo = getAnalyticsAccessInfo();

  // If pollNumber is provided, render the AnalyticsWrapper
  if (pollNumber) {
    return (
      <div className="container mx-auto px-4 py-8">
        <AnalyticsWrapper
          isLoggedIn={!!session?.user}
          userLevel={session?.user?.userLevel}
          pollNumber={pollNumber}
        />
      </div>
    );
  }

  if (status === 'loading') {
    return (
      <div className="container mx-auto px-4 py-8" style={{ backgroundColor: colors.background.secondary }}>
        <div className="flex items-center justify-center min-h-[400px]">
          <div style={{ color: colors.text.primary }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="container mx-auto px-4 py-8" style={{ backgroundColor: colors.background.secondary }}>
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>Analytics Dashboard</h1>
          <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.card, borderColor: colors.status.error, borderWidth: '1px' }}>
            <p className="text-lg mb-4" style={{ color: colors.text.primary }}>Authentication Required</p>
            <p className="text-sm mb-4" style={{ color: colors.text.secondary }}>
              Please sign in to access your analytics dashboard.
            </p>
            <button
              onClick={() => router.push('/login?callbackUrl=/analytics')}
              className="px-6 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Check subscription level for Advanced Analytics access
  if (!accessInfo.canAccessAdvanced) {
  return (
    <div className="container mx-auto px-4 py-8" style={{ backgroundColor: colors.background.secondary }}>
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>Analytics Dashboard</h1>
        <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.card, borderColor: colors.status.warning, borderWidth: '1px' }}>
            {/* <FiBarChart className="w-12 h-12 text-yellow-400 mx-auto mb-4" /> */}
            <p className="text-lg mb-4" style={{ color: colors.text.primary }}>Advanced Analytics Access Required</p>
            <p className="mb-6" style={{ color: colors.text.secondary }}>
              {accessInfo.userLevel === 'bronze' && 'Upgrade to Gold for access'}
              {accessInfo.userLevel === 'silver' && 'Upgrade to Gold for access'}
            </p>
            <button
              onClick={() => router.push('/subscription')}
              className="px-6 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: colors.status.warning, color: colors.text.inverse }}
            >
              Upgrade Subscription
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8" style={{ backgroundColor: colors.background.secondary }}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.text.primary }}>Analytics Dashboard</h1>
          <p style={{ color: colors.text.secondary }}>
            Access detailed analytics for your polls. You can view voting patterns, demographics, and insights.
          </p>
        </div>

        {/* Access Level Info */}
        <div className="rounded-lg p-4 mb-6" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
          <div className="flex items-center gap-3">
            {/* <FiTrendingUp className="w-5 h-5 text-blue-400" /> */}
            <div>
              <p className="font-medium" style={{ color: colors.text.primary }}>
                {accessInfo.userLevel.charAt(0).toUpperCase() + accessInfo.userLevel.slice(1)} Level Access
              </p>
              <p className="text-sm" style={{ color: colors.text.secondary }}>
                You can access Advanced Analytics for your own polls.
                {accessInfo.canAccessThirdParty && ' You can also access anonymous poll analytics.'}
              </p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 mx-auto mb-4" style={{ borderColor: colors.brand.primary }}></div>
            <p style={{ color: colors.text.secondary }}>Loading your polls...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="rounded-lg p-4 mb-6" style={{ backgroundColor: colors.background.card, borderColor: colors.status.error, borderWidth: '1px' }}>
            <p style={{ color: colors.status.error }}>{error}</p>
          </div>
        )}

        {/* Polls List */}
        {!isLoading && !error && (
          <div className="space-y-4">
            {userPolls.length === 0 ? (
              <div className="text-center py-8">
                {/* <FiBarChart className="w-12 h-12 text-gray-500 mx-auto mb-4" /> */}
                <p className="mb-4" style={{ color: colors.text.secondary }}>No polls found</p>
                <p className="text-sm mb-4" style={{ color: colors.text.tertiary }}>
                  Create your first poll to start collecting analytics data.
                </p>
                <button
                  onClick={() => router.push('/create-poll')}
                  className="px-6 py-2 rounded-lg transition-colors"
                  style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                >
                  Create Poll
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>Your Polls</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {userPolls.map((poll) => (
                    <div
                      key={poll.id}
                      className="rounded-lg p-4 transition-colors"
                      style={{ 
                        backgroundColor: colors.background.card, 
                        borderColor: colors.ui.border, 
                        borderWidth: '1px' 
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = colors.ui.borderHover}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = colors.ui.border}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-medium line-clamp-2" style={{ color: colors.text.primary }}>{poll.title}</h3>
                        {poll.isAnonymous && (
                          <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: colors.background.tertiary, color: colors.text.secondary }}>
                            Anonymous
                          </span>
                        )}
                      </div>
                      
                      <div className="text-sm mb-3" style={{ color: colors.text.secondary }}>
                        <p>Total Votes: {poll.totalVotes}</p>
                        <p>Created: {new Date(poll.createdAt).toLocaleDateString()}</p>
                        <p>Status: {poll.status}</p>
                      </div>

                      <button
                        onClick={() => handlePollAnalytics(poll.secureHash)}
                        className="w-full px-4 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                        style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                      >
                        {/* <FiTrendingUp className="w-4 h-4" /> */}
                        View Analytics
                        {/* <FiArrowRight className="w-4 h-4" /> */}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
} 