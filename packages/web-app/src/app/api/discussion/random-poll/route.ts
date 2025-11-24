import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    // Get user's preferred categories from their profile
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });

    // TODO: Implement user preferences when the model is added
    const preferredCategoryIds: string[] = [];

    // Build the where clause for the poll query
    const where: any = {
      status: 'live',
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ]
    };

    // Get total count of matching polls
    const totalPolls = await prisma.poll.count({ where });

    if (totalPolls === 0) {
      return NextResponse.json({ poll: null });
    }

    // Get a random poll
    const randomSkip = Math.floor(Math.random() * totalPolls);
    const poll = await prisma.poll.findFirst({
      where,
      include: {
        user: {
          select: {
            username: true
          }
        },
        votes: {
          select: {
            id: true
          }
        },
        comments: {
          select: {
            id: true
          }
        }
      },
      skip: randomSkip,
      take: 1
    });

    if (!poll) {
      return NextResponse.json({ poll: null });
    }

    // Format the response
    const formattedPoll = {
      id: poll.id,
      title: poll.title,
      description: poll.description,
      image: poll.imageUrl,
      createdAt: poll.createdAt.toISOString(),
      user: poll.user,
      categories: [], // TODO: Add categories when poll-category relationship is implemented
      votes: poll.votes.length,
      comments: poll.comments.length,
      sentiments: [] // TODO: Add sentiments when sentiment analysis is implemented
    };

    return NextResponse.json({ poll: formattedPoll });
  } catch (error) {
    console.error('Error fetching random poll:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 