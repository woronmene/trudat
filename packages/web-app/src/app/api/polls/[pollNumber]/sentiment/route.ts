import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const pollNumber = await params.pollNumber;
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { sentiment } = body;

    if (!sentiment || !['LIKE', 'DISLIKE', 'NEUTRAL'].includes(sentiment)) {
      return NextResponse.json(
        { error: 'Invalid sentiment value. Must be LIKE, DISLIKE, or NEUTRAL' },
        { status: 400 }
      );
    }

    // Try to find the poll by secure hash first
    let poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true },
    });

    // If not found by secure hash, try the userPollNumber
    if (!poll) {
      poll = await prisma.poll.findFirst({
        where: { userPollNumber: pollNumber },
        select: { id: true },
      });
    }

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Upsert the sentiment (create if doesn't exist, update if exists)
    const updatedSentiment = await prisma.pollSentiment.upsert({
      where: {
        userId_pollId: {
          userId: session.user.id,
          pollId: poll.id,
        },
      },
      create: {
        userId: session.user.id,
        pollId: poll.id,
        sentiment,
      },
      update: {
        sentiment,
      },
    });

    return NextResponse.json(updatedSentiment);
  } catch (error) {
    console.error('Error updating sentiment:', error);
    return NextResponse.json(
      { error: 'Failed to update sentiment' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const pollNumber = await Promise.resolve(await params.pollNumber);
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Try to find the poll by secure hash first
    let poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true },
    });

    // If not found by secure hash, try the userPollNumber
    if (!poll) {
      poll = await prisma.poll.findFirst({
        where: { userPollNumber: pollNumber },
        select: { id: true },
      });
    }

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Get user's sentiment for this poll
    const sentiment = await prisma.pollSentiment.findUnique({
      where: {
        userId_pollId: {
          userId: session.user.id,
          pollId: poll.id,
        },
      },
    });

    // Get sentiment counts
    const sentimentCounts = await prisma.pollSentiment.groupBy({
      by: ['sentiment'],
      where: {
        pollId: poll.id,
      },
      _count: {
        sentiment: true,
      },
    });

    // Format the counts
    const counts = {
      LIKE: 0,
      DISLIKE: 0,
      NEUTRAL: 0,
    };
    sentimentCounts.forEach((count) => {
      counts[count.sentiment] = count._count.sentiment;
    });

    return NextResponse.json({
      userSentiment: sentiment?.sentiment || null,
      counts,
    });
  } catch (error) {
    console.error('Error fetching sentiment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sentiment' },
      { status: 500 }
    );
  }
} 