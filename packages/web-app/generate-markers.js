const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function generateMarkers(pollNumber) {
  try {
    console.log(`🔍 Generating markers for poll: ${pollNumber}`);
    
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
    console.log(`   Status: ${poll.status}`);
    console.log(`   Created: ${poll.createdAt.toISOString()}`);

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
    
    // Count unique users
    const uniqueUsers = new Set(votes.map(v => v.userId));
    console.log(`👥 Unique Users: ${uniqueUsers.size}`);

    // Group votes by date
    const votesByDate = {};
    votes.forEach(vote => {
      const date = vote.createdAt.toISOString().split('T')[0];
      votesByDate[date] = (votesByDate[date] || 0) + 1;
    });

    // Calculate cumulative votes
    let cumulativeVotes = 0;
    const cumulativeByDate = {};
    Object.entries(votesByDate).forEach(([date, count]) => {
      cumulativeVotes += count;
      cumulativeByDate[date] = cumulativeVotes;
    });

    // Calculate unique voters by date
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

    // Prepare filter info
    const filterInfo = poll.locationFilterType && poll.locationFilterType !== 'GLOBAL'
      ? `${poll.locationFilterType}: ${poll.locationFilterLocations?.join(', ')}`
      : undefined;

    // Start with existing markers (preserve Poll Created)
    let markers = poll.markers?.milestones || [];
    const existingPollCreated = markers.find(m => m.type === 'poll_creation');
    
    if (!existingPollCreated) {
      console.log(`❌ Poll Created marker not found - this should not happen!`);
      return;
    }

    // Clear all markers except Poll Created
    markers = [existingPollCreated];
    console.log(`✅ Preserved Poll Created marker`);

    // 1. Yesterday marker (always created)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    const yesterdayVotes = votesByDate[yesterdayStr] || 0;
    const yesterdayUniqueVoters = uniqueVotersByDate[yesterdayStr] || 0;
    const yesterdayCumulativeVotes = cumulativeByDate[yesterdayStr] || 0;
    
    const yesterdayMarker = {
      type: 'yesterday',
      label: 'Yesterday',
      date: yesterday.toISOString(),
      priority: 1,
      data: {
        totalVotes: yesterdayCumulativeVotes,
        uniqueVoters: yesterdayUniqueVoters,
        sentimentChanges: yesterdayCumulativeVotes - yesterdayUniqueVoters,
        volatility: yesterdayUniqueVoters > 0 ? ((yesterdayCumulativeVotes - yesterdayUniqueVoters) / yesterdayUniqueVoters) * 100 : 0,
        options: [],
        lastCalculated: new Date().toISOString()
      },
      filterInfo,
      tooltip: `Yesterday: ${yesterday.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}\n${yesterdayUniqueVoters} unique votes, ${yesterdayCumulativeVotes} total votes\n${yesterdayCumulativeVotes - yesterdayUniqueVoters} sentiment changes, ${yesterdayUniqueVoters > 0 ? ((yesterdayCumulativeVotes - yesterdayUniqueVoters) / yesterdayUniqueVoters * 100).toFixed(1) : 0}% volatility`
    };
    
    markers.push(yesterdayMarker);
    console.log(`✅ Created Yesterday marker: ${yesterdayStr} (${yesterdayVotes} votes)`);

    // 2. Vote Surge markers (daily vote count ≥ 10% of unique voters when unique voters > 500)
    const uniqueVoters = uniqueUsers.size;
    const surgeThreshold = uniqueVoters > 500 ? Math.ceil(uniqueVoters * 0.1) : 0;
    
    if (surgeThreshold > 0) {
      console.log(`🔍 Checking for vote surges (threshold: ${surgeThreshold} votes)`);
      
      Object.entries(votesByDate).forEach(([date, count]) => {
        if (count >= surgeThreshold) {
          const uniqueVotersOnDate = uniqueVotersByDate[date];
          const cumulativeVotesOnDate = cumulativeByDate[date];
          
          const surgeMarker = {
            type: 'vote_surge',
            label: 'Vote Surge',
            date: new Date(date).toISOString(),
            priority: 2,
            data: {
              totalVotes: cumulativeVotesOnDate,
              uniqueVoters: uniqueVotersOnDate,
              sentimentChanges: cumulativeVotesOnDate - uniqueVotersOnDate,
              volatility: uniqueVotersOnDate > 0 ? ((cumulativeVotesOnDate - uniqueVotersOnDate) / uniqueVotersOnDate) * 100 : 0,
              options: [],
              lastCalculated: new Date().toISOString()
            },
            filterInfo,
            tooltip: `Vote Surge: ${new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}\n${uniqueVotersOnDate} unique votes, ${cumulativeVotesOnDate} total votes\n${cumulativeVotesOnDate - uniqueVotersOnDate} sentiment changes, ${uniqueVotersOnDate > 0 ? ((cumulativeVotesOnDate - uniqueVotersOnDate) / uniqueVotersOnDate * 100).toFixed(1) : 0}% volatility`
          };
          
          markers.push(surgeMarker);
          console.log(`✅ Created Vote Surge marker: ${date} (${count} votes)`);
        }
      });
    }

    // 3. Unique Voter Milestones (250, 1k, 5k, 10k, 50k+)
    const milestoneThresholds = [250, 1000, 5000, 10000, 50000];
    const reachedMilestones = milestoneThresholds.filter(threshold => uniqueVoters >= threshold);
    
    if (reachedMilestones.length > 0) {
      console.log(`🎯 Creating unique voter milestones: ${reachedMilestones.join(', ')}`);
      
      reachedMilestones.forEach(threshold => {
        // Find the date when this milestone was reached
        let milestoneDate = null;
        Object.entries(uniqueVotersByDate).forEach(([date, count]) => {
          if (count >= threshold && !milestoneDate) {
            milestoneDate = date;
          }
        });
        
        if (milestoneDate) {
          const cumulativeVotesOnDate = cumulativeByDate[milestoneDate];
          
          const milestoneMarker = {
            type: 'milestone',
            label: `${threshold.toLocaleString()} voters milestone`,
            date: new Date(milestoneDate).toISOString(),
            priority: 3,
            data: {
              totalVotes: cumulativeVotesOnDate,
              uniqueVoters: threshold,
              sentimentChanges: cumulativeVotesOnDate - threshold,
              volatility: threshold > 0 ? ((cumulativeVotesOnDate - threshold) / threshold) * 100 : 0,
              options: [],
              lastCalculated: new Date().toISOString()
            },
            filterInfo,
            tooltip: `${threshold.toLocaleString()} voters milestone: ${new Date(milestoneDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}\n${threshold} unique votes, ${cumulativeVotesOnDate} total votes\n${cumulativeVotesOnDate - threshold} sentiment changes, ${threshold > 0 ? ((cumulativeVotesOnDate - threshold) / threshold * 100).toFixed(1) : 0}% volatility`
          };
          
          markers.push(milestoneMarker);
          console.log(`✅ Created ${threshold.toLocaleString()} voters milestone: ${milestoneDate}`);
        }
      });
    }

    // 4. Age Milestones (7, 30, 90, 180, 365 days)
    const pollAge = Math.floor((new Date() - new Date(poll.createdAt)) / (1000 * 60 * 60 * 24));
    const ageMilestones = [7, 30, 90, 180, 365];
    const reachedAgeMilestones = ageMilestones.filter(threshold => pollAge >= threshold);
    
    if (reachedAgeMilestones.length > 0) {
      console.log(`📅 Creating age milestones: ${reachedAgeMilestones.join(', ')} days (current age: ${pollAge} days)`);
      
      reachedAgeMilestones.forEach(threshold => {
        const milestoneDate = new Date(poll.createdAt);
        milestoneDate.setDate(milestoneDate.getDate() + threshold);
        const milestoneDateStr = milestoneDate.toISOString().split('T')[0];
        
        // Find the closest date with data
        let closestDate = null;
        let closestDiff = Infinity;
        
        Object.keys(cumulativeByDate).forEach(date => {
          const diff = Math.abs(new Date(date) - milestoneDate);
          if (diff < closestDiff) {
            closestDiff = diff;
            closestDate = date;
          }
        });
        
        if (closestDate) {
          const uniqueVotersOnDate = uniqueVotersByDate[closestDate];
          const cumulativeVotesOnDate = cumulativeByDate[closestDate];
          
          const ageMilestoneMarker = {
            type: 'age_milestone',
            label: `Day ${threshold}`,
            date: new Date(closestDate).toISOString(),
            priority: 4,
            data: {
              totalVotes: cumulativeVotesOnDate,
              uniqueVoters: uniqueVotersOnDate,
              sentimentChanges: cumulativeVotesOnDate - uniqueVotersOnDate,
              volatility: uniqueVotersOnDate > 0 ? ((cumulativeVotesOnDate - uniqueVotersOnDate) / uniqueVotersOnDate) * 100 : 0,
              options: [],
              lastCalculated: new Date().toISOString()
            },
            filterInfo,
            tooltip: `Day ${threshold}: ${new Date(closestDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}\n${uniqueVotersOnDate} unique votes, ${cumulativeVotesOnDate} total votes\n${cumulativeVotesOnDate - uniqueVotersOnDate} sentiment changes, ${uniqueVotersOnDate > 0 ? ((cumulativeVotesOnDate - uniqueVotersOnDate) / uniqueVotersOnDate * 100).toFixed(1) : 0}% volatility`
          };
          
          markers.push(ageMilestoneMarker);
          console.log(`✅ Created ${threshold} days age milestone: ${closestDate}`);
        }
      });
    }

    // Apply 2-markers-per-day rule
    console.log(`\n📋 Applying 2-markers-per-day rule...`);
    const markersByDay = new Map();
    
    markers.forEach(marker => {
      const dayKey = new Date(marker.date).toISOString().split('T')[0];
      
      if (!markersByDay.has(dayKey) || marker.priority > markersByDay.get(dayKey).priority) {
        markersByDay.set(dayKey, marker);
      }
    });
    
    // Convert back to array and sort by date
    const finalMarkers = Array.from(markersByDay.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    console.log(`\n📊 Final Markers (${finalMarkers.length}):`);
    finalMarkers.forEach((marker, index) => {
      console.log(`   ${index + 1}. ${marker.label} (${marker.type})`);
      console.log(`      Date: ${new Date(marker.date).toLocaleDateString()}`);
      console.log(`      Priority: ${marker.priority}`);
    });

    // Update poll with new markers
    await prisma.poll.update({
      where: { id: poll.id },
      data: { 
        markers: { 
          milestones: finalMarkers 
        } 
      }
    });

    console.log(`\n✅ Successfully updated poll with ${finalMarkers.length} markers`);

  } catch (error) {
    console.error(`❌ Error generating markers:`, error);
  } finally {
    await prisma.$disconnect();
  }
}

// Get poll number from command line argument
const pollNumber = process.argv[2];

if (!pollNumber) {
  console.log('Usage: node generate-markers.js <poll-secure-hash>');
  process.exit(1);
}

generateMarkers(pollNumber); 