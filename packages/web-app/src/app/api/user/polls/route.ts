import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const polls = await prisma.poll.findMany({
      where: {
        userId: session.user.id,
        status: 'live',
      },
      include: {
        options: {
          include: {
            _count: {
              select: {
                votes: true,
              },
            },
          },
        },
        _count: {
          select: {
            votes: true,
            comments: true,
            likes: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const processedPolls = polls.map(poll => ({
      id: poll.id,
      title: poll.title,
      secureHash: poll.secureHash,
      isAnonymous: poll.isAnonymous,
      createdAt: poll.createdAt.toISOString(),
      status: poll.status,
      totalVotes: poll._count.votes,
      commentCount: poll._count.comments,
      likeCount: poll._count.likes,
      dislikeCount: 0, // dislikes field doesn't exist in Poll model
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        color: option.color,
        voteCount: option._count?.votes || 0,
      })),
    }));

    return NextResponse.json({
      polls: processedPolls,
      total: polls.length,
    });
  } catch (error) {
    console.error('Error fetching user polls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user polls' },
      { status: 500 }
    );
  }
} 