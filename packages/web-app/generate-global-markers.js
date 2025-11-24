const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function generateGlobalMarkers(pollNumber) {
  try {
    console.log(`🔍 Generating global filter markers for poll: ${pollNumber}`);
    
    // Get poll details
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        secureHash: true,
        title: true,
        createdAt: true,
        status: true,
        locationFilterType: true,
        locationFilterLocations: true,
        markers: true
      }
    });

    if (!poll) {
      console.log(`❌ Poll not found: ${pollNumber}`);
      return;
    }

    console.log(`📊 Poll: ${poll.title} (${poll.secureHash})`);
    console.log(`   Default Filter: ${poll.locationFilterType || 'GLOBAL'}`);
    console.log(`   Filter Locations: ${poll.locationFilterLocations?.join(', ') || 'None'}`);

    // Check if this poll has location filtering
    if (!poll.locationFilterType || poll.locationFilterType === 'GLOBAL') {
      console.log(`ℹ️  Poll is already global - no need for global filter markers`);
      return;
    }

    // Get current markers
    const currentMarkers = poll.markers?.milestones || [];
    console.log(`📋 Current Markers: ${currentMarkers.length}`);

    // Get all votes for this poll
    const votes = await prisma.vote.findMany({
      where: { pollNumber },
      select: {
        id: true,
        userId: true,
        createdAt: true,
        latitude: true,
        longitude: true
      },
      orderBy: { createdAt: 'asc' }
    });

    console.log(`🗳️  Total Votes: ${votes.length}`);

    // Group votes by date
    const votesByDate = {};
    votes.forEach(vote => {
      const date = vote.createdAt.toISOString().split('T')[0];
      votesByDate[date] = (votesByDate[date] || 0) + 1;
    });

    // Calculate cumulative votes (GLOBAL - no location filter)
    let cumulativeVotes = 0;
    const cumulativeByDate = {};
    Object.entries(votesByDate).forEach(([date, count]) => {
      cumulativeVotes += count;
      cumulativeByDate[date] = cumulativeVotes;
    });

    // Calculate unique voters by date (GLOBAL)
    const uniqueVotersByDate = {};
    const userFirstVote = {};
    
    votes.forEach(vote => {
      const date = vote.createdAt.toISOString().split('T')[0];
      if (!userFirstVote[vote.userId]) {
        userFirstVote[vote.userId] = date;
      }
    });

    Object.keys(votesByDate).forEach(date => {
      uniqueVotersByDate[date] = Object.values(userFirstVote).filter(firstDate => firstDate <= date).length;
    });

    // Get calculated marker dates (exclude Poll Created)
    const calculatedMarkerDates = currentMarkers
      .filter(marker => marker.type !== 'poll_creation')
      .map(marker => new Date(marker.date).toISOString().split('T')[0]);

    console.log(`📅 Calculated marker dates: ${calculatedMarkerDates.length}`);

    // Create global filter markers for each calculated date
    const globalMarkers = [];
    
    calculatedMarkerDates.forEach(date => {
      const uniqueVotersOnDate = uniqueVotersByDate[date] || 0;
      const cumulativeVotesOnDate = cumulativeByDate[date] || 0;
      
      // Create global version of each marker type
      const globalMarker = {
        type: 'global_filter',
        label: 'Global Results',
        date: new Date(date).toISOString(),
        priority: 5, // Lower priority than default filters
        data: {
          totalVotes: cumulativeVotesOnDate,
          uniqueVoters: uniqueVotersOnDate,
          sentimentChanges: cumulativeVotesOnDate - uniqueVotersOnDate,
          volatility: uniqueVotersOnDate > 0 ? ((cumulativeVotesOnDate - uniqueVotersOnDate) / uniqueVotersOnDate) * 100 : 0,
          options: [],
          lastCalculated: new Date().toISOString()
        },
        filterInfo: 'GLOBAL', // Global filter
        tooltip: `Global Results: ${new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}\n${uniqueVotersOnDate} unique votes, ${cumulativeVotesOnDate} total votes\n${cumulativeVotesOnDate - uniqueVotersOnDate} sentiment changes, ${uniqueVotersOnDate > 0 ? ((cumulativeVotesOnDate - uniqueVotersOnDate) / uniqueVotersOnDate * 100).toFixed(1) : 0}% volatility`
      };
      
      globalMarkers.push(globalMarker);
      console.log(`✅ Created Global marker for ${date}: ${uniqueVotersOnDate} unique, ${cumulativeVotesOnDate} total`);
    });

    // Combine default and global markers
    const allMarkers = [...currentMarkers, ...globalMarkers];
    
    // Sort by date and priority
    allMarkers.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (dateA !== dateB) return dateA - dateB;
      return a.priority - b.priority; // Lower priority first
    });

    console.log(`\n📊 Final Markers (${allMarkers.length}):`);
    allMarkers.forEach((marker, index) => {
      const filterType = marker.filterInfo === 'GLOBAL' ? 'GLOBAL' : 'DEFAULT';
      console.log(`   ${index + 1}. ${marker.label} (${marker.type}) [${filterType}]`);
      console.log(`      Date: ${new Date(marker.date).toLocaleDateString()}`);
      console.log(`      Priority: ${marker.priority}`);
      console.log(`      Filter: ${marker.filterInfo || 'None'}`);
    });

    // Update poll with combined markers
    await prisma.poll.update({
      where: { id: poll.id },
      data: { 
        markers: { 
          milestones: allMarkers 
        } 
      }
    });

    console.log(`\n✅ Successfully updated poll with ${allMarkers.length} markers (${currentMarkers.length} default + ${globalMarkers.length} global)`);

  } catch (error) {
    console.error(`❌ Error generating global markers:`, error);
  } finally {
    await prisma.$disconnect();
  }
}

// Get poll number from command line argument
const pollNumber = process.argv[2];

if (!pollNumber) {
  console.log('Usage: node generate-global-markers.js <poll-secure-hash>');
  process.exit(1);
}

generateGlobalMarkers(pollNumber); 