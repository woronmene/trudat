import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; postId: string }> }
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
      include: {
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });

    if (!post) {
      return new NextResponse('Forum post not found', { status: 404 });
    }

    // Get user's like status
    const userLike = await prisma.forumPostLike.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: post.id,
        },
      },
    });

    return NextResponse.json({
      postId: post.id,
      likes: post._count.likes,
      userLiked: !!userLike,
    });
  } catch (error) {
    console.error('Error fetching post likes:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; postId: string }> }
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

    // Get existing like
    const existingLike = await prisma.forumPostLike.findUnique({
      where: {
        userId_postId: {
          userId: session.user.id,
          postId: post.id,
        },
      },
    });

    let like;
    if (existingLike) {
      // Remove like
      await prisma.forumPostLike.delete({
        where: {
          userId_postId: {
            userId: session.user.id,
            postId: post.id,
          },
        },
      });
      like = null;
    } else {
      // Create like
      like = await prisma.forumPostLike.create({
        data: {
          userId: session.user.id,
          postId: post.id,
        },
      });
    }

    // Get updated like count
    const updatedPost = await prisma.forumPost.findUnique({
      where: { id: post.id },
      include: {
        _count: {
          select: {
            likes: true,
          },
        },
      },
    });

    return NextResponse.json({
      postId: post.id,
      likes: updatedPost?._count.likes || 0,
      userLiked: !!like,
    });
  } catch (error) {
    console.error('Error updating post like:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 