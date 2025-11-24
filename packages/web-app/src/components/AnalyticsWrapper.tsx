
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';
import VoteAnalytics from './VoteAnalytics';
import { UserLevel } from '@prisma/client';
import { useSession } from 'next-auth/react';
import { getAnalyticsAccess, canAccessAdvancedAnalytics, canAccessThirdPartyAnalytics, getAnalyticsAccessMessage } from '@/lib/analytics-access';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';

interface AnalyticsWrapperProps {
  isLoggedIn: boolean;
  userLevel?: UserLevel;
  pollNumber?: string;
}

export default function AnalyticsWrapper({ isLoggedIn, userLevel, pollNumber }: AnalyticsWrapperProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session, status } = useSession();
  const router = useRouter();
  const [pollTitle, setPollTitle] = useState<string>('');
  const [isPollCreator, setIsPollCreator] = useState(false);
  const [isLocationFiltered, setIsLocationFiltered] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [accessReason, setAccessReason] = useState('');

  // Check authentication and access control
  useEffect(() => {
    if (status === 'unauthenticated') {
      setAccessDenied(true);
      setAccessReason('Please sign in to access analytics');
      return;
    }

    // Note: We don't check user level here anymore because poll creators should be able to access analytics
    // appropriate to their subscription level. The specific access checks will be done after we determine
    // if they're the poll creator or have appropriate access.
  }, [status]);

  useEffect(() => {
    if (pollNumber && !accessDenied) {
      // Fetch poll data using public API instead of removed main poll API
      const fetchPollData = async () => {
        try {
          // Use public poll API to get basic poll info
          const response = await fetch(`/api/public/polls/${pollNumber}`);
          
          if (!response.ok) {
            console.error('🔍 AnalyticsWrapper: Failed to fetch poll data:', response.status, response.statusText);
            setAccessDenied(true);
            setAccessReason(`Failed to load poll data: ${response.status} ${response.statusText}`);
            return;
          }
          
          const pollData = await response.json();
          console.log('🔍 AnalyticsWrapper: Received poll data:', {
            hasPollData: !!pollData,
            pollTitle: pollData.title,
            isAnonymous: pollData.isAnonymous,
            hasUser: !!pollData.user
          });
          
          setPollTitle(pollData.title);
          
          // Check if user has access to this specific poll
          const currentUserLevel = session?.user?.userLevel?.toLowerCase();
          const isAnonymousPoll = pollData.isAnonymous || false;
          
          // Check if current user is the poll creator
          if (session?.user?.id && pollData.user?.id) {
            const isCreator = session.user.id === pollData.user.id;
            setIsPollCreator(isCreator);
            console.log('🔍 AnalyticsWrapper: Poll creator check:', { 
              isCreator, 
              userId: session.user.id, 
              pollUserId: pollData.user.id,
              userLevel: currentUserLevel,
              isAnonymousPoll
            });
          } else {
            console.log('🔍 AnalyticsWrapper: Missing user data for creator check:', {
              hasSessionUserId: !!session?.user?.id,
              hasPollUserId: !!pollData.user?.id,
              sessionUserId: session?.user?.id,
              pollUserId: pollData.user?.id
            });
          }
          
          // Check if poll has location filtering
          const hasLocationFilter = pollData.locationFilterType || pollData.locationFilterLocations;
          setIsLocationFiltered(!!hasLocationFilter);
          const analyticsAccess = getAnalyticsAccess(currentUserLevel || 'bronze');
        
        console.log('🔍 AnalyticsWrapper: Access check:', {
          currentUserLevel,
          isPollCreator: session?.user?.id === pollData.user?.id,
          isAnonymousPoll,
          analyticsAccess
        });
          
          // Bronze and Silver users CANNOT access Advanced Analytics page
          if (['bronze', 'silver'].includes(currentUserLevel?.toLowerCase())) {
            setAccessDenied(true);
            setAccessReason('Advanced Analytics access requires Gold subscription or higher. Bronze and Silver users can access Standard Analytics on the poll details page.');
            return;
        }
        
        // Check user level for Advanced Analytics access - handle both uppercase and lowercase
        if (!['GOLD', 'PLATINUM'].includes(currentUserLevel?.toUpperCase())) {
          setAccessDenied(true);
          setAccessReason('Upgrade to Gold or higher to access Advanced Analytics');
          return;
        }
          
          // Access control (same logic as HeatMap but for Gold+ only):
          // 1. Poll creators can access their own polls (Gold+)
          // 2. Admins can access any poll
          // 3. Platinum users can access their own polls AND anonymous polls (but not other creators' polls)
          
          // Check if current user is the poll creator (recalculate in case state hasn't updated)
          const isCreator = session?.user?.id === pollData.user?.id;
          const canAccessAnalytics = isCreator || 
            (isAnonymousPoll && currentUserLevel?.toUpperCase() === 'PLATINUM');
          
          // Debug: Log the exact values being compared
          console.log('🔍 AnalyticsWrapper: User ID comparison:', {
            sessionUserId: session?.user?.id,
            pollUserId: pollData.user?.id,
            isCreator,
            isAnonymousPoll,
            currentUserLevel,
            canAccessAnalytics
          });
          
          console.log('🔍 AnalyticsWrapper: Access control check:', {
            isPollCreator,
            isCreator,
            isAnonymousPoll,
            currentUserLevel,
            canAccessAnalytics,
            sessionUserId: session?.user?.id,
            pollUserId: pollData.user?.id,
            sessionUserLevel: session?.user?.userLevel,
            pollTitle: pollData.title,
            pollIsAnonymous: pollData.isAnonymous
          });
          
          if (!canAccessAnalytics) {
            if (isAnonymousPoll && currentUserLevel?.toUpperCase() !== 'PLATINUM') {
              setAccessDenied(true);
              setAccessReason('Access denied. Advanced Analytics for anonymous polls are only available to Platinum users.');
              return;
            } else if (!isCreator) {
              setAccessDenied(true);
              setAccessReason('Access denied. Advanced Analytics are only available to poll creators.');
              return;
            }
          }
          
          console.log('🔍 AnalyticsWrapper - Location filter check:', {
            pollNumber,
            hasLocationFilter,
            locationFilterType: pollData.locationFilterType,
            locationFilterLocations: pollData.locationFilterLocations,
            isAnonymousPoll,
            isPollCreator,
            userLevel: currentUserLevel
          });
        } catch (error) {
          console.error('🔍 AnalyticsWrapper: Error fetching poll data:', error);
          setAccessDenied(true);
          setAccessReason('Failed to load poll data. Please try again.');
        }
      };

      fetchPollData();
    }
  }, [pollNumber, session?.user?.id, accessDenied]);

  if (!pollNumber) {
    return (
      <div className="text-center py-8">
        <p style={{ color: colors.text.secondary }}>No poll selected for analytics</p>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>Analytics Access Denied</h1>
        <div className="rounded-lg p-6 mb-6" style={{ backgroundColor: colors.background.card, borderColor: colors.status.error, borderWidth: '1px' }}>
          <p className="text-lg mb-4" style={{ color: colors.status.error }}>{accessReason}</p>
          <p className="text-sm" style={{ color: colors.text.secondary }}>
            Analytics are only available to poll creators at the appropriate subscription levels.
          </p>
        </div>
        <button
          onClick={() => router.back()}
          className="px-6 py-2 rounded-lg transition-colors"
          style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.interactive.hover.primary}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Navigation Links */}
      <div className="flex items-center gap-4 mb-4">
        <Link 
          href={`/polls/${pollNumber}`}
          className="inline-flex items-center text-sm transition-colors"
          style={{ color: colors.text.secondary }}
          onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
          onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
        >
          <FiArrowLeft className="mr-2" />
          {t('analytics.backToPoll')}
        </Link>
        <span style={{ color: colors.text.secondary }}>•</span>
        <Link 
          href={`/heat-map?pollNumber=${pollNumber}`}
          className="inline-flex items-center text-sm transition-colors"
          style={{ color: colors.text.secondary }}
          onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
          onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
        >
          {t('analytics.heatMap')}
        </Link>
      </div>

      {/* Page Title with Poll Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold" style={{ color: colors.text.primary }}>
          Advanced Analytics{pollTitle && `: ${pollTitle}`}
        </h1>
      </div>

      <VoteAnalytics
        pollId="specific"
        pollNumber={pollNumber}
        pollTitle={pollTitle}
        isLoggedIn={isLoggedIn}
        userLevel={userLevel}
        isPollCreator={isPollCreator}
        isLocationFiltered={isLocationFiltered}
      />
    </div>
  );
} 