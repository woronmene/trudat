import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ votes: [] });
    }

    const pollNumber = await Promise.resolve(await params.pollNumber);

    // First get the poll to get its ID
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get user's votes for this poll
    const votes = await prisma.vote.findMany({
      where: {
        pollId: poll.id,
        user: {
          email: session.user.email
        }
      },
      select: {
        optionId: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({
      votes: votes.map(vote => ({
        optionId: vote.optionId,
        timestamp: vote.createdAt.toISOString()
      }))
    });
  } catch (error) {
    console.error('Error fetching user votes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user votes' },
      { status: 500 }
    );
  }
} 