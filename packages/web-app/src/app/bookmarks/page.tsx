'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { BookmarkCard } from '@/components/BookmarkCard';
import { ShareablePollCard } from '@/components/ShareablePollCard';
import { ForumBookmarkCard } from '@/components/ForumBookmarkCard';
import { Loader2 } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface BookmarkedPoll {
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
}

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

type TabType = 'polls' | 'forums';

export default function BookmarksPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<TabType>('polls');
  const [bookmarkedPolls, setBookmarkedPolls] = useState<BookmarkedPoll[]>([]);
  const [bookmarkedForums, setBookmarkedForums] = useState<BookmarkedForum[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingPoll, setDeletingPoll] = useState<string | null>(null);
  const [deletingForum, setDeletingForum] = useState<string | null>(null);

  const fetchBookmarks = async () => {
    try {
      const response = await fetch('/api/bookmarks');
      if (!response.ok) {
        throw new Error('Failed to fetch bookmarks');
      }
      const data = await response.json();
      
      // Separate polls and forums and extract the actual data
      const polls = data
        .filter((bookmark: any) => bookmark.poll)
        .map((bookmark: any) => ({
          id: bookmark.poll.secureHash,
          title: bookmark.poll.title,
          description: bookmark.poll.description || undefined,
          voteCount: bookmark.poll._count?.votes || 0,
          uniqueVoters: bookmark.poll._count?.votes || 0, // Using vote count as unique voters for now
          commentCount: bookmark.poll._count?.comments || 0,
          qualityScore: 0, // We don't have this data from the bookmark API
          status: bookmark.poll.status || 'live',
          user: bookmark.poll.user,
        }));
      
      const forums = data
        .filter((bookmark: any) => bookmark.forum)
        .map((bookmark: any) => ({
          id: bookmark.forum.id,
          title: bookmark.forum.title,
          description: bookmark.forum.description,
          createdAt: bookmark.forum.createdAt,
          forum: bookmark.forum,
        }));
      
      setBookmarkedPolls(polls);
      setBookmarkedForums(forums);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeletePollBookmark = async (pollNumber: string) => {
    try {
      setDeletingPoll(pollNumber);
      const response = await fetch('/api/bookmarks', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pollNumber }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete bookmark');
      }

      // Remove the bookmark from the local state
      setBookmarkedPolls(prev => prev.filter(poll => poll.id !== pollNumber));
    } catch (err) {
      console.error('Error deleting bookmark:', err);
      // You might want to show a toast notification here
    } finally {
      setDeletingPoll(null);
    }
  };

  const handleDeleteForumBookmark = async (forumId: string) => {
    try {
      setDeletingForum(forumId);
      const response = await fetch('/api/bookmarks', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ forumId }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete forum bookmark');
      }

      // Remove the bookmark from the local state
      setBookmarkedForums(prev => prev.filter(forum => forum.id !== forumId));
    } catch (err) {
      console.error('Error deleting forum bookmark:', err);
    } finally {
      setDeletingForum(null);
    }
  };

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
      return;
    }

    if (status === 'authenticated') {
      fetchBookmarks();
    }
  }, [status, router]);

  if (status === 'loading' || isLoading) {
    return (
      <div className="loading-container flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: colors.brand.primary }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading-container flex items-center justify-center">
        <div className="text-center" style={{ color: colors.status.error }}>
          <h1 className="text-2xl font-bold mb-2">Error</h1>
          <p style={{ color: colors.text.primary }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>{t('bookmarks.title')}</h1>
        
        {/* Tab Navigation */}
        <div className="flex space-x-1 p-1 rounded-lg mb-8" style={{ backgroundColor: colors.background.tertiary }}>
          <button
            onClick={() => setActiveTab('polls')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'polls'
                ? 'shadow-sm'
                : ''
            }`}
            style={{
              backgroundColor: activeTab === 'polls' ? colors.brand.primary : 'transparent',
              color: activeTab === 'polls' ? colors.text.inverse : colors.text.secondary,
            }}
            onMouseEnter={(e) => {
              if (activeTab !== 'polls') {
                e.currentTarget.style.backgroundColor = colors.background.hover;
                e.currentTarget.style.color = colors.text.primary;
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== 'polls') {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = colors.text.secondary;
              }
            }}
            title={t('bookmarks.tabs.pollsTooltip')}
          >
            {t('bookmarks.polls')} ({bookmarkedPolls.length})
          </button>
          <button
            onClick={() => setActiveTab('forums')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'forums'
                ? 'shadow-sm'
                : ''
            }`}
            style={{
              backgroundColor: activeTab === 'forums' ? colors.brand.primary : 'transparent',
              color: activeTab === 'forums' ? colors.text.inverse : colors.text.secondary,
            }}
            onMouseEnter={(e) => {
              if (activeTab !== 'forums') {
                e.currentTarget.style.backgroundColor = colors.background.hover;
                e.currentTarget.style.color = colors.text.primary;
              }
            }}
            onMouseLeave={(e) => {
              if (activeTab !== 'forums') {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = colors.text.secondary;
              }
            }}
            title={t('bookmarks.tabs.forumsTooltip')}
          >
            {t('bookmarks.forums')} ({bookmarkedForums.length})
          </button>
        </div>

        {/* Polls Tab */}
        {activeTab === 'polls' && (
          <>
            {bookmarkedPolls.length === 0 ? (
              <div className="text-center py-12" style={{ color: colors.text.secondary }}>
                <p className="text-lg">{t('bookmarks.noPollsBookmarked')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookmarkedPolls.map((poll) => (
                  <BookmarkCard
                    key={poll.id}
                    poll={poll}
                    pollNumber={poll.id}
                    onDelete={handleDeletePollBookmark}
                    isDeleting={deletingPoll === poll.id}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Forums Tab */}
        {activeTab === 'forums' && (
          <>
            {bookmarkedForums.length === 0 ? (
              <div className="text-center py-12" style={{ color: colors.text.secondary }}>
                <p className="text-lg">{t('bookmarks.noForumsBookmarked')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bookmarkedForums.map((forum) => (
                  <ForumBookmarkCard
                    key={forum.id}
                    forum={forum}
                    onDelete={handleDeleteForumBookmark}
                    isDeleting={deletingForum === forum.id}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
} 