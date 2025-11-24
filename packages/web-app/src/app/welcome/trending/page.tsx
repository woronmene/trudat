'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { PollCard } from '@/components/PollCard';

interface Poll {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'live' | 'archived';
  totalVotes: number;
  createdAt: string;
  endDate?: string | null;
  user: {
    username: string;
    image?: string;
  };
}

export default function TrendingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  useEffect(() => {
    const fetchTrendingPolls = async () => {
      try {
        const response = await fetch('/api/polls/trending');
        if (response.ok) {
          const data = await response.json();
          setPolls(data);
        } else {
          setError('Failed to fetch trending polls');
        }
      } catch (error) {
        console.error('Error fetching trending polls:', error);
        setError('An error occurred while fetching trending polls');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrendingPolls();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#8FAADC]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-900/30 border border-red-700 text-red-200 p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Error</h3>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Trending Polls</h1>
        {polls.length === 0 ? (
          <div className="text-center py-12 bg-[#1F1F1F] rounded-lg">
            <p className="text-gray-400">No trending polls at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {polls.map((poll) => (
              <PollCard
                key={poll.id}
                poll={poll}
                showActions={false}
                variant="default"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 