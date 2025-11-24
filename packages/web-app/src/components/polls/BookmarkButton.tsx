"use client";

import React, { useState, useEffect } from 'react';
import { SimpleBookmark as Bookmark } from '@/components/ui/SimpleIcons';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface BookmarkButtonProps {
  pollNumber: string;
  initialIsBookmarked?: boolean;
}

export const BookmarkButton = ({ pollNumber, initialIsBookmarked = false }: BookmarkButtonProps) => {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const { colors } = useTheme();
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
        const response = await fetch(`/api/bookmarks/check?pollNumber=${pollNumber}`);
        if (response.ok) {
          const data = await response.json();
          setIsBookmarked(!!data.isBookmarked);
          setIsLoggedIn(true);
        } else {
          let details: any = undefined;
          try { details = await response.json(); } catch (_) { /* ignore */ }
          console.error('Error checking bookmark status:', response.status, response.statusText, details);
          setIsLoggedIn(true);
          setIsBookmarked(false);
        }
      } catch (error) {
        console.error('Error checking bookmark status:', error);
        setIsLoggedIn(true);
        setIsBookmarked(false);
      }
    };

    checkBookmarkStatus();
  }, [pollNumber, session?.user]);

  const handleBookmark = async () => {
    if (!session?.user) {
      toast.error('Please sign in to bookmark polls');
      return;
    }

    setIsLoading(true);
    try {
      const method = isBookmarked ? 'DELETE' : 'POST';
      const response = await fetch('/api/bookmarks', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pollNumber }),
      });

      if (response.ok) {
        setIsBookmarked(!isBookmarked);
        toast.success(isBookmarked ? 'Poll removed from bookmarks' : 'Poll bookmarked successfully');
      } else {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || 'Failed to update bookmark';
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Error updating bookmark:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update bookmark';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleBookmark}
      className="p-2 transition-colors"
      style={{ color: isBookmarked ? colors.text.primary : colors.text.tertiary }}
      title={!isLoggedIn 
        ? t('actionBar.tooltip.signInToBookmark') 
        : isBookmarked 
          ? t('actionBar.tooltip.removeBookmark') 
          : t('actionBar.tooltip.bookmark')}
      disabled={!isLoggedIn || isLoading}
    >
      <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
    </button>
  );
};

export default BookmarkButton;


