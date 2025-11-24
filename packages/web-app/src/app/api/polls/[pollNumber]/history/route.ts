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
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const showUsernames = searchParams.get('showUsernames') === 'true';

    const pollNumber = await Promise.resolve(await params.pollNumber);
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      include: {
        options: true,
        user: true
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get all votes for this poll
    const votes = await prisma.vote.findMany({
      where: { pollId: poll.id },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        },
        option: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Group votes by user
    const userVoteHistory = votes.reduce((acc: any[], vote) => {
      const existingUser = acc.find(u => u.user.id === vote.user.id);
      const voteData = {
        optionId: vote.option.id,
        optionText: vote.option.text,
        optionColor: vote.option.color,
        timestamp: vote.createdAt.toISOString(),
        // Remove sensitive location data - only show for admin users
        location: null,
        latitude: null,
        longitude: null
      };

      if (existingUser) {
        existingUser.votes.push(voteData);
      } else {
        acc.push({
          user: vote.user,
          votes: [voteData]
        });
      }
      return acc;
    }, []);

    return NextResponse.json({
      poll,
      userVoteHistory,
      isAdmin: false
    });
  } catch (error) {
    console.error('Error fetching vote history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vote history' },
      { status: 500 }
    );
  }
} 