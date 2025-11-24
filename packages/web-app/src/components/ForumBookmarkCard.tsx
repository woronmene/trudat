'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, Trash2, TrendingUp } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface BookmarkedForum {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  forum: {
    id: string;
    title: string;
    description: string | null;
    createdAt: string;
    poll: {
      title: string;
      secureHash: string;
    };
    _count?: {
      posts: number;
    };
  };
}

interface ForumBookmarkCardProps {
  forum: BookmarkedForum;
  onDelete: (forumId: string) => void;
  isDeleting: boolean;
}

export function ForumBookmarkCard({ forum, onDelete, isDeleting }: ForumBookmarkCardProps) {
  const router = useRouter();
  const [isDeletingLocal, setIsDeletingLocal] = useState(false);
  const { t } = useTranslation();
  const { colors } = useTheme();

  const handleView = () => {
    router.push(`/forums/${forum.forum.poll.secureHash}`);
  };

  const handleDelete = async () => {
    try {
      setIsDeletingLocal(true);
      await onDelete(forum.id);
    } catch (error) {
      console.error('Error deleting forum bookmark:', error);
    } finally {
      setIsDeletingLocal(false);
    }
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
        <h3 className="text-base font-semibold line-clamp-1" style={{ color: colors.text.primary }}>
          {forum.forum.title}
        </h3>
        {forum.forum.description && (
          <p className="text-xs line-clamp-2 mt-1" style={{ color: colors.text.secondary }}>
            {forum.forum.description}
          </p>
        )}
        {/* Removed poll label/title per request */}
      </div>

      {/* Bottom row: actions right (counts removed) */}
      <div className="flex items-center justify-end mt-2">
        <div className="flex items-center space-x-2">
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
            title={t('bookmarks.viewDiscussion')}
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting || isDeletingLocal}
            className="transition-colors disabled:opacity-50"
            style={{ color: colors.status.error }}
            onMouseEnter={(e) => {
              if (!isDeleting && !isDeletingLocal) {
                e.currentTarget.style.color = colors.status.errorHover;
              }
            }}
            onMouseLeave={(e) => {
              if (!isDeleting && !isDeletingLocal) {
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

  return cardContent;
} 