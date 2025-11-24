import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { z } from 'zod';
import { isFeatureDisabled } from '@/lib/sentinel-utils';

const replyToReplySchema = z.object({
  content: z.string().min(1).max(1000),
  parentReplyId: z.string().min(1), // ID of the Level 2 reply being replied to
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
      const { content, parentReplyId } = replyToReplySchema.parse(body);
      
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

      // Verify the parent reply exists and is a Level 2 reply (has parentId)
      const parentReply = await prisma.comment.findFirst({
        where: {
          id: parentReplyId,
          pollNumber: pollNumber,
          parentId: { not: null } // Must be a Level 2 reply (has parentId)
        },
        include: {
          parent: true // Include the parent to verify it's a Level 1 comment
        }
      });

      if (!parentReply) {
        return NextResponse.json(
          { error: 'Parent reply not found or is not a valid reply' },
          { status: 404 }
        );
      }

      // Verify the parent reply's parent is a Level 1 comment (no parentId)
      if (!parentReply.parent || parentReply.parent.parentId !== null) {
        return NextResponse.json(
          { error: 'Cannot reply to a reply that is already a reply to another reply' },
          { status: 400 }
        );
      }

      // Create the reply to reply (Level 3 - parentId points to Level 2 reply)
      const result = await prisma.$transaction(async (tx) => {
        const replyToReply = await tx.comment.create({
          data: {
            content: content.trim(),
            pollNumber: pollNumber,
            userId: session.user.id,
            parentId: parentReplyId, // Points to Level 2 reply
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

        return replyToReply;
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
    console.error('Error creating reply to reply:', error);
    return NextResponse.json(
      { error: 'Failed to create reply to reply' },
      { status: 500 }
    );
  }
} 