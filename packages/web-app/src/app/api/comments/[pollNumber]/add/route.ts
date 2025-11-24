import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { isFeatureDisabled } from '@/lib/sentinel-utils';

const commentSchema = z.object({
  content: z.string().min(1).max(1000),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    // Check if comments feature is disabled via sentinel
    if (isFeatureDisabled('comments')) {
      return NextResponse.json({ 
        error: 'Comments are temporarily disabled' 
      }, { status: 403 });
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber } = await params;
    const body = await request.json();
    
    try {
      const { content } = commentSchema.parse(body);
      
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

      // Create the comment (Level 1 - no parentId)
      const result = await prisma.$transaction(async (tx) => {
        const comment = await tx.comment.create({
          data: {
            content: content.trim(),
            pollNumber: pollNumber,
            userId: session.user.id,
            parentId: null, // Level 1 comments have no parent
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

        // Update the poll's commentCount
        await tx.poll.update({
          where: {
            secureHash: pollNumber,
          },
          data: {
            commentCount: {
              increment: 1,
            },
          },
        });

        return comment;
      });

      return NextResponse.json(result);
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
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
} 