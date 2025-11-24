import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber } = await req.json();

    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      include: { options: true },
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if the user owns the poll
    if (poll.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Check if the poll is already archived
    if (poll.status === 'archived') {
      return NextResponse.json({ error: 'Poll is already archived' }, { status: 400 });
    }

    // Check if the poll is in draft status
    if (poll.status === 'draft') {
      return NextResponse.json({ error: 'Draft polls cannot be deactivated' }, { status: 400 });
    }

    // Deactivate the poll (set to archived)
    const updatedPoll = await prisma.poll.update({
      where: { userPollNumber: pollNumber },
      data: { status: 'archived' },
      include: { options: true },
    });

    return NextResponse.json(updatedPoll);
  } catch (error) {
    console.error('Error deactivating poll:', error);
    return NextResponse.json(
      { error: 'Failed to deactivate poll' },
      { status: 500 }
    );
  }
} 