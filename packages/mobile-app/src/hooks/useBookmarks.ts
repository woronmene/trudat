import { useState, useCallback } from 'react';
import { useSession } from './useSession';
import { Poll } from '@/types/poll';

export interface BookmarkedForum {
  id: string;
  forum: {
    id: string;
    title: string;
    description: string | null;
    createdAt: string;
    poll: {
      title: string;
      secureHash: string;
    };
  };
}

export function useBookmarks() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const togglePollBookmark = useCallback(async (pollNumber: string) => {
    if (!session) {
      setError('You must be logged in to bookmark polls');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/bookmarks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pollNumber }),
      });

      if (!response.ok) {
        throw new Error('Failed to toggle poll bookmark');
      }

      const data = await response.json();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return false;
    } finally {
      setLoading(false);
    }
  }, [session]);

  const toggleForumBookmark = useCallback(async (forumId: string) => {
    if (!session) {
      setError('You must be logged in to bookmark forums');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/bookmarks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ forumId }),
      });

      if (!response.ok) {
        throw new Error('Failed to toggle forum bookmark');
      }

      const data = await response.json();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return false;
    } finally {
      setLoading(false);
    }
  }, [session]);

  const getBookmarks = useCallback(async (): Promise<{ polls: Poll[], forums: BookmarkedForum[] }> => {
    if (!session) {
      setError('You must be logged in to view bookmarks');
      return { polls: [], forums: [] };
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/bookmarks');
      if (!response.ok) {
        throw new Error('Failed to fetch bookmarks');
      }

      const data = await response.json();
      
      // Separate polls and forums
      const polls = data.filter((bookmark: any) => bookmark.poll).map((bookmark: any) => bookmark.poll);
      const forums = data.filter((bookmark: any) => bookmark.forum);
      
      return { polls, forums };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      return { polls: [], forums: [] };
    } finally {
      setLoading(false);
    }
  }, [session]);

  const checkPollBookmarkStatus = useCallback(async (pollNumber: string): Promise<boolean> => {
    if (!session) return false;

    try {
      const response = await fetch(`/api/bookmarks/check?pollNumber=${pollNumber}`);
      if (response.ok) {
        const data = await response.json();
        return data.isBookmarked;
      }
    } catch (error) {
      console.error('Error checking poll bookmark status:', error);
    }
    return false;
  }, [session]);

  const checkForumBookmarkStatus = useCallback(async (forumId: string): Promise<boolean> => {
    if (!session) return false;

    try {
      const response = await fetch(`/api/bookmarks/check?forumId=${forumId}`);
      if (response.ok) {
        const data = await response.json();
        return data.isBookmarked;
      }
    } catch (error) {
      console.error('Error checking forum bookmark status:', error);
    }
    return false;
  }, [session]);

  return {
    togglePollBookmark,
    toggleForumBookmark,
    getBookmarks,
    checkPollBookmarkStatus,
    checkForumBookmarkStatus,
    loading,
    error,
  };
} 