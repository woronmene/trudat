import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber } = await params;
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Find the poll and its creator
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live',
      },
      select: {
        userId: true,
      },
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found or not active' },
        { status: 404 }
      );
    }

    // Check if user has a creator-level subscription to the poll creator
    // Use direct MongoDB query since Prisma client hasn't been regenerated
    const creatorSubscription = await prisma.$runCommandRaw({
      find: 'CreatorSubscription',
      filter: {
        subscriberId: session.user.id,
        creatorId: poll.userId,
      },
      limit: 1,
    });

    const isSubscribed = creatorSubscription && creatorSubscription.cursor && creatorSubscription.cursor.firstBatch && creatorSubscription.cursor.firstBatch.length > 0;

    return NextResponse.json({
      isNotified: isSubscribed,
    });
  } catch (error) {
    console.error('Error checking notification status:', error);
    return NextResponse.json(
      { error: 'Failed to check notification status' },
      { status: 500 }
    );
  }
} 