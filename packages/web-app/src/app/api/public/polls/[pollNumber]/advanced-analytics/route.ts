import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { UserLevel } from '@prisma/client';
import { getAnalyticsAccess } from '@/lib/analytics-access';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    const resolvedParams = await params;
    const pollNumber = resolvedParams.pollNumber;
    
    // Get the poll with creator information using secureHash
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live'
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        options: true,
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Check access permissions
    const isLoggedIn = !!session?.user;
    const isPollCreator = isLoggedIn && session.user.id === poll.user.id;
    const isAdmin = isLoggedIn && session.user.userLevel === UserLevel.ADMIN;
    const isAnonymousPoll = poll.isAnonymous;
    const userLevel = isLoggedIn ? session.user.userLevel : null;
    
    // Implement correct analytics access rules based on official subscription documentation
    const userLevelLower = userLevel?.toLowerCase();
    const analyticsAccess = getAnalyticsAccess(userLevelLower || 'bronze');
    
    // Bronze users have no analytics access
    if (userLevelLower === 'bronze') {
      return new NextResponse('Analytics access requires Silver subscription or higher', { status: 403 });
    }
    
    // Silver users can only access their own polls (basic analytics only)
    if (userLevelLower === 'silver') {
      if (!isPollCreator) {
        return new NextResponse('Silver users can only access analytics of their own polls', { status: 403 });
      }
      // Silver users get basic analytics only, not advanced
      return new NextResponse('Advanced analytics require Gold subscription or higher', { status: 403 });
    }
    
    // Gold users can only access their own polls (full analytics)
    if (userLevelLower === 'gold' && !isPollCreator) {
      return new NextResponse('Gold users can only access analytics of their own polls', { status: 403 });
    }
    
    // Platinum users can access their own polls + any anonymous polls
    if (userLevelLower === 'platinum') {
      if (!isPollCreator && !isAnonymousPoll) {
        return new NextResponse('Platinum users can only access their own polls or anonymous polls', { status: 403 });
      }
    }
    
    // Admin override
    if (isAdmin) {
      // Admins can access any poll
    } else if (!isLoggedIn) {
      return new NextResponse('Please sign in to access advanced analytics', { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : new Date(0);
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : new Date();

    // Get all votes with user data
    const votes = await prisma.vote.findMany({
      where: {
        pollNumber: pollNumber,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            userLevel: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Group votes by user and get their latest vote (unique votes logic)
    const userLatestVotes = new Map<string, any>();
    
    votes.forEach(vote => {
      const userId = vote.userId;
      if (!userLatestVotes.has(userId) || 
          vote.createdAt > userLatestVotes.get(userId).createdAt) {
        userLatestVotes.set(userId, vote);
      }
    });

    // Get unique votes (latest vote per user)
    const uniqueVotes = Array.from(userLatestVotes.values());

    // Calculate user engagement metrics
    const uniqueUsers = new Set(uniqueVotes.map(vote => vote.userId));
    const userEngagement = {
      totalVotes: votes.length,
      uniqueVoters: uniqueUsers.size,
      averageVotesPerUser: uniqueUsers.size > 0 ? votes.length / uniqueUsers.size : 0,
    };

    // Calculate user level distribution from unique votes
    const levelDistribution = uniqueVotes.reduce((acc, vote) => {
      if (!vote.user) return acc;
      const level = vote.user.userLevel;
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate user retention
    const userRetention = Array.from(uniqueUsers).map(userId => {
      const userVotes = votes.filter(vote => vote.userId === userId);
      const firstVote = userVotes[0];
      const lastVote = userVotes[userVotes.length - 1];
      const daysActive = firstVote && lastVote
        ? Math.ceil((lastVote.createdAt.getTime() - firstVote.createdAt.getTime()) / (1000 * 60 * 60 * 24))
        : 0;
      return {
        userId,
        firstVote: firstVote?.createdAt,
        lastVote: lastVote?.createdAt,
        daysActive,
        totalVotes: userVotes.length,
      };
    });

    // Calculate voting patterns from unique votes
    const votingPatterns = {
      byHour: Array(24).fill(0),
      byDay: Array(7).fill(0),
      byMonth: Array(12).fill(0),
    };

    uniqueVotes.forEach(vote => {
      const date = new Date(vote.createdAt);
      votingPatterns.byHour[date.getHours()]++;
      votingPatterns.byDay[date.getDay()]++;
      votingPatterns.byMonth[date.getMonth()]++;
    });

    // Calculate option performance metrics from unique votes
    const optionPerformance = poll.options.map(option => {
      const optionVotes = uniqueVotes.filter(vote => vote.optionId === option.id);
      const totalUniqueVotes = uniqueVotes.length;
      const percentage = totalUniqueVotes > 0 ? (optionVotes.length / totalUniqueVotes) * 100 : 0;

      // Calculate vote velocity (votes per hour)
      const firstVote = optionVotes[0];
      const lastVote = optionVotes[optionVotes.length - 1];
      const hoursActive = firstVote && lastVote
        ? (lastVote.createdAt.getTime() - firstVote.createdAt.getTime()) / (1000 * 60 * 60)
        : 0;
      const voteVelocity = hoursActive > 0 ? optionVotes.length / hoursActive : 0;

      return {
        optionId: option.id,
        optionText: option.text,
        totalVotes: optionVotes.length,
        percentage,
        voteVelocity,
        firstVote: firstVote?.createdAt,
        lastVote: lastVote?.createdAt,
      };
    });

    // Calculate geographic distribution from unique votes
    const geographicDistribution = uniqueVotes.reduce((acc, vote) => {
      if (!vote.latitude || !vote.longitude) return acc;

      // Round coordinates to 1 decimal place for grouping
      const lat = Math.round(vote.latitude * 10) / 10;
      const lng = Math.round(vote.longitude * 10) / 10;
      const key = `${lat},${lng}`;

      if (!acc[key]) {
        acc[key] = {
          latitude: lat,
          longitude: lng,
          count: 0,
          options: {} as Record<string, number>,
        };
      }

      acc[key].count++;
      acc[key].options[vote.optionId] = (acc[key].options[vote.optionId] || 0) + 1;

      return acc;
    }, {} as Record<string, { latitude: number; longitude: number; count: number; options: Record<string, number> }>);

    return NextResponse.json({
      pollId: poll.id,
      startDate,
      endDate,
      userEngagement,
      levelDistribution,
      userRetention,
      votingPatterns,
      optionPerformance,
      geographicDistribution: Object.values(geographicDistribution),
      totalVotes: votes.length,
      totalUniqueVotes: uniqueVotes.length,
    });
  } catch (error) {
    console.error('Error fetching advanced poll analytics:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 