import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { LocationService } from '@/lib/location-service';
import { getCountryCode } from '@trudat/shared';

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
    const pollNumber = await Promise.resolve(await params.pollNumber);
    const { optionId, userId, latitude, longitude } = await request.json();

    if (!pollNumber || !optionId || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Find the poll by secure hash
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: { options: true },
      select: {
        id: true,
        secureHash: true,
        defaultFilter: true,
        locationFilterType: true,
        locationFilterLocations: true,
        options: true
      }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Check if user has already voted on this poll
    const existingVote = await prisma.vote.findFirst({
      where: {
        userId: userId,
        pollNumber: pollNumber,
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Sequential voting logic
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

      // Create a new vote record to preserve sentiment history
      vote = await prisma.vote.create({
        data: {
          userId,
          pollNumber: pollNumber,
          optionId,
          latitude: latitude || 0,
          longitude: longitude || 0
        }
      });
    } else {
      // Create new vote (first time voting)
      vote = await prisma.vote.create({
        data: {
          userId,
          pollNumber: pollNumber,
          optionId,
          latitude: latitude || 0,
          longitude: longitude || 0
        }
      });
    }

    // TPV Real-time indexing (both location and demographic)
    try {
      const { indexVoteRealtime } = await import('@/lib/tpv-realtime-indexer');
      await indexVoteRealtime({
        voteId: vote.id,
        userId: userId,
        pollNumber: pollNumber,
        optionId: optionId,
        latitude: latitude || 0,
        longitude: longitude || 0,
        createdAt: vote.createdAt
      });
    } catch (error) {
      console.error('TPV real-time indexing failed:', error);
      // Don't fail the vote if TPV indexing fails
    }

    // Check if vote passes the poll's filter
    const passesFilter = await checkVotePassesFilter(vote, poll);
    
    // Only increment voteCount if vote passes the filter
    if (passesFilter) {
      await prisma.poll.update({ where: { id: poll.id }, data: { voteCount: { increment: 1 } } });
      
      // Recalculate and update uniqueVoterCount for filtered votes
      await updateFilteredUniqueVoterCount(poll.id, poll.secureHash, poll.defaultFilter);
    }

    // Get updated poll with vote counts
    const updatedPoll = await prisma.poll.findUnique({
      where: { id: poll.id },
      include: {
        options: {
          include: {
            _count: {
              select: { votes: true }
            }
          }
        },
        _count: {
          select: { votes: true }
        }
      }
    });

    return NextResponse.json(updatedPoll);
  } catch (error) {
    console.error('Error adding vote:', error);
    return NextResponse.json(
      { error: 'Failed to add vote' },
      { status: 500 }
    );
  }
} 