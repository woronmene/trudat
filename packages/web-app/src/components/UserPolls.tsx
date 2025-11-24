'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useUserLevel } from '@/contexts/UserLevelContext';
import Link from 'next/link';
import { PollCard } from '@/components/PollCard';

interface Poll {
  id: string;
  title: string;
  description?: string;
  status: 'draft' | 'live' | 'archived';
  createdAt: string;
  endDate: string | null;
  totalVotes: number;
  secureHash: string;
  isAnonymous: boolean;
  totalComments: number;
  qualityScore: number;
  _count?: {
    votes: number;
    totalVotes: number;
  };
  options: {
    id: string;
    text: string;
    voteCount: number;
    _count?: {
      votes: number;
    };
  }[];
  user: {
    username: string;
    image?: string;
  };
  userPollNumber: string;
}

const UserPolls: React.FC = () => {
  const { data: session } = useSession();
  const { userLevel, maxActivePolls, maxDraftPolls } = useUserLevel();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePollsCount, setActivePollsCount] = useState(0);
  const [draftPollsCount, setDraftPollsCount] = useState(0);

  useEffect(() => {
    const fetchPolls = async () => {
      if (!session?.user) return;

      try {
        const response = await fetch('/api/polls/user');
        if (response.ok) {
          const data = await response.json();
          if (Array.isArray(data)) {
            setPolls(data);
            
            // Count active and draft polls
            const activeCount = data.filter((poll: Poll) => poll.status === 'live').length;
            const draftCount = data.filter((poll: Poll) => poll.status === 'draft').length;
            
            setActivePollsCount(activeCount);
            setDraftPollsCount(draftCount);
            setError(null); // Clear any existing error
          } else {
            setPolls([]);
            setActivePollsCount(0);
            setDraftPollsCount(0);
            setError('Unexpected response format: not an array');
          }
        } else if (response.status === 404) {
          // If no polls found, set empty array and clear error
          setPolls([]);
          setError(null);
        } else {
          // Only set error for actual errors
          setError('Failed to fetch polls');
        }
      } catch (error) {
        console.error('Error fetching polls:', error);
        setError('An error occurred while fetching polls');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPolls();
  }, [session]);

  const handleActivate = async (pollNumber: string) => {
    try {
      const response = await fetch('/api/polls/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pollNumber }),
      });

      if (response.ok) {
        // Update polls state
        setPolls(polls.map(poll => 
          poll.userPollNumber === pollNumber ? { ...poll, status: 'live' } : poll
        ));
        setActivePollsCount(prev => prev + 1);
        setDraftPollsCount(prev => prev - 1);
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to activate poll');
      }
    } catch (error) {
      console.error('Error activating poll:', error);
      alert('An error occurred while activating the poll');
    }
  };

  const handleDeactivate = async (pollNumber: string) => {
    try {
      const response = await fetch('/api/polls/deactivate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pollNumber }),
      });

      if (response.ok) {
        // Update polls state
        setPolls(polls.map(poll => 
          poll.userPollNumber === pollNumber ? { ...poll, status: 'archived' } : poll
        ));
        setActivePollsCount(prev => prev - 1);
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to deactivate poll');
      }
    } catch (error) {
      console.error('Error deactivating poll:', error);
      alert('An error occurred while deactivating the poll');
    }
  };

  const handleEdit = (pollNumber: string) => {
    window.location.href = `/dashboard/polls/${pollNumber}/edit`;
  };

  const handleDelete = async (pollNumber: string) => {
    if (!confirm('Are you sure you want to delete this poll? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/polls/${pollNumber}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove poll from state
        const deletedPoll = polls.find(poll => poll.userPollNumber === pollNumber);
        if (deletedPoll) {
          if (deletedPoll.status === 'draft') {
            setDraftPollsCount(prev => prev - 1);
          } else if (deletedPoll.status === 'live') {
            setActivePollsCount(prev => prev - 1);
          }
        }
        setPolls(polls.filter(poll => poll.userPollNumber !== pollNumber));
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete poll');
      }
    } catch (error) {
      console.error('Error deleting poll:', error);
      alert('An error occurred while deleting the poll');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#8FAADC]"></div>
      </div>
    );
  }

  if (error && polls.length > 0) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
        <strong className="font-bold">Error!</strong>
        <span className="block sm:inline"> {error}</span>
      </div>
    );
  }

  return (
    <div className="bg-[#1F1F1F] rounded-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Your Polls</h2>
        <div className="text-sm text-gray-400">
          <span className="mr-4">Active: {activePollsCount}/{maxActivePolls}</span>
          <span>Draft: {draftPollsCount}/{maxDraftPolls}</span>
        </div>
      </div>

      {polls.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p>You don't have any polls yet.</p>
          <Link href="/dashboard/create-poll" className="text-[#8FAADC] hover:underline mt-2 inline-block">
            Create your first poll
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {polls.map((poll) => (
            <PollCard
              key={poll.id}
              poll={poll}
              showActions={true}
              onActivate={handleActivate}
              onDeactivate={handleDeactivate}
              onEdit={handleEdit}
              onDelete={handleDelete}
              variant="dashboard"
              href={`/dashboard/polls/${poll.userPollNumber}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserPolls; 