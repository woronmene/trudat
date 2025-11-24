import React from 'react';
import { notFound } from 'next/navigation';
import { UserLevel, Option, Poll } from '@prisma/client';
import { getSafeServerSession } from '@/lib/safe-session';
import { cn } from '@/lib/utils';
import Sidebar from '@/components/polls/PollNavigation';
import AsyncSelect from 'react-select/async';
import PollPageClient from './PollPageClient';
import { prisma } from '@/lib/prisma';
import { getUniqueVotesApiUrl } from '@/lib/api-utils';

interface PageProps {
  params: Promise<{ pollNumber: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

interface SessionUser {
  id: string;
  email: string;
  username: string;
  phoneNumber: string;
  age: number;
  gender: string;
  ethnicity?: string | null;
  location?: string | null;
  userLevel: UserLevel;
  emailVerified: Date | null;
  phoneVerified: boolean;
  canVote: boolean;
  isAdmin: boolean;
  joinedViaForum: boolean;
}

interface OptionWithVotes extends Option {
  _count: {
    votes: number;
  };
}

interface PollWithDetails extends Poll {
  options: OptionWithVotes[];
  _count: {
    votes: number;
    comments: number;
  };
  user: {
    id: string;
    username: string;
    userLevel: UserLevel;
  };
}

export default async function PollPage({ params, searchParams }: PageProps) {
  const { pollNumber } = await params;
  const { date } = await searchParams;

  // 1. Get session safely
  const session = await getSafeServerSession();
  const sessionUser = session?.user;

  // 2. Find poll by secureHash with vote counts and location filter
  const poll = await prisma.poll.findFirst({
    where: {
      secureHash: pollNumber,
    },
    select: {
      id: true,
      title: true,
      description: true,
      createdAt: true,
      isAnonymous: true,
      status: true,
      secureHash: true,
      qualityScore: true,
      voteCount: true,
      uniqueVoterCount: true,
      commentCount: true,
      imageUrl: true,
      youtubeUrl: true,
      userId: true,
      user: {
        select: {
          id: true,
          username: true,
          userLevel: true
        }
      },
      options: {
        select: {
          id: true,
          text: true,
          color: true,
        },
        orderBy: {
          createdAt: 'asc'
        }
      },
      markers: true, // Include cached historical markers
      defaultFilter: true, // Include default filter
      availableFilters: true, // Include available filters
    },
  });

  if (!poll) {
    notFound();
  }

  // Handle user data with proper fallback
  const pollWithUser = {
    ...poll,
    user: {
      id: poll.userId || 'unknown',
      username: poll.isAnonymous ? 'Anonymous' : (poll.user?.username || 'Unknown User'),
      userLevel: (poll.user?.userLevel || 'bronze') as UserLevel
    }
  };

  // Check if this poll has location filtering
  const pollWithLocationFilter = await prisma.poll.findFirst({
    where: {
      secureHash: pollNumber,
    },
    select: {
      locationFilterType: true,
      locationFilterLocations: true,
    },
  });

  // Debug logging moved below for consistency

  let allVotes: any[] = [];
  let uniqueVotes: any[] = [];
  let uniqueVoteCountMap = new Map<string, number>();

  // Use database values directly since they are now correctly filtered
  let apiTotalVotes = pollWithUser.voteCount || 0;
  let apiUniqueVoters = pollWithUser.uniqueVoterCount || 0;

  // If no location filter or API fetch failed, use local calculation
  if (uniqueVoteCountMap.size === 0) {
    try {
      // Use findMany with error handling for malformed ObjectIds
      let votesResult = await prisma.vote.findMany({
        where: {
          pollNumber: pollNumber,
        },
        select: {
          id: true,
          userId: true,
          optionId: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      // Add user info for compatibility (no longer hardcoded)
      votesResult = await Promise.all(votesResult.map(async vote => {
        let username = 'Unknown';
        if (vote.userId) {
          try {
            const user = await prisma.user.findUnique({
              where: { id: vote.userId },
              select: { username: true }
            });
            if (user) {
              username = user.username;
            }
          } catch (error) {
            // Handle error silently in production
          }
        }
        
        return {
          ...vote,
          user: {
            id: vote.userId,
            username
          }
        };
      }));

      allVotes = votesResult;

      // Filter out votes with optionIds that don't exist in the poll's options
      const validOptionIds = new Set(pollWithUser.options.map(opt => opt.id));
      const validVotes = allVotes.filter(vote => validOptionIds.has(vote.optionId));

      // Group votes by user and get their latest vote (unique votes logic)
      const userLatestVotes = new Map<string, any>();
      
      validVotes.forEach(vote => {
        const userId = vote.userId;
        if (!userLatestVotes.has(userId) || 
            vote.createdAt > userLatestVotes.get(userId).createdAt) {
          userLatestVotes.set(userId, vote);
        }
      });

      // Get unique votes (latest vote per user)
      uniqueVotes = Array.from(userLatestVotes.values());

      // Count votes per option
      const voteCountMap = new Map<string, number>();
      uniqueVotes.forEach(vote => {
        const optionId = vote.optionId;
        voteCountMap.set(optionId, (voteCountMap.get(optionId) || 0) + 1);
      });

      // Calculate unique vote counts for each option
      const optionVotes = await Promise.all(
        pollWithUser.options.map(async (option) => {
          const uniqueVotes = await prisma.vote.findMany({
            where: {
              pollNumber: pollWithUser.secureHash,
              optionId: option.id
            },
            select: {
              userId: true,
              createdAt: true
            },
            orderBy: {
              createdAt: 'asc'
            }
          });

          // Calculate unique voters (latest vote per user)
          const userLatestVotes = new Map();
          uniqueVotes.forEach(vote => {
            const userId = vote.userId;
            if (!userLatestVotes.has(userId) || 
                vote.createdAt > userLatestVotes.get(userId).createdAt) {
              userLatestVotes.set(userId, vote);
            }
          });

          return {
            optionId: option.id,
            uniqueVoteCount: userLatestVotes.size
          };
        })
      );

      // Create a map for easy lookup
      uniqueVoteCountMap = new Map(
        optionVotes.map(vote => [vote.optionId, vote.uniqueVoteCount])
      );

    } catch (error) {
      // Fallback to using poll's existing vote counts (without location filter)
      uniqueVoteCountMap = new Map(
        pollWithUser.options.map(option => [option.id, option._count?.votes || 0])
      );
      uniqueVotes = [];
    }
  }

  // 3. Check access permissions
  const canAccessPoll = pollWithUser.status === 'live' || 
                       pollWithUser.status === 'ended' || 
                       (pollWithUser.status === 'draft' && 
                        (pollWithUser.userId === sessionUser?.id || sessionUser?.userLevel === UserLevel.PLATINUM));

  if (!canAccessPoll) {
    notFound();
  }

  // 4. Get initial comments
  let initialComments = [];
  try {
    // Fetch top-level comments
    const commentsResult = await prisma.comment.findMany({
      where: { 
        pollNumber: pollNumber,
        parentId: null // Only get top-level comments initially
      },
      select: {
        id: true,
        content: true,
        createdAt: true,
        userId: true,
        parentId: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // For each top-level comment, fetch its direct replies (level 2)
    initialComments = await Promise.all(commentsResult.map(async comment => {
      // Get user data for the comment
      let commentUser = { id: comment.userId, username: 'Unknown User' };
      if (comment.userId) {
        try {
          const user = await prisma.user.findUnique({
            where: { id: comment.userId },
            select: { id: true, username: true }
          });
          if (user) {
            commentUser = { id: user.id, username: user.username };
          }
          } catch (error) {
            // Handle error silently in production
          }
      }

      const repliesResult = await prisma.comment.findMany({
        where: {
          pollNumber: pollNumber,
          parentId: comment.id
        },
        select: {
          id: true,
          content: true,
          createdAt: true,
          userId: true,
          parentId: true,
        },
        orderBy: { createdAt: 'asc' },
      });
      
      // For each reply (level 2), fetch its direct replies (level 3)
      const repliesWithNested = await Promise.all(repliesResult.map(async reply => {
        // Get user data for the reply
        let replyUser = { id: reply.userId, username: 'Unknown User' };
        if (reply.userId) {
          try {
            const user = await prisma.user.findUnique({
              where: { id: reply.userId },
              select: { id: true, username: true }
            });
            if (user) {
              replyUser = { id: user.id, username: user.username };
            }
          } catch (error) {
            // Handle error silently in production
          }
        }

        const nestedReplies = await prisma.comment.findMany({
          where: {
            pollNumber: pollNumber,
            parentId: reply.id
          },
          select: {
            id: true,
            content: true,
            createdAt: true,
            userId: true,
            parentId: true,
          },
          orderBy: { createdAt: 'asc' },
        });
        
        return {
          ...reply,
          user: replyUser,
          replies: await Promise.all(nestedReplies.map(async nested => {
            // Get user data for nested reply
            let nestedUser = { id: nested.userId, username: 'Unknown User' };
            if (nested.userId) {
              try {
                const user = await prisma.user.findUnique({
                  where: { id: nested.userId },
                  select: { id: true, username: true }
                });
                if (user) {
                  nestedUser = { id: user.id, username: user.username };
                }
              } catch (error) {
                // Handle error silently in production
              }
            }
            
            return {
              ...nested,
              user: nestedUser,
              replies: [] // No further nesting
            };
          }))
        };
      }));
      
      return {
        ...comment,
        user: commentUser,
        replies: repliesWithNested
      };
    }));
  } catch (error) {
    // If there's an error fetching comments, return empty array
    initialComments = [];
  }

  // 5. Determine user level
  const userLevel = sessionUser?.userLevel || 'bronze';
  const isLoggedIn = !!sessionUser;
  const isPollCreator = sessionUser?.id === pollWithUser.user.id;

  // UserLevel middleware for SSR/SSG: align with API rules
  // - Filter milestones by days FROM POLL CREATION (not from today)
  // - Limit number of milestones by user level
  function filterMarkersByUserLevelSSR(markers, userLevel) {
    if (!markers) return markers;
    const accessLimits = {
      bronze: { maxDaysBack: 7, maxKeyDates: 1 },
      silver: { maxDaysBack: 30, maxKeyDates: 5 },
      gold: { maxDaysBack: 90, maxKeyDates: 15 },
      platinum: { maxDaysBack: 365, maxKeyDates: 50 }
    };
    const level = typeof userLevel === 'string' ? userLevel.toLowerCase() : 'bronze';
    const { maxDaysBack, maxKeyDates } = accessLimits[level] || accessLimits['bronze'];
    if (markers && typeof markers === 'object' && markers[pollWithUser.defaultFilter] && Array.isArray(markers[pollWithUser.defaultFilter].milestones)) {
      const pollCreationDate = new Date(pollWithUser.createdAt);
      // Filter markers to those within maxDaysBack FROM poll creation
      let filtered = markers[pollWithUser.defaultFilter].milestones.filter(marker => {
        const markerDate = new Date(marker.date);
        const daysFromCreation = Math.ceil((markerDate.getTime() - pollCreationDate.getTime()) / (1000 * 60 * 60 * 24));
        return daysFromCreation >= 0 && daysFromCreation <= maxDaysBack;
      });
      // Limit by maxKeyDates
      filtered = filtered.slice(0, maxKeyDates);
      return {
        ...markers,
        [pollWithUser.defaultFilter]: {
          ...markers[pollWithUser.defaultFilter],
          milestones: filtered
        }
      };
    }
    return markers;
  }

  // 6. Transform poll data for client
  // Calculate totalVotes and uniqueVoters for the poll
  const totalVotes = apiTotalVotes || allVotes.length || 0;
  const uniqueVoters = apiUniqueVoters || uniqueVotes.length || 0;

  // Build pollData for client, ensuring totalVotes and uniqueVoters are set
  const pollData = {
    ...pollWithUser,
    totalVotes, // This now uses filtered values if available (apiTotalVotes)
    uniqueVoters, // This now uses filtered values if available (apiUniqueVoters)
    // Include cached markers for TimeBar optimization (if available)
    markers: filterMarkersByUserLevelSSR(pollWithUser.markers || null, userLevel),
    // Include default filter and available filters
    defaultFilter: pollWithUser.defaultFilter || 'glo_bal',
    availableFilters: pollWithUser.availableFilters || ['glo_bal'],
    // Include location filter information in server-rendered data        
    locationFilter: pollWithLocationFilter && pollWithLocationFilter.locationFilterType && pollWithLocationFilter.locationFilterType !== 'GLOBAL' && pollWithLocationFilter.locationFilterLocations && pollWithLocationFilter.locationFilterLocations.length > 0 ? {
      isActive: true,
      type: pollWithLocationFilter.locationFilterType,
      locations: pollWithLocationFilter.locationFilterLocations
    } : null,
  };


  // Transform comments data for client
  const commentsData = initialComments.map(comment => ({
    id: comment.id,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.createdAt.toISOString(), // Use createdAt as fallback
    userId: comment.userId,
    pollNumber: pollNumber, // Use the current poll number
    parentId: comment.parentId || undefined,
    user: {
      id: comment.user.id,
      username: comment.user.username,
    },
    replies: comment.replies.map(reply => ({
      id: reply.id,
      content: reply.content,
      createdAt: reply.createdAt.toISOString(),
      updatedAt: reply.createdAt.toISOString(),
      userId: reply.userId,
      pollNumber: pollNumber,
      parentId: reply.parentId || undefined,
      user: {
        id: reply.user.id,
        username: reply.user.username,
      },
      replies: reply.replies.map(nested => ({
        id: nested.id,
        content: nested.content,
        createdAt: nested.createdAt.toISOString(),
        updatedAt: nested.createdAt.toISOString(),
        userId: nested.userId,
        pollNumber: pollNumber,
        parentId: nested.parentId || undefined,
        user: {
          id: nested.user.id,
          username: nested.user.username,
        },
        replies: [] // No further nesting
      }))
    }))
  }));

  // 7. Parse selected date
  const selectedDate = date ? new Date(date as string) : new Date();

  // 8. Determine if this is a shared view
  const isShared = !!date;

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="flex-1">
            <div className="rounded-2xl p-3 shadow-lg hover:shadow-2xl transition-shadow duration-300" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--ui-border)', borderWidth: '1px' }}>
              <PollPageClient
                pollNumber={pollNumber}
                userLevel={userLevel as 'bronze' | 'silver' | 'gold' | 'platinum'}
                isLoggedIn={isLoggedIn}
                isPollCreator={isPollCreator}
                selectedDate={selectedDate}
                isShared={isShared}
                poll={pollData}
                initialComments={commentsData}
              />
            </div>
          </div>
          {/* Sidebar */}
          <div className="lg:w-96 space-y-6">
            <div className="rounded-2xl p-3 shadow-lg hover:shadow-2xl transition-shadow duration-300" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--ui-border)', borderWidth: '1px' }}>
              <Sidebar currentPollId={poll.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}