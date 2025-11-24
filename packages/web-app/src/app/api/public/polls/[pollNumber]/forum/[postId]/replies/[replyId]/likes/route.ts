import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; postId: string; replyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: {
        secureHash: await params.pollNumber,
        visibility: 'PUBLIC',
        status: 'live',
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Get the forum post
    const post = await prisma.forumPost.findUnique({
      where: {
        id: await params.postId,
        pollId: poll.id,
      },
    });

    if (!post) {
      return new NextResponse('Forum post not found', { status: 404 });
    }

    // Get the reply
    const reply = await prisma.forumReply.findUnique({
      where: {
        id: await params.replyId,
        postId: post.id,
      },
      include: {
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });

    if (!reply) {
      return new NextResponse('Forum reply not found', { status: 404 });
    }

    // Get user's like status
    const userLike = await prisma.forumReplyLike.findUnique({
      where: {
        userId_replyId: {
          userId: session.user.id,
          replyId: reply.id,
        },
      },
    });

    return NextResponse.json({
      replyId: reply.id,
      likes: reply._count.likes,
      userLiked: !!userLike,
    });
  } catch (error) {
    console.error('Error fetching reply likes:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; postId: string; replyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: {
        secureHash: await params.pollNumber,
        visibility: 'PUBLIC',
        status: 'live',
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Get the forum post
    const post = await prisma.forumPost.findUnique({
      where: {
        id: await params.postId,
        pollId: poll.id,
      },
    });

    if (!post) {
      return new NextResponse('Forum post not found', { status: 404 });
    }

    // Get the reply
    const reply = await prisma.forumReply.findUnique({
      where: {
        id: await params.replyId,
        postId: post.id,
      },
    });

    if (!reply) {
      return new NextResponse('Forum reply not found', { status: 404 });
    }

    // Get existing like
    const existingLike = await prisma.forumReplyLike.findUnique({
      where: {
        userId_replyId: {
          userId: session.user.id,
          replyId: reply.id,
        },
      },
    });

    let like;
    if (existingLike) {
      // Remove like
      await prisma.forumReplyLike.delete({
        where: {
          userId_replyId: {
            userId: session.user.id,
            replyId: reply.id,
          },
        },
      });
      like = null;
    } else {
      // Create like
      like = await prisma.forumReplyLike.create({
        data: {
          userId: session.user.id,
          replyId: reply.id,
        },
      });
    }

    // Get updated like count
    const updatedReply = await prisma.forumReply.findUnique({
      where: { id: reply.id },
      include: {
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });

    return NextResponse.json({
      replyId: reply.id,
      likes: updatedReply?._count.likes || 0,
      userLiked: !!like,
    });
  } catch (error) {
    console.error('Error updating reply like:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 