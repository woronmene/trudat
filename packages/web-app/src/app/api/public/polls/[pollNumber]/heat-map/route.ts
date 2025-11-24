import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    // Test if the route is accessible
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Validate user data
    if (!session.user.id || !session.user.userLevel) {
      return new NextResponse('Invalid user data', { status: 400 });
    }
    const { pollNumber } = await params;
    if (!pollNumber) {
      return new NextResponse('Poll number is required', { status: 400 });
    }

    // Test database connectivity
    try {
      await prisma.$connect();
    } catch (error) {
      console.error('Heatmap API: Database connection failed:', error);
      return new NextResponse('Database connection failed', { status: 500 });
    }

    // Check if poll exists
    try {
      const pollCount = await prisma.poll.count({
        where: {
          secureHash: pollNumber,
          status: 'live'
        }
      });
      if (pollCount === 0) {
        return new NextResponse('Poll not found', { status: 404 });
      }
    } catch (error) {
      console.error('Heatmap API: Error checking poll existence:', error);
      return new NextResponse('Error checking poll existence', { status: 500 });
    }

    // Find the poll with creator information
    let poll;
    try {
      poll = await prisma.poll.findFirst({
        where: {
          secureHash: pollNumber,
          status: 'live'
        },
        select: {
          id: true,
          title: true,
          secureHash: true,
          isAnonymous: true,
          user: {
            select: {
              id: true,
              email: true,
            },
          },
        }
      });
    } catch (error) {
      console.error('Heatmap API: Error finding poll:', error);
      console.error('Heatmap API: Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : 'No stack trace',
        pollNumber
      });
      return new NextResponse('Error finding poll', { status: 500 });
    }

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }
    // Check access permissions
    const isLoggedIn = !!session?.user;
    const isPollCreator = isLoggedIn && session.user.id === poll.user.id;
    const isAdmin = isLoggedIn && session.user.userLevel?.toUpperCase() === 'ADMIN';
    const isAnonymousPoll = poll.isAnonymous;
    const userLevel = isLoggedIn ? session.user.userLevel?.toUpperCase() : null;
    
    console.log('Heatmap API: Access check details', {
      isLoggedIn,
      isPollCreator,
      isAdmin,
      isAnonymousPoll,
      userLevel,
      sessionUserId: session.user.id,
      pollUserId: poll.user.id,
      sessionUserLevel: session.user.userLevel
    });
    
    // Check user level for heatmap access - handle both uppercase and lowercase
    if (!['SILVER', 'GOLD', 'PLATINUM'].includes(userLevel?.toUpperCase())) {
      return new NextResponse('Upgrade to Silver or higher to access heatmaps', { status: 403 });
    }

    // Access control:
    // 1. Poll creators can access their own polls (any level)
    // 2. Admins can access any poll
    // 3. Gold users can access their own polls (not anonymous polls)
    // 4. Platinum users can access their own polls AND anonymous polls (but not other creators' polls)
    const canAccessHeatmap = isLoggedIn && (
      isPollCreator || 
      isAdmin || 
      (isAnonymousPoll && userLevel?.toUpperCase() === 'PLATINUM')
    );
    
    // Only allow access if user meets the criteria
    if (!canAccessHeatmap) {
      if (isAnonymousPoll && userLevel?.toUpperCase() === 'GOLD') {
        return new NextResponse('Access denied. Gold members cannot access heatmaps for anonymous polls. Upgrade to Platinum for this feature.', { status: 403 });
      } else if (isAnonymousPoll && userLevel?.toUpperCase() !== 'PLATINUM') {
        return new NextResponse('Access denied. Heatmaps for anonymous polls are only available to Platinum users.', { status: 403 });
      } else if (!isPollCreator && !isAdmin) {
        return new NextResponse('Access denied. Heatmaps are only available to poll creators and administrators.', { status: 403 });
      } else {
        return new NextResponse('Access denied. Heatmaps are only available to poll creators and administrators.', { status: 403 });
      }
    }

    const { searchParams } = new URL(request.url);
    
    const batchSize = parseInt(searchParams.get('batchSize') || '500');
    const offset = parseInt(searchParams.get('offset') || '0');
    const fullLoad = searchParams.get('fullLoad') === 'true';
    const dateParam = searchParams.get('date');
    const endDateParam = searchParams.get('endDate');
    const zoom = parseInt(searchParams.get('zoom') || '4');
    const bounds = searchParams.get('bounds'); // lat,lng,lat,lng format
    // Use the actual poll number for queries
    const actualPollNumber = poll.secureHash;
    // Validate poll number
    if (!actualPollNumber || typeof actualPollNumber !== 'string') {
      console.error('Invalid poll number:', actualPollNumber);
      return new NextResponse('Invalid poll number', { status: 400 });
    }

    // Build date filter
    const dateFilter: any = {
      gte: new Date('1970-01-01T00:00:00.000Z'),
      lte: endDateParam ? new Date(endDateParam) : dateParam ? new Date(dateParam) : new Date()
    };
    // Get poll options for coloring and sentiment mapping
    let pollOptions;
    try {
      pollOptions = await prisma.option.findMany({
        where: {
          pollNumber: actualPollNumber
        },
        select: {
          id: true,
          text: true,
          color: true
        },
        orderBy: {
          createdAt: 'asc'
        }
      });
    } catch (error) {
      console.error('Error fetching poll options:', error);
      return new NextResponse('Error fetching poll options', { status: 500 });
    }
    // OPTIMIZATION 1: Use demographics data for unique voters count
    let totalUniqueVoters = 0;
    let demographicsFailed = false;
    try {
      const demographicsData = await prisma.pollDemographics.findMany({
        where: {
          pollNumber: actualPollNumber
        },
        select: {
          totalUniqueVoters: true
        }
      });
      totalUniqueVoters = demographicsData.reduce((sum, demo) => sum + demo.totalUniqueVoters, 0);
    } catch (error) {
      console.error('Error getting demographics data:', error);
      demographicsFailed = true;
      // Fallback: continue with totalUniqueVoters = 0, but do not return a 500 error
    }
    // OPTIMIZATION 2: Implement clustering for large datasets
    const clusterSize = zoom <= 4 ? 0.1 : zoom <= 8 ? 0.05 : 0.01; // Adjust clustering based on zoom
    
    // OPTIMIZATION 3: Use database aggregation with better indexing
    // Get votes with location data using optimized filtering
    let allVotes;
    try {
      allVotes = await prisma.vote.findMany({
        where: {
          pollNumber: actualPollNumber, // Use direct pollNumber for better indexing
          createdAt: dateFilter,
          // Filter out votes without location data at database level
          latitude: {
            not: null,
            not: 0
          },
          longitude: {
            not: null,
            not: 0
          }
        },
        select: {
          latitude: true,
          longitude: true,
          optionId: true,
          userId: true,
          createdAt: true
        },
        take: fullLoad ? undefined : Math.min(batchSize, 2000), // Increased limit for better performance
        skip: fullLoad ? 0 : offset,
        orderBy: {
          createdAt: 'desc'
        }
      });
    } catch (error) {
      console.error('Error fetching votes:', error);
      // Only return a 500 if both demographics and votes fail
      if (demographicsFailed) {
        return new NextResponse('Error fetching votes and demographics data', { status: 500 });
      } else {
        return new NextResponse('Error fetching votes', { status: 500 });
      }
    }
    // Additional client-side filtering for edge cases
    const votesWithLocation = allVotes.filter(vote => 
      !isNaN(vote.latitude) && 
      !isNaN(vote.longitude) &&
      vote.latitude !== 0 && 
      vote.longitude !== 0
    );
    // OPTIMIZATION 4: Optimized aggregation with better memory management
    const locationAggregates = new Map();
    
    // Process votes in chunks to avoid memory issues
    const chunkSize = 1000;
    for (let i = 0; i < votesWithLocation.length; i += chunkSize) {
      const chunk = votesWithLocation.slice(i, i + chunkSize);
      
      chunk.forEach(vote => {
        // Round coordinates for clustering
        const lat = Math.round(vote.latitude / clusterSize) * clusterSize;
        const lng = Math.round(vote.longitude / clusterSize) * clusterSize;
        const key = `${lat},${lng}`;
        
        if (!locationAggregates.has(key)) {
          locationAggregates.set(key, {
            lat,
            lng,
            totalVotes: 0,
            uniqueVoters: new Set(),
            optionCounts: {},
            sentimentScore: 0
          });
        }
        
        const aggregate = locationAggregates.get(key);
        aggregate.totalVotes++;
        aggregate.uniqueVoters.add(vote.userId);
        aggregate.optionCounts[vote.optionId] = (aggregate.optionCounts[vote.optionId] || 0) + 1;
      });
    }

    // Calculate sentiment scores based on option distribution
    const sentimentMap = {
      // Define sentiment weights for each option (example)
      // This should be configurable based on poll context
    };

    // Transform aggregated data to heatmap format
    const heatmapData = Array.from(locationAggregates.values()).map(aggregate => {
      const uniqueVoterCount = aggregate.uniqueVoters.size;
      
      // Find dominant option for coloring
      const dominantOptionId = Object.entries(aggregate.optionCounts)
        .sort(([,a], [,b]) => b - a)[0]?.[0];
      
      const dominantOption = pollOptions.find(opt => opt.id === dominantOptionId);
      
      // Calculate sentiment intensity (0-1 scale)
      const sentimentIntensity = Math.min(1, uniqueVoterCount / 100); // Normalize to 0-1
      
      return {
        lat: aggregate.lat,
        lng: aggregate.lng,
        intensity: sentimentIntensity,
        uniqueVoters: uniqueVoterCount,
        totalVotes: aggregate.totalVotes,
        dominantOption: dominantOption?.text || 'Unknown',
        dominantOptionId: dominantOptionId,
        dominantOptionColor: dominantOption?.color || '#3B82F6',
        optionDistribution: aggregate.optionCounts
      };
    });

    // OPTIMIZATION 5: Calculate progress based on unique voters
    const progress = fullLoad ? 100 : Math.min(100, (heatmapData.length * 100) / Math.max(1, totalUniqueVoters / 10));
    const hasMore = !fullLoad && heatmapData.length < (totalUniqueVoters / 10);

    const response = {
      heatMapData: heatmapData,
      options: pollOptions,
      totalUniqueVoters: totalUniqueVoters,
      totalVotes: votesWithLocation.length,
      progress: Math.round(progress),
      hasMoreData: hasMore,
      pollTitle: poll.title,
      clusterSize: clusterSize,
      zoom: zoom
    };

    console.log('Returning optimized heatmap data:', {
      locationsCount: heatmapData.length,
      uniqueVoters: totalUniqueVoters,
      progress: response.progress,
      hasMore: response.hasMoreData,
      clusterSize: clusterSize
    });

    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600', // Cache for 2 minutes, stale for 10 minutes
        'CDN-Cache-Control': 'public, max-age=120',
        'Vercel-CDN-Cache-Control': 'public, max-age=120'
      }
    });

  } catch (error) {
    console.error('Error fetching heat map data:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('Error message:', error instanceof Error ? error.message : 'No error message');
    console.error('Error name:', error instanceof Error ? error.name : 'No error name');
    
    // Log additional context
    console.error('Request context:', {
      pollNumber,
      session: !!session,
      userLevel: session?.user?.userLevel,
      userId: session?.user?.id
    });
    
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 