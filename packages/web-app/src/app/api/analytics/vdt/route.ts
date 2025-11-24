import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UnifiedGeocodingService, getCountryCode } from '@trudat/shared';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pollNumber = searchParams.get('pollNumber');
    const keyDate = searchParams.get('keyDate'); // Format: YYYY-MM-DD
    const locationFilter = searchParams.get('locationFilter'); // Optional: legacy code
    const rawSelectorParam = searchParams.get('selector'); // Optional: JSON-serialized LocationSelector
    // Safely parse selector (handles URL-encoded JSON)
    let selectorParam: string | null = null;
    if (rawSelectorParam) {
      try {
        selectorParam = decodeURIComponent(rawSelectorParam);
      } catch {
        selectorParam = rawSelectorParam;
      }
    }

    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }
    // Get poll with options
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            color: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Build date filter
    const dateFilter: any = {};
    if (keyDate) {
      const targetDate = new Date(keyDate);
      targetDate.setHours(23, 59, 59, 999); // End of day
      dateFilter.createdAt = {
        lte: targetDate
      };
    } else {
    }

    // Build selector-based indexed where predicate
    let whereBySelector: any = {};
    let excludePredicate: any | null = null;
    if (selectorParam) {
      try {
        const selector = JSON.parse(selectorParam);
        if (selector?.type === 'country' && (selector.countryCode3 || selector.value)) {
          const countryCode = selector.countryCode3 || selector.value;
          if (selector.mode === 'exclude') {
            excludePredicate = { pollNumber, countryCode3: countryCode, ...dateFilter };
            whereBySelector = { pollNumber, ...dateFilter };
          } else {
            whereBySelector = { pollNumber, countryCode3: countryCode, ...dateFilter };
          }
        } else if (selector?.type === 'admin1' && (selector.countryCode3 || selector.value) && selector.admin1Code) {
          const countryCode = selector.countryCode3 || selector.value;
          if (selector.mode === 'exclude') {
            excludePredicate = { pollNumber, countryCode3: countryCode, admin1Code: selector.admin1Code, ...dateFilter };
            whereBySelector = { pollNumber, ...dateFilter };
          } else {
            whereBySelector = { pollNumber, countryCode3: countryCode, admin1Code: selector.admin1Code, ...dateFilter };
          }
        } else if (selector?.type === 'admin2' && (selector.countryCode3 || selector.value) && selector.admin1Code && selector.admin2Code) {
          const countryCode = selector.countryCode3 || selector.value;
          if (selector.mode === 'exclude') {
            excludePredicate = { pollNumber, countryCode3: countryCode, admin1Code: selector.admin1Code, admin2Code: selector.admin2Code, ...dateFilter };
            whereBySelector = { pollNumber, ...dateFilter };
          } else {
            whereBySelector = { pollNumber, countryCode3: countryCode, admin1Code: selector.admin1Code, admin2Code: selector.admin2Code, ...dateFilter };
          }
        } else if (selector?.type === 'city' && selector.cityName) {
          if (selector.mode === 'exclude') {
            excludePredicate = { pollNumber, cityName: selector.cityName, ...dateFilter };
            whereBySelector = { pollNumber, ...dateFilter };
          } else {
            whereBySelector = { pollNumber, cityName: selector.cityName, ...dateFilter };
          }
        } else if (selector?.type === 'geohash' && selector.geoHashPrefix) {
          if (selector.mode === 'exclude') {
            excludePredicate = { pollNumber, geoHashPrefix: { startsWith: selector.geoHashPrefix }, ...dateFilter } as any;
            whereBySelector = { pollNumber, ...dateFilter };
          } else {
            whereBySelector = { pollNumber, geoHashPrefix: { startsWith: selector.geoHashPrefix }, ...dateFilter } as any;
          }
        }
      } catch {}
    } else if (locationFilter && locationFilter !== 'global' && locationFilter !== 'glo_bal') {
      // Legacy country include/exclude to selector conversion
      const parts = locationFilter.split('_');
      if (parts.length >= 2) {
        const code = parts[0].toUpperCase();
        const mode = parts[1];
        // Use shared country mapping to get proper ISO-3 code
        const countryCode3 = getCountryCode(code) || (code.length === 3 ? code : undefined);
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

    // Fetch votes using indexed predicates; optionally exclude set
    const votes = await prisma.vote.findMany({
      where: excludePredicate ? { AND: [whereBySelector], NOT: excludePredicate } : whereBySelector,
      select: {
        id: true,
        optionId: true,
        latitude: true,
        longitude: true,
        createdAt: true,
        userId: true,
        countryCode3: true,
        user: {
          select: {
            gender: true
          }
        }
      }
    });
    // Apply coordinate-based filtering if location filter is specified (same as markers)
    let filteredVotes = votes;
    if (locationFilter && locationFilter !== 'global' && locationFilter !== 'glo_bal') {
      const parts = locationFilter.split('_');
      if (parts.length >= 2) {
        const code = parts[0].toUpperCase();
        const mode = parts[1];
        const countryCode3 = getCountryCode(code) || (code.length === 3 ? code : undefined);
        
        if (countryCode3) {
          // First try to use the countryCode3 field if it's populated
          const votesWithCountryCode = votes.filter(vote => vote.countryCode3);
          if (votesWithCountryCode.length > 0) {
            filteredVotes = votesWithCountryCode.filter(vote => {
              if (mode === 'exc') {
                return vote.countryCode3 !== countryCode3;
              } else {
                return vote.countryCode3 === countryCode3;
              }
            });
          } else {
            // Use coordinate-based filtering like the markers do
            const filteredVotesArray = [];
            for (const vote of votes) {
              if (!vote.latitude || !vote.longitude) {
                continue; // Skip votes without coordinates
              }
              
              // Use unified geocoding service for accurate location detection
              const geocodingResult = await UnifiedGeocodingService.getLocationFromCoordinates(vote.latitude, vote.longitude, {
                useMapbox: true,
                useDatabase: false,
                cacheResults: true
              });
              
              const voteLocation = geocodingResult.country !== 'Unknown' ? geocodingResult.country : 'Others';
              const voteCountryCode = getCountryCode(voteLocation);
              
              let shouldInclude = false;
              if (mode === 'exc') {
                shouldInclude = voteCountryCode !== countryCode3;
              } else {
                shouldInclude = voteCountryCode === countryCode3;
              }
              
              if (shouldInclude) {
                filteredVotesArray.push(vote);
              }
            }
            
            filteredVotes = filteredVotesArray;
          }
        }
      }
    }
    
    if (filteredVotes.length > 0) {
      console.log('🔍 VDT API: Sample vote data:', {
        firstVote: {
          id: filteredVotes[0].id,
          optionId: filteredVotes[0].optionId,
          userId: filteredVotes[0].userId,
          createdAt: filteredVotes[0].createdAt,
          gender: filteredVotes[0].user?.gender
        },
        lastVote: {
          id: filteredVotes[filteredVotes.length - 1].id,
          optionId: filteredVotes[filteredVotes.length - 1].optionId,
          userId: filteredVotes[filteredVotes.length - 1].userId,
          createdAt: filteredVotes[filteredVotes.length - 1].createdAt,
          gender: filteredVotes[filteredVotes.length - 1].user?.gender
        }
      });
    }

    // Create option map
    const optionMap = new Map();
    poll.options.forEach(option => {
      optionMap.set(option.id, option);
    });

    // Initialize VDT data structure
    const vdtData = {
      T1: 0, M1: 0, F1: 0, O1: 0, // Option 1
      T2: 0, M2: 0, F2: 0, O2: 0, // Option 2
      T3: 0, M3: 0, F3: 0, O3: 0, // Option 3
      T4: 0, M4: 0, F4: 0, O4: 0, // Option 4
    };

    // Process votes and populate VDT data - COUNT LATEST VOTE PER USER UP TO SPECIFIED DATE
    const latestVotes = new Map<string, { optionId: string; gender: string; createdAt: Date }>();
    
    // First pass: find the latest vote for each user up to the specified date
    // Note: votes are already filtered by date in the Prisma query, so we just need to find the latest within this filtered set
    filteredVotes.forEach(vote => {
      const existingVote = latestVotes.get(vote.userId);
      if (!existingVote || vote.createdAt > existingVote.createdAt) {
        latestVotes.set(vote.userId, {
          optionId: vote.optionId,
          gender: vote.user.gender?.toLowerCase() || 'other',
          createdAt: vote.createdAt
        });
      }
    });
    if (latestVotes.size > 0) {
      console.log('🔍 VDT: Sample latest votes:', Array.from(latestVotes.entries()).slice(0, 3).map(([userId, voteData]) => ({
        userId,
        optionId: voteData.optionId,
        gender: voteData.gender,
        createdAt: voteData.createdAt
      })));
    }
    
    // Second pass: count the latest votes
    latestVotes.forEach((voteData, userId) => {
      const option = optionMap.get(voteData.optionId);
      if (!option) {
        return;
      }

      const optionIndex = poll.options.findIndex(opt => opt.id === option.id);
      const optionKey = optionIndex + 1;
      if (optionKey >= 1 && optionKey <= 4) {
        // Increment total for this option
        vdtData[`T${optionKey}` as keyof typeof vdtData]++;
        // Increment gender breakdown
        if (voteData.gender === 'male') {
          vdtData[`M${optionKey}` as keyof typeof vdtData]++;
        } else if (voteData.gender === 'female') {
          vdtData[`F${optionKey}` as keyof typeof vdtData]++;
        } else {
          vdtData[`O${optionKey}` as keyof typeof vdtData]++;
        }
      } else {
      }
    });

    // Verify data integrity: M + F + O = T for each option
    const validationResults = [];
    for (let i = 1; i <= 4; i++) {
      const T = vdtData[`T${i}` as keyof typeof vdtData];
      const M = vdtData[`M${i}` as keyof typeof vdtData];
      const F = vdtData[`F${i}` as keyof typeof vdtData];
      const O = vdtData[`O${i}` as keyof typeof vdtData];
      
      const sum = M + F + O;
      validationResults.push({
        option: i,
        total: T,
        male: M,
        female: F,
        other: O,
        sum: sum,
        isValid: T === sum
      });
    }
    // Return VDT data with option information
    const response = {
      success: true,
      data: {
        pollNumber,
        pollTitle: poll.title,
        keyDate: keyDate || null,
        locationFilter: locationFilter || 'global',
        options: poll.options.map((option, index) => ({
          id: option.id,
          text: option.text,
          color: option.color,
          index: index + 1
        })),
        vdtData,
        validation: validationResults,
        totalVotes: filteredVotes.length,
        timestamp: new Date().toISOString()
      }
    };
    return NextResponse.json(response);

  } catch (error) {
    console.error('❌ VDT API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch VDT data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
