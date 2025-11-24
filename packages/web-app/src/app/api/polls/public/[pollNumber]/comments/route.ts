import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const commentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(1000, 'Comment too long'),
  parentId: z.string().optional()
});

interface CommentRequestBody {
  content: string;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const parentId = searchParams.get('parentId');

    const skip = (page - 1) * limit;

    // First find the poll to get its ID
    let poll = await prisma.poll.findUnique({
      where: {
        secureHash: pollNumber,
        status: 'live'
      },
      select: { id: true, secureHash: true }
    });

    // If not found by secureHash, try userPollNumber
    if (!poll) {
      poll = await prisma.poll.findUnique({
        where: {
          userPollNumber: pollNumber,
          status: 'live'
        },
        select: { id: true, secureHash: true }
      });
    }

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get comments with pagination
    const comments = await prisma.comment.findMany({
      where: {
        pollId: poll.id,
        parentId: parentId || null
      },
      orderBy: {
        createdAt: 'desc'
        },
      skip,
      take: limit,
        select: {
          id: true,
          content: true,
          createdAt: true,
          updatedAt: true,
          userId: true,
          pollId: true,
          parentId: true,
        user: {
          select: {
              id: true,
              username: true
            }
          },
          _count: {
            select: {
              replies: true
            }
          }
      }
    });

    // Get total count for pagination
    const total = await prisma.comment.count({
        where: {
          pollId: poll.id,
        parentId: parentId || null
        }
    });

    return NextResponse.json({
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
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
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber } = await params;
    const body = await request.json();
    
    try {
      const { content, parentId } = commentSchema.parse(body);
    } catch (validationError) {
      if (validationError instanceof z.ZodError) {
        return NextResponse.json({ 
          error: validationError.errors[0].message 
        }, { status: 400 });
      }
      throw validationError;
    }

    const { content, parentId } = body;
      
    // First find the poll to get its ID
    let poll = await prisma.poll.findUnique({
        where: {
          secureHash: pollNumber,
          status: 'live'
        },
        select: { id: true, secureHash: true }
      });

      // If not found by secureHash, try userPollNumber
      if (!poll) {
        poll = await prisma.poll.findUnique({
          where: {
            userPollNumber: pollNumber,
            status: 'live'
          },
          select: { id: true, secureHash: true }
        });
      }

      if (!poll) {
        return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
      }

      // Create the comment and update poll's commentCount in a transaction
      const result = await prisma.$transaction(async (tx) => {
      // Create the comment
        const comment = await tx.comment.create({
        data: {
          content,
          userId: session.user.id,
          pollId: poll.id,
          parentId: parentId || null
        },
        select: {
          id: true,
          content: true,
          createdAt: true,
          updatedAt: true,
          userId: true,
          pollId: true,
          parentId: true,
          user: {
            select: {
              id: true,
              username: true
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
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest, 
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { pollNumber } = await params;
    const { commentId, content } = await request.json();
    if (!commentId || !content) return NextResponse.json({ error: 'commentId and content required' }, { status: 400 });
    
    // First find the poll to get its ID
    let poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      poll = await prisma.poll.findUnique({
        where: { userPollNumber: pollNumber },
        select: { id: true }
      });
    }

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    const comment = await prisma.comment.findFirst({ 
      where: { 
        id: commentId,
        pollId: poll.id
      }
    });
    
    if (!comment) return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    if (comment.userId !== session.user.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    
    // Check if comment is within edit time limit (5 minutes)
    const editTimeLimit = 5 * 60 * 1000; // 5 minutes in milliseconds
    const timeSinceCreation = Date.now() - new Date(comment.createdAt).getTime();
    if (timeSinceCreation > editTimeLimit) {
      return NextResponse.json({ error: 'Comments can only be edited within 5 minutes of creation' }, { status: 400 });
    }

    const updated = await prisma.comment.update({ 
      where: { id: commentId }, 
      data: { content },
      select: {
        id: true,
        content: true,
        createdAt: true,
        updatedAt: true,
        userId: true,
        pollId: true,
        parentId: true,
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating comment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest, 
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const { pollNumber } = await params;
    const { commentId } = await request.json();
    if (!commentId) return NextResponse.json({ error: 'commentId required' }, { status: 400 });
    
    // First find the poll to get its ID
    let poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      poll = await prisma.poll.findUnique({
        where: { userPollNumber: pollNumber },
        select: { id: true }
      });
    }

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    const comment = await prisma.comment.findFirst({ 
      where: { 
        id: commentId,
        pollId: poll.id
      }
    });
    
    if (!comment) return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    if (comment.userId !== session.user.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    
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
    console.error('Error deleting comment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 