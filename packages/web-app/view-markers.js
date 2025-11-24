const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function showMarkers() {
  try {
    const poll = await prisma.poll.findFirst({
      where: { secureHash: 'vdm-hash-1-1748372151716' },
      select: {
        secureHash: true,
        title: true,
        markers: true
      }
    });

    if (!poll) {
      console.log('Poll not found');
      return;
    }

    console.log('Poll:', poll.title);
    console.log('Secure Hash:', poll.secureHash);
    console.log('\n=== MARKERS ===');
    console.log(JSON.stringify(poll.markers, null, 2));

    // Show summary
    if (poll.markers && poll.markers.metadata) {
      console.log('\n=== SUMMARY ===');
      console.log('Total Milestones:', poll.markers.metadata.totalMilestones);
      console.log('Last Updated:', poll.markers.metadata.lastUpdated);
      console.log('Calculation Version:', poll.markers.metadata.calculationVersion);
    }

    // Show milestones if they exist
    if (poll.markers && poll.markers.glo_bal && poll.markers.glo_bal.milestones) {
      console.log('\n=== MILESTONES ===');
      poll.markers.glo_bal.milestones.forEach((milestone, index) => {
        console.log(`${index + 1}. ${milestone.type}: ${milestone.label} (${milestone.date})`);
        console.log(`   - Unique Voters: ${milestone.data.uniqueVoters}`);
        console.log(`   - Total Votes: ${milestone.data.totalVotes}`);
        console.log(`   - Priority: ${milestone.priority}`);
      });
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

showMarkers(); 