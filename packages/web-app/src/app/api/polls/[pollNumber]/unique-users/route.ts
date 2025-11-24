import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const pollNumber = await Promise.resolve(await params.pollNumber);

    // First get the poll to get its ID
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get unique users who voted on this poll
    const votes = await prisma.vote.findMany({
      where: {
        pollId: poll.id
      },
      select: {
        user: {
          select: {
            id: true,
            username: true,
            image: true
          }
        }
      }
    });

    // Get unique users using a Set
    const uniqueUsers = Array.from(new Set(votes.map(vote => vote.user.id))).map(userId => 
      votes.find(vote => vote.user.id === userId)?.user
    ).filter(Boolean);

    return NextResponse.json(uniqueUsers);
  } catch (error) {
    console.error('Error fetching unique users:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 