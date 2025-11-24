import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollId } = await req.json();

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if user is already subscribed
    const existingSubscription = await prisma.pollSubscription.findFirst({
      where: {
        userId: session.user.id,
        pollId: pollId
      }
    });

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'Already subscribed to this poll' },
        { status: 400 }
      );
    }

    // Create subscription
    const subscription = await prisma.pollSubscription.create({
      data: {
        userId: session.user.id,
        pollId: pollId
      }
    });

    return NextResponse.json(subscription);
  } catch (error) {
    console.error('Error subscribing to poll:', error);
    return NextResponse.json(
      { error: 'Failed to subscribe to poll' },
      { status: 500 }
    );
  }
} 