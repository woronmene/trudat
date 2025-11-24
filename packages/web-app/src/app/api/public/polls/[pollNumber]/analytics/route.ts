import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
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
    const isAdmin = isLoggedIn && session.user.role === 'admin';
    const isAnonymousPoll = poll.isAnonymous;
    const userLevel = isLoggedIn ? session.user.userLevel : null;
    
    // Debug logging for access control
    console.log('Analytics access check:', {
      isLoggedIn,
      isPollCreator,
      isAdmin,
      isAnonymousPoll,
      userLevel,
      sessionUserId: session?.user?.id,
      pollUserId: poll.user.id,
      sessionUserRole: session?.user?.role,
      sessionUserLevel: session?.user?.userLevel
    });
    
    // Implement correct analytics access rules based on official subscription documentation
    const userLevelLower = userLevel?.toLowerCase();
    const analyticsAccess = getAnalyticsAccess(userLevelLower || 'bronze');
    
    // Check if user can access Advanced Analytics
    if (!analyticsAccess.advanced) {
      return new NextResponse('Advanced Analytics access requires Gold subscription or higher', { status: 403 });
    }
    
    // Check poll access rules
    if (!isPollCreator && !isAdmin) {
      if (isAnonymousPoll) {
        // Anonymous polls: only Platinum users can access
        if (!analyticsAccess.thirdParty) {
          return new NextResponse('3rd party anonymous poll access requires Platinum subscription', { status: 403 });
        }
      } else {
        // Regular polls: only creators can access
        return new NextResponse('You can only access analytics of your own polls', { status: 403 });
      }
    }
    
    // Admin override
    if (isAdmin) {
      // Admins can access any poll
    } else if (!isLoggedIn) {
      return new NextResponse('Please sign in to access analytics', { status: 401 });
    }
    
    console.log('Access decision:', {
      isLoggedIn,
      isPollCreator,
      isAdmin,
      isAnonymousPoll,
      userLevel: userLevelLower,
      hasAccess: true
    });

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : new Date(0);
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : new Date();

    // Get all votes within the time range
    const allVotes = await prisma.vote.findMany({
      where: {
        pollNumber: pollNumber,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        userId: true,
        optionId: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group votes by user and get their latest vote (unique votes logic)
    const userLatestVotes = new Map<string, any>();
    
    allVotes.forEach(vote => {
      const userId = vote.userId;
      if (!userLatestVotes.has(userId) || 
          vote.createdAt > userLatestVotes.get(userId).createdAt) {
        userLatestVotes.set(userId, vote);
      }
    });

    // Get unique votes (latest vote per user)
    const uniqueVotes = Array.from(userLatestVotes.values());

    // Calculate vote counts for each option from unique votes
    const optionStats = poll.options.map(option => {
      const votes = uniqueVotes.filter(vote => vote.optionId === option.id).length;
      return {
        id: option.id,
        text: option.text,
        votes,
      };
    });

    // Get total unique votes in the time range
    const totalUniqueVotes = uniqueVotes.length;

    // Calculate percentages
    const optionsWithPercentages = optionStats.map(option => ({
      ...option,
      percentage: totalUniqueVotes > 0 ? (option.votes / totalUniqueVotes) * 100 : 0,
    }));

    // Get vote distribution over time from unique votes
    const timeDistributionMap = new Map<string, number>();
    uniqueVotes.forEach(vote => {
      const date = vote.createdAt.toISOString().split('T')[0];
      timeDistributionMap.set(date, (timeDistributionMap.get(date) || 0) + 1);
    });

    const timeDistribution = Array.from(timeDistributionMap.entries())
      .map(([date, count]) => ({
        timestamp: new Date(date),
        count,
      }))
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    // Count unique voters
    const uniqueVoterCount = uniqueVotes.length;

    const response = {
      pollId: poll.id,
      totalVotes: allVotes.length, // Total votes for reference
      totalUniqueVotes, // Unique votes for display
      options: optionsWithPercentages,
      timeDistribution,
      uniqueVoters: uniqueVoterCount,
      startDate,
      endDate,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching poll analytics:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 