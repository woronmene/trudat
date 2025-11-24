import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { getAnalyticsAccess } from '@/lib/analytics-access';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    const { pollNumber } = await params;
    const { searchParams } = new URL(request.url);
    
    // Get filter parameters
    const locationFilter = searchParams.get('locationFilter');
    const filterMode = (searchParams.get('filterMode') || 'include') as 'include' | 'exclude';
    const dateParam = searchParams.get('date');
    
    // Parse date (default to today if not provided)
    const targetDate = dateParam ? new Date(dateParam) : new Date();
    
    console.log('🔍 TimeBar analytics request:', {
      pollNumber,
      locationFilter,
      filterMode,
      targetDate: targetDate.toISOString()
    });

    // Get the poll using secureHash with location filter data
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        secureHash: true,
        title: true,
        isAnonymous: true,
        locationFilterType: true,
        locationFilterLocations: true, // Include location filter arrays
        locationFilterIds: true,
        options: {
          select: {
            id: true,
            text: true,
            color: true
          }
        },
        user: {
          select: {
            id: true,
            email: true,
          }
        }
      }
    });

    console.log('🔍 Poll location filter data:', {
      pollNumber: poll?.secureHash,
      locationFilterType: poll?.locationFilterType,
      locationFilterLocations: poll?.locationFilterLocations,
      locationFilterIds: poll?.locationFilterIds,
      hasLocationFilter: !!(poll?.locationFilterLocations?.length || poll?.locationFilterIds?.length)
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check access permissions based on official subscription rules
    const isLoggedIn = !!session?.user;
    const isPollCreator = isLoggedIn && session.user.id === poll.user.id;
    const isAdmin = isLoggedIn && session.user.role === 'admin';
    const isAnonymousPoll = poll.isAnonymous;
    const userLevel = isLoggedIn ? session.user.userLevel?.toLowerCase() : null;
    
    // Bronze users have no analytics access
    if (userLevel === 'bronze') {
      return NextResponse.json(
        { error: 'Analytics access requires Silver subscription or higher' },
        { status: 403 }
      );
    }
    
    // Silver and Gold users can only access their own polls
    if ((userLevel === 'silver' || userLevel === 'gold') && !isPollCreator) {
      return NextResponse.json(
        { error: `${userLevel === 'silver' ? 'Silver' : 'Gold'} users can only access analytics of their own polls` },
        { status: 403 }
      );
    }
    
    // Platinum users can access their own polls + any anonymous polls
    if (userLevel === 'platinum') {
      if (!isPollCreator && !isAnonymousPoll) {
        return NextResponse.json(
          { error: 'Platinum users can only access their own polls or anonymous polls' },
          { status: 403 }
        );
      }
    }
    
    // Admin override
    if (isAdmin) {
      // Admins can access any poll
    } else if (!isLoggedIn) {
      return NextResponse.json({ error: 'Please sign in to access analytics' }, { status: 401 });
    }

    // Build the where clause for votes
    const whereClause: any = {
      pollNumber: pollNumber, // This is the secureHash
      createdAt: {
        lte: targetDate
      }
    };

    // Add location filtering if specified
    if (locationFilter && locationFilter !== 'global') {
      const locationCondition = {
        location: {
          OR: [
            { country: { contains: locationFilter, mode: 'insensitive' } },
            { city: { contains: locationFilter, mode: 'insensitive' } },
            { state: { contains: locationFilter, mode: 'insensitive' } },
            { region: { contains: locationFilter, mode: 'insensitive' } }
          ]
        }
      };

      if (filterMode === 'include') {
        whereClause.AND = whereClause.AND || [];
        whereClause.AND.push(locationCondition);
      } else if (filterMode === 'exclude') {
        whereClause.NOT = whereClause.NOT || [];
        if (Array.isArray(whereClause.NOT)) {
          whereClause.NOT.push(locationCondition);
        } else {
          whereClause.NOT = [whereClause.NOT, locationCondition];
        }
      }

      console.log('📍 Applied location filter:', {
        filter: locationFilter,
        mode: filterMode,
        whereClause: JSON.stringify(whereClause, null, 2)
      });
    }

    // Simple response with just poll data
    const analytics = {
      pollId: poll.id,
      pollNumber: poll.secureHash,
      title: poll.title,
      targetDate: targetDate.toISOString(),
      totalVotes: 0,
      totalUniqueVotes: 0,
      sentimentChanges: 0,
      options: poll.options || [],
      optionBreakdown: poll.options || [],
      ageBreakdown: {},
      genderBreakdown: {},
      topCountries: [],
      locationIndexes: [],
      locationFilter: locationFilter || undefined,
      filterMode,
      date: targetDate.toISOString(),
      fromCache: false
    };
    return NextResponse.json(analytics);
  } catch (error) {
    console.error('Error fetching TimeBar analytics:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 