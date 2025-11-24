#!/usr/bin/env ts-node

/**
 * Script to recalculate voteCount and uniqueVoterCount for all polls
 * This ensures that both counts reflect filtered values where applicable
 */

import { PrismaClient } from '@prisma/client';
import { getCountryCode } from '@trudat/shared';

const prisma = new PrismaClient();

async function recalculatePollCounts() {
  console.log('🔄 Starting poll counts recalculation...');
  
  try {
    // Get all polls
    const polls = await prisma.poll.findMany({
      select: {
        id: true,
        secureHash: true,
        defaultFilter: true,
        locationFilterType: true,
        locationFilterLocations: true
      }
    });

    console.log(`📊 Found ${polls.length} polls to process`);

    for (const poll of polls) {
      console.log(`\n🔍 Processing poll: ${poll.secureHash}`);
      
      try {
        // Calculate filtered vote counts
        const { voteCount, uniqueVoterCount } = await calculateFilteredCounts(
          poll.secureHash,
          poll.defaultFilter
        );

        // Update the poll with new counts
        await prisma.poll.update({
          where: { id: poll.id },
          data: {
            voteCount,
            uniqueVoterCount
          }
        });

        console.log(`✅ Updated poll ${poll.secureHash}: voteCount=${voteCount}, uniqueVoterCount=${uniqueVoterCount}`);
      } catch (error) {
        console.error(`❌ Error processing poll ${poll.secureHash}:`, error);
      }
    }

    console.log('\n🎉 Poll counts recalculation completed!');
  } catch (error) {
    console.error('❌ Error during recalculation:', error);
  } finally {
    await prisma.$disconnect();
  }
}

async function calculateFilteredCounts(pollNumber: string, defaultFilter: string | null) {
  // If no filter, use all votes
  if (!defaultFilter || defaultFilter === 'glo_bal') {
    // Get all votes
    const totalVotes = await prisma.vote.count({
      where: { pollNumber }
    });

    // Get unique voters
    const uniqueVoters = await prisma.vote.groupBy({
      by: ['userId'],
      where: { pollNumber },
      _count: { userId: true }
    });

    return {
      voteCount: totalVotes,
      uniqueVoterCount: uniqueVoters.length
    };
  }

  // Parse the defaultFilter (e.g., "NGA_inc", "USA_exc")
  const parts = defaultFilter.split('_');
  if (parts.length < 2) {
    // Invalid filter format, use all votes
    const totalVotes = await prisma.vote.count({
      where: { pollNumber }
    });

    const uniqueVoters = await prisma.vote.groupBy({
      by: ['userId'],
      where: { pollNumber },
      _count: { userId: true }
    });

    return {
      voteCount: totalVotes,
      uniqueVoterCount: uniqueVoters.length
    };
  }

  const code = parts[0].toUpperCase();
  const mode = parts[1];
  
  // Get country code from filter
  const countryCode3 = getCountryCode(code);
  if (!countryCode3) {
    // Invalid country code, use all votes
    const totalVotes = await prisma.vote.count({
      where: { pollNumber }
    });

    const uniqueVoters = await prisma.vote.groupBy({
      by: ['userId'],
      where: { pollNumber },
      _count: { userId: true }
    });

    return {
      voteCount: totalVotes,
      uniqueVoterCount: uniqueVoters.length
    };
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

  // Get filtered vote counts
  const filteredVotes = await prisma.vote.count({
    where: whereClause
  });

  // Get filtered unique voters
  const filteredUniqueVoters = await prisma.vote.groupBy({
    by: ['userId'],
    where: whereClause,
    _count: { userId: true }
  });

  return {
    voteCount: filteredVotes,
    uniqueVoterCount: filteredUniqueVoters.length
  };
}

// Run the script
if (require.main === module) {
  recalculatePollCounts()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

export { recalculatePollCounts };
