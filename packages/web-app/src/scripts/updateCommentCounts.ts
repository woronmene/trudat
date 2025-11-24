const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updateCommentCounts() {
  try {
    // Get all polls
    const polls = await prisma.poll.findMany({
      include: {
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });
    let updatedCount = 0;

    for (const poll of polls) {
      const actualCommentCount = poll._count.comments;
      const storedCommentCount = poll.commentCount || 0;

      if (actualCommentCount !== storedCommentCount) {
        // Update the commentCount field
        await prisma.poll.update({
          where: { id: poll.id },
          data: { commentCount: actualCommentCount },
        });
        updatedCount++;
      }
    }
  } catch (error) {
    console.error('Error in process:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
updateCommentCounts()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  }); 