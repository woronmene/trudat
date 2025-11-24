const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function recreateFilteredPollMarkers() {
  try {
    const pollNumber = 'RnbD_S90Bc6FlqbZQHBpWsoo';
    
    console.log('🔧 Recreating markers for filtered poll...');
    console.log('Poll Number:', pollNumber);
    
    // Get the poll
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        title: true,
        secureHash: true,
        locationFilterType: true,
        locationFilterLocations: true,
        defaultFilter: true,
        availableFilters: true,
        markers: true,
        createdAt: true
      }
    });
    
    if (!poll) {
      console.log('❌ Poll not found');
      return;
    }
    
    console.log('\n📊 Poll Details:');
    console.log('Title:', poll.title);
    console.log('Location Filter Type:', poll.locationFilterType);
    console.log('Location Filter Locations:', poll.locationFilterLocations);
    console.log('Default Filter:', poll.defaultFilter);
    console.log('Available Filters:', poll.availableFilters);
    
    if (!poll.markers || !poll.markers.NIG_inc) {
      console.log('❌ No existing markers found to recreate');
      return;
    }
    
    console.log('\n🔍 Existing markers found. Recreating with correct sentiment calculations...');
    
    // Get the existing markers structure
    const existingMarkers = poll.markers.NIG_inc.milestones;
    
    // Recreate markers with correct sentiment calculations
    const recreatedMarkers = [];
    
    for (const marker of existingMarkers) {
      console.log(`\n📅 Processing marker: ${marker.label} (${marker.date})`);
      
      // Calculate correct sentiment changes and volatility
      const totalVotes = marker.data.totalVotes;
      const uniqueVoters = marker.data.uniqueVoters;
      
      // FIXED: Use correct sentiment calculation formula
      const sentimentChanges = Math.max(0, totalVotes - uniqueVoters);
      const volatility = uniqueVoters > 0 ? Math.round((sentimentChanges / uniqueVoters) * 100) : 0;
      
      console.log(`  Total Votes: ${totalVotes}`);
      console.log(`  Unique Voters: ${uniqueVoters}`);
      console.log(`  OLD sentimentChanges: ${marker.data.sentimentChanges}`);
      console.log(`  NEW sentimentChanges: ${sentimentChanges}`);
      console.log(`  OLD volatility: ${marker.data.volatility}`);
      console.log(`  NEW volatility: ${volatility}`);
      
      // Create updated marker data
      const updatedMarker = {
        ...marker,
        data: {
          ...marker.data,
          sentimentChanges: sentimentChanges,
          volatility: volatility,
          lastCalculated: new Date().toISOString()
        }
      };
      
      // Update tooltip with correct values
      const tooltipLines = [
        `${marker.label} (Nigeria only): ${new Date(marker.date).toLocaleDateString()}`,
        `${uniqueVoters} unique votes, ${totalVotes} total votes`,
        `${sentimentChanges} sentiment changes, ${volatility}% volatility`
      ];
      
      updatedMarker.tooltip = tooltipLines.join('\n');
      
      recreatedMarkers.push(updatedMarker);
    }
    
    // Create new markers structure
    const newMarkers = {
      ...poll.markers,
      NIG_inc: {
        ...poll.markers.NIG_inc,
        milestones: recreatedMarkers,
        metadata: {
          ...poll.markers.NIG_inc.metadata,
          lastCalculated: new Date().toISOString()
        }
      },
      metadata: {
        ...poll.markers.metadata,
        lastUpdated: new Date().toISOString(),
        calculationVersion: "3.5" // Increment version to indicate fix
      }
    };
    
    // Update the poll in the database
    await prisma.poll.update({
      where: { id: poll.id },
      data: {
        markers: newMarkers
      }
    });
    
    console.log('\n✅ Successfully recreated markers with correct sentiment calculations!');
    console.log('Updated calculation version to 3.5');
    console.log('All markers now use the correct formula: sentimentChanges = Math.max(0, totalVotes - uniqueVoters)');
    
    // Verify the update
    const updatedPoll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { markers: true }
    });
    
    if (updatedPoll && updatedPoll.markers && updatedPoll.markers.NIG_inc) {
      console.log('\n🔍 Verification - Updated markers:');
      updatedPoll.markers.NIG_inc.milestones.forEach((marker, index) => {
        console.log(`Marker ${index + 1} (${marker.label}): sentimentChanges=${marker.data.sentimentChanges}, volatility=${marker.data.volatility}%`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error recreating markers:', error);
  } finally {
    await prisma.$disconnect();
  }
}

recreateFilteredPollMarkers(); 