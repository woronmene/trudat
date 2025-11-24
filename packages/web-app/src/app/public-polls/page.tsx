'use client';

import { useState, useEffect } from 'react';
import { PollCard } from '@/components/PollCard';

interface Poll {
  id: string;
  title: string;
  description?: string;
  userPollNumber: string;
  secureHash: string;
  status: string;
  createdAt: string;
  visibility: string;
  allowComments: boolean;
  allowMultipleVotes: boolean;
  endDate: string | null;
  isAnonymous: boolean;
  options: {
    id: string;
    text: string;
    _count: {
      votes: number;
    };
  }[];
  user: {
    id: string;
    username: string;
    userLevel: string;
  };
  _count: {
    votes: number;
    comments: number;
  };
  voteCount?: number;
  commentCount?: number;
  qualityScore: number;
}

interface SearchResponse {
  polls: Poll[];
  page: number;
  limit: number;
  total: number;
}

export default function PublicPollsPage() {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalPolls, setTotalPolls] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const pollsPerPage = 12;

  useEffect(() => {
    const fetchPolls = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/public/polls?page=${currentPage}`);
        if (!response.ok) {
          throw new Error('Failed to fetch polls');
        }
        const data = await response.json() as SearchResponse;
        setPolls(data.polls);
        setTotalPolls(data.total);
      } catch (err) {
        console.error('Error fetching polls:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch polls');
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, [currentPage]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--brand-primary)' }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="text-red-500 text-center">
          <h1 className="text-2xl font-bold mb-2">Error</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Public Polls
          </h1>
          <p className="mt-3 text-xl text-gray-500 sm:mt-4">
            Browse and participate in public polls
          </p>
          {totalPolls > 0 && (
            <p className="mt-2 text-sm text-gray-500">
              Found {totalPolls} {totalPolls === 1 ? 'poll' : 'polls'}
            </p>
          )}
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll) => {
            const pollData = {
              id: poll.id,
              secureHash: poll.secureHash,
              title: poll.title,
              description: poll.description,
              user: poll.user,
              qualityScore: poll.qualityScore,
              voteCount: poll.voteCount,
              commentCount: poll.commentCount,
            };
            return (
              <PollCard
                key={poll.id}
                poll={pollData}
                href={`/public-polls/${poll.secureHash}`}
              />
            );
          })}
        </div>

        {polls.length === 0 && (
          <div className="text-center mt-12">
            <p className="text-gray-500">No polls found.</p>
          </div>
        )}
      </div>
    </div>
  );
}