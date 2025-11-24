import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; commentId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { pollNumber, commentId } = await params;
    
    // Find the poll by secureHash
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live'
      },
      select: { id: true, secureHash: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Find the comment
    const comment = await prisma.comment.findFirst({
      where: {
        id: commentId,
        pollNumber: pollNumber,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
        parent: {
          select: {
            id: true,
            parentId: true,
          },
        },
      },
    });

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }

    return NextResponse.json(comment);
  } catch (error) {
    console.error('Error fetching comment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comment' },
      { status: 500 }
    );
  }
}

export async function PATCH(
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
    if (!content) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    // First find the poll by secureHash to get its id
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    const comment = await prisma.comment.findUnique({
      where: {
        id: commentId,
        pollNumber: pollNumber,
      },
    });

    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      );
    }

    if (comment.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized to edit this comment' },
        { status: 403 }
      );
    }

    const updatedComment = await prisma.comment.update({
      where: {
        id: commentId,
      },
      data: {
        content,
      },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    });

    return NextResponse.json(updatedComment);
  } catch (error) {
    console.error('Error updating comment:', error);
    return NextResponse.json(
      { error: 'Failed to update comment' },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    // First find the poll by secureHash to get its id
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    const comment = await prisma.comment.findUnique({
      where: {
        id: commentId,
        pollNumber: pollNumber,
      },
    });

    if (!comment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      );
    }

    if (comment.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this comment' },
        { status: 403 }
      );
    }

    // Use a transaction to delete the comment and update the poll's commentCount
    await prisma.$transaction(async (tx) => {
      // Delete the comment
      await tx.comment.delete({
        where: {
          id: commentId,
        },
      });

      // Update the poll's commentCount
      await tx.poll.update({
        where: {
          id: poll.id,
        },
        data: {
          commentCount: {
            decrement: 1,
          },
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json(
      { error: 'Failed to delete comment' },
      { status: 500 }
    );
  }
} 