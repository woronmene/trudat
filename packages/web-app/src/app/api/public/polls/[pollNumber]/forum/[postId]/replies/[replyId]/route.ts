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
    const poll = await prisma.poll.findFirst({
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
        author: {
          select: {
            id: true,
            username: true,
            image: true,
            level: true,
          },
        },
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

    return NextResponse.json(reply);
  } catch (error) {
    console.error('Error fetching forum reply:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; postId: string; replyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { content } = await request.json();
    if (!content) {
      return new NextResponse('Content is required', { status: 400 });
    }

    // Get the poll
    const poll = await prisma.poll.findFirst({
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

    // Check if user is the author
    if (reply.authorId !== session.user.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Check if the reply is within the 5-minute edit window
    const replyDate = new Date(reply.createdAt);
    const now = new Date();
    const minutesSinceCreation = (now.getTime() - replyDate.getTime()) / (1000 * 60);
    
    if (minutesSinceCreation > 5) {
      return new NextResponse('Reply can only be edited within 5 minutes of creation', { status: 403 });
    }

    // Update reply
    const updatedReply = await prisma.forumReply.update({
      where: {
        id: reply.id,
      },
      data: {
        content,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            image: true,
            level: true,
          },
        },
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });

    return NextResponse.json(updatedReply);
  } catch (error) {
    console.error('Error updating forum reply:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; postId: string; replyId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Get the poll
    const poll = await prisma.poll.findFirst({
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

    // Check if user is the author
    if (reply.authorId !== session.user.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Delete reply
    await prisma.forumReply.delete({
      where: {
        id: reply.id,
      },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting forum reply:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 