import prisma from '@/lib/prisma';

export async function uquser(pollNumber: string): Promise<number> {
  try {
    // Get unique count of users who voted on this poll
    const uniqueUsers = await prisma.vote.groupBy({
      by: ['userId'],
      where: {
        pollNumber: pollNumber
      },
      _count: true
    });

    return uniqueUsers.length;
  } catch (error) {
    console.error('Error calculating unique users:', error);
    return 0;
  }
} 