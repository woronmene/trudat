'use client';

import React, { useState } from 'react';
import { TrendingUp, Trash2, Eye, MessageSquare, Share2 } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import EnhancedShareModal from './polls/EnhancedShareModal';
import { EndedBadge } from '@/components/EndedBadge';

interface BookmarkCardProps {
  poll: {
    id: string;
    title: string;
    description?: string;
    voteCount: number;
    uniqueVoters?: number;
    commentCount: number;
    qualityScore?: number;
    status: string;
    user?: {
      username: string;
    };
  };
  pollNumber: string;
  onDelete: (pollNumber: string) => void;
  isDeleting?: boolean;
}

export function BookmarkCard({ poll, pollNumber, onDelete, isDeleting = false }: BookmarkCardProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const [showShareModal, setShowShareModal] = useState(false);
  const isArchived = poll.status === 'archived';
  const isLivePoll = poll.status === 'live';

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDelete(pollNumber);
  };

  const handleView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/polls/${pollNumber}`);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowShareModal(true);
  };

  const cardContent = (
    <div 
      className="rounded-lg p-3 transition-all duration-200 h-[110px] flex flex-col shadow-lg"
      style={{ 
        backgroundColor: colors.background.card, 
        borderColor: colors.ui.border,
        borderWidth: '1px',
        borderStyle: 'solid'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = colors.background.hover;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = colors.background.card;
      }}
    >
      {/* Content */}
      <div className="flex-grow min-h-0">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold line-clamp-1" style={{ color: colors.text.primary }}>
            {poll.title}
          </h3>
          {poll.status === 'ended' && <EndedBadge size="sm" />}
        </div>
        {poll.description && (
          <p className="text-xs line-clamp-2 mt-1" style={{ color: colors.text.secondary }}>
            {poll.description}
          </p>
        )}
        {isArchived && (
          <div className="mt-2">
            <span 
              className="inline-block text-xs px-2 py-1 rounded"
              style={{ 
                backgroundColor: colors.background.tertiary, 
                color: colors.text.secondary 
              }}
            >
              Archived
            </span>
          </div>
        )}
      </div>

      {/* Bottom row: counts left, actions right */}
      <div className="flex items-center justify-between mt-2">
        {/* Vote & Comment counts (left) */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center text-xs" style={{ color: colors.text.secondary }}>
            <TrendingUp className="w-3 h-3 mr-0.5" />
            {poll.uniqueVoters || poll.voteCount}
          </div>
          <div className="flex items-center text-xs" style={{ color: colors.text.secondary }}>
            <MessageSquare className="w-3 h-3 mr-0.5" />
            {poll.commentCount}
          </div>
        </div>
        
        {/* Actions (right) */}
        <div className="flex items-center space-x-2">
          {!isArchived && (
            <button
              onClick={handleView}
              className="transition-colors"
              style={{ color: colors.brand.primary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = colors.brand.hover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = colors.brand.primary;
              }}
              title={t('bookmarks.viewPoll')}
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          {isLivePoll && (
            <button
              onClick={handleShare}
              className="transition-colors"
              style={{ color: colors.brand.primary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = colors.brand.hover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = colors.brand.primary;
              }}
              title={t('bookmarks.sharePoll')}
            >
              <Share2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="transition-colors disabled:opacity-50"
            style={{ color: colors.status.error }}
            onMouseEnter={(e) => {
              if (!isDeleting) {
                e.currentTarget.style.color = colors.status.errorHover;
              }
            }}
            onMouseLeave={(e) => {
              if (!isDeleting) {
                e.currentTarget.style.color = colors.status.error;
              }
            }}
            title={t('bookmarks.removeBookmark')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {cardContent}
      
      {/* Enhanced Share Modal */}
      {isLivePoll && (
        <EnhancedShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          pollNumber={pollNumber}
          pollTitle={poll.title}
          pollDescription={poll.description || undefined}
          totalVotes={poll.voteCount}
          totalComments={poll.commentCount}
        />
      )}
    </>
  );
} 