import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';

const commentSchema = z.object({
  content: z.string()
    .min(1, 'Comment cannot be empty')
    .max(340, 'Comment cannot exceed 340 characters')
    .regex(/^[^\n\r]*$/, 'Comment cannot contain line breaks'),
  parentId: z.string().optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Find the poll by secureHash to get its id
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live'
      },
      select: { id: true, secureHash: true }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: {
          pollNumber: pollNumber,
          parentId: null // Top-level comments only
        },
        select: {
          id: true,
          content: true,
          createdAt: true,
          updatedAt: true,
          userId: true,
          pollNumber: true,
          parentId: true,
          user: {
            select: {
              id: true,
              username: true,
              threeXThreeStarPlay: true
            }
          },
          _count: {
            select: {
              replies: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: limit
      }),
      prisma.comment.count({
        where: {
          pollNumber: pollNumber,
          parentId: null
        }
      })
    ]);

    return NextResponse.json({
      comments,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        currentPage: page,
        limit,
        hasMore: skip + comments.length < total
      }
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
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
      const { content, parentId } = commentSchema.parse(body);
      
      // Find the poll by secureHash to get its id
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

      // If parentId is provided, validate that the parent comment exists
      if (parentId) {
        const parentComment = await prisma.comment.findUnique({
          where: {
            id: parentId,
            pollNumber: pollNumber,
          },
        });

        if (!parentComment) {
          return NextResponse.json(
            { error: 'Parent comment not found' },
            { status: 404 }
          );
        }

        // Check nesting depth (limit to 3 levels)
        let depth = 1;
        let currentParent = parentComment;
        while (currentParent.parentId) {
          depth++;
          if (depth > 3) {
            return NextResponse.json(
              { error: 'Comment nesting too deep (max 3 levels)' },
              { status: 400 }
            );
          }
          currentParent = await prisma.comment.findUnique({
            where: { id: currentParent.parentId },
          });
          if (!currentParent) break;
        }
      }

      // Create the comment and update poll's commentCount in a transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create the comment
        const comment = await tx.comment.create({
          data: {
            content,
            userId: session.user.id,
            pollNumber: pollNumber,
            parentId: parentId || null
          },
          select: {
            id: true,
            content: true,
            createdAt: true,
            updatedAt: true,
            userId: true,
            pollNumber: true,
            parentId: true,
            user: {
              select: {
                id: true,
                username: true,
                threeXThreeStarPlay: true
              }
            }
          }
        });

        // Update the poll's commentCount
        await tx.poll.update({
          where: {
            id: poll.id,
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
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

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
    const { commentId } = await request.json();
    
    if (!commentId) {
      return NextResponse.json(
        { error: 'Comment ID is required' },
        { status: 400 }
      );
    }

    // Find the poll by secureHash to get its id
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

    // Find the comment to verify ownership
    const comment = await prisma.comment.findFirst({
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

    // Check if comment is within delete time limit (5 minutes)
    const deleteTimeLimit = 5 * 60 * 1000; // 5 minutes in milliseconds
    const timeSinceCreation = Date.now() - new Date(comment.createdAt).getTime();
    if (timeSinceCreation > deleteTimeLimit) {
      return NextResponse.json(
        { error: 'Comments can only be deleted within 5 minutes of creation' },
        { status: 400 }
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