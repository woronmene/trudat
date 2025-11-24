'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FiLogIn } from 'react-icons/fi';
import { PollCard, PollCardSkeleton } from '@/components/PollCard';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useDynamicTranslation } from '@/hooks/useDynamicTranslation';
import RotatingBanner from '@/components/ads/RotatingBanner';
import { TitleTaglineSequence } from '@/components/TitleTaglineSequence';
import { usePaginatedData } from '@/hooks/useApiData';
import { ApiError } from '@/lib/api-utils';

interface PollOption {
  id: string;
  text: string;
  color: string;
  voteCount: number;
}

interface ApiPoll {
  id: string;
  secureHash: string;
  title: string;
  description?: string;
  createdAt: string;
  isAnonymous: boolean;
  status?: string;
  user: {
    username: string;
    userLevel: string;
  } | null;
  options: PollOption[];
  voteCount: number;
  uniqueVoters: number;
  commentCount: number;
  qualityScore: number;
}

interface HomePageClientProps {
  initialHomepageContent: {
    tagline: string;
    subtitle: string;
    language: string;
  };
  initialEnabledLanguages: string[];
}

export default function HomePageClient({ 
  initialHomepageContent, 
  initialEnabledLanguages 
}: HomePageClientProps) {
  const [translatedPolls, setTranslatedPolls] = useState<ApiPoll[]>([]);
  const { t, language } = useTranslation();
  const { colors } = useTheme();
  const { translatePolls } = useDynamicTranslation();

  // Use professional API hook for data fetching
  const {
    data: polls = [],
    loading,
    error,
    refetch
  } = usePaginatedData<ApiPoll>('/api/public/polls', 1, 12, {
    onSuccess: (data) => {
      console.log('HomePageClient: Polls loaded successfully:', data?.length, 'polls');
    },
    onError: (error) => {
      console.error('HomePageClient: Failed to fetch polls:', error);
    }
  });


  // Translate polls when language changes or polls are loaded
  useEffect(() => {
    if (polls && polls.length > 0 && language !== 'English') {
      const translatePollsAsync = async () => {
        try {
          const translated = await translatePolls(polls);
          setTranslatedPolls(translated);
        } catch (error) {
          // Handle error silently in production
          setTranslatedPolls(polls); // Fallback to original polls
        }
      };

      translatePollsAsync();
    } else {
      setTranslatedPolls(polls || []);
    }
  }, [polls, language, translatePolls]);

  // Use translated polls if available, otherwise use original polls
  const displayPolls = translatedPolls.length > 0 ? translatedPolls : (polls || []);

  return (
    <div className="page-container">
      {/* Title/Tagline Section */}
      <div className="text-center pt-16 sm:pt-20 md:pt-24 pb-6 sm:pb-8 md:pb-12 px-4 sm:px-6">
        <TitleTaglineSequence initialContent={initialHomepageContent} useThemeColors />
      </div>

      <main className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            Array.from({ length: 12 }).map((_, index) => (
              <PollCardSkeleton key={index} />
            ))
          ) : error ? (
            <div className="col-span-full text-center py-12">
              <div className="max-w-md mx-auto">
                <div className="rounded-lg p-6" style={{ backgroundColor: colors.status.error + '20', borderColor: colors.status.error + '30', borderWidth: '1px' }}>
                  <div className="mb-4" style={{ color: colors.status.error }}>
                    <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text.primary }}>Unable to Load Polls</h3>
                    <p className="text-sm mb-4" style={{ color: colors.text.secondary }}>{error}</p>
                    <button 
                      onClick={() => {
                        refetch();
                      }}
                      className="px-4 py-2 rounded-lg transition-colors duration-200"
                      style={{ backgroundColor: colors.status.error, color: colors.text.inverse }}
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : displayPolls.length === 0 ? (
            <div className="col-span-full text-center" style={{ color: colors.text.secondary }}>
              <p>No polls available at the moment</p>
            </div>
          ) : (
            displayPolls.map((poll) => (
              <PollCard 
                key={poll.id} 
                poll={{
                  id: poll.id,
                  title: poll.title,
                  description: poll.description,
                  user: poll.user ? { username: poll.user.username } : undefined,
                  qualityScore: poll.qualityScore,
                  voteCount: poll.voteCount ?? 0,
                  uniqueVoters: poll.uniqueVoters ?? 0,
                  commentCount: poll.commentCount ?? 0,
                  status: poll.status,
                }} 
                href={`/polls/${poll.secureHash}`}
                whiteBorder={true}
              />
            ))
          )}
        </div>

        {/* Ad Section */}
        <div className="mt-12 mb-8">
          <RotatingBanner />
        </div>
      </main>
    </div>
  );
}
