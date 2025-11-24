'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { FiEdit2, FiPlay, FiPieChart, FiDownload } from 'react-icons/fi';
import { Poll, Comment } from '@/types';
import ChartWrapper from '@/components/charts/ChartWrapper';
import { CommentSection } from '@/components/comments/CommentSection';
import { QRCodeComponent } from '@/components/QRCode';
import { PollStatus } from "@prisma/client";

export default function DashboardPollPage() {
  const { pollNumber } = useParams();
  const router = useRouter();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPoll = async () => {
      try {
        const response = await fetch(`/api/polls/${pollNumber}`);
        if (!response.ok) {
          const errorData = await response.json();
          console.error('API Error response:', errorData);
          throw new Error('Failed to fetch poll');
        }
        const data = await response.json();
        setPoll(data);
      } catch (err) {
        console.error('Error in fetchPoll:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    const fetchComments = async () => {
      try {
        const response = await fetch(`/api/polls/${pollNumber}/comments`);
        if (!response.ok) {
          throw new Error('Failed to fetch comments');
        }
        const data = await response.json();
        setComments(data);
      } catch (err) {
        console.error('Error fetching comments:', err);
      }
    };

    if (pollNumber) {
      fetchPoll();
      fetchComments();
    }
  }, [pollNumber]);

  const handleMakeLive = async () => {
    try {
      const response = await fetch(`/api/polls/${pollNumber}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: PollStatus.live }),
      });

      if (!response.ok) throw new Error('Failed to update status');
      fetchPoll();
    } catch (err) {
      setError('Failed to make poll live');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#8FAADC] to-[#6B8AC4] p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#8FAADC] to-[#6B8AC4] p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
            {error || 'Poll not found'}
          </div>
        </div>
      </div>
    );
  }

  const totalVotes = poll._count?.votes || 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h1 className="text-2xl font-bold mb-4">{poll.title}</h1>
        <p className="text-gray-600 mb-6">{poll.description}</p>
        
        <div className="mb-8">
          <ChartWrapper 
            data={{
              labels: poll.options.map(option => option.text),
              data: poll.options.map(option => option.votes),
              backgroundColor: poll.options.map(option => option.color),
              borderColor: poll.options.map(option => option.color),
              totalVotes: totalVotes,
              optionsCount: poll.options.length
            }}
            totalVotes={totalVotes}
            isFullscreen={false}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-xl font-semibold mb-4">Comments</h2>
            {poll.secureHash && (
              <CommentSection
                pollNumber={poll.secureHash}
                comments={comments}
                onCommentAdded={(newComment) => {
                  setComments([newComment, ...comments]);
                }}
              />
            )}
          </div>

          <div className="flex flex-col items-center justify-center">
            <h2 className="text-xl font-semibold mb-4">Scan to Vote</h2>
            <QRCodeComponent pollNumber={poll.userPollNumber} />
            <p className="mt-4 text-gray-600 text-center">
              Scan this QR code with your mobile device to vote on this poll
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 