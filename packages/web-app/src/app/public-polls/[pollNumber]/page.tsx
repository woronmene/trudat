'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FiHome } from 'react-icons/fi';
import { useSession } from 'next-auth/react';
import PollDisplay from '@/components/polls/PollDisplay';
import VoteHeatmap from '@/components/votes/VoteHeatmap';
import { PrismaClient, PollStatus, PollVisibility, UserLevel, Poll } from '@prisma/client';
import type { Session } from 'next-auth';
import { cn } from '@/lib/utils';
import { useTheme } from '@/contexts/ThemeContext';

interface PollWithDetails {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  isAnonymous: boolean;
  user: {
    id: string;
    username: string;
    userLevel: string;
  };
  options: {
    id: string;
    text: string;
    color: string;
    votes: number;
    percentage: number;
  }[];
  totalVotes: number;
  totalComments: number;
  uniqueVoters: number;
  imageUrl?: string | null;
  youtubeUrl?: string | null;
}

interface TransformedPoll {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  isAnonymous: boolean;
  user: {
    id: string;
    name: string;
    username: string;
    image: string | null;
  };
  options: {
    id: string;
    text: string;
    votes: number;
  }[];
  totalVotes: number;
  totalComments: number;
  imageUrl?: string | null;
  youtubeUrl?: string | null;
  secureHash: string;
}

export default function PublicPollPage() {
  const { colors } = useTheme();
  const params = useParams();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // Type assertion to ensure we're using the correct session type
  const typedSession = session as Session & {
    user?: {
      userLevel: UserLevel;
    };
  };
  
  // Ensure userLevel is lowercase to match Prisma enum
  const userLevel = (typedSession?.user?.userLevel?.toLowerCase() as UserLevel) || 'bronze';
  
  const [poll, setPoll] = useState<PollWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  useEffect(() => {
    const fetchPoll = async () => {
      try {
        setLoading(true);
        const pollNumber = params.pollNumber as string;
        const response = await fetch(`/api/polls/${pollNumber}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch poll');
        }
        const data = await response.json();
        setPoll(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setPoll(null);
      } finally {
        setLoading(false);
      }
    };

    if (params.pollNumber) {
      fetchPoll();
    }
  }, [params.pollNumber]);

  const handleLike = () => {
    // Implement like functionality
  };

  const handleDislike = () => {
    // Implement dislike functionality
  };

  const handleSubscribe = () => {
    // Implement subscribe functionality
  };

  const handleShare = () => {
    // Implement share functionality
  };

  const handleQrCode = () => {
    // Implement QR code functionality
  };

  const handleTimeBar = () => {
    // Implement time bar functionality
  };

  const handleTrendAnalysis = () => {
    // Implement trend analysis functionality
  };

  const handleHeatMap = () => {
    setShowHeatmap(true);
  };

  const handleAdvancedAnalytics = () => {
    // Implement advanced analytics functionality
  };

  const handleDiscuss = () => {
    // Implement discuss functionality
  };

  const handleToggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading session...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading poll...</p>
        </div>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">{error || 'Poll not found'}</div>
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <span className="mr-2">��</span>
            <span>Go Home</span>
          </Link>
        </div>
      </div>
    );
  }

  // Transform the poll data to match the PollDisplay interface
  const transformedPoll: TransformedPoll = {
    id: poll.id,
    title: poll.title,
    description: poll.description,
    createdAt: poll.createdAt,
    isAnonymous: poll.isAnonymous,
    user: {
      id: poll.user.id,
      name: poll.user.username, // Using username as name since it's not provided
      username: poll.user.username,
      image: null
    },
    options: poll.options.map(option => ({
      id: option.id,
      text: option.text,
      votes: option.votes
    })),
    totalVotes: poll.totalVotes,
    totalComments: poll.totalComments,
    imageUrl: poll.imageUrl,
    youtubeUrl: poll.youtubeUrl,
    secureHash: params.pollNumber as string
  };

  return (
    <div className={cn(
      "min-h-screen bg-gray-100",
      isFullscreen && "fixed inset-0 z-50 bg-white"
    )}>
      <div className={cn(
        "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
        isFullscreen && "h-full flex flex-col"
      )}>
        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar - Suggested Polls */}
          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-8">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Suggested Polls</h2>
                <div className="space-y-4">
                  {/* Placeholder for suggested polls */}
                  <div className="animate-pulse">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="rounded-lg p-4 mb-4" style={{ backgroundColor: colors.background.tertiary }}>
                        <div className="h-4 rounded w-3/4 mb-2" style={{ backgroundColor: colors.background.input }}></div>
                        <div className="h-3 rounded w-1/2" style={{ backgroundColor: colors.background.input }}></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Poll Content */}
          <div className="lg:col-span-6">
            <div className={cn(
              "bg-white rounded-lg shadow-lg overflow-hidden",
              isFullscreen && "flex-1 flex flex-col"
            )}>
              <div className={cn(
                "p-6",
                isFullscreen && "flex-1 flex flex-col"
              )}>
                <h1 className="text-2xl font-bold text-gray-900 mb-4">{poll.title}</h1>
                {poll.description && (
                  <p className="text-gray-600 mb-6">{poll.description}</p>
                )}

                {/* Poll Display */}
                <div className={cn(
                  "mb-6",
                  isFullscreen && "flex-1"
                )}>
                  <PollDisplay
                    pollNumber={params.pollNumber as string}
                    userLevel={userLevel}
                    isLoggedIn={!!session}
                    isPollCreator={false}
                    selectedDate={selectedDate}
                    isShared={false}
                    initialPoll={transformedPoll}
                  />
                </div>

                {/* Comments Section */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Comments</h2>
                  <div className="space-y-4">
                    {/* Placeholder for comments */}
                    <div className="animate-pulse">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-gray-100 rounded-lg p-4 mb-4">
                          <div className="flex items-center mb-2">
                            <div className="h-8 w-8 bg-gray-300 rounded-full mr-3"></div>
                            <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                          </div>
                          <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - Related Content */}
          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-8">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Related Content</h2>
                <div className="space-y-4">
                  {/* Placeholder for related content */}
                  <div className="animate-pulse">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-gray-200 rounded-lg p-4 mb-4">
                        <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Heatmap Modal */}
        {showHeatmap && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl h-[80vh] relative">
              <button
                onClick={() => setShowHeatmap(false)}
                className="absolute top-4 right-4 z-10 p-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700"
              >
                ✕
              </button>
              <div className="h-full">
                <VoteHeatmap pollId={poll?.id || ''} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 