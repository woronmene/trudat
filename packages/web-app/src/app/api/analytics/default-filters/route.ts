import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const pollNumber = searchParams.get('pollNumber');
    if (pollNumber) {
      // Get specific poll's filter data
      const poll = await prisma.poll.findUnique({
        where: { secureHash: pollNumber },
        select: {
          id: true,
          secureHash: true,
          title: true,
          locationFilterType: true,
          locationFilterLocations: true,
          locationFilterIds: true,
          markers: true
        }
      });

      if (!poll) {
        return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
      }

      const filterData = {
        pollNumber: poll.secureHash,
        pollTitle: poll.title,
        locationFilterType: poll.locationFilterType || 'GLOBAL',
        locationFilterLocations: poll.locationFilterLocations || [],
        locationFilterIds: poll.locationFilterIds || [],
        markers: poll.markers || null,
        type: 'poll-specific'
      };

      console.log('✅ Returning poll-specific filter data:', {
        pollNumber: filterData.pollNumber,
        locationsCount: filterData.locationFilterLocations.length,
        idsCount: filterData.locationFilterIds.length,
        hasMarkers: !!filterData.markers
      });

      return NextResponse.json(filterData);

    } else {
      // Get global default filters from all polls
      const polls = await prisma.poll.findMany({
        where: {
          OR: [
            { locationFilterLocations: { isEmpty: false } },
            { locationFilterIds: { isEmpty: false } }
          ]
        },
        select: {
          id: true,
          secureHash: true,
          title: true,
          locationFilterType: true,
          locationFilterLocations: true,
          locationFilterIds: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 50 // Limit to recent 50 polls with filters
      });

      // Aggregate all unique locations
      const allLocations = new Set<string>();
      const allLocationIds = new Set<string>();

      polls.forEach(poll => {
        poll.locationFilterLocations.forEach(loc => allLocations.add(loc));
        poll.locationFilterIds.forEach(id => allLocationIds.add(id));
      });

      const globalFilterData = {
        type: 'global',
        pollsWithFilters: polls.length,
        uniqueLocations: Array.from(allLocations),
        uniqueLocationIds: Array.from(allLocationIds),
        recentPolls: polls.slice(0, 10).map(poll => ({
          pollNumber: poll.secureHash,
          title: poll.title,
          locationFilterType: poll.locationFilterType,
          locationsCount: poll.locationFilterLocations.length,
          idsCount: poll.locationFilterIds.length
        }))
      };

      console.log('✅ Returning global filter data:', {
        pollsWithFilters: globalFilterData.pollsWithFilters,
        uniqueLocationsCount: globalFilterData.uniqueLocations.length,
        uniqueIdsCount: globalFilterData.uniqueLocationIds.length
      });

      return NextResponse.json(globalFilterData);
    }

  } catch (error) {
    console.error('Error fetching default filters:', error);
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