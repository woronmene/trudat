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
        author: {
          select: {
            id: true,
            username: true,
            userLevel: true,
          },
        },
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    if (!post) {
      return new NextResponse('Forum post not found', { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error('Error fetching forum post:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; postId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { title, content } = await request.json();
    if (!title || !content) {
      return new NextResponse('Title and content are required', { status: 400 });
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

    // Check if user is the author
    if (post.authorId !== session.user.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Check if the post is within the 5-minute edit window
    const postDate = new Date(post.createdAt);
    const now = new Date();
    const minutesSinceCreation = (now.getTime() - postDate.getTime()) / (1000 * 60);
    
    if (minutesSinceCreation > 5) {
      return new NextResponse('Forum post can only be edited within 5 minutes of creation', { status: 403 });
    }

    // Update post
    const updatedPost = await prisma.forumPost.update({
      where: {
        id: post.id,
      },
      data: {
        title,
        content,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            userLevel: true,
          },
        },
        _count: {
          select: {
            replies: true,
            likes: true,
          },
        },
      },
    });

    return NextResponse.json(updatedPost);
  } catch (error) {
    console.error('Error updating forum post:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function DELETE(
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

    // Check if user is the author
    if (post.authorId !== session.user.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Check if the post is within the 5-minute delete window
    const postDate = new Date(post.createdAt);
    const now = new Date();
    const minutesSinceCreation = (now.getTime() - postDate.getTime()) / (1000 * 60);
    
    if (minutesSinceCreation > 5) {
      return new NextResponse('Forum post can only be deleted within 5 minutes of creation', { status: 403 });
    }

    // Delete post
    await prisma.forumPost.delete({
      where: {
        id: post.id,
      },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting forum post:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 