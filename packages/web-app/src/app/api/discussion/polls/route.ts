import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const sortBy = searchParams.get('sort') || 'new';

    let orderBy = {};
    switch (sortBy) {
      case 'new':
        orderBy = { createdAt: 'desc' };
        break;
      case 'top':
        orderBy = { votes: { _count: 'desc' } };
        break;
      case 'trending':
        // Trending is based on votes in the last 24 hours
        orderBy = {
          votes: {
            _count: {
              where: {
                createdAt: {
                  gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
                },
              },
            },
          },
        };
        break;
    }

    const polls = await prisma.poll.findMany({
      where: {
        // TODO: Add category filtering when poll-category relationship is implemented
        status: 'live'
      },
      include: {
        user: {
          select: {
            username: true,
            image: true,
          },
        },
        votes: {
          where: session?.user ? {
            userId: session.user.id,
          } : undefined,
          select: {
            optionId: true,
          },
        },
        _count: {
          select: {
            votes: true,
            comments: true,
          },
        },
      },
      orderBy,
    });

    const formattedPolls = polls.map(poll => ({
      id: poll.id,
      title: poll.title,
      description: poll.description,
      createdAt: poll.createdAt,
      user: poll.user,
      totalVotes: poll.voteCount,
      totalComments: poll.commentCount,
      upvotes: poll.voteCount,
      downvotes: 0, // This would need to be calculated based on vote types
      userVote: poll.votes[0]?.optionId || null,
    }));

    return NextResponse.json({ polls: formattedPolls });
  } catch (error) {
    console.error('Error fetching polls:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 