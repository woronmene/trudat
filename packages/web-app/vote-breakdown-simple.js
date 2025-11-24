const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function voteBreakdown() {
  try {
    console.log('🔍 Vote Breakdown Analysis...\n');
    
    const pollNumber = 'dX2QQx4OCGMafyWDATR6jFSo';
    
    // Get poll options
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        title: true,
        options: {
          select: {
            id: true,
            text: true
          }
        }
      }
    });

    if (!poll) {
      console.log('❌ Poll not found');
      return;
    }

    console.log(`📊 Poll: ${poll.title}`);
    console.log('');

    // Get all votes
    const votes = await prisma.vote.findMany({
      where: {
        optionId: { in: poll.options.map(opt => opt.id) }
      },
      select: {
        id: true,
        latitude: true,
        longitude: true,
        userId: true,
        createdAt: true,
        option: {
          select: {
            text: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    console.log(`📈 Total votes in database: ${votes.length}`);
    console.log('');

    // 1. Votes by location
    console.log('🌍 VOTES BY LOCATION:');
    const locationCounts = {};
    
    votes.forEach(vote => {
      if (vote.latitude && vote.longitude) {
        let location = 'Unknown';
        
        if (vote.latitude >= 4 && vote.latitude <= 14 && vote.longitude >= 3 && vote.longitude <= 15) {
          location = 'Nigeria';
        } else if (vote.latitude >= 25 && vote.latitude <= 50 && vote.longitude >= -125 && vote.longitude <= -65) {
          location = 'United States';
        } else if (vote.latitude >= 50 && vote.latitude <= 60 && vote.longitude >= -8 && vote.longitude <= 2) {
          location = 'United Kingdom';
        } else if (vote.latitude >= 22 && vote.latitude <= 26 && vote.longitude >= 51 && vote.longitude <= 57) {
          location = 'Dubai/UAE';
        } else {
          location = `Other (${vote.latitude.toFixed(2)}, ${vote.longitude.toFixed(2)})`;
        }
        
        locationCounts[location] = (locationCounts[location] || 0) + 1;
      } else {
        locationCounts['No Location'] = (locationCounts['No Location'] || 0) + 1;
      }
    });

    Object.entries(locationCounts).forEach(([location, count]) => {
      console.log(`   ${location}: ${count} votes`);
    });
    console.log('');

    // 2. Sentiment changes analysis
    console.log('🔄 SENTIMENT CHANGES ANALYSIS:');
    
    const userVotes = {};
    const sentimentChanges = [];
    
    votes.forEach(vote => {
      if (vote.userId) {
        if (!userVotes[vote.userId]) {
          userVotes[vote.userId] = [];
        }
        userVotes[vote.userId].push(vote);
      }
    });

    Object.entries(userVotes).forEach(([userId, userVoteList]) => {
      if (userVoteList.length > 1) {
        // Sort by creation time
        userVoteList.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        
        // Check for sentiment changes (different options)
        for (let i = 1; i < userVoteList.length; i++) {
          const firstVote = userVoteList[0];
          const currentVote = userVoteList[i];
          
          if (firstVote.option.text !== currentVote.option.text) {
            sentimentChanges.push({
              userId,
              firstVote: firstVote.option.text,
              changedTo: currentVote.option.text,
              date: currentVote.createdAt,
              location: getLocationName(currentVote.latitude, currentVote.longitude)
            });
          }
        }
      }
    });

    console.log(`   Total users with multiple votes: ${Object.keys(userVotes).filter(userId => userVotes[userId].length > 1).length}`);
    console.log(`   Total sentiment changes: ${sentimentChanges.length}`);
    console.log('');

    // Show sentiment changes by location
    const sentimentByLocation = {};
    sentimentChanges.forEach(change => {
      const location = change.location;
      sentimentByLocation[location] = (sentimentByLocation[location] || 0) + 1;
    });

    console.log('🔄 Sentiment Changes by Location:');
    Object.entries(sentimentByLocation).forEach(([location, count]) => {
      console.log(`   ${location}: ${count} changes`);
    });
    console.log('');

    // Show detailed sentiment changes
    console.log('📋 DETAILED SENTIMENT CHANGES:');
    sentimentChanges.forEach((change, index) => {
      console.log(`   ${index + 1}. User ${change.userId.slice(-6)}: "${change.firstVote}" → "${change.changedTo}" (${change.location}) - ${change.date.toISOString().split('T')[0]}`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

function getLocationName(lat, lng) {
  if (!lat || !lng) return 'No Location';
  
  if (lat >= 4 && lat <= 14 && lng >= 3 && lng <= 15) {
    return 'Nigeria';
  } else if (lat >= 25 && lat <= 50 && lng >= -125 && lng <= -65) {
    return 'United States';
  } else if (lat >= 50 && lat <= 60 && lng >= -8 && lng <= 2) {
    return 'United Kingdom';
  } else if (lat >= 22 && lat <= 26 && lng >= 51 && lng <= 57) {
    return 'Dubai/UAE';
  } else {
    return `Other (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
  }
}

voteBreakdown(); 