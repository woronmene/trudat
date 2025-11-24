import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user subscription level
    const user = await prisma.user.findUnique({
      where: { email: session.user?.email || '' },
      select: { userLevel: true }
    });

    const subscriptionLevel = user?.userLevel || 'bronze';

    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || 'week';
    const includeGeoData = searchParams.get('includeGeoData') === 'true';

    // Check if user has access to the requested time range
    if (subscriptionLevel === 'bronze' && (timeRange === 'year' || timeRange === 'month')) {
      return NextResponse.json({ 
        error: 'Upgrade required', 
        message: 'Please upgrade to at least silver tier to view analytics beyond one week.',
        upgradeRequired: true
      }, { status: 403 });
    }

    // Check if user has access to geo-mapped data
    if (includeGeoData && (subscriptionLevel === 'bronze' || subscriptionLevel === 'silver')) {
      return NextResponse.json({ 
        error: 'Upgrade required', 
        message: 'Please upgrade to gold tier to view geo-mapped analytics data.',
        upgradeRequired: true
      }, { status: 403 });
    }

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    switch (timeRange) {
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default: // week
        startDate.setDate(now.getDate() - 7);
    }

    // Fetch polls within date range
    const polls = await prisma.poll.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: now,
        },
      },
      include: {
        _count: {
          select: {
            votes: true,
          },
        },
        options: {
          include: {
            _count: {
              select: {
                votes: true,
              },
            },
          },
        },
      },
    });

    // Calculate statistics
    const totalPolls = polls.length;
    const totalVotes = polls.reduce((sum: number, poll: any) => sum + poll._count.votes, 0);
    const activeUsers = await prisma.user.count({
      where: {
        polls: {
          some: {
            createdAt: {
              gte: startDate,
              lte: now,
            },
          },
        },
      },
    });

    // Generate poll activity data
    const pollActivity = {
      labels: Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toLocaleDateString('en-US', { weekday: 'short' });
      }),
      datasets: [
        {
          label: 'Polls Created',
          data: Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            return polls.filter(
              (poll: any) =>
                poll.createdAt.toDateString() === date.toDateString()
            ).length;
          }),
          backgroundColor: '#8FAADC',
        },
      ],
    };

    // Generate category distribution data
    const categories = ['General', 'Politics', 'Entertainment', 'Sports', 'Technology'];
    const categoryDistribution = {
      labels: categories,
      datasets: [
        {
          data: categories.map((category) =>
            polls.filter((poll: any) => poll.category === category).length
          ),
          backgroundColor: [
            '#8FAADC',
            '#FF6B6B',
            '#4ECDC4',
            '#45B7D1',
            '#96CEB4',
          ],
        },
      ],
    };

    // Generate engagement trend data
    const engagementTrend = {
      labels: Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toLocaleDateString('en-US', { weekday: 'short' });
      }),
      datasets: [
        {
          label: 'Votes',
          data: Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            return polls
              .filter((poll: any) => poll.createdAt <= date)
              .reduce((sum: number, poll: any) => sum + poll._count.votes, 0);
          }),
          borderColor: '#8FAADC',
          tension: 0.4,
        },
      ],
    };

    // Generate geo-mapped data if requested and user has access
    let geoData = null;
    if (includeGeoData && subscriptionLevel === 'gold') {
      // This is a placeholder for actual geo-mapped data
      // In a real implementation, you would fetch actual location data from votes
      geoData = {
        type: 'FeatureCollection',
        features: [
          // Example feature
          {
            type: 'Feature',
            properties: {
              votes: 150,
              pollId: 'example-poll-id'
            },
            geometry: {
              type: 'Point',
              coordinates: [-122.4194, 37.7749] // San Francisco coordinates
            }
          }
        ]
      };
    }

    // Determine if ads should be shown (bronze users only)
    const showAds = subscriptionLevel === 'bronze';

    // Determine if sharing is allowed (gold users only)
    const canShare = subscriptionLevel === 'gold' || subscriptionLevel === 'platinum';

    return NextResponse.json({
      stats: {
        totalPolls,
        totalVotes,
        activeUsers,
        pollsCreated: totalPolls,
        votesCast: totalVotes,
      },
      pollActivity,
      categoryDistribution,
      engagementTrend,
      geoData,
      subscriptionInfo: {
        level: subscriptionLevel,
        showAds,
        canShare,
        timeRangeLimit: subscriptionLevel === 'bronze' ? 'week' : 'year',
        geoDataAccess: subscriptionLevel === 'gold' || subscriptionLevel === 'platinum' ? 'full' : 
                      (subscriptionLevel === 'silver') ? 'view' : 'none'
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
} 