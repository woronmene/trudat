import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const editSchema = z.object({
  commentId: z.string().min(1),
  content: z.string().min(1).max(1000),
});

export async function PUT(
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
      const { commentId, content } = editSchema.parse(body);
      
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

      // Find the comment to edit
      const comment = await prisma.comment.findFirst({
        where: {
          id: commentId,
          pollNumber: pollNumber,
          userId: session.user.id // Only allow editing own comments
        }
      });

      if (!comment) {
        return NextResponse.json(
          { error: 'Comment not found or you are not authorized to edit it' },
          { status: 404 }
        );
      }

      // Check if comment is within edit time limit (5 minutes)
      const editTimeLimit = 5 * 60 * 1000; // 5 minutes in milliseconds
      const timeSinceCreation = Date.now() - new Date(comment.createdAt).getTime();
      if (timeSinceCreation > editTimeLimit) {
        return NextResponse.json(
          { error: 'Comments can only be edited within 5 minutes of creation' },
          { status: 400 }
        );
      }

      // Update the comment
      const updatedComment = await prisma.comment.update({
        where: {
          id: commentId,
        },
        data: {
          content: content.trim(),
          updatedAt: new Date(),
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      });

      return NextResponse.json(updatedComment);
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
    console.error('Error editing comment:', error);
    return NextResponse.json(
      { error: 'Failed to edit comment' },
      { status: 500 }
    );
  }
} 