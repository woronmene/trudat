import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UnifiedGeocodingService } from '@trudat/shared';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pollNumber = searchParams.get('pollNumber');
    const type = searchParams.get('type'); // 'age', 'location', 'ethnicity'
    const optionId = searchParams.get('optionId'); // Option number (1-4)
    const date = searchParams.get('date');
    const genderFilter = searchParams.get('genderFilter'); // 'male', 'female', 'other'
    const locationFilter = searchParams.get('locationFilter'); // Optional: legacy LOCATION_MODE e.g. NGA_inc
    const selectorParam = searchParams.get('selector'); // Optional: JSON-serialized LocationSelector

    if (!pollNumber || !type) {
      return NextResponse.json({ error: 'Poll number and type are required' }, { status: 400 });
    }

    // Get poll with options to map optionId to actual option
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        options: {
          select: { id: true, text: true },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Map optionId (1-4) to actual option ID
    let actualOptionId: string | undefined;
    if (optionId && /^\d+$/.test(optionId)) {
      const optionIndex = parseInt(optionId) - 1;
      if (optionIndex >= 0 && optionIndex < poll.options.length) {
        actualOptionId = poll.options[optionIndex].id;
      }
    }

    // Build date filter
    const dateFilter: any = {};
    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(23, 59, 59, 999);
      dateFilter.createdAt = {
        lte: targetDate
      };
    }

    // Build selector-based indexed where predicate (same as VDT)
    let whereBySelector: any = {};
    let excludePredicate: any | null = null;
    if (selectorParam) {
      try {
        const selector = JSON.parse(selectorParam);
        if (selector?.type === 'country' && selector.countryCode3) {
          whereBySelector = { pollNumber, countryCode3: selector.countryCode3, ...dateFilter };
        } else if (selector?.type === 'admin1' && selector.countryCode3 && selector.admin1Code) {
          whereBySelector = { pollNumber, countryCode3: selector.countryCode3, admin1Code: selector.admin1Code, ...dateFilter };
        } else if (selector?.type === 'admin2' && selector.countryCode3 && selector.admin1Code && selector.admin2Code) {
          whereBySelector = { pollNumber, countryCode3: selector.countryCode3, admin1Code: selector.admin1Code, admin2Code: selector.admin2Code, ...dateFilter };
        } else if (selector?.type === 'city' && selector.cityName) {
          whereBySelector = { pollNumber, cityName: selector.cityName, ...dateFilter };
        } else if (selector?.type === 'geohash' && selector.geoHashPrefix) {
          whereBySelector = { pollNumber, geoHashPrefix: { startsWith: selector.geoHashPrefix }, ...dateFilter } as any;
        }
        if (selector?.mode === 'exclude' && Object.keys(whereBySelector).length > 0) {
          excludePredicate = whereBySelector;
          whereBySelector = { pollNumber, ...dateFilter };
        }
      } catch {}
    } else if (locationFilter && locationFilter !== 'global' && locationFilter !== 'glo_bal') {
      // Legacy country include/exclude to selector conversion
      const parts = locationFilter.split('_');
      if (parts.length >= 2) {
        const code = parts[0].toUpperCase();
        const mode = parts[1];
        const countryCode3 = code.length === 3 ? code : code === 'UK' ? 'GBR' : undefined;
        if (countryCode3) {
          if (mode === 'exc') {
            excludePredicate = { pollNumber, countryCode3, ...dateFilter };
            whereBySelector = { pollNumber, ...dateFilter };
          } else {
            whereBySelector = { pollNumber, countryCode3, ...dateFilter };
          }
        }
      }
    } else {
      whereBySelector = { pollNumber, ...dateFilter };
    }

    // Fetch ALL votes for the poll (not just the specific option)
    // This ensures we get the same latest vote per user logic as the VDT
    const votes = await prisma.vote.findMany({
    	where: excludePredicate ? { AND: [whereBySelector], NOT: [excludePredicate] } : whereBySelector,
        include: {
          user: {
            select: {
              ethnicity: true,
              gender: true,
              dateOfBirth: true,
              age: true  // Include age field for optimized age group queries
            }
          }
        },
      orderBy: {
        createdAt: 'desc' // Get latest votes first for uniqueness
      }
    });

    // With indexed predicates, votes are already filtered
    const votesAfterLocation = votes;

    // Apply the SAME logic as VDT: find latest vote per user across ALL options
    const latestVotes = new Map<string, any>();
    votesAfterLocation.forEach(vote => {
      const existingVote = latestVotes.get(vote.userId);
      if (!existingVote || vote.createdAt > existingVote.createdAt) {
        latestVotes.set(vote.userId, vote);
      }
    });
    
    let uniqueVotesArray = Array.from(latestVotes.values());

    // Filter by option AFTER latest vote logic (same as VDT)
    if (actualOptionId) {
      uniqueVotesArray = uniqueVotesArray.filter(vote => vote.optionId === actualOptionId);
    }

    // Apply gender filtering AFTER latest vote logic if gender filter is specified
    if (genderFilter && genderFilter !== 'Total') {
      uniqueVotesArray = uniqueVotesArray.filter(vote => {
        const voteGender = vote.user?.gender?.toLowerCase();
        return voteGender === genderFilter.toLowerCase();
      });
    }

    const startTime = Date.now();
    let breakdown: Array<{ label: string; count: number; percentage: number }> = [];

    switch (type) {
      case 'age':
        breakdown = await getAgeBreakdown(uniqueVotesArray);
        break;
      case 'location':
        breakdown = await getLocationBreakdown(uniqueVotesArray);
        break;
      case 'ethnicity':
        breakdown = await getEthnicityBreakdown(uniqueVotesArray);
        break;
      default:
        return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 });
    }

    const queryTime = Date.now() - startTime;
    const total = breakdown.reduce((sum, item) => sum + item.count, 0);

    return NextResponse.json({
      data: breakdown,
      total,
      queryTime
    });

  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch breakdown data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Age breakdown function - optimized to use age field instead of calculating from dateOfBirth
async function getAgeBreakdown(votes: any[]): Promise<Array<{ label: string; count: number; percentage: number }>> {
  const ageGroups: { [key: string]: number } = {
    'Under 18': 0,
    '18-24': 0,
    '25-34': 0,
    '35-44': 0,
    '45-54': 0,
    '55-64': 0,
    '65+': 0,
    'N/A': 0
  };

  votes.forEach(vote => {
    const age = vote.user?.age;
    if (age !== null && age !== undefined) {
      // Use the pre-calculated age field for much faster processing
      if (age < 18) ageGroups['Under 18']++;
      else if (age >= 18 && age <= 24) ageGroups['18-24']++;
      else if (age >= 25 && age <= 34) ageGroups['25-34']++;
      else if (age >= 35 && age <= 44) ageGroups['35-44']++;
      else if (age >= 45 && age <= 54) ageGroups['45-54']++;
      else if (age >= 55 && age <= 64) ageGroups['55-64']++;
      else if (age >= 65) ageGroups['65+']++;
    } else {
      // Fallback to dateOfBirth calculation if age field is not available
      const dateOfBirth = vote.user?.dateOfBirth;
      if (dateOfBirth) {
        const birthDate = new Date(dateOfBirth);
        const today = new Date();
        const calculatedAge = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        // Adjust age if birthday hasn't occurred this year
        const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) 
          ? calculatedAge - 1 
          : calculatedAge;
        
        if (actualAge < 18) ageGroups['Under 18']++;
        else if (actualAge >= 18 && actualAge <= 24) ageGroups['18-24']++;
        else if (actualAge >= 25 && actualAge <= 34) ageGroups['25-34']++;
        else if (actualAge >= 35 && actualAge <= 44) ageGroups['35-44']++;
        else if (actualAge >= 45 && actualAge <= 54) ageGroups['45-54']++;
        else if (actualAge >= 55 && actualAge <= 64) ageGroups['55-64']++;
        else if (actualAge >= 65) ageGroups['65+']++;
      } else {
        // User didn't provide age or date of birth
        ageGroups['N/A']++;
      }
    }
  });

  const total = votes.length; // Use total votes count, not just those with age data
  
  return Object.entries(ageGroups)
    .filter(([_, count]) => count > 0)
    .map(([label, count]) => ({
      label,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0
    }))
    .sort((a, b) => b.count - a.count);
}

// Location breakdown function using robust GeocodingService
async function getLocationBreakdown(votes: any[]): Promise<Array<{ label: string; count: number; percentage: number }>> {
  const locations: { [key: string]: number } = {};

  // Process votes with unified geocoding service
  for (const vote of votes) {
    if (vote.latitude && vote.longitude) {
      try {
        const geocodingResult = await UnifiedGeocodingService.getLocationFromCoordinates(vote.latitude, vote.longitude, {
          useMapbox: true,
          useDatabase: false,
          cacheResults: true
        });
        const location = geocodingResult.country;
        
        // Only use "Others" for truly unknown locations (missing coordinates or failed geocoding)
        const normalized = !location || location.toLowerCase() === 'unknown' ? 'Others' : location;
        locations[normalized] = (locations[normalized] || 0) + 1;
      } catch (error) {
        console.warn('Geocoding failed for vote:', error);
        // Fallback to "Others" only if geocoding completely fails
        locations['Others'] = (locations['Others'] || 0) + 1;
      }
    } else {
      // Missing coordinates - this is the only legitimate use of "Others"
      locations['Others'] = (locations['Others'] || 0) + 1;
    }
  }

  const total = Object.values(locations).reduce((sum, count) => sum + count, 0);
  
  return Object.entries(locations)
    .map(([label, count]) => ({
      label,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0
    }))
    .sort((a, b) => b.count - a.count);
}

// Ethnicity breakdown function
async function getEthnicityBreakdown(votes: any[]): Promise<Array<{ label: string; count: number; percentage: number }>> {
  const ethnicities: { [key: string]: number } = {};

  votes.forEach(vote => {
    const ethnicity = vote.user?.ethnicity;
    if (ethnicity) {
      const displayName = getEthnicityDisplayName(ethnicity);
      ethnicities[displayName] = (ethnicities[displayName] || 0) + 1;
    } else {
      // User didn't provide ethnicity
      ethnicities['N/A'] = (ethnicities['N/A'] || 0) + 1;
    }
  });

  const total = votes.length; // Use total votes count, not just those with ethnicity data
  
  return Object.entries(ethnicities)
    .map(([label, count]) => ({
      label,
      count,
      percentage: total > 0 ? (count / total) * 100 : 0
    }))
    .sort((a, b) => b.count - a.count);
}

// Helper function to get proper ethnicity display names
function getEthnicityDisplayName(ethnicityValue: string): string {
  const ethnicityMapping: Record<string, string> = {
    'nigerian': 'Nigerian',
    'american': 'American',
    'british': 'British',
    'ghanaian': 'Ghanaian',
    'south_african': 'South African',
    'canadian': 'Canadian',
    'australian': 'Australian',
    'indian': 'Indian',
    'chinese': 'Chinese',
    'brazilian': 'Brazilian',
    'black_african': 'Black African',
    'asian_american': 'Asian American',
    'turkish': 'Turkish',
    'eastern_european': 'Eastern European',
    'white_british': 'White British',
    'mixed': 'Mixed Race',
    'prefer_not_to_say': 'Prefer not to say',
    'unknown': 'Unknown',
    'african_black': 'Black African',
    'white_caucasian': 'White/Caucasian',
    'hispanic_latino': 'Hispanic/Latino',
    'middle_eastern': 'Middle Eastern',
    'east_asian': 'East Asian',
    'southeast_asian': 'Southeast Asian',
    'south_asian': 'South Asian',
    'pacific_islander': 'Pacific Islander',
    'native_american': 'Native American',
    'mixed_race': 'Mixed Race',
    'other': 'Other'
  };
  
  const mappedValue = ethnicityMapping[ethnicityValue.toLowerCase()];
  if (mappedValue) {
    return mappedValue;
  }
  
  // Fallback: format the ethnicity value properly
  return ethnicityValue
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
