import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const deleteSchema = z.object({
  commentId: z.string().min(1),
});

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber } = await params;
    const body = await request.json();
    
    try {
      const { commentId } = deleteSchema.parse(body);
      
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

      // Find the comment to delete
      const comment = await prisma.comment.findFirst({
        where: {
          id: commentId,
          pollNumber: pollNumber,
          userId: session.user.id // Only allow deleting own comments
        }
      });

      if (!comment) {
        return NextResponse.json(
          { error: 'Comment not found or you are not authorized to delete it' },
          { status: 404 }
        );
      }

      // Check if comment is within delete time limit (5 minutes)
      const deleteTimeLimit = 5 * 60 * 1000; // 5 minutes in milliseconds
      const timeSinceCreation = Date.now() - new Date(comment.createdAt).getTime();
      if (timeSinceCreation > deleteTimeLimit) {
        return NextResponse.json(
          { error: 'Comments can only be deleted within 5 minutes of creation' },
          { status: 400 }
        );
      }

      // Count how many comments will be deleted (including replies)
      const commentsToDelete = await prisma.comment.findMany({
        where: {
          OR: [
            { id: commentId },
            { parentId: commentId }
          ]
        }
      });

      const deleteCount = commentsToDelete.length;

      // Delete the comment and all its replies
      await prisma.$transaction(async (tx) => {
        // Delete replies first (if any)
        await tx.comment.deleteMany({
          where: {
            parentId: commentId
          }
        });

        // Delete the main comment
        await tx.comment.delete({
          where: {
            id: commentId
          }
        });

        // Update the poll's commentCount
        await tx.poll.update({
          where: {
            secureHash: pollNumber,
          },
          data: {
            commentCount: {
              decrement: deleteCount,
            },
          },
        });
      });

      return NextResponse.json({ 
        success: true, 
        deletedCount: deleteCount 
      });
    } catch (validationError) {
      if (validationError instanceof z.ZodError) {
        return NextResponse.json({ 
          error: 'Validation error', 
          details: validationError.errors 
        }, { status: 400 });
      }
      throw validationError;
    }
  } catch (error) {
    console.error('Error deleting comment:', error);
    return NextResponse.json(
      { error: 'Failed to delete comment' },
      { status: 500 }
    );
  }
} 