'use client';

import React from 'react';
import Link from 'next/link';
import { TrendingUp, MessageSquare } from 'lucide-react';
import { FiMapPin } from 'react-icons/fi';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { EndedBadge } from '@/components/EndedBadge';

interface PollCardProps {
  poll: {
    id: string;
    title: string;
    description?: string;
    voteCount: number;
    uniqueVoters?: number;
    commentCount: number;
    qualityScore?: number;
    status?: string;
    user?: {
      username: string;
    };
    locationFilter?: {
      isActive: boolean;
      type: string;
      locations: string[];
    } | null;
  };
  href?: string;
  variant?: 'default' | 'dashboard';
  whiteBorder?: boolean;
}

export function PollCard({ poll, href, variant = 'default', whiteBorder = false }: PollCardProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const cardContent = (
    <div
      className="rounded-lg p-3 transition-all duration-200 h-[120px] flex flex-col shadow-lg"
      style={{
        backgroundColor: colors.background.card,
        borderColor: whiteBorder ? 'rgba(255,255,255,0.7)' : colors.ui.border,
        borderWidth: '1px',
        borderStyle: 'solid'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = colors.background.tertiary;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = colors.background.card;
      }}
    >
      <div className="flex-grow min-h-0">
        <div className="flex items-center gap-2 mb-1">
        <h3 className="text-base font-semibold line-clamp-1" style={{ color: colors.text.primary }}>
          {poll.title}
        </h3>
          {poll.status === 'ended' && <EndedBadge size="sm" />}
          {poll.locationFilter?.isActive && (
            <FiMapPin 
              className="w-3 h-3 text-blue-400 flex-shrink-0" 
              title={`Location filter: ${poll.locationFilter.type} ${poll.locationFilter.locations.join(', ')}`}
            />
          )}
        </div>
        {poll.description && (
          <p className="text-xs line-clamp-2 mt-1" style={{ color: colors.text.secondary }}>
            {poll.description}
          </p>
        )}
      </div>
      {/* Bottom row: stars left, stats right */}
      <div className="flex items-center justify-between mt-2">
        {/* QualityScore Stars (left) */}
        <div className="flex items-center gap-0.5">
          {typeof poll.qualityScore === 'number' && poll.qualityScore > 0 && (
            [1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                className="w-3 h-3"
                style={{
                  fill: star <= Math.round(poll.qualityScore || 0) ? colors.text.secondary : 'none',
                  stroke: colors.text.secondary,
                  strokeWidth: 1.5,
                  opacity: 0.5,
                }}
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z" />
              </svg>
            ))
          )}
        </div>
        {/* Vote & Comment counts (right) */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center text-xs" style={{ color: colors.text.secondary }}>
            <TrendingUp className="w-3 h-3 mr-0.5" />
            {poll.uniqueVoters}
          </div>
          <div className="flex items-center text-xs" style={{ color: colors.text.secondary }}>
            <MessageSquare className="w-3 h-3 mr-0.5" />
            {poll.commentCount}
          </div>
        </div>
      </div>
    </div>
  );

  if (variant === 'dashboard') {
    return cardContent;
  }

  // If href is not provided, just return the card content without Link wrapper
  if (!href) {
    return cardContent;
  }

  return (
    <Link href={href} className="block">
      {cardContent}
    </Link>
  );
}

export function PollCardSkeleton() {
  const { colors } = useTheme();
  
  return (
    <div className="rounded-xl shadow-md overflow-hidden animate-pulse h-full" style={{ backgroundColor: colors.background.card }}>
      <div className="p-3 sm:p-4 h-full flex flex-col">
        <div className="flex-grow">
          <div className="h-5 sm:h-6 rounded w-3/4 mb-2 sm:mb-3" style={{ backgroundColor: colors.background.tertiary }}></div>
          <div className="h-3 sm:h-4 rounded w-full mb-2 sm:mb-3" style={{ backgroundColor: colors.background.tertiary }}></div>
          <div className="h-3 sm:h-4 rounded w-2/3" style={{ backgroundColor: colors.background.tertiary }}></div>
        </div>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex space-x-4">
            <div className="h-3 sm:h-4 rounded w-12 sm:w-16" style={{ backgroundColor: colors.background.tertiary }}></div>
            <div className="h-3 sm:h-4 rounded w-12 sm:w-16" style={{ backgroundColor: colors.background.tertiary }}></div>
          </div>
        </div>
      </div>
    </div>
  );
} 