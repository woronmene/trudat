import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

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

    // Check if the user has voted
    const vote = await prisma.vote.findFirst({
      where: {
        pollId: poll.id,
        userId: session.user.id,
      },
      select: {
        id: true,
        optionId: true,
        createdAt: true,
      },
    });

    return NextResponse.json(vote);
  } catch (error) {
    console.error('Error checking vote:', error);
    return NextResponse.json(
      { error: 'Failed to check vote' },
      { status: 500 }
    );
  }
} 