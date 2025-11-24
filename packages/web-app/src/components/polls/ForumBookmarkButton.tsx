'use client';

import React, { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/contexts/TranslationContext';

interface ForumBookmarkButtonProps {
  forumId: string;
  initialIsBookmarked?: boolean;
}

export const ForumBookmarkButton = ({ forumId, initialIsBookmarked = false }: ForumBookmarkButtonProps) => {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(!!session?.user);

  useEffect(() => {
    const checkBookmarkStatus = async () => {
      if (!session?.user) {
        setIsLoggedIn(false);
        setIsBookmarked(false);
        return;
      }
      
      try {
        const response = await fetch(`/api/bookmarks/check?forumId=${forumId}`);
        if (response.ok) {
          const data = await response.json();
          setIsBookmarked(data.isBookmarked);
          setIsLoggedIn(true);
        } else {
          // If forum doesn't exist or there's an error, default to not bookmarked
          // This handles cases where forum might not exist in database yet
          setIsBookmarked(false);
          setIsLoggedIn(true);
          
          if (response.status === 404) {
            // Forum doesn't exist for this poll yet - this is normal
          } else {
            // Log other errors
            const errorData = await response.json();
            console.warn('Could not check forum bookmark status:', errorData.error || 'Unknown error');
          }
        }
      } catch (error) {
        // Network or other errors - default to not bookmarked but still show as logged in
        setIsBookmarked(false);
        setIsLoggedIn(true);
        console.warn('Could not check forum bookmark status:', error);
      }
    };

    checkBookmarkStatus();
  }, [forumId, session?.user]);

  const handleBookmark = async () => {
    if (!session?.user) {
      toast.error(t('bookmarks.signInToBookmark'));
      return;
    }

    setIsLoading(true);
    try {
      const method = isBookmarked ? 'DELETE' : 'POST';
      const response = await fetch('/api/bookmarks', {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ forumId }),
      });

      if (response.ok) {
        const newBookmarkState = !isBookmarked;
        setIsBookmarked(newBookmarkState);
        toast.success(newBookmarkState ? t('bookmarks.forumBookmarked') : t('bookmarks.forumRemoved'));
      } else {
        const errorData = await response.json();
        const errorMessage = errorData.error || 'Failed to update forum bookmark';
        
        // Handle specific error cases more gracefully
        if (response.status === 404) {
          throw new Error(t('bookmarks.forumNotFound'));
        }
        
        if (errorData.details) {
          throw new Error(`${errorMessage}: ${errorData.details}`);
        }
        throw new Error(t('bookmarks.failedToUpdate'));
      }
    } catch (error) {
      console.error('Error updating forum bookmark:', error);
      toast.error(error instanceof Error ? error.message : t('bookmarks.failedToUpdate'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleBookmark}
      className={`p-2 transition-colors ${isBookmarked ? 'text-primary' : 'text-gray-400'}`}
      title={!isLoggedIn ? t('bookmarks.signInToBookmark') : isBookmarked ? t('bookmarks.removeBookmark') : t('bookmarks.bookmarkForum')}
      disabled={!isLoggedIn || isLoading}
    >
      <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
    </button>
  );
}; 