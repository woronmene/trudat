'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PollCard, PollCardSkeleton } from '@/components/PollCard';
import { SharedHeader } from '@/components/SharedHeader';
import { useSearch } from '@/contexts/SearchContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import Image from 'next/image';
import RotatingBanner from '@/components/ads/RotatingBanner';

interface Poll {
  id: string;
  title: string;
  description?: string;
  userPollNumber: string;
  secureHash: string;
  createdAt: string;
  status?: string;
  user: {
    username: string;
    userLevel: string;
  };
  options: {
    id: string;
    text: string;
    voteCount: number;
  }[];
  voteCount: number;
  uniqueVoters?: number;
  commentCount: number;
  qualityScore: number;
  isAnonymous: boolean;
}

interface ApiResponse {
  polls: Poll[];
  page: number;
  limit: number;
  total: number;
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { setSearchQuery, setIsSearching } = useSearch();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(page);
  const pollsPerPage = 12;

  useEffect(() => {
    setSearchQuery(query);
    setIsSearching(true);
  }, [query, setSearchQuery, setIsSearching]);

  useEffect(() => {
    async function fetchSearchResults() {
      try {
        setLoading(true);
        setError(null);
        
        // Don't search if query is too short
        if (query.trim().length < 1) {
          setPolls([]);
          setTotalResults(0);
          setLoading(false);
          return;
        }
        
        const response = await fetch(
          `/api/polls/search?q=${encodeURIComponent(query)}&page=${currentPage}&limit=${pollsPerPage}`,
          {
            headers: {
              'x-url': window.location.href
            }
          }
        );
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.error || `Failed to fetch search results: ${response.statusText}`;
          
          // Handle specific error cases
          if (response.status === 400 && errorData.error?.includes('at least')) {
            setError(t('search.longerTerm'));
          } else {
            setError(errorMessage);
          }
          return;
        }
        
        const data = await response.json() as ApiResponse;
        if (!data || !data.polls) {
          throw new Error(t('search.invalidResponse'));
        }
        setPolls(data.polls);
        setTotalResults(data.total);
      } catch (err) {
        console.error('Error fetching search results:', err);
        setError(err instanceof Error ? err.message : t('search.fetchError'));
      } finally {
        setLoading(false);
      }
    }

    if (query) {
      fetchSearchResults();
    } else {
      setPolls([]);
      setTotalResults(0);
      setLoading(false);
    }
  }, [query, currentPage]);

  const totalPages = Math.ceil(totalResults / pollsPerPage);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.set('page', newPage.toString());
    window.history.pushState(null, '', `?${searchParams.toString()}`);
  };

  return (
    <div className="page-container">
      <SharedHeader />
      
      <main className="container mx-auto px-4 pt-24 pb-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold mb-2" style={{ color: colors.text.primary }}>
            {t('search.resultsFor')} "{query}"
          </h1>
          <p style={{ color: colors.text.secondary }}>
            {totalResults === 1 ? t('search.foundResult', { count: totalResults }) : t('search.foundResults', { count: totalResults })}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            Array.from({ length: pollsPerPage }).map((_, index) => (
              <PollCardSkeleton key={index} />
            ))
          ) : error ? (
            <div className="col-span-full text-center" style={{ color: colors.error || '#B00020' }}>
              <p>{error}</p>
            </div>
          ) : polls.length === 0 ? (
            <div className="col-span-full text-center" style={{ color: colors.text.secondary }}>
              <p>{t('search.noResults')}</p>
            </div>
          ) : (
            polls.map((poll) => (
              <PollCard 
                key={poll.id} 
                poll={poll} 
                href={`/polls/${poll.secureHash}`}
              />
            ))
          )}
        </div>

        {/* Ad Section (Rotating) */}
        <div className="mt-12 mb-8">
          <RotatingBanner />
        </div>

        {totalPages > 1 && (
          <div className="mt-8 flex justify-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ 
                backgroundColor: colors.background.secondary, 
                color: colors.text.primary,
                border: `1px solid ${colors.ui.border}`
              }}
              onMouseEnter={(e) => {
                if (currentPage !== 1) {
                  e.currentTarget.style.backgroundColor = colors.brand.primary + '20';
                }
              }}
              onMouseLeave={(e) => {
                if (currentPage !== 1) {
                  e.currentTarget.style.backgroundColor = colors.background.secondary;
                }
              }}
            >
              {t('pagination.previous')}
            </button>
            <span 
              className="px-4 py-2 flex items-center"
              style={{ color: colors.text.primary }}
            >
              {t('pagination.pageOf', { current: currentPage, total: totalPages })}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ 
                backgroundColor: colors.background.secondary, 
                color: colors.text.primary,
                border: `1px solid ${colors.ui.border}`
              }}
              onMouseEnter={(e) => {
                if (currentPage !== totalPages) {
                  e.currentTarget.style.backgroundColor = colors.brand.primary + '20';
                }
              }}
              onMouseLeave={(e) => {
                if (currentPage !== totalPages) {
                  e.currentTarget.style.backgroundColor = colors.background.secondary;
                }
              }}
            >
              {t('pagination.next')}
            </button>
          </div>
        )}
      </main>
    </div>
  );
} 