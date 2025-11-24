import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const polls = await prisma.poll.findMany({
      where: {
        userId: userId,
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
            dislikes: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    const total = await prisma.poll.count({
      where: {
        userId: userId,
        status: 'live',
      },
    });

    const processedPolls = polls.map(poll => ({
      ...poll,
      qualityScore: poll.qualityScore || 0,
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        color: option.color,
        voteCount: option._count?.votes || 0,
      })),
      voteCount: poll._count.votes,
      commentCount: poll._count.comments,
    }));

    return NextResponse.json({
      polls: processedPolls,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('Error fetching user polls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user polls' },
      { status: 500 }
    );
  }
} 