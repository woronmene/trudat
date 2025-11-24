const { PrismaClient } = require('@prisma/client');
const { MongoClient } = require('mongodb');

const prisma = new PrismaClient();

// Copy the functions from pry-markers.js but fix the update operation
function getTechnicalFilterName(locationFilter, filterMode) {
  if (!locationFilter) {
    return 'glo_bal';
  }
  
  const locationCode = locationFilter.toUpperCase().substring(0, 3);
  const modeCode = filterMode === 'include' ? 'inc' : 'exc';
  return `${locationCode}_${modeCode}`;
}

function getDefaultFilter(poll) {
  if (poll.defaultFilter && poll.defaultFilter !== 'glo_bal') {
    let locationFilter = null;
    let filterMode = 'include';
    
    if (poll.defaultFilter.startsWith('NIG_')) {
      locationFilter = 'Nigeria';
      filterMode = poll.defaultFilter.endsWith('_inc') ? 'include' : 'exclude';
    } else if (poll.defaultFilter.startsWith('USA_')) {
      locationFilter = 'United States';
      filterMode = poll.defaultFilter.endsWith('_inc') ? 'include' : 'exclude';
    } else if (poll.defaultFilter.startsWith('UK_')) {
      locationFilter = 'United Kingdom';
      filterMode = poll.defaultFilter.endsWith('_inc') ? 'include' : 'exclude';
    }
    
    return {
      locationFilter: locationFilter,
      filterMode: filterMode
    };
  } else {
    return {
      locationFilter: null,
      filterMode: 'include'
    };
  }
}

async function calculateCumulativeAnalytics(pollNumber, targetDate, locationFilter, poll) {
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);
  
  const votes = await prisma.vote.findMany({
    where: {
      pollNumber,
      createdAt: {
        lte: endOfDay
      }
    },
    select: {
      userId: true,
      optionId: true,
      latitude: true,
      longitude: true,
      createdAt: true
    },
    orderBy: {
      createdAt: 'asc'
    }
  });

  let filteredVotes = votes;
  if (locationFilter) {
    filteredVotes = votes.filter(vote => {
      const voteLocation = getLocationFromCoordinates(vote.latitude, vote.longitude);
      return voteLocation === locationFilter;
    });
  }

  const uniqueVoters = new Set(filteredVotes.map(vote => vote.userId));
  const X = uniqueVoters.size;
  const Y = filteredVotes.length;
  const Z = Y - X;
  const V = X > 0 ? (Z / X) * 100 : 0;

  const optionVotes = {};
  filteredVotes.forEach(vote => {
    optionVotes[vote.optionId] = (optionVotes[vote.optionId] || 0) + 1;
  });

  const options = Object.entries(optionVotes).map(([optionId, votes]) => ({
    id: optionId,
    votes: votes,
    percentage: Y > 0 ? (votes / Y) * 100 : 0
  }));

  return { X, Y, Z, V, options };
}

function getLocationFromCoordinates(latitude, longitude) {
  if (latitude >= 4 && latitude <= 14 && longitude >= 3 && longitude <= 15) {
    return 'Nigeria';
  } else if (latitude >= 25 && latitude <= 50 && longitude >= -125 && longitude <= -65) {
    return 'United States';
  } else if (latitude >= 49 && latitude <= 61 && longitude >= -8 && longitude <= 2) {
    return 'United Kingdom';
  }
  return 'Unknown';
}

async function checkVoteSurge(pollNumber, targetDate, locationFilter, poll) {
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  const dayVotes = await prisma.vote.count({
    where: {
      pollNumber,
      createdAt: {
        gte: startOfDay,
        lte: endOfDay
      }
    }
  });

  if (dayVotes >= 10) {
    const analytics = await calculateCumulativeAnalytics(pollNumber, targetDate, locationFilter, poll);
    return analytics;
  }

  return null;
}

async function checkUniqueVoterMilestones(pollNumber, targetDate, locationFilter, poll) {
  const analytics = await calculateCumulativeAnalytics(pollNumber, targetDate, locationFilter, poll);
  const milestones = [50, 100, 250, 500, 1000, 5000, 10000, 50000];
  
  for (const milestone of milestones) {
    if (analytics.X >= milestone) {
      return { milestone, ...analytics };
    }
  }
  
  return null;
}

async function checkAgeMilestones(pollNumber, targetDate, locationFilter, poll) {
  const daysSinceCreation = Math.floor((targetDate - poll.createdAt) / (1000 * 60 * 60 * 24));
  const ageMilestones = [7, 30, 60, 90, 180, 360];
  
  if (ageMilestones.includes(daysSinceCreation)) {
    const analytics = await calculateCumulativeAnalytics(pollNumber, targetDate, locationFilter, poll);
    return { daysSinceCreation, ...analytics };
  }
  
  return null;
}

async function generatePrimaryMarkersForPollAndFilter(poll, filter) {
  const { locationFilter, filterMode } = filter;
  
  console.log(`   📍 Processing primary filter: ${locationFilter || 'Global'} (${filterMode})`);
  
  const voteDates = await prisma.vote.findMany({
    where: { pollNumber: poll.secureHash },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' }
  });

  const uniqueVoteDates = [...new Set(
    voteDates.map(vote => vote.createdAt.toISOString().split('T')[0])
  )].sort();

  const milestoneDates = new Set(uniqueVoteDates);
  
  const ageMilestones = [7, 30, 60, 90, 180, 360];
  const today = new Date();
  const daysSinceCreation = Math.floor((today - poll.createdAt) / (1000 * 60 * 60 * 24));
  
  for (const age of ageMilestones) {
    if (daysSinceCreation >= age) {
      const milestoneDate = new Date(poll.createdAt);
      milestoneDate.setDate(milestoneDate.getDate() + age);
      const milestoneDateStr = milestoneDate.toISOString().split('T')[0];
      milestoneDates.add(milestoneDateStr);
    }
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  milestoneDates.add(yesterdayStr);

  const uniqueDates = [...milestoneDates].sort();

  console.log(`   📅 Processing ${uniqueDates.length} dates (${uniqueVoteDates.length} vote dates + ${uniqueDates.length - uniqueVoteDates.length} milestone dates)`);

  const milestones = [];
  const eventsByDay = {};

  for (const dateStr of uniqueDates) {
    const targetDate = new Date(dateStr);
    const dayKey = dateStr;
    eventsByDay[dayKey] = [];

    const surgeEvent = await checkVoteSurge(poll.secureHash, targetDate, locationFilter, poll);
    if (surgeEvent) {
      eventsByDay[dayKey].push({
        type: 'vote_surge',
        title: 'Vote Surge',
        priority: 4,
        analytics: surgeEvent,
        date: targetDate
      });
    }

    const milestoneEvent = await checkUniqueVoterMilestones(poll.secureHash, targetDate, locationFilter, poll);
    if (milestoneEvent) {
      eventsByDay[dayKey].push({
        type: 'milestone',
        title: `${milestoneEvent.milestone} voters`,
        priority: 3,
        analytics: milestoneEvent,
        date: targetDate
      });
    }

    const ageEvent = await checkAgeMilestones(poll.secureHash, targetDate, locationFilter, poll);
    if (ageEvent) {
      eventsByDay[dayKey].push({
        type: 'age_milestone',
        title: `Day ${ageEvent.daysSinceCreation}`,
        priority: 2,
        analytics: ageEvent,
        date: targetDate
      });
    }

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (dateStr === yesterdayStr) {
      const analytics = await calculateCumulativeAnalytics(poll.secureHash, targetDate, locationFilter, poll);
      if (analytics.Y > 0) {
        eventsByDay[dayKey].push({
          type: 'yesterday',
          title: 'Yesterday',
          priority: 1,
          analytics: analytics,
          date: targetDate
        });
      }
    }
  }

  let totalEventsFound = 0;
  let eventTypes = { vote_surge: 0, milestone: 0, age_milestone: 0, yesterday: 0 };
  Object.keys(eventsByDay).forEach(dayKey => {
    const dayEvents = eventsByDay[dayKey];
    if (dayEvents.length > 0) {
      totalEventsFound++;
      dayEvents.sort((a, b) => a.priority - b.priority);
      
      const selectedEvent = dayEvents[0];
      eventTypes[selectedEvent.type] = (eventTypes[selectedEvent.type] || 0) + 1;
      
      const milestone = {
        type: selectedEvent.type,
        label: selectedEvent.title,
        date: selectedEvent.date.toISOString(),
        priority: selectedEvent.priority,
        data: {
          totalVotes: selectedEvent.analytics.Y,
          uniqueVoters: selectedEvent.analytics.X,
          sentimentChanges: selectedEvent.analytics.Z,
          volatility: selectedEvent.analytics.V,
          options: selectedEvent.analytics.options,
          lastCalculated: new Date().toISOString()
        },
        filterInfo: {
          locationFilter: locationFilter,
          filterMode: filterMode,
          isDefault: true
        },
        tooltip: `${selectedEvent.title}: ${selectedEvent.date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}\n${selectedEvent.analytics.X} unique votes, ${selectedEvent.analytics.Y} total votes\n${selectedEvent.analytics.Z} sentiment changes, ${Math.round(selectedEvent.analytics.V * 100) / 100}% volatility`
      };
      
      milestones.push(milestone);
    }
  });

  console.log(`   📊 Found events on ${totalEventsFound} out of ${uniqueDates.length} dates`);
  console.log(`   📊 Event breakdown:`, eventTypes);
  return milestones;
}

async function generatePrimaryMarkersForPoll(pollNumber) {
  try {
    console.log(`🔍 Generating Primary Markers for poll: ${pollNumber}\n`);

    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        secureHash: true,
        title: true,
        status: true,
        createdAt: true,
        defaultFilter: true,
        locationFilterType: true,
        locationFilterLocations: true,
        markers: true
      }
    });

    if (!poll) {
      console.error(`❌ Poll not found: ${pollNumber}`);
      return;
    }

    console.log(`📊 Poll: ${poll.title}`);
    console.log(`📅 Created: ${poll.createdAt.toLocaleDateString()}`);
    console.log(`📍 Default filter: ${poll.defaultFilter || 'glo_bal'}`);
    console.log(`📍 Location filter: ${poll.locationFilterType} - ${poll.locationFilterLocations?.join(', ') || 'none'}\n`);

    const voteCount = await prisma.vote.count({
      where: { pollNumber: poll.secureHash }
    });

    if (voteCount === 0) {
      console.log('⚠️ No votes found for this poll');
      return;
    }

    console.log(`📈 Total votes: ${voteCount}\n`);

    const defaultFilter = getDefaultFilter(poll);
    console.log(`📍 Primary filter: ${defaultFilter.locationFilter || 'Global'} (${defaultFilter.filterMode})`);

    const primaryMilestones = await generatePrimaryMarkersForPollAndFilter(poll, defaultFilter);
    console.log(`   ✅ Generated ${primaryMilestones.length} primary milestones\n`);

    const newMarkers = {
      metadata: {
        lastUpdated: new Date().toISOString(),
        calculationVersion: "3.3",
        pollCreatedAt: poll.createdAt.toISOString(),
        hasLocationFilter: poll.locationFilterType && poll.locationFilterType !== 'GLOBAL',
        totalMilestones: primaryMilestones.length,
        baseMarkers: 0,
        calculatedMarkers: primaryMilestones.length
      }
    };

    if (defaultFilter.locationFilter) {
      newMarkers[getTechnicalFilterName(defaultFilter.locationFilter, defaultFilter.filterMode)] = {
        milestones: primaryMilestones,
        metadata: {
          filterName: `${defaultFilter.locationFilter} (${defaultFilter.filterMode})`,
          totalMilestones: primaryMilestones.length,
          lastCalculated: new Date().toISOString()
        }
      };
    } else {
      newMarkers['glo_bal'] = {
        milestones: primaryMilestones,
        metadata: {
          filterName: "Global Filter",
          totalMilestones: primaryMilestones.length,
          lastCalculated: new Date().toISOString()
        }
      };
    }

    // FINAL FIX - Use MongoDB native driver to bypass Prisma ObjectId issues
    console.log('🔄 Updating poll with markers using MongoDB native driver...');
    try {
      // Get the DATABASE_URL from environment
      const databaseUrl = process.env.DATABASE_URL;
      if (!databaseUrl) {
        throw new Error('DATABASE_URL environment variable not found');
      }

      const client = new MongoClient(databaseUrl);
      await client.connect();
      
      const db = client.db();
      const pollsCollection = db.collection('Poll');
      
      // Update using MongoDB native driver
      const updateResult = await pollsCollection.updateOne(
        { secureHash: poll.secureHash },
        { $set: { markers: newMarkers } }
      );
      
      await client.close();
      
      console.log('✅ MongoDB native update completed');
      console.log('   - matchedCount:', updateResult.matchedCount);
      console.log('   - modifiedCount:', updateResult.modifiedCount);
      
      // Verify the update
      const verification = await prisma.poll.findFirst({
        where: { secureHash: poll.secureHash },
        select: { markers: true }
      });
      
      if (verification.markers) {
        console.log('✅ Markers successfully written to database');
        console.log(`📊 Total milestones in DB: ${verification.markers.metadata?.totalMilestones || 0}`);
      } else {
        console.log('❌ Markers not found in database after update');
      }
      
    } catch (updateError) {
      console.error('❌ MongoDB native update error:', updateError.message);
      throw updateError;
    }

    console.log(`✅ Successfully updated poll ${poll.secureHash}`);
    console.log(`📊 Total primary milestones: ${primaryMilestones.length}`);

  } catch (error) {
    console.error(`❌ Error processing poll ${pollNumber}:`, error);
  }
}

async function main() {
  const pollNumber = process.argv[2];
  
  if (!pollNumber) {
    console.error('❌ Please provide a poll number');
    console.log('Usage: node working-pry-markers.js <poll-secure-hash>');
    process.exit(1);
  }

  try {
    await generatePrimaryMarkersForPoll(pollNumber);
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
} 