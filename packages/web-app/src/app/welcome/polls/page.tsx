'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { ShareablePollCard } from '@/components/ShareablePollCard';
import { useRouter } from 'next/navigation';
import { PollStatus } from '@prisma/client';

interface Poll {
  id: string;
  title: string;
  description?: string;
  status: PollStatus;
  createdAt: string;
  endDate: string | null;
  secureHash: string;
  isAnonymous: boolean;
  user: {
    username: string;
  };
  options: {
    id: string;
    text: string;
    voteCount: number;
  }[];
  totalVotes: number;
  totalComments: number;
  userPollNumber?: string;
  qualityScore: number;
}

export default function PollsPage() {
  const { data: session } = useSession();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        const response = await fetch('/api/polls/my-polls');
        if (!response.ok) {
          if (response.status === 401) {
            router.push('/login');
            return;
          }
          setPolls([]);
        } else {
          const data = await response.json();
          setPolls(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        setPolls([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, [router]);

  const handleEdit = (pollNumber: string) => {
    router.push(`/dashboard/polls/${pollNumber}/edit`);
  };

  const handleDelete = (pollNumber: string) => {
    // Implement delete functionality
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--brand-primary)' }}></div>
      </div>
    );
  }

  if (!polls || polls.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">No Polls Yet</h1>
          <p className="text-gray-600 mb-6">Create your first poll to start gathering feedback from your audience.</p>
          <button
            onClick={() => router.push('/dashboard/create-poll')}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Create Your First Poll
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Polls</h1>
          <button
            onClick={() => router.push('/dashboard/create-poll')}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            Create New Poll
          </button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll) => (
            <ShareablePollCard
              key={poll.id}
              poll={{
                ...poll,
                status: poll.status,
                secureHash: poll.userPollNumber || poll.secureHash
              }}
              href={`/polls/${poll.userPollNumber || poll.secureHash}`}
              variant="dashboard"
              showShareButton={poll.status === 'live'}
            />
          ))}
        </div>
      </div>
    </div>
  );
} 