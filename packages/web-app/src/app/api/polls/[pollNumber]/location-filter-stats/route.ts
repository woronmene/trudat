import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { passesLocationFilter } from '@/lib/utils/locationFilter';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber } = await params;

    // Get the poll
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        userId: session.user.id // Only poll creator can see stats
      },
      select: {
        id: true,
        title: true,
        locationFilterType: true,
        locationFilterLocations: true,
        options: {
          select: {
            id: true,
            text: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get all votes for this poll
    const allVotes = await prisma.vote.findMany({
      where: {
        optionId: { in: poll.options.map(opt => opt.id) }
      },
      select: {
        optionId: true,
        latitude: true,
        longitude: true,
        createdAt: true
      }
    });

    // Apply location filtering
    let filteredVotes = allVotes;
    let filteredOutVotes: typeof allVotes = [];
    
    if (poll.locationFilterType && poll.locationFilterType !== 'GLOBAL' && poll.locationFilterLocations && poll.locationFilterLocations.length > 0) {
      filteredVotes = allVotes.filter(vote => 
        passesLocationFilter(
          vote.latitude,
          vote.longitude,
          poll.locationFilterType,
          poll.locationFilterLocations
        )
      );
      
      filteredOutVotes = allVotes.filter(vote => 
        !passesLocationFilter(
          vote.latitude,
          vote.longitude,
          poll.locationFilterType,
          poll.locationFilterLocations
        )
      );
    }

    // Group votes by option
    const optionStats = poll.options.map(option => {
      const totalVotes = allVotes.filter(v => v.optionId === option.id).length;
      const filteredVotes = filteredVotes.filter(v => v.optionId === option.id).length;
      const filteredOutVotes = filteredOutVotes.filter(v => v.optionId === option.id).length;

      return {
        optionId: option.id,
        optionText: option.text,
        totalVotes,
        filteredVotes,
        filteredOutVotes,
        percentage: totalVotes > 0 ? Math.round((filteredVotes / totalVotes) * 100) : 0
      };
    });

    // Geographic breakdown of filtered out votes
    const filteredOutByLocation = filteredOutVotes.reduce((acc, vote) => {
      if (vote.latitude && vote.longitude) {
        // Simple country detection (you can enhance this)
        let country = 'Unknown';
        if (vote.latitude >= 4 && vote.latitude <= 14 && vote.longitude >= 3 && vote.longitude <= 15) {
          country = 'Nigeria';
        } else if (vote.latitude >= 25 && vote.latitude <= 50 && vote.longitude >= -125 && vote.longitude <= -65) {
          country = 'United States';
        } else if (vote.latitude >= 50 && vote.latitude <= 60 && vote.longitude >= -8 && vote.longitude <= 2) {
          country = 'United Kingdom';
        }
        // Add more countries as needed

        acc[country] = (acc[country] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    const response = {
      pollId: poll.id,
      pollTitle: poll.title,
      locationFilter: {
        type: poll.locationFilterType,
        locations: poll.locationFilterLocations || [],
        isActive: poll.locationFilterType !== 'GLOBAL' && poll.locationFilterLocations && poll.locationFilterLocations.length > 0
      },
      summary: {
        totalVotes: allVotes.length,
        filteredVotes: filteredVotes.length,
        filteredOutVotes: filteredOutVotes.length,
        filterRate: allVotes.length > 0 ? Math.round((filteredOutVotes.length / allVotes.length) * 100) : 0
      },
      optionStats,
      filteredOutByLocation: Object.entries(filteredOutByLocation)
        .map(([country, count]) => ({ country, count }))
        .sort((a, b) => b.count - a.count)
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching location filter stats:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
