'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { formatDistanceToNow } from 'date-fns';
import { useSession } from 'next-auth/react';
import { useCommentCharLimit } from '@/components/CommentCharLimitProvider';
import { useRouter } from 'next/navigation';
import BarChart from '@/components/charts/BarChart';
import { FiBarChart2, FiUser, FiHelpCircle, FiFlag, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { useTranslation } from '@/contexts/TranslationContext';
import { UserLevel, PollStatus } from '@prisma/client';
import TrendChart from '@/components/polls/TrendChart';
import HeatMap from '@/components/polls/HeatMap';
import AdvancedAnalytics from '@/components/polls/AdvancedAnalytics';
import UserPollsDisplay from '@/components/polls/UserPollsDisplay';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import PollDisplay from '@/components/polls/PollDisplay';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { toast } from 'react-hot-toast';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface Poll {
  id: string;
  title: string;
  description: string | null;
  userPollNumber: string;
  status: string;
  isAnonymous: boolean;
  user: {
    username: string;
    image: string | null;
    userLevel: UserLevel;
  };
  options: {
    id: string;
    text: string;
    color: string;
    votes: number;
  }[];
  totalVotes: number;
  uniqueVoterCount: number;
  totalComments: number;
  media?: {
    type: 'video' | 'image' | 'audio' | 'document';
    url: string;
  };
  secureHash?: string;
  createdAt: string;
  categories: string[];
  endDate?: string;
  _count?: {
    votes: number;
  };
}

interface Comment {
  id: string;
  text: string;
  user: {
    username: string;
    image: string | null;
  };
  createdAt: string;
  replies?: Comment[];
}

// SVG Icon Components
const TwitterIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/>
  </svg>
);

const LinkIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const BarChartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const LockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const GlobeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
);

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const LogInIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
    <polyline points="10 17 15 12 10 7"/>
    <line x1="15" y1="12" x2="3" y2="12"/>
  </svg>
);

const ThumbsUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/>
  </svg>
);

const ThumbsDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3"/>
  </svg>
);

const MessageSquareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const ShareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"/>
    <circle cx="6" cy="12" r="3"/>
    <circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
);

const PlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);

interface PollPageProps {
  params: Promise<{
    pollNumber: string;
  }>;
  searchParams: Promise<{
    date?: string;
  }>;
}

export default async function PublicPollPage({ params, searchParams }: PollPageProps) {
  const { pollNumber } = await params;
  const { date } = await searchParams;
  const session = await getServerSession(authOptions);
  
  // Parse and validate the date
  let selectedDate = new Date();
  if (date) {
    const parsedDate = new Date(date);
    if (!isNaN(parsedDate.getTime())) {
      selectedDate = parsedDate;
    }
  }
  
  const poll = await prisma.poll.findUnique({
    where: {
      secureHash: pollNumber,
      visibility: 'public',
      status: PollStatus.live,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          userLevel: true
        }
      },
      options: {
        include: {
          votes: true,
        },
      },
      _count: {
        select: {
          votes: true,
          comments: true,
        },
      },
        },
      });

  if (!poll) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#8FAADC] to-[#6B8AC4] flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-xl text-center max-w-md">
          <h1 className="text-3xl font-bold text-white mb-4">Poll Not Found</h1>
          <p className="text-white/80 mb-6">The poll you're looking for doesn't exist or has been removed.</p>
          <Link 
            href="/"
            className="inline-flex items-center px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
          >
            <HomeIcon className="w-5 h-5 mr-2" />
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const userLevel = session?.user?.level || 0;
  const isLoggedIn = !!session?.user;
  const isPollCreator = session?.user?.id === poll.userId;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#8FAADC] to-[#6B8AC4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-xl">
      <PollDisplay
                pollNumber={pollNumber}
                userLevel={userLevel}
                isLoggedIn={isLoggedIn}
                isPollCreator={isPollCreator}
                selectedDate={selectedDate}
                initialPoll={poll}
                isShared={true}
              />
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:w-80 space-y-6">
            {/* Poll Info Card */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-lg">
                    {poll.user.username.charAt(0).toUpperCase()}
                  </span>
                  </div>
                <div>
                  <h3 className="text-white font-medium">
                    {poll.user.username}
                  </h3>
                  <p className="text-white/60 text-sm">
                    {formatDistanceToNow(new Date(poll.createdAt))} ago
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center text-white/80">
                  <BarChartIcon className="w-5 h-5 mr-2" />
                  <span>{poll._count.votes} votes</span>
                </div>
                <div className="flex items-center text-white/80">
                  <MessageSquareIcon className="w-5 h-5 mr-2" />
                  <span>{poll._count.comments} comments</span>
                </div>
                {poll.endDate && (
                  <div className="flex items-center text-white/80">
                    <ClockIcon className="w-5 h-5 mr-2" />
                    <span>Ends {formatDistanceToNow(new Date(poll.endDate))}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-xl">
              <div className="space-y-3">
                {!isLoggedIn && (
                  <Link
                    href="/login"
                    className="flex items-center justify-center w-full px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                  >
                    <MessageSquareIcon className="w-5 h-5 mr-2" />
                    Sign in to comment
                  </Link>
                )}
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success('Link copied to clipboard!');
                  }}
                  className="flex items-center justify-center w-full px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                >
                  <ShareIcon className="w-5 h-5 mr-2" />
                  Share Poll
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 