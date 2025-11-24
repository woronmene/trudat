import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { UnifiedGeocodingService } from '@trudat/shared';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { pollNumber } = await params;

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { filterName, locationFilter, filterMode } = body;
    // Get the poll
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { 
        id: true, 
        markers: true, 
        defaultFilter: true, 
        availableFilters: true,
        createdAt: true 
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if filter already exists
    const existingMarkers = poll.markers || {};
    if (existingMarkers[filterName]) {
      return NextResponse.json({ 
        error: 'Filter already exists',
        filterName,
        existing: true
      }, { status: 409 });
    }

    // Get the primary filter markers to match dates
    const primaryFilterKey = poll.defaultFilter || 'glo_bal';
    const primaryMarkers = existingMarkers[primaryFilterKey]?.milestones || [];
    
    if (primaryMarkers.length === 0) {
      return NextResponse.json({ 
        error: 'No primary markers found. Please ensure the poll has been processed with KeyDate generation.',
        filterName
      }, { status: 400 });
    }
    // Generate secondary markers for the new filter using the same dates as primary markers
    // EXCLUDE base markers (Poll Created and Today) as they are handled by TimeBar components
    const secondaryMarkers = [];
    
    for (const primaryMarker of primaryMarkers) {
      // Skip base markers that should not be duplicated
      if (primaryMarker.type === 'poll_created' || 
          primaryMarker.type === 'today' ||
          primaryMarker.label === 'Poll Created' ||
          primaryMarker.label === 'Today' ||
          primaryMarker.label === 'Created') {
        continue;
      }
      try {
        const targetDate = new Date(primaryMarker.date);
        
        // Calculate analytics for this filter on this date using indexed location data
        const analytics = await calculateCumulativeAnalyticsFromIndexed(pollNumber, targetDate, locationFilter, filterMode);
        
        // Calculate day number since poll creation
        const pollCreationDate = new Date(poll.createdAt || new Date());
        const daysSinceCreation = Math.floor((targetDate - pollCreationDate) / (1000 * 60 * 60 * 24));
        
        // Format the date for display
        const dateString = targetDate.toLocaleDateString('en-US', { 
          month: 'long', 
          day: 'numeric' 
        });
        
        // Create secondary marker with "Day X" label (following secondary marker rules)
        const secondaryMarker = {
          type: primaryMarker.type,
          label: `Day ${daysSinceCreation}`, // Secondary markers use "Day X" format
          date: primaryMarker.date,
          priority: primaryMarker.priority,
          data: {
            totalVotes: analytics.Y,
            uniqueVoters: analytics.X,
            sentimentChanges: analytics.Z,
            volatility: analytics.V,
            options: analytics.options || [],
            lastCalculated: new Date().toISOString()
          },
          filterInfo: {
            locationFilter: locationFilter,
            filterMode: filterMode,
            isDefault: false // Mark as secondary filter
          },
          tooltip: `${dateString}, Day ${daysSinceCreation}\n${analytics.X} unique votes, ${analytics.Y} total votes\n${analytics.Z} sentiment changes, ${analytics.V}% volatility`
        };
        
        secondaryMarkers.push(secondaryMarker);
        
      } catch (error) {
        console.error(`❌ Error generating marker for date ${primaryMarker.date}:`, error);
        // Continue with other markers even if one fails
      }
    }
    // Create the filter markers structure
    const newFilterMarkers = {
      milestones: secondaryMarkers,
      metadata: {
        filterName: filterName,
        filterType: 'location',
        filterLocation: locationFilter,
        filterMode: filterMode,
        totalMilestones: secondaryMarkers.length,
        lastCalculated: new Date().toISOString()
      }
    };

    // Update the poll with the new filter and add to availableFilters
    const updatedMarkers = {
      ...existingMarkers,
      [filterName]: newFilterMarkers
    };

    // Ensure availableFilters is an array and add the new filter
    const currentAvailableFilters = poll.availableFilters || [];
    const updatedAvailableFilters = currentAvailableFilters.includes(filterName) 
      ? currentAvailableFilters 
      : [...currentAvailableFilters, filterName];
    await prisma.poll.update({
      where: { secureHash: pollNumber },
      data: {
        markers: updatedMarkers,
        availableFilters: updatedAvailableFilters
      }
    });
    return NextResponse.json({
      success: true,
      filterName,
      locationFilter,
      filterMode,
      markersGenerated: secondaryMarkers.length,
      availableFilters: updatedAvailableFilters
    });

  } catch (error) {
    console.error('Error generating KeyDates:', error);
    return NextResponse.json(
      { error: 'Failed to generate KeyDates' },
      { status: 500 }
    );
  }
}

/**
 * Calculate cumulative analytics for a specific date and filter using the same logic as the analytics query API
 */
async function calculateCumulativeAnalyticsFromIndexed(pollNumber: string, targetDate: Date, locationFilter: string, filterMode: string) {
  // Get the poll to find its creation date
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber },
    select: { createdAt: true }
  });

  if (!poll) {
    throw new Error('Poll not found');
  }

  const pollCreationDate = new Date(poll.createdAt);
  
  // Get all votes up to target date (same as analytics query API)
  const votes = await prisma.vote.findMany({
    where: {
      pollNumber: pollNumber,
      createdAt: {
        gte: pollCreationDate,
        lte: targetDate
      }
    },
    select: {
      id: true,
      optionId: true,
      userId: true,
      createdAt: true,
      latitude: true,
      longitude: true
    }
  });
  // Get option data for breakdown
  const optionIds = [...new Set(votes.map(vote => vote.optionId))];
  const options = await prisma.option.findMany({
    where: { id: { in: optionIds } },
    select: { id: true, text: true, color: true }
  });

  const optionMap = new Map(options.map(option => [option.id, option]));

  // Apply location filtering (same logic as analytics query API)
  let filteredVotes = votes;
  if (locationFilter && locationFilter !== 'global') {
    // Process votes asynchronously for location filtering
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
      let shouldInclude = false;
      if (filterMode === 'include') {
        shouldInclude = voteLocation === locationFilter;
      } else {
        shouldInclude = voteLocation !== locationFilter;
      }
      
      if (shouldInclude) {
        filteredVotesArray.push(vote);
      }
    }
    
    filteredVotes = filteredVotesArray;
  }

  // Calculate analytics (same as analytics query API)
  const uniqueVoters = new Set(filteredVotes.map(vote => vote.userId));
  const X = uniqueVoters.size; // unique voters
  const Y = filteredVotes.length; // total votes
  const Z = Y - X; // sentiment changes
  const V = X > 0 ? (Z / X) * 100 : 0; // volatility percentage

  // Calculate option breakdown
  const optionVotes = {};
  filteredVotes.forEach(vote => {
    optionVotes[vote.optionId] = (optionVotes[vote.optionId] || 0) + 1;
  });

  const optionBreakdown = Object.entries(optionVotes).map(([optionId, votes]) => ({
    id: optionId,
    text: optionMap.get(optionId)?.text || 'Unknown',
    color: optionMap.get(optionId)?.color || '#000000',
    votes: votes,
    percentage: Y > 0 ? (votes / Y) * 100 : 0
  }));
  return { X, Y, Z, V, options: optionBreakdown };
}

 