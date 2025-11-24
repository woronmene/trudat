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

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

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

    // Get replies with pagination
    const replies = await prisma.forumReply.findMany({
      where: {
        postId: post.id,
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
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
      orderBy: {
        createdAt: 'asc',
      },
      skip,
      take: limit,
    });

    // Get total reply count
    const totalReplies = await prisma.forumReply.count({
      where: {
        postId: post.id,
      },
    });

    return NextResponse.json({
      postId: post.id,
      replies,
      pagination: {
        total: totalReplies,
        pages: Math.ceil(totalReplies / limit),
        currentPage: page,
        limit,
      },
    });
  } catch (error) {
    console.error('Error fetching forum replies:', error);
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

    const { content } = await request.json();
    if (!content) {
      return new NextResponse('Content is required', { status: 400 });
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

    // Create reply
    const reply = await prisma.forumReply.create({
      data: {
        content,
        authorId: session.user.id,
        postId: post.id,
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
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

    return NextResponse.json(reply);
  } catch (error) {
    console.error('Error creating forum reply:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 