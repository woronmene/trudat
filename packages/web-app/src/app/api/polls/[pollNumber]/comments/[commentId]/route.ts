import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET: Fetch a single comment
export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string; commentId: string }> }
) {
  try {
    const { pollNumber, commentId } = await params;
    
    // First find the poll to get its id
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true, secureHash: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    const comment = await prisma.comment.findFirst({
      where: { 
        id: commentId,
        pollNumber: pollNumber 
      },
      include: {
        user: { select: { id: true, username: true } },
        emoticons: true,
        replies: {
          include: {
            user: { select: { id: true, username: true } },
            emoticons: true,
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    
    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }
    
    return NextResponse.json(comment);
  } catch (error) {
    console.error('Error fetching comment:', error);
    return NextResponse.json({ error: 'Failed to fetch comment' }, { status: 500 });
  }
}

// PUT: Edit a comment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string; commentId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { pollNumber, commentId } = await params;
    const { content } = await request.json();
    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 });
    }
    
    // First find the poll to get its id
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber
      },
      select: { id: true, secureHash: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    const comment = await prisma.comment.findFirst({ 
      where: { 
        id: commentId,
        pollNumber: pollNumber
      }
    });
    
    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }
    if (comment.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    
    // Check if comment is within edit time limit (5 minutes)
    const editTimeLimit = 5 * 60 * 1000; // 5 minutes in milliseconds
    const timeSinceCreation = Date.now() - new Date(comment.createdAt).getTime();
    if (timeSinceCreation > editTimeLimit) {
      return NextResponse.json({ error: 'Comments can only be edited within 5 minutes of creation' }, { status: 400 });
    }

    // Update the comment
    const updatedComment = await prisma.comment.update({
      where: { id: commentId },
      data: { content },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            image: true
          }
        },
        likes: {
          select: {
            id: true,
            userId: true
          }
        }
      }
    });

    return NextResponse.json({
      ...updatedComment,
      isAuthor: true
    });
  } catch (error) {
    console.error('Error in /api/polls/[pollNumber]/comments/[commentId]:', error);
    return NextResponse.json({ error: 'Failed to update comment' }, { status: 500 });
  }
}

// DELETE: Delete a comment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string; commentId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { pollNumber, commentId } = await params;
    
    // First find the poll to get its id
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber
      },
      select: { id: true, secureHash: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    const comment = await prisma.comment.findFirst({ 
      where: { 
        id: commentId,
        pollNumber: pollNumber
      }
    });
    
    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    }
    if (comment.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    
    // Check if comment is within delete time limit (5 minutes)
    const deleteTimeLimit = 5 * 60 * 1000; // 5 minutes in milliseconds
    const timeSinceCreation = Date.now() - new Date(comment.createdAt).getTime();
    if (timeSinceCreation > deleteTimeLimit) {
      return NextResponse.json({ error: 'Comments can only be deleted within 5 minutes of creation' }, { status: 400 });
    }

    // Delete the comment and update poll's commentCount in a transaction
    await prisma.$transaction(async (tx) => {
      // Delete the comment
      await tx.comment.delete({
        where: { id: commentId }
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
    console.error('Error in /api/polls/[pollNumber]/comments/[commentId]:', error);
    return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 });
  }
} 