'use client';

import React, { useState, useEffect } from 'react';
import PollDisplay from '@/components/polls/PollDisplay';
import TimeBar from '@/components/polls/TimeBar';
import { Comment } from '@/types/comment';
import { FiArrowUp } from 'react-icons/fi';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface PollPageClientProps {
  pollNumber: string;
  userLevel: 'bronze' | 'silver' | 'gold' | 'platinum';
  isLoggedIn: boolean;
  isPollCreator: boolean;
  selectedDate: Date;
  isShared: boolean;
  poll: {
    id: string;
    title: string;
    description: string | null;
    createdAt: string;
    isAnonymous: boolean;
    user: {
      id: string;
      name: string;
      username: string;
      image: string | null;
    };
    options: {
      id: string;
      text: string;
      votes: number;
    }[];
    totalVotes: number;
    totalComments: number;
    imageUrl?: string | null;
    youtubeUrl?: string | null;
    secureHash: string;
    qualityScore?: number;
    hasForum?: boolean;
    forumCreatedAt?: string | null;
    status?: string;
    markers?: any; // Include cached markers
    defaultFilter?: string; // Include default filter
    availableFilters?: string[]; // Include available filters
    locationFilter?: {
      isActive: boolean;
      type: string;
      locations: string[];
    } | null;
  };
  initialComments: Comment[];
}

export default function PollPageClient({
  pollNumber,
  userLevel,
  isLoggedIn,
  isPollCreator,
  selectedDate,
  isShared,
  poll,
  initialComments,
}: PollPageClientProps): JSX.Element {
  const { language, t } = useTranslation();
  const { colors } = useTheme();
  const [currentDate, setCurrentDate] = useState(selectedDate);
  const [timeRange, setTimeRange] = useState({
    start: new Date(poll.createdAt),
    end: new Date(),
  });
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDateChange = (date: Date) => {
    setCurrentDate(date);
  };

  const handleTimeRangeChange = (start: Date, end: Date) => {
    setTimeRange({ start, end });
  };

  const userLevelMap = { bronze: 1, silver: 2, gold: 3, platinum: 4 };
  const mappedUserLevel = userLevelMap[(userLevel as keyof typeof userLevelMap)] || 1;

  if (!poll) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <p style={{ color: colors.text.secondary }}>{t('polls.loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <PollDisplay
            key={pollNumber}
            pollNumber={pollNumber}
            poll={{
              ...poll,
              description: poll.description || undefined,
              status: poll.status || 'live' as any,
              defaultFilter: poll.defaultFilter // Ensure defaultFilter is included
            }}
            userLevel={mappedUserLevel}
            isLoggedIn={isLoggedIn}
            isPollCreator={isPollCreator}
            selectedDate={selectedDate}
            isShared={isShared}
            isFullscreen={false}
            allowComments={true}
            initialComments={initialComments}
            hasForum={poll.hasForum}
            forumCreatedAt={poll.forumCreatedAt}
            isReadOnly={poll.hasForum}
            locationFilter={poll.locationFilter}
          />
        </div>
      </div>

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 p-3 rounded-full shadow-lg transition-all duration-200 z-50"
          style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
        >
          ↑
        </button>
      )}
    </div>
  );
} 