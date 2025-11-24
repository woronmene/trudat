import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';

// Define valid poll statuses
const VALID_POLL_STATUSES = ['draft', 'live', 'ended', 'archived'] as const;
type PollStatus = typeof VALID_POLL_STATUSES[number];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;

    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Try to find the poll by secure hash first
    let poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        status: true,
        endDate: true,
        _count: {
          select: {
            votes: true,
            comments: true,
          },
        },
      },
    });

    // If not found by secure hash, try the userPollNumber
    if (!poll) {
      poll = await prisma.poll.findFirst({
        where: { userPollNumber: pollNumber },
        select: {
          id: true,
          status: true,
          endDate: true,
          _count: {
            select: {
              votes: true,
              comments: true,
            },
          },
        },
      });
    }

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(poll);
  } catch (error) {
    console.error('Error fetching poll status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch poll status' },
      { status: 500 }
    );
  }
}

export async function PATCH(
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

    const { pollNumber } = await params;
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status } = body;

    if (!status || !VALID_POLL_STATUSES.includes(status as PollStatus)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    // Try to find the poll by secure hash first
    let poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true, userId: true },
    });
    // If not found by secure hash, try the userPollNumber
    if (!poll) {
      poll = await prisma.poll.findFirst({
        where: { userPollNumber: pollNumber },
        select: { id: true, userId: true },
      });
    }

    // If still not found, try by ID (for backward compatibility)
    if (!poll) {
      poll = await prisma.poll.findUnique({
        where: { id: pollNumber },
        select: { id: true, userId: true },
      });
    }

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }
    // Check if the user owns the poll
    if (poll.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Update the poll status (force updatedAt when archiving so we can display the archive date)
    const data: any = { status };
    if (status === 'archived') {
      data.updatedAt = new Date();
    }

    const updatedPoll = await prisma.poll.update({
      where: { id: poll.id },
      data,
      select: {
        id: true,
        status: true,
        endDate: true,
        updatedAt: true,
        _count: {
          select: {
            votes: true,
            comments: true,
          },
        },
      },
    });

    return NextResponse.json(updatedPoll);
  } catch (error) {
    console.error('Error updating poll status:', error);
    return NextResponse.json(
      { error: 'Failed to update poll status' },
      { status: 500 }
    );
  }
} 