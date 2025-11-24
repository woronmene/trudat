import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { 
  withErrorHandling, 
  validatePaginationParams, 
  paginatedResponse, 
  setCacheHeaders,
  ValidationError 
} from '@/lib/api-utils';

export const GET = withErrorHandling(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const { page, limit, skip } = validatePaginationParams(searchParams);
    // Get total count of live polls
    const total = await prisma.poll.count({
      where: {
        status: 'live'
      }
    });
    // Get polls without user relationship to avoid null user errors
    const polls = await prisma.poll.findMany({
      where: {
        status: 'live'
      },
      select: {
        id: true,
        secureHash: true,
        title: true,
        description: true,
        createdAt: true,
        endDate: true,
        isAnonymous: true,
        qualityScore: true,
        userId: true,
        status: true,
        options: {
          select: {
            id: true,
            text: true
          }
        }
      },
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc'
      }
    });
    // Transform the data with real counts and user info
    const transformedPolls = await Promise.all(polls.map(async (poll) => {
      // Handle string dates by converting them to proper Date objects
      let createdAt = poll.createdAt;
      let endDate = poll.endDate;
      
      if (typeof createdAt === 'string') {
        try {
          createdAt = new Date(createdAt);
        } catch (error) {
          createdAt = new Date();
        }
      }
      if (typeof endDate === 'string') {
        try {
          endDate = new Date(endDate);
        } catch (error) {
          endDate = null;
        }
      }

      // Get real vote counts
      let voteCount = 0;
      let uniqueVoters = 0;
      let commentCount = 0;
      try {
        const votes = await prisma.vote.findMany({
          where: {
            pollNumber: poll.secureHash
          },
          select: {
            userId: true,
            createdAt: true
          },
          orderBy: {
            createdAt: 'asc'
          }
        });
        const userLatestVotes = new Map();
        votes.forEach(vote => {
          const userId = vote.userId;
          if (!userLatestVotes.has(userId) || 
              vote.createdAt > userLatestVotes.get(userId).createdAt) {
            userLatestVotes.set(userId, vote);
          }
        });
        voteCount = votes.length;
        uniqueVoters = userLatestVotes.size;
        const commentCountResult = await prisma.comment.count({
          where: {
            pollNumber: poll.secureHash
          }
        });
        commentCount = commentCountResult;
      } catch (error) {
        console.warn(`Error fetching vote/comment counts for poll ${poll.secureHash}:`, error);
        // Keep default values of 0 if there's an error
      }

      const transformedOptions = poll.options.map(option => ({
        id: option.id,
        text: option.text,
        _count: {
          votes: 0 // We'll calculate this separately if needed
        }
      }));

      // Get user data separately with error handling
      let userData = {
        username: poll.isAnonymous ? 'Anonymous' : 'Unknown User',
        userLevel: 'bronze'
      };

      if (poll.userId && !poll.isAnonymous) {
        try {
          const user = await prisma.user.findUnique({
            where: { id: poll.userId },
            select: {
              username: true,
              userLevel: true
            }
          });
          if (user) {
            userData = {
              username: user.username,
              userLevel: user.userLevel
            };
          }
        } catch (error) {
          console.warn(`Error fetching user data for poll ${poll.secureHash}:`, error);
          // Keep fallback user data if there's an error
        }
      }

      return {
        id: poll.id,
        secureHash: poll.secureHash,
        title: poll.title,
        description: poll.description,
        createdAt: createdAt,
        endDate: endDate,
        isAnonymous: poll.isAnonymous,
        qualityScore: poll.qualityScore || 0,
        commentCount: commentCount,
        voteCount: voteCount,
        userId: poll.userId,
        user: userData,
        options: transformedOptions,
        uniqueVoters: uniqueVoters,
        status: poll.status
      };
    }));
  const response = paginatedResponse(transformedPolls, total, page, limit);
  return setCacheHeaders(response, 60); // Cache for 1 minute
}); 