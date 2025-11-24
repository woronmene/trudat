const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function countCommentsAndActivateForums() {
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
      },
    });
    for (const poll of polls) {
      const commentCount = poll._count.comments;
      if (commentCount >= 1000) {
        // Check if forum already exists
        const existingForum = await prisma.forumPost.findFirst({
          where: {
            pollId: poll.id,
          },
        });

        if (!existingForum) {
          // Create forum post
          await prisma.forumPost.create({
            data: {
              title: `Discussion: ${poll.title}`,
              content: `Forum discussion for poll: ${poll.title}`,
              pollId: poll.id,
              authorId: poll.userId,
              status: 'active',
            },
          });
        } else {
        }
      } else {
      }
    }
  } catch (error) {
    console.error('Error in process:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
countCommentsAndActivateForums()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Script failed:', error);
    process.exit(1);
  }); 