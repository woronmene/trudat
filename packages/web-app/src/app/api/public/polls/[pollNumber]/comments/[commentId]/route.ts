import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(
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

    const { content } = await request.json();

    if (!content) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    // Get the comment first to check ownership and poll
    const existingComment = await prisma.comment.findUnique({
      where: { id: await params.commentId },
      include: { 
        user: true,
        poll: {
          select: {
            secureHash: true
          }
        }
      }
    });

    if (!existingComment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      );
    }

    // Verify the comment belongs to the correct poll
    if (existingComment.poll.secureHash !== await params.pollNumber) {
      return NextResponse.json(
        { error: 'Comment does not belong to this poll' },
        { status: 403 }
      );
    }

    // Check if the user is the comment owner
    if (existingComment.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'You can only edit your own comments' },
        { status: 403 }
      );
    }

    // Check if the comment is within the 5-minute edit window
    const commentTime = new Date(existingComment.createdAt).getTime();
    const currentTime = new Date().getTime();
    const fiveMinutesInMs = 5 * 60 * 1000;

    if (currentTime - commentTime > fiveMinutesInMs) {
      return NextResponse.json(
        { error: 'Comments can only be edited within 5 minutes of posting' },
        { status: 403 }
      );
    }

    const updatedComment = await prisma.comment.update({
      where: {
        id: await params.commentId,
      },
      data: {
        content,
        updatedAt: new Date(),
      },
      include: {
        user: true,
        replies: {
          include: {
            user: true,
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

    // Get the comment first to check ownership and poll
    const existingComment = await prisma.comment.findUnique({
      where: { id: await params.commentId },
      include: { 
        user: true,
        poll: {
          select: {
            secureHash: true
          }
        }
      }
    });

    if (!existingComment) {
      return NextResponse.json(
        { error: 'Comment not found' },
        { status: 404 }
      );
    }

    // Verify the comment belongs to the correct poll
    if (existingComment.poll.secureHash !== await params.pollNumber) {
      return NextResponse.json(
        { error: 'Comment does not belong to this poll' },
        { status: 403 }
      );
    }

    // Check if the user is the comment owner
    if (existingComment.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'You can only delete your own comments' },
        { status: 403 }
      );
    }

    // Check if the comment is within the 5-minute edit window
    const commentTime = new Date(existingComment.createdAt).getTime();
    const currentTime = new Date().getTime();
    const fiveMinutesInMs = 5 * 60 * 1000;

    if (currentTime - commentTime > fiveMinutesInMs) {
      return NextResponse.json(
        { error: 'Comments can only be deleted within 5 minutes of posting' },
        { status: 403 }
      );
    }

    await prisma.comment.delete({
      where: {
        id: await params.commentId,
      },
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