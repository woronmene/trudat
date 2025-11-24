const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function activateForums() {
  try {
    // Get all polls with comments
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
    });
    let activatedCount = 0;
    let skippedCount = 0;

    for (const poll of polls) {
      const commentCount = poll._count.comments;
      const hasForum = poll.forumPosts.length > 0;
      if (commentCount >= 1000 && !hasForum) {
        try {
          await prisma.forumPost.create({
            data: {
              title: `Discussion: ${poll.title}`,
              content: `Forum discussion for poll: ${poll.title}`,
              pollId: poll.id,
              authorId: poll.userId,
              status: 'active',
            },
          });
          activatedCount++;
        } catch (error) {
          console.error('❌ Error creating forum:', error);
        }
      } else {
        skippedCount++;
      }
    }

    // Summary
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

activateForums()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  }); 