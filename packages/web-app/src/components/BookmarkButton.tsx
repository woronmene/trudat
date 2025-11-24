'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { BookmarkIcon as BookmarkOutline } from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolid } from '@heroicons/react/24/solid';

interface BookmarkButtonProps {
  pollNumber: string;
  className?: string;
}

export default function BookmarkButton({ pollNumber, className = '' }: BookmarkButtonProps) {
  const { data: session } = useSession();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkBookmarkStatus = async () => {
      if (!session) return;
      try {
        const response = await fetch(`/api/bookmarks/check?pollNumber=${pollNumber}`);
        if (response.ok) {
          const data = await response.json();
          setIsBookmarked(data.isBookmarked);
        }
      } catch (error) {
        console.error('Error checking bookmark status:', error);
      }
    };
    checkBookmarkStatus();
  }, [session, pollNumber]);

  const toggleBookmark = async () => {
    if (!session) return;
    setIsLoading(true);
    try {
      const method = isBookmarked ? 'DELETE' : 'POST';
      const response = await fetch('/api/bookmarks', {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ pollNumber }),
      });
      if (response.ok) {
        setIsBookmarked(!isBookmarked);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!session) return null;

  return (
    <button
      onClick={toggleBookmark}
      disabled={isLoading}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        isBookmarked
          ? 'bg-blue-600 hover:bg-blue-700 text-white'
          : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
      } ${className}`}
    >
      {isBookmarked ? (
        <BookmarkSolid className="h-5 w-5" />
      ) : (
        <BookmarkOutline className="h-5 w-5" />
      )}
      <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
    </button>
  );
} 