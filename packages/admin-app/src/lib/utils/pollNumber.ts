import prisma from '@/lib/prisma';

export async function generateUserPollNumber(userId: string): Promise<string> {
  // Get the latest poll number for this user
  const latestPoll = await prisma.poll.findFirst({
    where: {
      userId: userId,
    },
    orderBy: {
      userPollNumber: 'desc',
    },
  });

  let nextNumber = 1;
  if (latestPoll) {
    // Extract the number from the latest poll number
    const match = latestPoll.userPollNumber.match(/\d+$/);
    if (match) {
      nextNumber = parseInt(match[0]) + 1;
    }
  }

  // Format: USER-{userId}-POLL-{number}
  return `USER-${userId}-POLL-${nextNumber.toString().padStart(4, '0')}`;
} 