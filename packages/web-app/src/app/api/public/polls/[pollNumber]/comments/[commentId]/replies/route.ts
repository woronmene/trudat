import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const prisma = new PrismaClient();
const MAX_DEPTH = 3; // Maximum nesting level for replies

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; commentId: string }> }
) {
  try {
    const { pollNumber, commentId } = await params;

    // Find the poll
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live'
      },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Get the parent comment and its replies
    const parentComment = await prisma.comment.findFirst({
      where: {
        id: commentId,
        pollId: poll.id
      },
      include: {
        replies: {
          include: {
            user: {
              select: {
                id: true,
                username: true
              }
            }
          },
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    });

    if (!parentComment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ replies: parentComment.replies });
  } catch (error) {
    console.error('Error fetching replies:', error);
    return NextResponse.json(
      { error: 'Failed to fetch replies' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; commentId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { pollNumber, commentId } = await params;
    const { content } = await request.json();

    if (!content?.trim()) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    // Find the poll
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live'
      },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Get the parent comment and calculate its depth
    let currentComment = await prisma.comment.findFirst({
      where: {
        id: commentId,
        pollId: poll.id
      },
      include: {
        parent: true
      }
    });

    if (!currentComment) {
      return NextResponse.json(
        { error: 'Parent comment not found' },
        { status: 404 }
      );
    }

    // Calculate the depth of the parent comment
    let depth = 0;
    let parent = currentComment;
    while (parent.parent) {
      depth++;
      parent = await prisma.comment.findUnique({
        where: { id: parent.parent.id },
        include: { parent: true }
      });
      if (!parent) break;
    }

    // Check if we've reached the maximum depth
    if (depth >= MAX_DEPTH - 1) {
      return NextResponse.json(
        { error: `Maximum reply depth of ${MAX_DEPTH} levels reached` },
        { status: 400 }
      );
    }

    // Create the reply
    const reply = await prisma.comment.create({
      data: {
        content: content.trim(),
        pollId: poll.id,
        userId: session.user.id,
        parentId: commentId
      },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    return NextResponse.json(reply);
  } catch (error) {
    console.error('Error creating reply:', error);
    return NextResponse.json(
      { error: 'Failed to create reply' },
      { status: 500 }
    );
  }
} 