import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const polls = await prisma.poll.findMany({
      where: {
        user: {
          email: session.user.email
        }
      },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        endDate: true,
        secureHash: true,
        isAnonymous: true,
        commentCount: true,
        voteCount: true,
        qualityScore: true,
        user: {
          select: {
            username: true
          }
        },
        options: {
          select: {
            id: true,
            text: true,
            _count: {
              select: {
                votes: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Return empty array if no polls found
    if (!polls || polls.length === 0) {
      return NextResponse.json([]);
    }

    const formattedPolls = polls.map(poll => ({
      id: poll.id,
      title: poll.title,
      description: poll.description,
      status: poll.status,
      createdAt: poll.createdAt.toISOString(),
      updatedAt: poll.updatedAt.toISOString(),
      endDate: poll.endDate?.toISOString() || null,
      secureHash: poll.secureHash,
      isAnonymous: poll.isAnonymous,
      archivedOn: poll.status === 'archived' ? poll.updatedAt.toISOString() : null,
      user: {
        username: poll.user.username
      },
      options: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        voteCount: option._count.votes
      })),
      totalVotes: poll.voteCount,
      totalComments: poll.commentCount,
      qualityScore: poll.qualityScore || 0
    }));

    return NextResponse.json(formattedPolls);
  } catch (error) {
    console.error('Error fetching polls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch polls' },
      { status: 500 }
    );
  }
} 