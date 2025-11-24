import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ forumId: string; replyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { voteType } = await request.json();
    const { replyId } = await params;

    if (!voteType || !['up', 'down'].includes(voteType)) {
      return NextResponse.json({ error: 'Invalid vote type' }, { status: 400 });
    }

    // Check if reply exists
    const reply = await prisma.forumReply.findUnique({
      where: { id: replyId },
      include: {
        _count: {
          select: {
            likes: true
          }
        }
      }
    });

    if (!reply) {
      return NextResponse.json({ error: 'Reply not found' }, { status: 404 });
    }

    // Check if user already voted
    const existingVote = await prisma.forumReplyLike.findFirst({
      where: {
        replyId: replyId,
        userId: session.user.id
      }
    });

    if (existingVote) {
      // Remove existing vote (toggle)
      await prisma.forumReplyLike.delete({
        where: {
          id: existingVote.id
        }
      });
    } else {
      // Add new vote
      await prisma.forumReplyLike.create({
        data: {
          replyId: replyId,
          userId: session.user.id,
          createdAt: new Date()
        }
      });
    }

    // Get updated vote count
    const updatedReply = await prisma.forumReply.findUnique({
      where: { id: replyId },
      include: {
        _count: {
          select: {
            likes: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      voteCount: updatedReply?._count.likes || 0
    });
  } catch (error) {
    console.error('Error voting on reply:', error);
    return NextResponse.json(
      { error: 'Failed to vote on reply' },
      { status: 500 }
    );
  }
} 