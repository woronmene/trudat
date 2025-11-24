const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function listForums() {
  try {
    const polls = await prisma.poll.findMany({
      where: {
        allowComments: true,
      },
      include: {
        _count: {
          select: {
            comments: true,
          },
        },
        forumPosts: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    polls.forEach(poll => {
      const hasForum = poll.forumPosts.length > 0;
      const commentCount = poll._count.comments;
      const qualifies = commentCount >= 1000;
    });

    // Summary
    const totalPolls = polls.length;
    const pollsWithForums = polls.filter(p => p.forumPosts.length > 0).length;
    const pollsQualifying = polls.filter(p => p._count.comments >= 1000).length;
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listForums()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  }); 