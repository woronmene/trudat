import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { z } from 'zod';

// Maximum nesting depth for replies
const MAX_DEPTH = 3;

const replySchema = z.object({
  content: z.string()
    .min(1, 'Reply cannot be empty')
    .max(340, 'Reply cannot exceed 340 characters')
    .regex(/^[^\n\r]*$/, 'Reply cannot contain line breaks')
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string; commentId: string }> }
) {
  try {
    const { pollNumber, commentId } = await params;
    const session = await getServerSession(authOptions);
    
    // First find the poll to get its id
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true, secureHash: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get query parameters for pagination
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Get replies with pagination
    const replies = await prisma.comment.findMany({
      where: {
        pollNumber: pollNumber,
        parentId: commentId
      },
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
      },
      orderBy: {
        createdAt: 'asc'
      },
      skip,
      take: limit
    });

    // Get total count of replies for pagination
    const total = await prisma.comment.count({
      where: {
        pollNumber: pollNumber,
        parentId: commentId
      }
    });

    // Transform replies to include isAuthor flag
    const transformedReplies = replies.map(reply => ({
      ...reply,
      isAuthor: session?.user?.id === reply.userId
    }));

    return NextResponse.json({
      replies: transformedReplies,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error in /api/polls/[pollNumber]/comments/[commentId]/replies:', error);
    return NextResponse.json({ error: 'Failed to fetch replies' }, { status: 500 });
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

    const body = await request.json();
    
    try {
      const { content } = replySchema.parse(body);
      const { pollNumber, commentId } = await params;

      // Get the poll
      const poll = await prisma.poll.findFirst({
        where: {
          OR: [
            { secureHash: pollNumber },
            { userPollNumber: pollNumber }
          ],
          status: 'live'
        },
        select: { id: true, secureHash: true }
      });

      if (!poll) {
        return NextResponse.json(
          { error: 'Poll not found or not active' },
          { status: 404 }
        );
      }

      // Get the parent comment and calculate its depth
      // Since we're having ObjectId lookup issues, let's use a workaround
      let currentComment = null;
      
      // Get all comments in this poll and find the one with matching ID
      const pollComments = await prisma.comment.findMany({
        where: {
          pollNumber: pollNumber
        }
      });
      
      // Find the specific comment by ID in the poll comments
      currentComment = pollComments.find(comment => comment.id === commentId);
      
      if (!currentComment) {
        return NextResponse.json(
          { error: 'Parent comment not found or does not belong to this poll' },
          { status: 404 }
        );
      }
      
      // Calculate the depth of the parent comment
      let depth = 0;
      let parentId = currentComment.parentId;
      
      while (parentId) {
        depth++;
        if (depth > MAX_DEPTH - 1) {
          return NextResponse.json(
            { error: `Maximum reply depth of ${MAX_DEPTH} levels reached` },
            { status: 400 }
          );
        }
        
        // Find parent in the poll comments array instead of database lookup
        const parent = pollComments.find(comment => comment.id === parentId);
        
        if (!parent) break;
        parentId = parent.parentId;
      }

      // Create the reply and update poll's commentCount in a transaction
      const reply = await prisma.$transaction(async (tx) => {
        // Create the reply
        const newReply = await tx.comment.create({
          data: {
            content: content.trim(),
            pollNumber: pollNumber,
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

        return newReply;
      });

      return NextResponse.json({
        ...reply,
        isAuthor: true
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
    console.error('Error creating reply:', error);
    return NextResponse.json({ error: 'Failed to create reply' }, { status: 500 });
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
    const { replyId } = await request.json();
    
    if (!replyId) {
      return NextResponse.json(
        { error: 'Reply ID is required' },
        { status: 400 }
      );
    }

    // Get the poll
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

    // Find the reply to verify ownership
    const reply = await prisma.comment.findFirst({
      where: {
        id: replyId,
        pollNumber: pollNumber,
        parentId: commentId
      },
    });

    if (!reply) {
      return NextResponse.json(
        { error: 'Reply not found' },
        { status: 404 }
      );
    }

    if (reply.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this reply' },
        { status: 403 }
      );
    }

    // Check if reply is within delete time limit (5 minutes)
    const deleteTimeLimit = 5 * 60 * 1000; // 5 minutes in milliseconds
    const timeSinceCreation = Date.now() - new Date(reply.createdAt).getTime();
    if (timeSinceCreation > deleteTimeLimit) {
      return NextResponse.json(
        { error: 'Replies can only be deleted within 5 minutes of creation' },
        { status: 400 }
      );
    }

    // Use a transaction to delete the reply and update the poll's commentCount
    await prisma.$transaction(async (tx) => {
      // Delete the reply
      await tx.comment.delete({
        where: {
          id: replyId,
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
    console.error('Error deleting reply:', error);
    return NextResponse.json(
      { error: 'Failed to delete reply' },
      { status: 500 }
    );
  }
} 