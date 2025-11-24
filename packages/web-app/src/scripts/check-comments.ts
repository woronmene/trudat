import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkComments() {
  try {
    // Get total comment count
    const totalComments = await prisma.comment.count();
    // Get comments with poll and user info
    const comments = await prisma.comment.findMany({
      take: 5,
      include: {
        poll: {
          select: {
            title: true
          }
        },
        user: {
          select: {
            username: true
          }
        }
      }
    });
    comments.forEach(comment => {
    });

    // Get comment counts by poll
    const commentsByPoll = await prisma.comment.groupBy({
      by: ['pollId'],
      _count: true,
      orderBy: {
        _count: {
          pollId: 'desc'
        }
      },
      take: 5
    });
    for (const poll of commentsByPoll) {
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkComments(); 