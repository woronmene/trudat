import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import type { Prisma } from '@prisma/client';
import { passesLocationFilter } from '@/lib/utils/locationFilter';
import { updateDemographicsOnVote } from '@/lib/demographics-utils';
import { LocationService } from '@/lib/location-service';
import { LiveVoteClassifier } from '@/lib/live-vote-classifier';
import { getCountryCode } from '@trudat/shared';

interface VoteRequest {
  optionId: string;
  latitude: number;
  longitude: number;
}

// Check if a vote passes the poll's filter
async function checkVotePassesFilter(vote: any, poll: any): Promise<boolean> {
  // If no filter is set, all votes pass
  if (!poll.defaultFilter || poll.defaultFilter === 'glo_bal') {
    return true;
  }

  // Parse the defaultFilter (e.g., "NGA_inc", "USA_exc")
  const parts = poll.defaultFilter.split('_');
  if (parts.length < 2) {
    return true; // Invalid filter format, allow all votes
  }

  const code = parts[0].toUpperCase();
  const mode = parts[1];
  
  // Get country code from coordinates
  const countryCode3 = getCountryCode(code);
  if (!countryCode3) {
    return true; // Invalid country code, allow all votes
  }

  // Check if vote's location matches the filter
  const voteCountryCode = await LocationService.getCountryCodeFromCoordinates(
    vote.latitude, 
    vote.longitude
  );

  if (mode === 'inc') {
    // Include mode: only votes from the specified country pass
    return voteCountryCode === countryCode3;
  } else if (mode === 'exc') {
    // Exclude mode: votes from the specified country don't pass
    return voteCountryCode !== countryCode3;
  }

  return true; // Unknown mode, allow all votes
}

// Update the uniqueVoterCount field based on filtered votes
async function updateFilteredUniqueVoterCount(pollId: string, pollNumber: string, defaultFilter: string | null) {
  try {
    // If no filter, use all votes
    if (!defaultFilter || defaultFilter === 'glo_bal') {
      // Get all unique voters
      const uniqueVoters = await prisma.vote.groupBy({
        by: ['userId'],
        where: { pollNumber },
        _count: { userId: true }
      });
      
      await prisma.poll.update({
        where: { id: pollId },
        data: { uniqueVoterCount: uniqueVoters.length }
      });
      return;
    }

    // Parse the defaultFilter (e.g., "NGA_inc", "USA_exc")
    const parts = defaultFilter.split('_');
    if (parts.length < 2) {
      return; // Invalid filter format
    }

    const code = parts[0].toUpperCase();
    const mode = parts[1];
    
    // Get country code from filter
    const countryCode3 = getCountryCode(code);
    if (!countryCode3) {
      return; // Invalid country code
    }

    // Build where clause for filtered votes
    let whereClause: any = { pollNumber };
    
    if (mode === 'inc') {
      // Include mode: only votes from the specified country
      whereClause.countryCode3 = countryCode3;
    } else if (mode === 'exc') {
      // Exclude mode: votes from countries other than the specified one
      whereClause.countryCode3 = { not: countryCode3 };
    }

    // Get unique voters from filtered votes
    const filteredUniqueVoters = await prisma.vote.groupBy({
      by: ['userId'],
      where: whereClause,
      _count: { userId: true }
    });

    // Update the uniqueVoterCount
    await prisma.poll.update({
      where: { id: pollId },
      data: { uniqueVoterCount: filteredUniqueVoters.length }
    });
  } catch (error) {
    console.error('Error updating filtered unique voter count:', error);
    // Don't fail the vote if this update fails
  }
}


export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is verified
    if (!session.user.emailVerified || !session.user.phoneVerified) {
      return NextResponse.json({ 
        error: 'User must be verified to vote',
        details: {
          emailVerified: !!session.user.emailVerified,
          phoneVerified: !!session.user.phoneVerified
        }
      }, { status: 403 });
    }

    // Check if user has provided demographics (required for voting)
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { dateOfBirth: true, gender: true }
    });

    if (!user?.dateOfBirth || !user?.gender) {
      return NextResponse.json({ 
        error: 'Demographics required for voting',
        details: {
          missingDemographics: true,
          message: 'Please complete your profile with age and gender to vote'
        }
      }, { status: 403 });
    }

    const resolvedParams = await params;
    const pollNumber = resolvedParams.pollNumber;

    const { optionId, latitude, longitude } = await request.json() as VoteRequest;

    if (!optionId) {
      return NextResponse.json(
        { error: 'Option ID is required' },
        { status: 400 }
      );
    }

    // Validate GPS coordinates
    if (!latitude || !longitude) {
      return NextResponse.json(
        { error: 'GPS coordinates are required. Please use the mobile app to vote.' },
        { status: 400 }
      );
    }

    // Validate GPS coordinates are within reasonable bounds
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return NextResponse.json(
        { error: 'Invalid GPS coordinates' },
        { status: 400 }
      );
    }

    // Get the poll using secureHash (only allow voting on live polls)
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live' // Only live polls can accept votes
      },
      select: {
        id: true,
        secureHash: true,
        status: true,
        defaultFilter: true,
        locationFilterType: true,
        locationFilterLocations: true,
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
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Check if the option belongs to this poll
    const option = poll.options.find((opt: { id: string }) => opt.id === optionId);
    if (!option) {
      return NextResponse.json(
        { error: 'Invalid option' },
        { status: 400 }
      );
    }

    // Note: Location filtering is now applied during display, not during voting
    // All votes are accepted and stored, but filtered results are shown based on location

    // Check if user has already voted on this poll
    const existingVote = await prisma.vote.findFirst({
      where: {
        userId: session.user.id,
        pollNumber: pollNumber,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Sequential voting logic
    let isNewVote = false;
    let previousOptionId: string | undefined;
    let vote;

    if (existingVote) {
      // Check if this is the same option as the last vote
      if (existingVote.optionId === optionId) {
        return NextResponse.json(
          { error: 'You have already voted for this option. Please choose a different option to vote again.' },
          { status: 400 }
        );
      }

      // Check if enough time has passed since the last vote (minimum 1 minute)
      const timeSinceLastVote = Date.now() - existingVote.createdAt.getTime();
      const minimumTimeBetweenVotes = 60 * 1000; // 1 minute in milliseconds
      
      if (timeSinceLastVote < minimumTimeBetweenVotes) {
        const remainingTime = Math.ceil((minimumTimeBetweenVotes - timeSinceLastVote) / 1000);
        return NextResponse.json(
          { error: `Please wait ${remainingTime} seconds before voting again.` },
          { status: 400 }
        );
      }

      // This is a sentiment change - store the previous option
      previousOptionId = existingVote.optionId;

      // CORRECT: Create a new vote record to preserve sentiment history
      // This maintains the complete timeline of user sentiment changes
      vote = await prisma.vote.create({
        data: {
          userId: session.user.id,
          pollNumber: pollNumber,
          optionId,
          latitude,
          longitude
        },
      });

      // Create VoteLocation record using Location table
      await LocationService.createVoteLocation({
        voteId: vote.id,
        latitude,
        longitude
      });
    } else {
      // Create new vote (first time voting)
      isNewVote = true;
      vote = await prisma.vote.create({
        data: {
          userId: session.user.id,
          pollNumber: pollNumber,
          optionId,
          latitude,
          longitude
        },
      });

      // Create VoteLocation record using Location table
      await LocationService.createVoteLocation({
        voteId: vote.id,
        latitude,
        longitude
      });
    }

    // Update demographics counters in real-time
    await updateDemographicsOnVote(
      pollNumber,
      optionId,
      session.user.id,
      isNewVote,
      previousOptionId
    );

    // Live vote classification for real-time analytics
    try {
      await LiveVoteClassifier.classifyVote({
        pollId: poll.id,
        voteId: vote.id,
        userId: session.user.id,
        optionId,
        timestamp: vote.createdAt
      });
    } catch (error) {
      console.error('Live vote classification failed:', error);
      // Don't fail the vote if classification fails
    }

    // TPV Real-time indexing (both location and demographic)
    try {
      const { indexVoteRealtime } = await import('@/lib/tpv-realtime-indexer');
      await indexVoteRealtime({
        voteId: vote.id,
        userId: session.user.id,
        pollNumber: pollNumber,
        optionId: optionId,
        latitude: latitude,
        longitude: longitude,
        createdAt: vote.createdAt
      });
    } catch (error) {
      console.error('TPV real-time indexing failed:', error);
      // Don't fail the vote if TPV indexing fails
    }

    // Analytics indexing for real-time updates
    try {
      const { indexVoteForAnalytics } = await import('@/lib/vote-analytics-integration');
      await indexVoteForAnalytics(vote.id, pollNumber);
    } catch (error) {
      console.error('Analytics indexing failed:', error);
      // Don't fail the vote if analytics indexing fails
    }

    // Check if vote passes the poll's filter
    const passesFilter = await checkVotePassesFilter(vote, poll);
    
    // Only increment voteCount if vote passes the filter
    if (passesFilter) {
      await prisma.poll.update({ where: { id: poll.id }, data: { voteCount: { increment: 1 } } });
      
      // Recalculate and update uniqueVoterCount for filtered votes
      await updateFilteredUniqueVoterCount(poll.id, poll.secureHash, poll.defaultFilter);
    }

    // Get updated vote counts
    const updatedPoll = await prisma.poll.findUnique({
      where: { id: poll.id },
      include: {
        options: {
          include: {
            votes: true,
          },
        },
        _count: {
          select: {
            votes: true,
          },
        },
      },
    });

    // Get analytics data for the response
    let analyticsData = null;
    try {
      const { AnalyticsIndexer } = await import('@/lib/analytics-indexer');
      analyticsData = await AnalyticsIndexer.getPollAnalytics(pollNumber);
    } catch (error) {
      console.error('Failed to get analytics data for response:', error);
      // Don't fail the vote if analytics fetch fails
    }

    // Prepare response with analytics if available
    const response = {
      ...updatedPoll,
      analytics: analyticsData ? {
        totalVotes: analyticsData.totalVotes,
        uniqueVoters: analyticsData.uniqueVoters,
        sentimentChanges: analyticsData.sentimentChanges,
        volatility: analyticsData.volatility,
        countries: analyticsData.countries.map(country => ({
          country: country.country,
          region: country.region,
          totalVotes: country.totalVotes,
          uniqueVoters: country.uniqueVoters,
          percentage: analyticsData.totalVotes > 0 ? 
            ((country.totalVotes / analyticsData.totalVotes) * 100).toFixed(1) : '0.0'
        }))
      } : null
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error voting on poll:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
} 