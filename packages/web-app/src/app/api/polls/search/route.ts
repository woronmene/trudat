import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const skip = (page - 1) * limit;

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      );
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 1) {
      return NextResponse.json(
        { error: 'Query must be at least 1 character long' },
        { status: 400 }
      );
    }

    try {
      // Search in polls table - get basic poll data first
      const polls = await prisma.poll.findMany({
        where: {
          OR: [
            {
              title: {
                contains: trimmedQuery,
                mode: 'insensitive'
              }
            },
            {
              description: {
                contains: trimmedQuery,
                mode: 'insensitive'
              }
            }
          ],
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
              text: true,
              color: true
            }
          }
        },
        orderBy: [
          {
            voteCount: 'desc'
          },
          {
            createdAt: 'desc'
          }
        ],
        skip,
        take: limit
      });

      const total = await prisma.poll.count({
        where: {
          OR: [
            {
              title: {
                contains: trimmedQuery,
                mode: 'insensitive'
              }
            },
            {
              description: {
                contains: trimmedQuery,
                mode: 'insensitive'
              }
            }
          ],
          status: 'live'
        }
      });

      // Process polls to include calculated fields and handle anonymous polls
      const processedPolls = await Promise.all(polls.map(async (poll) => {
        // Get real vote counts
        let voteCount = 0;
        let uniqueVoters = 0;
        let commentCount = 0;

        try {
          // Get all votes for this poll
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

          // Calculate unique voters (latest vote per user)
          const userLatestVotes = new Map();
          votes.forEach(vote => {
            const userId = vote.userId;
            if (!userLatestVotes.has(userId) || 
                vote.createdAt > userLatestVotes.get(userId).createdAt) {
              userLatestVotes.set(userId, vote);
            }
          });

          voteCount = votes.length; // Total votes
          uniqueVoters = userLatestVotes.size; // Unique voters

          // Get comment count
          const commentCountResult = await prisma.comment.count({
            where: {
              pollNumber: poll.secureHash
            }
          });
          commentCount = commentCountResult;

        } catch (error) {
          console.error(`Error fetching counts for poll ${poll.secureHash}:`, error);
          // Keep default values of 0 if there's an error
        }

        // Try to get user data, with fallback if user doesn't exist
        let userData = {
          username: poll.isAnonymous ? 'Anonymous' : 'Unknown User',
          userLevel: 'bronze'
        };

        if (poll.userId) {
          try {
            const user = await prisma.user.findUnique({
              where: { id: poll.userId },
              select: { id: true, username: true, userLevel: true }
            });
            
            if (user) {
              userData = {
                username: poll.isAnonymous ? 'Anonymous' : user.username,
                userLevel: user.userLevel
              };
            }
          } catch (error) {
            console.error(`Error fetching user ${poll.userId} for poll ${poll.secureHash}:`, error);
            // Keep fallback user data
          }
        }

        // Use the stored quality score from the database
        const qualityScore = poll.qualityScore || 0;

        return {
          ...poll,
          qualityScore,
          user: userData,
          options: poll.options.map(option => ({
            id: option.id,
            text: option.text,
            color: option.color || '#4F46E5',
            voteCount: 0 // We'll calculate this separately if needed
          })),
          voteCount: voteCount,
          uniqueVoters: uniqueVoters,
          commentCount: commentCount,
          status: poll.status // Include status for ended badge
        };
      }));

      return NextResponse.json({
        polls: processedPolls,
        total,
        query: trimmedQuery
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      throw dbError;
    }
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Failed to perform search', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
