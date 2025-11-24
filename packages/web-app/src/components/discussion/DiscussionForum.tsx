'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { FiHome, FiMessageSquare, FiChevronRight, FiSearch, FiFilter, FiArrowUp } from 'react-icons/fi';
import Link from 'next/link';
import Image from 'next/image';
import { UserLevel } from '@prisma/client';
import { toast } from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { Thread } from '@/types/thread';
import { CommentItem } from './CommentItem';
import { useTheme } from '@/contexts/ThemeContext';

interface ForumCategory {
  id: string;
  name: string;
  description: string;
  slug: string;
  threadCount: number;
  lastActivity: string;
  isLocked: boolean;  // Admin-only feature for moderation
}

interface ForumThread {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  replyCount: number;
  viewCount: number;
  isPinned: boolean;
  isLocked: boolean;
  author: {
    id: string;
    username: string;
  };
  lastReply?: {
    author: {
      username: string;
    };
    createdAt: string;
  };
  pollStatus: string;
  pollNumber: number;
}

interface DiscussionForumProps {
  isAdmin?: boolean;  // Only admins can see locked status
  pollNumber: string;
  onThreadAdded: (thread: Thread) => void;
  onThreadUpdated: (thread: Thread) => void;
  onThreadDeleted: (threadId: string) => void;
}

export const DiscussionForum: React.FC<DiscussionForumProps> = ({
  isAdmin = false,
  pollNumber,
  onThreadAdded,
  onThreadUpdated,
  onThreadDeleted,
}) => {
  const { data: session } = useSession();
  const { colors } = useTheme();
  const [categories, setCategories] = useState<ForumCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'unanswered'>('latest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showNewThreadModal, setShowNewThreadModal] = useState(false);
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadContent, setNewThreadContent] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      fetchThreads();
    }
  }, [selectedCategory, sortBy, page, searchQuery]);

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

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/forum/categories');
      const data = await response.json();
      setCategories(data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error('Failed to load forum categories');
    }
  };

  const fetchThreads = async () => {
    if (!selectedCategory) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/forum/categories/${selectedCategory}/threads?` + 
        new URLSearchParams({
          page: page.toString(),
          sort: sortBy,
          search: searchQuery
        })
      );
      const data = await response.json();
      setThreads(data.threads);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Error fetching threads:', error);
      toast.error('Failed to load forum threads');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateThread = async () => {
    if (!session || !selectedCategory) return;

    try {
      const response = await fetch(`/api/forum/categories/${selectedCategory}/threads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newThreadTitle,
          content: newThreadContent,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create thread');
      }

      setShowNewThreadModal(false);
      setNewThreadTitle('');
      setNewThreadContent('');
      await fetchThreads();
      toast.success('Thread created successfully');
    } catch (error) {
      console.error('Error creating thread:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create thread');
    }
  };

  const handleThreadAdded = (newThread: Thread) => {
    setThreads((prevThreads) => [newThread, ...prevThreads]);
    onThreadAdded(newThread);
  };

  const handleThreadUpdated = (updatedThread: Thread) => {
    setThreads((prevThreads) =>
      prevThreads.map((thread) =>
        thread.id === updatedThread.id ? updatedThread : thread
      )
    );
    onThreadUpdated(updatedThread);
  };

  const handleThreadDeleted = (threadId: string) => {
    setThreads((prevThreads) =>
      prevThreads.filter((thread) => thread.id !== threadId)
    );
    onThreadDeleted(threadId);
  };

  if (isLoading) {
    return <div className="text-center py-4">Loading threads...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center py-4">{error}</div>;
  }

  return (
    <div className="min-h-screen bg-[#1A1A1A]">
      <header className="fixed top-0 left-0 right-0 bg-[#2A2A2A]/95 backdrop-blur-sm border-b border-[#3A3A3A] shadow-lg z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-3xl md:text-4xl font-bold py-2 group">
                <span className="text-white group-hover:text-blue-400 transition-colors">tru</span>
                <span className="text-[#9BB3BF] group-hover:text-blue-300 transition-colors">dat</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/" 
                className="flex items-center justify-center w-10 h-10 rounded-full bg-[#3A3A3A] text-white hover:bg-[#4A4A4A] transition-colors"
                title="Home"
              >
                <FiHome className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        <div className="flex">
          {/* Categories Sidebar */}
          <div className="w-64 flex-shrink-0 pr-8">
            <div className="sticky top-24">
              <h2 className="text-xl font-bold text-white mb-4">{t('categories.title')}</h2>
              <nav className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.slug)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                      selectedCategory === category.slug
                        ? 'bg-[#3A3A3A] text-white'
                        : 'text-gray-400 hover:bg-[#2A2A2A] hover:text-white'
                    }`}
                    disabled={category.isLocked}
                    title={category.isLocked ? 'This category is temporarily locked' : undefined}
                  >
                    <div className="flex flex-col items-start">
                    <span>{category.name}</span>
                      {isAdmin && category.isLocked && (
                    <span className="text-xs text-red-400">{t('forum.locked') || 'Locked'}</span>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">{category.threadCount}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {selectedCategory ? (
              <>
                <div className="flex items-center justify-between mb-8">
                  <div>
                  <h1 className="text-2xl font-bold text-white mb-2">
                    {categories.find(c => c.slug === selectedCategory)?.name}
                  </h1>
                  <p className="text-gray-400">
                    {categories.find(c => c.slug === selectedCategory)?.description}
                  </p>
                  </div>
                  {session && !categories.find(c => c.slug === selectedCategory)?.isLocked && (
                    <button
                      onClick={() => setShowNewThreadModal(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      New Thread
                    </button>
                  )}
                </div>

                {/* Search and Filter */}
                <div className="flex items-center space-x-4 mb-6">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search threads..."
                      className="w-full bg-[#2A2A2A] text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-[#2A2A2A] text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="latest">Latest</option>
                    <option value="popular">Most Popular</option>
                    <option value="unanswered">Unanswered</option>
                  </select>
                </div>

                {/* Threads List */}
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="rounded-lg p-4 animate-pulse" style={{ backgroundColor: colors.background.card }}>
                        <div className="h-4 rounded w-3/4 mb-2" style={{ backgroundColor: colors.background.tertiary }}></div>
                        <div className="h-4 rounded w-1/2" style={{ backgroundColor: colors.background.tertiary }}></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {threads.map((thread) => (
                      <div key={thread.id} className="flex space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                            {thread.author.username.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium text-white">{thread.author.username}</span>
                            <span className="text-xs text-gray-400">
                              {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
                            </span>
                            </div>
                          <p className="mt-1 text-sm text-gray-300">{thread.content}</p>
                          <div className="mt-2 flex items-center space-x-4">
                            {session && (
                              <button
                                onClick={() => handleReply(thread.id)}
                                className="text-sm text-gray-400 hover:text-white focus:outline-none"
                              >
                                Reply
                              </button>
                            )}
                            {session?.user?.id === thread.author.id && (
                              <>
                                <button
                                  onClick={() => handleEdit(thread)}
                                  className="text-sm text-gray-400 hover:text-white focus:outline-none"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(thread.id)}
                                  className="text-sm text-red-400 hover:text-red-300 focus:outline-none"
                                >
                                  Delete
                                </button>
                              </>
                            )}
                            </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-8 space-x-2">
                        <button
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 bg-[#2A2A2A] text-white rounded-lg hover:bg-[#3A3A3A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                        </button>
                    <span className="px-4 py-2 text-white">
                      Page {page} of {totalPages}
                    </span>
                            <button
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 bg-[#2A2A2A] text-white rounded-lg hover:bg-[#3A3A3A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                      </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-white mb-4">Forum</h2>
                <p className="text-gray-400">
                  {categories.length > 0 
                    ? `${categories.length} active discussions`
                    : 'No active discussions'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Thread Modal */}
      {showNewThreadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-[#2A2A2A] rounded-lg p-4 w-full max-w-2xl">
            <h3 className="text-lg font-medium text-white mb-4">Create New Thread</h3>
            <input
              type="text"
              value={newThreadTitle}
              onChange={(e) => setNewThreadTitle(e.target.value)}
              placeholder="Thread title..."
              className="w-full bg-[#1A1A1A] text-white rounded-lg p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
              value={newThreadContent}
              onChange={(e) => setNewThreadContent(e.target.value)}
              placeholder="Write your thread content..."
              className="w-full bg-[#1A1A1A] text-white rounded-lg p-3 min-h-[200px] resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={() => {
                  setShowNewThreadModal(false);
                  setNewThreadTitle('');
                  setNewThreadContent('');
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateThread}
                disabled={!newThreadTitle.trim() || !newThreadContent.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Thread
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Floating Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-10 h-10 bg-[#2A2A2A]/80 hover:bg-[#3A3A3A] text-white rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110"
          aria-label="Scroll to top"
        >
          <FiArrowUp className="w-5 h-5" />
          </button>
      )}
    </div>
  );
}; 