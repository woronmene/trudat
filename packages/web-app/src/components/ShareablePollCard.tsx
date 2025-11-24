'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { TrendingUp, MessageSquare, Share2 } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import EnhancedShareModal from './polls/EnhancedShareModal';
import { EndedBadge } from '@/components/EndedBadge';

interface ShareablePollCardProps {
  poll: {
    id: string;
    title: string;
    description?: string;
    voteCount: number;
    uniqueVoters?: number;
    commentCount: number;
    qualityScore?: number;
    status?: string;
    secureHash?: string;
    user?: {
      username: string;
    };
  };
  href?: string;
  variant?: 'default' | 'dashboard';
  whiteBorder?: boolean;
  showShareButton?: boolean;
}

export function ShareablePollCard({ 
  poll, 
  href, 
  variant = 'default', 
  whiteBorder = false,
  showShareButton = true 
}: ShareablePollCardProps) {
  const { t } = useTranslation();
  const [showShareModal, setShowShareModal] = useState(false);

  const isLivePoll = poll.status === 'live' || poll.status === undefined;
  const pollNumber = poll.secureHash || poll.id;

  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowShareModal(true);
  };

  const cardContent = (
    <div
      className="bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg p-3 hover:bg-[#222222] transition-all duration-200 h-[120px] flex flex-col shadow-lg relative"
      style={whiteBorder ? { border: '1px solid rgba(255,255,255,0.7)' } : undefined}
    >
      {/* Share Button - Only show for live polls */}
      {showShareButton && isLivePoll && (
        <button
          onClick={handleShareClick}
          className="absolute top-2 right-2 p-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition-colors z-10"
          title="Share poll"
        >
          <Share2 size={14} />
        </button>
      )}

      <div className="flex-grow min-h-0">
        <div className="flex items-center gap-2 pr-8">
          <h3 className="text-base font-semibold text-white line-clamp-1">
            {poll.title}
          </h3>
          {poll.status === 'ended' && <EndedBadge size="sm" />}
        </div>
        {poll.description && (
          <p className="text-xs text-gray-400 line-clamp-2 mt-1">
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
                  fill: star <= Math.round(poll.qualityScore || 0) ? '#fff' : 'none',
                  stroke: '#fff',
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
          <div className="flex items-center text-xs text-gray-400">
            <TrendingUp className="w-3 h-3 mr-0.5" />
            {poll.uniqueVoters || poll.voteCount}
          </div>
          <div className="flex items-center text-xs text-gray-400">
            <MessageSquare className="w-3 h-3 mr-0.5" />
            {poll.commentCount}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {variant === 'dashboard' ? (
        cardContent
      ) : !href ? (
        cardContent
      ) : (
        <Link href={href} className="block">
          {cardContent}
        </Link>
      )}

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