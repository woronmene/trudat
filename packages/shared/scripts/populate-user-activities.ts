import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function populateUserActivities() {
  console.log('Starting to populate UserActivity records from existing Vote data...');

  try {
    // Get all votes with location data
    const votes = await prisma.vote.findMany({
      include: {
        user: true,
        poll: true,
        voteLocation: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`Found ${votes.length} votes to process`);

    let created = 0;
    let skipped = 0;

    for (const vote of votes) {
      // Check if UserActivity already exists for this vote
      const existingActivity = await prisma.userActivity.findFirst({
        where: {
          userId: vote.userId,
          pollId: vote.poll.id,
          action: 'vote',
          timestamp: vote.createdAt
        }
      });

      if (existingActivity) {
        skipped++;
        continue;
      }

      // Create UserActivity record from vote data
      await prisma.userActivity.create({
        data: {
          userId: vote.userId,
          pollId: vote.poll.id,
          action: 'vote',
          latitude: vote.latitude,
          longitude: vote.longitude,
          country: vote.voteLocation?.country,
          city: vote.voteLocation?.city,
          region: vote.voteLocation?.region,
          platform: 'mobile', // Votes are mobile-only
          timestamp: vote.createdAt,
          metadata: {
            optionId: vote.optionId,
            pollNumber: vote.pollNumber,
            voteId: vote.id
          }
        }
      });

      created++;
      
      if (created % 100 === 0) {
        console.log(`Created ${created} UserActivity records...`);
      }
    }

    console.log(`✅ Population complete!`);
    console.log(`- Created: ${created} UserActivity records`);
    console.log(`- Skipped: ${skipped} existing records`);

  } catch (error) {
    console.error('Error populating UserActivity records:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the population script
populateUserActivities();
