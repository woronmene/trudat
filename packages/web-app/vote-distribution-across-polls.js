const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function analyzeVoteDistributionAcrossPolls() {
  try {
    console.log('📊 Vote Distribution Across All Polls\n');
    
    // First, check for votes with unknown/zero coordinates
    const votesWithZeroCoords = await prisma.vote.count({
      where: {
        OR: [
          { latitude: 0 },
          { longitude: 0 }
        ]
      }
    });

    const votesWithValidCoords = await prisma.vote.count({
      where: {
        latitude: { not: 0 },
        longitude: { not: 0 }
      }
    });

    const totalVotes = await prisma.vote.count();

    console.log('📍 LOCATION ANALYSIS:');
    console.log('='.repeat(50));
    console.log(`Total votes in database: ${totalVotes.toLocaleString()}`);
    console.log(`Votes with valid coordinates: ${votesWithValidCoords.toLocaleString()}`);
    console.log(`Votes with zero/null coordinates: ${votesWithZeroCoords.toLocaleString()}`);
    console.log(`Percentage with valid coordinates: ${((votesWithValidCoords / totalVotes) * 100).toFixed(1)}%`);
    console.log('');

    if (votesWithZeroCoords > 0) {
      console.log('⚠️  WARNING: There are votes with unknown/zero coordinates!');
      console.log('');
    } else {
      console.log('✅ All votes have valid coordinates!');
      console.log('');
    }

    // Get all polls with their vote counts
    const pollsWithVotes = await prisma.poll.findMany({
      where: {
        votes: {
          some: {}
        }
      },
      select: {
        id: true,
        title: true,
        secureHash: true,
        createdAt: true,
        status: true,
        _count: {
          select: {
            votes: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log('🗳️ VOTE DISTRIBUTION ACROSS ALL POLLS:');
    console.log('='.repeat(100));
    
    let totalVotesAcrossPolls = 0;
    const pollData = [];

    pollsWithVotes.forEach((poll, index) => {
      const voteCount = poll._count.votes;
      totalVotesAcrossPolls += voteCount;
      
      pollData.push({
        pollId: poll.id,
        pollHash: poll.secureHash,
        title: poll.title,
        voteCount: voteCount,
        status: poll.status,
        createdAt: poll.createdAt
      });

      console.log(`${index + 1}. ${poll.title}`);
      console.log(`   📊 Votes: ${voteCount.toLocaleString()}`);
      console.log(`   🆔 Poll Hash: ${poll.secureHash}`);
      console.log(`   📅 Created: ${poll.createdAt.toISOString().split('T')[0]}`);
      console.log(`   📈 Status: ${poll.status}`);
      console.log('');
    });

    // Sort by vote count (descending)
    pollData.sort((a, b) => b.voteCount - a.voteCount);

    console.log('🏆 POLLS RANKED BY VOTE COUNT:');
    console.log('='.repeat(80));
    
    pollData.forEach((poll, index) => {
      const percentage = ((poll.voteCount / totalVotesAcrossPolls) * 100).toFixed(1);
      console.log(`${index + 1}. ${poll.title}`);
      console.log(`   📊 Votes: ${poll.voteCount.toLocaleString()} (${percentage}%)`);
      console.log(`   🆔 Poll Hash: ${poll.pollHash}`);
      console.log(`   📅 Created: ${poll.createdAt.toISOString().split('T')[0]}`);
      console.log(`   📈 Status: ${poll.status}`);
      console.log('');
    });

    // Summary statistics
    console.log('📈 POLL DISTRIBUTION SUMMARY:');
    console.log('='.repeat(50));
    console.log(`Total polls with votes: ${pollsWithVotes.length}`);
    console.log(`Total votes across all polls: ${totalVotesAcrossPolls.toLocaleString()}`);
    console.log(`Average votes per poll: ${(totalVotesAcrossPolls / pollsWithVotes.length).toFixed(0)}`);
    console.log(`Median votes per poll: ${pollData[Math.floor(pollData.length / 2)].voteCount.toLocaleString()}`);
    
    // Top poll analysis
    const topPoll = pollData[0];
    const topPollPercentage = ((topPoll.voteCount / totalVotesAcrossPolls) * 100).toFixed(1);
    console.log(`Top poll: "${topPoll.title}" with ${topPoll.voteCount.toLocaleString()} votes (${topPollPercentage}%)`);

    // Status breakdown
    const statusBreakdown = {};
    pollData.forEach(poll => {
      statusBreakdown[poll.status] = (statusBreakdown[poll.status] || 0) + poll.voteCount;
    });

    console.log('\n📊 VOTES BY POLL STATUS:');
    Object.entries(statusBreakdown).forEach(([status, votes]) => {
      const percentage = ((votes / totalVotesAcrossPolls) * 100).toFixed(1);
      console.log(`${status}: ${votes.toLocaleString()} votes (${percentage}%)`);
    });

    // Export data for pie charts
    const exportData = {
      summary: {
        totalVotes: totalVotesAcrossPolls,
        totalPolls: pollsWithVotes.length,
        votesWithValidCoords: votesWithValidCoords,
        votesWithZeroCoords: votesWithZeroCoords,
        percentageWithValidCoords: ((votesWithValidCoords / totalVotes) * 100).toFixed(1)
      },
      polls: pollData.map((poll, index) => ({
        rank: index + 1,
        pollId: poll.pollId,
        pollHash: poll.pollHash,
        title: poll.title,
        voteCount: poll.voteCount,
        percentage: ((poll.voteCount / totalVotesAcrossPolls) * 100).toFixed(1),
        status: poll.status,
        createdAt: poll.createdAt.toISOString().split('T')[0]
      })),
      statusBreakdown: Object.entries(statusBreakdown).map(([status, votes]) => ({
        status,
        votes,
        percentage: ((votes / totalVotesAcrossPolls) * 100).toFixed(1)
      }))
    };

    // Save to file
    const fs = require('fs');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `vote-distribution-across-polls-${timestamp}.json`;
    fs.writeFileSync(filename, JSON.stringify(exportData, null, 2));
    console.log(`\n💾 Poll distribution data saved to: ${filename}`);

    // Create pie chart data format
    const pieChartData = pollData.map(poll => ({
      name: poll.title.length > 30 ? poll.title.substring(0, 30) + '...' : poll.title,
      value: poll.voteCount,
      percentage: ((poll.voteCount / totalVotesAcrossPolls) * 100).toFixed(1),
      pollHash: poll.pollHash
    }));

    const pieChartFilename = `pie-chart-data-${timestamp}.json`;
    fs.writeFileSync(pieChartFilename, JSON.stringify(pieChartData, null, 2));
    console.log(`📊 Pie chart data saved to: ${pieChartFilename}`);

  } catch (error) {
    console.error('❌ Error analyzing vote distribution:', error);
  } finally {
    await prisma.$disconnect();
  }
}

analyzeVoteDistributionAcrossPolls(); 