import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { passesLocationFilter } from '@/lib/utils/locationFilter';

const isValidObjectId = (id: string) => /^[0-9a-fA-F]{24}$/.test(id);

// Helper function to get continent from country
const getContinentFromCountry = (country: string): string => {
  const continentMap: { [key: string]: string } = {
    // Africa
    'nigeria': 'africa', 'kenya': 'africa', 'ghana': 'africa', 'south africa': 'africa',
    'egypt': 'africa', 'morocco': 'africa', 'ethiopia': 'africa', 'uganda': 'africa',
    'tanzania': 'africa', 'cameroon': 'africa', 'ivory coast': 'africa', 'senegal': 'africa',
    
    // North America
    'united states': 'north america', 'canada': 'north america', 'mexico': 'north america',
    'united states of america': 'north america', 'usa': 'north america',
    
    // Europe
    'united kingdom': 'europe', 'germany': 'europe', 'france': 'europe', 'italy': 'europe',
    'spain': 'europe', 'netherlands': 'europe', 'belgium': 'europe', 'switzerland': 'europe',
    'austria': 'europe', 'sweden': 'europe', 'norway': 'europe', 'denmark': 'europe',
    'finland': 'europe', 'poland': 'europe', 'ukraine': 'europe', 'russia': 'europe',
    
    // Asia
    'china': 'asia', 'japan': 'asia', 'india': 'asia', 'south korea': 'asia',
    'singapore': 'asia', 'malaysia': 'asia', 'thailand': 'asia', 'vietnam': 'asia',
    'indonesia': 'asia', 'philippines': 'asia', 'pakistan': 'asia', 'bangladesh': 'asia',
    
    // South America
    'brazil': 'south america', 'argentina': 'south america', 'chile': 'south america',
    'colombia': 'south america', 'peru': 'south america', 'venezuela': 'south america',
    
    // Oceania
    'australia': 'oceania', 'new zealand': 'oceania', 'fiji': 'oceania'
  };
  
  return continentMap[country.toLowerCase()] || 'unknown';
};

// Helper function to get country from coordinates
const getCountryFromCoordinates = (lat: number, lng: number): string => {
  // This is a simplified mapping - in a real app you'd use a geocoding service
  // For now, we'll use rough geographic boundaries
  
  // Nigeria (roughly 4-14°N, 3-15°E)
  if (lat >= 4 && lat <= 14 && lng >= 3 && lng <= 15) return 'Nigeria';
  
  // United States (roughly 25-50°N, -125 to -65°W)
  if (lat >= 25 && lat <= 50 && lng >= -125 && lng <= -65) return 'United States';
  
  // United Kingdom (roughly 50-60°N, -8 to 2°E)
  if (lat >= 50 && lat <= 60 && lng >= -8 && lng <= 2) return 'United Kingdom';
  
  // Germany (roughly 47-55°N, 6-15°E)
  if (lat >= 47 && lat <= 55 && lng >= 6 && lng <= 15) return 'Germany';
  
  // India (roughly 8-37°N, 68-97°E)
  if (lat >= 8 && lat <= 37 && lng >= 68 && lng <= 97) return 'India';
  
  // China (roughly 18-54°N, 73-135°E)
  if (lat >= 18 && lat <= 54 && lng >= 73 && lng <= 135) return 'China';
  
  // Brazil (roughly -34 to 6°N, -74 to -34°W)
  if (lat >= -34 && lat <= 6 && lng >= -74 && lng <= -34) return 'Brazil';
  
  // Australia (roughly -44 to -10°N, 113-154°E)
  if (lat >= -44 && lat <= -10 && lng >= 113 && lng <= 154) return 'Australia';
  
  return 'Unknown';
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;

    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }

    const where: Prisma.PollWhereInput = {
      status: 'live'
    };
    
    // A poll can be identified by its userPollNumber (older) or secureHash (newer)
    if (isValidObjectId(pollNumber)) {
        where.id = pollNumber;
    } else {
        where.secureHash = pollNumber;
    }

    const poll = await prisma.poll.findFirst({
      where,
      select: {
        id: true,
        secureHash: true,
        title: true,
        description: true,
        createdAt: true,
        isAnonymous: true,
        qualityScore: true,
        commentCount: true,
        voteCount: true,
        imageUrl: true,
        youtubeUrl: true,
        locationFilterType: true,
        locationFilterLocations: true,
        markers: true, // Include markers data
        defaultFilter: true, // Include defaultFilter data

        options: {
          select: {
            id: true,
            text: true,
            color: true,
          },
        },
        user: {
          select: {
            id: true,
            username: true,
            userLevel: true,
          },
        },
      },
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get all votes for this poll to apply location filtering and calculate unique votes
    const allVotes = await prisma.vote.findMany({
      where: {
        optionId: { in: poll.options.map(opt => opt.id) }
      },
      select: {
        userId: true,
        optionId: true,
        latitude: true,
        longitude: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'asc'
      }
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

    // Apply location filtering to unique votes
    let filteredVotes = uniqueVotes;
    if (poll.locationFilterType && poll.locationFilterType !== 'GLOBAL' && poll.locationFilterLocations && poll.locationFilterLocations.length > 0) {
      filteredVotes = uniqueVotes.filter(vote => 
        passesLocationFilter(
          vote.latitude,
          vote.longitude,
          poll.locationFilterType,
          poll.locationFilterLocations
        )
      );
    }

    // Count unique votes per option after filtering
    const optionVotes = poll.options.map(option => {
      const voteCount = filteredVotes.filter(vote => vote.optionId === option.id).length;
      return {
        optionId: option.id,
        voteCount
      };
    });

    // Get geographic distribution data using filtered unique votes
    const votesWithLocation = filteredVotes.filter(vote => 
      vote.latitude && vote.longitude
    );

    // Aggregate geographic data
    const countryCounts: { [key: string]: number } = {};
    const continentCounts: { [key: string]: number } = {};

    votesWithLocation.forEach(vote => {
      if (vote.latitude && vote.longitude) {
        const country = getCountryFromCoordinates(vote.latitude, vote.longitude);
        const continent = getContinentFromCountry(country);
        
        countryCounts[country] = (countryCounts[country] || 0) + 1;
        continentCounts[continent] = (continentCounts[continent] || 0) + 1;
      }
    });

    // Convert to sorted arrays
    const countries = Object.entries(countryCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const continents = Object.entries(continentCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Create a map for quick lookup
    const voteCountMap = new Map(
      optionVotes.map(v => [v.optionId, v.voteCount])
    );
    
    // Calculate total unique votes and filtered unique votes
    const totalUniqueVotes = uniqueVotes.length;
    const totalFilteredUniqueVotes = filteredVotes.length;
    const filteredOutUniqueVotes = totalUniqueVotes - totalFilteredUniqueVotes;
    
    // Manually construct the response to ensure shape and handle anonymity
    const responseData = {
      ...poll,
      markers: poll.markers || {}, // Include markers data
      defaultFilter: poll.defaultFilter || 'glo_bal', // Include defaultFilter data
      user: poll.isAnonymous ? null : poll.user,
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        color: option.color || '#4A90E2',
        votes: voteCountMap.get(option.id) || 0,
        percentage: totalFilteredUniqueVotes > 0 
          ? Math.round(((voteCountMap.get(option.id) || 0) / totalFilteredUniqueVotes) * 1000) / 10 
          : 0,
      })),
      totalVotes: totalFilteredUniqueVotes, // Use filtered unique vote count for display
      totalComments: poll.commentCount,
      geographicDistribution: {
        countries,
        continents
      },
      locationFilter: {
        type: poll.locationFilterType,
        locations: poll.locationFilterLocations || [],
        isActive: poll.locationFilterType !== 'GLOBAL' && poll.locationFilterLocations && poll.locationFilterLocations.length > 0,
        totalUniqueVotes: totalUniqueVotes, // Total unique votes including filtered ones
        filteredUniqueVotes: totalFilteredUniqueVotes, // Unique votes that pass the filter
        filteredOutUniqueVotes: filteredOutUniqueVotes // Unique votes that don't pass the filter
      }
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching public poll:', error);
    return NextResponse.json(
      { error: 'Failed to fetch poll' },
      { status: 500 }
    );
  }
} 