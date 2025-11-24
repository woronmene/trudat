import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const { forumId } = await params;
    
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: forumId
      },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            color: true
          }
        },
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Compute per-option vote counts from Vote model for accuracy
    const optionIds = poll.options.map(o => o.id);
    const votesByOption = await prisma.vote.groupBy({
      by: ['optionId'],
      where: { pollNumber: poll.secureHash, optionId: { in: optionIds } },
      _count: { optionId: true }
    });

    const optionIdToCount = new Map<string, number>();
    for (const row of votesByOption) {
      // @ts-ignore - Prisma groupBy typing
      optionIdToCount.set(row.optionId, row._count.optionId);
    }

    const optionsWithCounts = poll.options.map((o) => ({
      ...o,
      votes: optionIdToCount.get(o.id) || 0,
    }));

    const totalVotes = optionsWithCounts.reduce((sum, o) => sum + (o.votes || 0), 0);

    // Compute unique voters (distinct userId latest counts)
    const uniqueVotersAgg = await prisma.vote.aggregate({
      _count: { userId: true },
      where: { pollNumber: poll.secureHash }
    });
    const uniqueVoters = uniqueVotersAgg._count?.userId || 0;

    // Then find the forum post for this poll
    const forumPost = await prisma.forumPost.findFirst({
      where: {
        pollNumber: poll.secureHash
      },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        },
        replies: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!forumPost) {
      return NextResponse.json({ error: 'Forum post not found' }, { status: 404 });
    }

    return NextResponse.json({
      poll: {
        ...poll,
        options: optionsWithCounts,
        totalVotes,
        uniqueVoters,
      },
      forumPost
    });
  } catch (error) {
    console.error('Error fetching forum data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch forum data' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { title, content } = await request.json();
    if (!title || !content) {
      return NextResponse.json(
        { error: 'Title and content are required' },
        { status: 400 }
      );
    }

    const { forumId } = await params;

    const forumPost = await prisma.forumPost.findUnique({
      where: { id: forumId },
      include: {
        poll: true
      }
    });

    if (!forumPost) {
      return NextResponse.json(
        { error: 'Forum discussion not found' },
        { status: 404 }
      );
    }

    // Check if user is the author
    if (forumPost.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if the post is within the 5-minute edit window
    const postDate = new Date(forumPost.createdAt);
    const now = new Date();
    const minutesSinceCreation = (now.getTime() - postDate.getTime()) / (1000 * 60);
    
    if (minutesSinceCreation > 5) {
      return NextResponse.json(
        { error: 'Forum post can only be edited within 5 minutes of creation' },
        { status: 403 }
      );
    }

    // If the post is linked to a poll, check if it's still editable
    if (forumPost.poll && (forumPost.poll.status === 'ENDED' || forumPost.poll.status === 'ARCHIVED')) {
      return NextResponse.json(
        { error: 'Cannot edit discussions for ended or archived polls' },
        { status: 403 }
      );
    }

    const updatedPost = await prisma.forumPost.update({
      where: { id: forumId },
      data: {
        title,
        content,
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            image: true
          }
        },
        poll: {
          select: {
            id: true,
            title: true,
            status: true
          }
        }
      }
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error('Error updating forum discussion:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { forumId } = await params;

    const forumPost = await prisma.forumPost.findUnique({
      where: { id: forumId },
      include: {
        poll: true
      }
    });

    if (!forumPost) {
      return NextResponse.json(
        { error: 'Forum discussion not found' },
        { status: 404 }
      );
    }

    // Check if user is the author or admin
    if (forumPost.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if the post is within the 5-minute delete window
    const postDate = new Date(forumPost.createdAt);
    const now = new Date();
    const minutesSinceCreation = (now.getTime() - postDate.getTime()) / (1000 * 60);
    
    if (minutesSinceCreation > 5) {
      return NextResponse.json(
        { error: 'Forum post can only be deleted within 5 minutes of creation' },
        { status: 403 }
      );
    }

    // If the post is linked to a poll, check if it's still editable
    if (forumPost.poll && (forumPost.poll.status === 'ENDED' || forumPost.poll.status === 'ARCHIVED')) {
      return NextResponse.json(
        { error: 'Cannot delete discussions for ended or archived polls' },
        { status: 403 }
      );
    }

    await prisma.forumPost.delete({
      where: { id: forumId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting forum discussion:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 