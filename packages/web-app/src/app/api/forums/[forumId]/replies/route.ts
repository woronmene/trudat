import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { UserLevel } from '@prisma/client';

// Time limit for editing/deleting replies (5 minutes)
const EDIT_TIME_LIMIT = 5 * 60 * 1000;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ forumId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { forumId } = await params;

    const forumPost = await prisma.forumPost.findUnique({
      where: { id: forumId },
      include: {
        poll: true,
        replies: {
          include: {
            author: {
              select: {
                id: true,
                username: true
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!forumPost) {
      return NextResponse.json(
        { error: 'Forum post not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      replies: forumPost.replies,
      totalReplies: forumPost.replies.length
    });
  } catch (error) {
    console.error('Error fetching forum replies:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(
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

    const { content, parentReplyId } = await request.json();
    if (!content) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    const { forumId } = await params;

    const forumPost = await prisma.forumPost.findUnique({
      where: { id: forumId },
      include: {
        poll: true,
        replies: {
          where: { id: parentReplyId },
          include: {
            _count: {
              select: { replies: true }
            }
          }
        }
      }
    });

    if (!forumPost) {
      return NextResponse.json(
        { error: 'Forum post not found' },
        { status: 404 }
      );
    }

    // Check if user can access the poll
    if (!forumPost.poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    const canAccessPoll = forumPost.poll.status === 'ACTIVE' || 
                         forumPost.poll.status === 'ENDED' || 
                         (forumPost.poll.status === 'ARCHIVED' && 
                          (forumPost.poll.userId === session.user.id || session.user.userLevel === UserLevel.platinum));

    if (!canAccessPoll) {
      return NextResponse.json(
        { error: 'Poll not accessible' },
        { status: 403 }
      );
    }

    // Check if poll allows new replies
    if (forumPost.poll.status === 'ENDED' || forumPost.poll.status === 'ARCHIVED') {
      return NextResponse.json(
        { error: 'Cannot create new replies for ended or archived polls' },
        { status: 403 }
      );
    }

    // If replying to another reply, check if it exists
    if (parentReplyId) {
      const parentReply = forumPost.replies[0];
      if (!parentReply) {
        return NextResponse.json(
          { error: 'Parent reply not found' },
          { status: 404 }
        );
      }
    }

    const reply = await prisma.forumReply.create({
      data: {
        content,
        authorId: session.user.id,
        postId: forumId,
        parentId: parentReplyId,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    return NextResponse.json(reply);
  } catch (error) {
    console.error('Error creating forum reply:', error);
    return NextResponse.json(
      { error: 'Failed to create forum reply' },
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

    const { replyId, content } = await request.json();
    if (!replyId || !content) {
      return NextResponse.json(
        { error: 'Reply ID and content are required' },
        { status: 400 }
      );
    }

    const reply = await prisma.forumReply.findUnique({
      where: { id: replyId },
      include: {
        post: {
          include: {
            poll: true
          }
        }
      }
    });

    if (!reply) {
      return NextResponse.json(
        { error: 'Reply not found' },
        { status: 404 }
      );
    }

    // Check if user is the author
    if (reply.authorId !== session.user.id) {
      return NextResponse.json(
        { error: 'Only the author can edit their reply' },
        { status: 403 }
      );
    }

    // Check time limit
    const replyAge = Date.now() - reply.createdAt.getTime();
    if (replyAge > EDIT_TIME_LIMIT) {
      return NextResponse.json(
        { error: 'Reply can only be edited within 5 minutes of creation' },
        { status: 403 }
      );
    }

    const updatedReply = await prisma.forumReply.update({
      where: { id: replyId },
      data: { content },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            userLevel: true
          }
        },
        _count: {
          select: {
            replies: true,
            likes: true
          }
        }
      }
    });

    return NextResponse.json(updatedReply);
  } catch (error) {
    console.error('Error updating forum reply:', error);
    return NextResponse.json(
      { error: 'Failed to update forum reply' },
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

    const { replyId } = await request.json();
    if (!replyId) {
      return NextResponse.json(
        { error: 'Reply ID is required' },
        { status: 400 }
      );
    }

    const reply = await prisma.forumReply.findUnique({
      where: { id: replyId },
      include: {
        post: {
          include: {
            poll: true
          }
        }
      }
    });

    if (!reply) {
      return NextResponse.json(
        { error: 'Reply not found' },
        { status: 404 }
      );
    }

    // Check if user is the author
    if (reply.authorId !== session.user.id) {
      return NextResponse.json(
        { error: 'Only the author can delete their reply' },
        { status: 403 }
      );
    }

    // Check time limit
    const replyAge = Date.now() - reply.createdAt.getTime();
    if (replyAge > EDIT_TIME_LIMIT) {
      return NextResponse.json(
        { error: 'Reply can only be deleted within 5 minutes of creation' },
        { status: 403 }
      );
    }

    await prisma.forumReply.delete({
      where: { id: replyId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting forum reply:', error);
    return NextResponse.json(
      { error: 'Failed to delete forum reply' },
      { status: 500 }
    );
  }
} 