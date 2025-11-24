import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCountryFromCoordinates } from '@/lib/utils/locationChartUtils';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { params } = await context.params;
    const { searchParams } = new URL(request.url);
    const optionText = searchParams.get('optionText');
    const date = searchParams.get('date');
    const genderFilter = searchParams.get('genderFilter'); // Male, Female, Other, or null for all

    if (!optionText) {
      return NextResponse.json({ error: 'Option text is required' }, { status: 400 });
    }
    // Build the where clause for the vote query
    const voteWhere: any = {
      pollNumber: params.pollNumber,
      option: {
        text: optionText
      }
    };

    // Add date filter if provided
    if (date) {
      const queryDate = new Date(date);
      voteWhere.createdAt = {
        gte: new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate()),
        lt: new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate() + 1)
      };
    }

    // Get votes with GPS coordinates and user gender data
    const votesWithLocation = await prisma.vote.findMany({
      where: voteWhere,
      include: {
        user: {
          select: {
            gender: true
          }
        }
      },
      select: {
        latitude: true,
        longitude: true,
        user: {
          select: {
            gender: true
          }
        }
      }
    });
    // Filter by gender if specified
    let filteredVotes = votesWithLocation;
    if (genderFilter && genderFilter !== 'Total') {
      filteredVotes = votesWithLocation.filter(vote => 
        vote.user.gender && vote.user.gender.toLowerCase() === genderFilter.toLowerCase()
      );
    }

    // Group by location
    const locationCounts: { [key: string]: number } = {};

    filteredVotes.forEach(vote => {
      if (vote.latitude && vote.longitude) {
        const country = getCountryFromCoordinates(vote.latitude, vote.longitude);
        locationCounts[country] = (locationCounts[country] || 0) + 1;
      }
    });

    // Convert to array format and sort by count (descending)
    const breakdown = Object.entries(locationCounts)
      .map(([label, count]) => ({
        count,
        label
      }))
      .sort((a, b) => b.count - a.count);
    return NextResponse.json({
      data: breakdown,
      total: filteredVotes.length
    });

  } catch (error) {
    console.error('❌ Error in location breakdown API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch location breakdown data' },
      { status: 500 }
    );
  }
} 