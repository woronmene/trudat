const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugVotes() {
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
    poll.options.forEach(opt => {
    });

    // Get all votes for this poll
    const allVotes = await prisma.vote.findMany({
      where: { pollNumber: pollNumber },
      take: 10 // Just get first 10 for debugging
    });
    allVotes.forEach((vote, index) => {
      const option = poll.options.find(opt => opt.id === vote.optionId);
    });

    // Get vote counts by option
    const voteCounts = await prisma.vote.groupBy({
      by: ['optionId'],
      where: { pollNumber: pollNumber },
      _count: { optionId: true }
    });
    voteCounts.forEach(count => {
      const option = poll.options.find(opt => opt.id === count.optionId);
    });

    // Check if there are any votes at all
    const totalVotes = await prisma.vote.count({
      where: { pollNumber: pollNumber }
    });
  } catch (error) {
    console.error('❌ Error debugging votes:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
debugVotes(); 