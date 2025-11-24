#!/usr/bin/env node

/**
 * Primary Markers Cronjob Script
 * 
 * This script generates PRIMARY markers for the defaultFilter only.
 * Filter information is ONLY shown on Poll Created marker tooltips.
 * 
 * Usage:
 *   node scripts/pry-markers.js
 *   node scripts/pry-markers.js --dry-run
 *   node scripts/pry-markers.js --poll=POLL_NUMBER
 *   node scripts/pry-markers.js --all
 */

const { PrismaClient } = require('@prisma/client');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

// Simplified country code mapping for script use
function getCountryCode(countryName) {
  const countryMap = {
    'nigeria': 'NGA',
    'united states': 'USA',
    'united states of america': 'USA',
    'united kingdom': 'GBR',
    'germany': 'DEU',
    'japan': 'JPN',
    'south africa': 'ZAF',
    'ghana': 'GHA',
    'canada': 'CAN',
    'australia': 'AUS',
    'france': 'FRA',
    'italy': 'ITA',
    'spain': 'ESP',
    'brazil': 'BRA',
    'india': 'IND',
    'china': 'CHN',
    'russia': 'RUS',
    'mexico': 'MEX',
    'argentina': 'ARG',
    'egypt': 'EGY',
    'kenya': 'KEN',
    'morocco': 'MAR',
    'algeria': 'DZA',
    'tunisia': 'TUN',
    'libya': 'LBY',
    'sudan': 'SDN',
    'ethiopia': 'ETH',
    'uganda': 'UGA',
    'tanzania': 'TZA',
    'zambia': 'ZMB',
    'zimbabwe': 'ZWE',
    'botswana': 'BWA',
    'namibia': 'NAM',
    'angola': 'AGO',
    'mozambique': 'MOZ',
    'madagascar': 'MDG',
    'mauritius': 'MUS',
    'seychelles': 'SYC',
    'comoros': 'COM',
    'cape verde': 'CPV',
    'sao tome and principe': 'STP',
    'equatorial guinea': 'GNQ',
    'gabon': 'GAB',
    'cameroon': 'CMR',
    'central african republic': 'CAF',
    'chad': 'TCD',
    'niger': 'NER',
    'mali': 'MLI',
    'burkina faso': 'BFA',
    'senegal': 'SEN',
    'gambia': 'GMB',
    'guinea-bissau': 'GNB',
    'guinea': 'GIN',
    'sierra leone': 'SLE',
    'liberia': 'LBR',
    'ivory coast': 'CIV',
    'togo': 'TGO',
    'benin': 'BEN',
    'rwanda': 'RWA',
    'burundi': 'BDI',
    'democratic republic of the congo': 'COD',
    'republic of the congo': 'COG',
    'central african republic': 'CAF',
    'south sudan': 'SSD',
    'eritrea': 'ERI',
    'djibouti': 'DJI',
    'somalia': 'SOM'
  };
  
  return countryMap[countryName.toLowerCase()] || countryName.toUpperCase().substring(0, 3);
}

// Helper function to get option breakdown
async function getOptionBreakdown(pollSecureHash, targetDate, locationFilter, filterMode) {
  try {
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);
  
    let whereClause = {
      pollNumber: pollSecureHash,
      createdAt: {
        gte: new Date(pollSecureHash.split('_')[0] ? new Date(pollSecureHash.split('_')[0]) : new Date('2024-01-01')),
        lte: endOfDay
      }
    };
    
    // Add location filtering if specified
    if (locationFilter && filterMode) {
      const countryCode3 = getCountryCode(locationFilter);
      if (countryCode3) {
        if (filterMode === 'exclude') {
          whereClause = { 
            pollNumber: pollSecureHash,
            createdAt: { gte: new Date(pollSecureHash.split('_')[0] ? new Date(pollSecureHash.split('_')[0]) : new Date('2024-01-01')), lte: endOfDay },
            NOT: [{ countryCode3 }]
          };
        } else {
          whereClause = { 
            pollNumber: pollSecureHash,
            createdAt: { gte: new Date(pollSecureHash.split('_')[0] ? new Date(pollSecureHash.split('_')[0]) : new Date('2024-01-01')), lte: endOfDay },
            countryCode3
          };
        }
      }
    }
    
    const votes = await prisma.vote.findMany({
      where: whereClause,
      include: { option: true }
    });
    
    const optionBreakdown = {};
    votes.forEach(vote => {
      const optionId = vote.optionId;
      if (!optionBreakdown[optionId]) {
        optionBreakdown[optionId] = {
    id: optionId,
          text: vote.option.text,
          color: vote.option.color || '#4F46E5',
          votes: 0
        };
      }
      optionBreakdown[optionId].votes++;
    });
    
    return Object.values(optionBreakdown);
  } catch (error) {
    console.error('Error getting option breakdown:', error);
    return [];
  }
}

async function generateKeyDatesForPoll(pollSecureHash, defaultFilter) {
  try {
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollSecureHash },
      include: {
        options: true,
        votes: {
          include: { option: true }
        }
      }
    });

    if (!poll) {
      console.log(`❌ Poll with secureHash ${pollSecureHash} not found`);
  return null;
}

    console.log(`\n🔄 Generating markers for poll: ${poll.title} (${pollSecureHash})`);
    console.log(`📊 Default Filter: ${defaultFilter}`);

    // Determine filter parameters
    const isGlobal = defaultFilter === 'glo_bal';
    const locationFilter = isGlobal ? null : poll.locationFilterLocations[0];
    const filterMode = isGlobal ? null : (poll.locationFilterType === 'INCLUDE' ? 'include' : 'exclude');

    console.log(`📊 Location Filter: ${locationFilter || 'None (Global)'}`);
    console.log(`📊 Filter Mode: ${filterMode || 'None (Global)'}`);

    // Get filtered votes based on defaultFilter
    let filteredVotes = poll.votes;
    if (locationFilter && filterMode) {
      const countryCode3 = getCountryCode(locationFilter);
      if (countryCode3) {
        if (filterMode === 'exclude') {
          filteredVotes = poll.votes.filter(vote => vote.countryCode3 !== countryCode3);
        } else {
          filteredVotes = poll.votes.filter(vote => vote.countryCode3 === countryCode3);
        }
      }
    }

    console.log(`📊 Total votes: ${poll.votes.length}, Filtered votes: ${filteredVotes.length}`);

    // Group votes by date (YYYY-MM-DD)
    const votesByDate = new Map();
    filteredVotes.forEach(vote => {
      const dateKey = vote.createdAt.toISOString().split('T')[0];
      if (!votesByDate.has(dateKey)) {
        votesByDate.set(dateKey, []);
      }
      votesByDate.get(dateKey).push(vote);
    });

    // 3. Generate all potential markers with proper priority system
    const allPotentialMarkers = [];

    // 3a. Find surges (platform rule: >50% above average daily count)
    const dailyVoteCounts = Array.from(votesByDate.entries()).map(([date, votes]) => ({
      date,
      count: votes.length
    }));

    if (dailyVoteCounts.length > 0) {
      const averageDailyVotes = dailyVoteCounts.reduce((sum, day) => sum + day.count, 0) / dailyVoteCounts.length;
      const surgeThreshold = averageDailyVotes * 1.5; // 50% above average

      const surgeDays = dailyVoteCounts.filter(day => day.count > surgeThreshold);
      
      for (const surgeDay of surgeDays) {
        const surgeDate = new Date(surgeDay.date);
        const surgeData = await getOptionBreakdown(poll.secureHash, surgeDate, locationFilter || undefined, filterMode || undefined);
        
        // Get actual vote counts from database for this date
        const endOfDay = new Date(surgeDate);
        endOfDay.setHours(23, 59, 59, 999);
        
        let whereClause = {
          pollNumber: poll.secureHash,
          createdAt: {
            gte: poll.createdAt,
            lte: endOfDay
          }
        };
        
        // Add location filtering if specified
        if (locationFilter && filterMode) {
          const countryCode3 = getCountryCode(locationFilter);
          if (countryCode3) {
            if (filterMode === 'exclude') {
              whereClause = { 
                pollNumber: poll.secureHash,
                createdAt: { gte: poll.createdAt, lte: endOfDay },
                NOT: [{ countryCode3 }]
              };
            } else {
              whereClause = { 
                pollNumber: poll.secureHash,
                createdAt: { gte: poll.createdAt, lte: endOfDay },
                countryCode3
              };
            }
          }
        }
        
        // Get total votes and unique voters
        const totalVotes = await prisma.vote.count({ where: whereClause });
        const uniqueVotersResult = await prisma.vote.groupBy({
          by: ['userId'],
          where: whereClause,
          _count: true
        });
        const uniqueVoters = uniqueVotersResult.length;
        
        // Calculate sentiment changes and volatility
        const sentimentChanges = Math.max(0, totalVotes - uniqueVoters);
        const volatility = uniqueVoters > 0 ? Math.round((sentimentChanges / uniqueVoters) * 100) : 0;
        
        allPotentialMarkers.push({
          type: 'surge',
          label: 'Vote Surge',
          date: surgeDate.toISOString(),
          priority: 2,
          data: {
            totalVotes,
            uniqueVoters,
            optionBreakdown: surgeData,
            sentimentChanges,
            volatility,
            lastCalculated: new Date().toISOString()
          }
        });
      }
    }

    // 3b. Compulsory fixed day milestones (7, 14, 30, 60, 90, 180, 270, 360)
    const fixedDays = [7, 14, 30, 60, 90, 180, 270, 360];
    const now = new Date();
    for (const days of fixedDays) {
      const target = new Date(poll.createdAt);
      target.setDate(target.getDate() + days);
      // Skip future dates
      if (target.getTime() > now.getTime()) continue;
      
      const fixedData = await getOptionBreakdown(poll.secureHash, target, locationFilter || undefined, filterMode || undefined);
      
      // Get actual vote counts from database for this date
      const endOfDay = new Date(target);
      endOfDay.setHours(23, 59, 59, 999);
      
      let whereClause = {
        pollNumber: poll.secureHash,
        createdAt: {
          gte: poll.createdAt,
          lte: endOfDay
        }
      };
      
      // Add location filtering if specified
      if (locationFilter && filterMode) {
        const countryCode3 = getCountryCode(locationFilter);
        if (countryCode3) {
          if (filterMode === 'exclude') {
            whereClause = { 
              pollNumber: poll.secureHash,
              createdAt: { gte: poll.createdAt, lte: endOfDay },
              NOT: [{ countryCode3 }]
            };
          } else {
            whereClause = { 
              pollNumber: poll.secureHash,
              createdAt: { gte: poll.createdAt, lte: endOfDay },
              countryCode3
            };
          }
        }
      }
      
      // Get total votes and unique voters
      const totalVotes = await prisma.vote.count({ where: whereClause });
      const uniqueVotersResult = await prisma.vote.groupBy({
        by: ['userId'],
        where: whereClause,
        _count: true
      });
      const uniqueVoters = uniqueVotersResult.length;
      
      // Calculate sentiment changes and volatility
      const sentimentChanges = Math.max(0, totalVotes - uniqueVoters);
      const volatility = uniqueVoters > 0 ? Math.round((sentimentChanges / uniqueVoters) * 100) : 0;
      
      allPotentialMarkers.push({
        type: 'milestone',
        label: `Day ${days}`,
        date: target.toISOString(),
        priority: 4,
        data: {
          totalVotes,
          uniqueVoters,
          optionBreakdown: fixedData,
          sentimentChanges,
          volatility,
          lastCalculated: new Date().toISOString()
        }
      });
    }

    // 3c. Engagement milestones (unique voter count thresholds)
    const engagementThresholds = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000];
    for (const threshold of engagementThresholds) {
      // Find the date when this threshold was first reached
      let cumulativeUniqueVoters = 0;
      let thresholdDate = null;
      
      const sortedDates = Array.from(votesByDate.keys()).sort();
      for (const dateKey of sortedDates) {
        const dayVotes = votesByDate.get(dateKey);
        const dayUniqueVoters = new Set(dayVotes.map(v => v.userId)).size;
        cumulativeUniqueVoters += dayUniqueVoters;
        
        if (cumulativeUniqueVoters >= threshold && !thresholdDate) {
          thresholdDate = new Date(dateKey);
          break;
        }
      }
      
      if (thresholdDate) {
        const engagementData = await getOptionBreakdown(poll.secureHash, thresholdDate, locationFilter || undefined, filterMode || undefined);
        
        // Get actual vote counts from database for this date
        const endOfDay = new Date(thresholdDate);
        endOfDay.setHours(23, 59, 59, 999);
        
        let whereClause = {
          pollNumber: poll.secureHash,
          createdAt: {
            gte: poll.createdAt,
            lte: endOfDay
          }
        };
        
        // Add location filtering if specified
        if (locationFilter && filterMode) {
          const countryCode3 = getCountryCode(locationFilter);
          if (countryCode3) {
            if (filterMode === 'exclude') {
              whereClause = { 
                pollNumber: poll.secureHash,
                createdAt: { gte: poll.createdAt, lte: endOfDay },
                NOT: [{ countryCode3 }]
              };
            } else {
              whereClause = { 
                pollNumber: poll.secureHash,
                createdAt: { gte: poll.createdAt, lte: endOfDay },
                countryCode3
              };
            }
          }
        }
        
        // Get total votes and unique voters
        const totalVotes = await prisma.vote.count({ where: whereClause });
        const uniqueVotersResult = await prisma.vote.groupBy({
          by: ['userId'],
          where: whereClause,
          _count: true
        });
        const uniqueVoters = uniqueVotersResult.length;
        
        // Calculate sentiment changes and volatility
        const sentimentChanges = Math.max(0, totalVotes - uniqueVoters);
        const volatility = uniqueVoters > 0 ? Math.round((sentimentChanges / uniqueVoters) * 100) : 0;
        
        allPotentialMarkers.push({
          type: 'engagement_milestone',
          label: `${threshold} Unique Voters`,
          date: thresholdDate.toISOString(),
          priority: 3,
          data: {
            totalVotes,
            uniqueVoters,
            optionBreakdown: engagementData,
            sentimentChanges,
            volatility,
            lastCalculated: new Date().toISOString()
          }
        });
      }
    }

    // 3d. Yesterday marker (compulsory - most recent calculated marker)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(23, 59, 59, 999);
    
    const yesterdayData = await getOptionBreakdown(poll.secureHash, yesterday, locationFilter || undefined, filterMode || undefined);
    
    // Get actual vote counts from database for yesterday
    const endOfYesterday = new Date(yesterday);
    endOfYesterday.setHours(23, 59, 59, 999);
    
    let whereClause = {
      pollNumber: poll.secureHash,
      createdAt: {
        gte: poll.createdAt,
        lte: endOfYesterday
      }
    };
    
    // Add location filtering if specified
    if (locationFilter && filterMode) {
      const countryCode3 = getCountryCode(locationFilter);
      if (countryCode3) {
        if (filterMode === 'exclude') {
          whereClause = { 
            pollNumber: poll.secureHash,
            createdAt: { gte: poll.createdAt, lte: endOfYesterday },
            NOT: [{ countryCode3 }]
          };
        } else {
          whereClause = { 
            pollNumber: poll.secureHash,
            createdAt: { gte: poll.createdAt, lte: endOfYesterday },
            countryCode3
          };
        }
      }
    }
    
    // Get total votes and unique voters
    const totalVotes = await prisma.vote.count({ where: whereClause });
    const uniqueVotersResult = await prisma.vote.groupBy({
      by: ['userId'],
      where: whereClause,
      _count: true
    });
    const uniqueVoters = uniqueVotersResult.length;
    
    // Calculate sentiment changes and volatility
    const sentimentChanges = Math.max(0, totalVotes - uniqueVoters);
    const volatility = uniqueVoters > 0 ? Math.round((sentimentChanges / uniqueVoters) * 100) : 0;
    
    allPotentialMarkers.push({
      type: 'yesterday',
      label: 'Yesterday',
      date: yesterday.toISOString(),
      priority: 1,
      data: {
        totalVotes,
        uniqueVoters,
        optionBreakdown: yesterdayData,
        sentimentChanges,
        volatility,
        lastCalculated: new Date().toISOString()
      }
    });

    // 4. Apply priority system - only one marker per day
    const markersByDate = new Map();
    
    allPotentialMarkers.forEach(marker => {
      const dateKey = marker.date.split('T')[0];
      if (!markersByDate.has(dateKey) || marker.priority < markersByDate.get(dateKey).priority) {
        markersByDate.set(dateKey, marker);
      }
    });

    // 5. Convert to array and sort by date
    const finalMarkers = Array.from(markersByDate.values())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 20); // Limit to 20 markers max

    console.log(`✅ Generated ${finalMarkers.length} markers for ${defaultFilter}`);
    
    return {
      milestones: finalMarkers,
      metadata: {
        generatedAt: new Date().toISOString(),
        totalMarkers: finalMarkers.length,
        filter: defaultFilter,
        locationFilter: locationFilter,
        filterMode: filterMode
      }
    };

  } catch (error) {
    console.error(`❌ Error generating markers for poll ${pollSecureHash}:`, error);
    return null;
  }
}

async function clearPollMarkers(pollId) {
  try {
    const result = await prisma.poll.update({
      where: { id: pollId },
      data: {
        markers: {},
        updatedAt: new Date()
      }
    });
    console.log(`🧹 Cleared existing markers for poll ${pollId}`);
    return result;
  } catch (error) {
    console.error(`❌ Error clearing markers for poll ${pollId}:`, error);
    throw error;
  }
}

async function regenerateMarkersForPoll(poll) {
  try {
    console.log(`\n🔄 Regenerating markers for poll: ${poll.title} (${poll.secureHash})`);
    
    // Use the existing defaultFilter
    const defaultFilter = poll.defaultFilter || 'glo_bal';
    
    // Clear existing markers
    await clearPollMarkers(poll.id);
    
    // Generate markers for defaultFilter only
    const markersData = await generateKeyDatesForPoll(poll.secureHash, defaultFilter);
    
    if (!markersData) {
      console.log(`❌ Failed to generate markers for poll ${poll.secureHash}`);
      return;
    }

    // Create markers object with only the defaultFilter
    const pollMarkers = {
      [defaultFilter]: markersData
    };

    // Update poll with new markers using standard Prisma operations
    const updateResult = await prisma.poll.update({
      where: { secureHash: poll.secureHash },
      data: {
        markers: pollMarkers,
        defaultFilter: defaultFilter,
        availableFilters: [defaultFilter], // Only defaultFilter for now
        updatedAt: new Date()
      }
    });

    console.log(`✅ Successfully updated markers for poll ${poll.secureHash}`);
    console.log(`📊 Markers generated: ${markersData.milestones.length}`);
    console.log(`📊 Filter: ${defaultFilter}`);
    
    return updateResult;

  } catch (error) {
    console.error(`❌ Error regenerating markers for poll ${poll.secureHash}:`, error);
    throw error;
  }
}

async function main() {
  try {
    console.log('🚀 Starting Primary Marker Generation...\n');

    const args = process.argv.slice(2);
    const DRY_RUN = args.includes('--dry-run');
    const SPECIFIC_POLL = args.find(arg => arg.startsWith('--poll='))?.split('=')[1];
    const ALL_POLLS = args.includes('--all');

    if (DRY_RUN) {
      console.log('🔍 DRY RUN MODE - No changes will be made\n');
    }

    let polls;
    if (SPECIFIC_POLL) {
      polls = await prisma.poll.findMany({
        where: { 
          secureHash: SPECIFIC_POLL,
          status: 'live'
        },
        select: { id: true, secureHash: true, title: true, defaultFilter: true }
      });
    } else if (ALL_POLLS) {
      polls = await prisma.poll.findMany({
        where: { status: 'live' },
        select: { id: true, secureHash: true, title: true, defaultFilter: true }
      });
    } else {
      // Default behavior: process all live polls
      polls = await prisma.poll.findMany({
        where: { status: 'live' },
        select: { id: true, secureHash: true, title: true, defaultFilter: true }
      });
    }
    
    console.log(`📊 Found ${polls.length} polls to process`);

    if (DRY_RUN) {
      console.log('\n🔍 DRY RUN - Would process the following polls:');
      polls.forEach(poll => {
        console.log(`  - ${poll.title} (${poll.secureHash}) - Default Filter: ${poll.defaultFilter || 'glo_bal'}`);
      });
      return;
    }

    let successCount = 0;
    let errorCount = 0;

    for (const poll of polls) {
      try {
        await regenerateMarkersForPoll(poll);
        successCount++;
      } catch (error) {
        console.error(`❌ Failed to process poll ${poll.secureHash}:`, error.message);
        errorCount++;
      }
    }

    console.log(`\n🎉 Primary Marker Generation Complete!`);
    console.log(`✅ Successfully processed: ${successCount} polls`);
    console.log(`❌ Errors: ${errorCount} polls`);

  } catch (error) {
    console.error('❌ Script failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
  main();
