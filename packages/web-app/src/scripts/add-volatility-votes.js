const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function addVolatilityVotes() {
  const pollNumber = 'vdm-hash-5-1748372152693';
  
  try {
    // Get the poll and its options
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      include: { options: true }
    });

    if (!poll) {
      console.error('❌ Poll not found');
      return;
    }
    // Get option IDs using ObjectId format
    const notSureOption = poll.options.find(opt => opt.text === 'Not sure');
    const noJesusOption = poll.options.find(opt => opt.text === 'No, Jesus is');
    const noOption = poll.options.find(opt => opt.text === 'No');

    if (!notSureOption || !noJesusOption || !noOption) {
      console.error('❌ Required options not found');
      return;
    }
    // Find 367 unique users who voted 'Not sure' on this poll
    const notSureVoters = await prisma.vote.findMany({
      where: {
        pollNumber: pollNumber,
        optionId: notSureOption.id
      },
      select: { userId: true },
      distinct: ['userId'],
      take: 367
    });

    // Find 78 unique users who voted 'No' on this poll
    const noVoters = await prisma.vote.findMany({
      where: {
        pollNumber: pollNumber,
        optionId: noOption.id
      },
      select: { userId: true },
      distinct: ['userId'],
      take: 78
    });
    // Prepare new votes for 'No, Jesus is' on the correct dates
    const july2Date = new Date('2025-07-02T12:00:00.000Z');
    const july3Date = new Date('2025-07-03T12:00:00.000Z');

    const july2Votes = notSureVoters.map((voter, index) => ({
      pollNumber: pollNumber,
      userId: voter.userId,
      optionId: noJesusOption.id,
      createdAt: new Date(july2Date.getTime() + (index * 1000)),
      latitude: 5.889506 + (Math.random() - 0.5) * 0.1,
      longitude: 8.286135 + (Math.random() - 0.5) * 0.1
    }));

    const july3Votes = noVoters.map((voter, index) => ({
      pollNumber: pollNumber,
      userId: voter.userId,
      optionId: noJesusOption.id,
      createdAt: new Date(july3Date.getTime() + (index * 1000)),
      latitude: 5.889506 + (Math.random() - 0.5) * 0.1,
      longitude: 8.286135 + (Math.random() - 0.5) * 0.1
    }));

    const allVotes = [...july2Votes, ...july3Votes];
    if (allVotes.length > 0) {
      const result = await prisma.vote.createMany({
        data: allVotes
      });
    } else {
    }

    // Verify the changes
    const totalVotesAfter = await prisma.vote.count({
      where: { pollNumber: pollNumber }
    });
  } catch (error) {
    console.error('❌ Error adding volatility votes:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
addVolatilityVotes(); 