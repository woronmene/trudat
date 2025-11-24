import { NextResponse, NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;
    
    // First find the poll by secureHash to get its id (allow reading comments from ended polls)
    const poll = await prisma.poll.findFirst({
      where: { 
        secureHash: pollNumber,
        status: {
          in: ['live', 'ended'] // Allow reading comments from both live and ended polls
        }
      },
      select: { 
        id: true,
        status: true
      }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }
    
    // Get total count of all comments (top-level + replies)
    const total = await prisma.comment.count({
      where: {
        pollNumber: pollNumber,
      },
    });

    // Get top-level comments with limited replies for performance
    const comments = await prisma.comment.findMany({
      where: {
        pollNumber: pollNumber,
        parentId: null, // Only top-level comments
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
        replies: {
          take: 20, // Increased from 5 to 20 per comment for better nested reply support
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
                user: {
                  select: {
                    username: true,
                  },
                },
              },
            },
            replies: {
              take: 10, // Increased from 3 to 10 per reply for better nested reply support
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
                    user: {
                      select: {
                        username: true,
                      },
                    },
                  },
                },
              },
              orderBy: {
                createdAt: 'asc',
              },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });
    return NextResponse.json({
      comments,
      total,
      page,
      limit,
      hasForum: false, // Default to false since field doesn't exist
      forumCreatedAt: null, // Default to null since field doesn't exist
      isReadOnly: false, // Default to false since field doesn't exist
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60', // Cache for 30 seconds
        'CDN-Cache-Control': 'public, max-age=30',
        'Vercel-CDN-Cache-Control': 'public, max-age=30'
      }
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { pollNumber } = await params;
    const body = await request.json();
    const { content, parentId } = body;
    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Comment content is required' },
        { status: 400 }
      );
    }

    // First find the poll by secureHash to get its id and status
    const poll = await prisma.poll.findFirst({
      where: { 
        secureHash: pollNumber,
        status: {
          in: ['live', 'ended'] // Allow reading comments from both live and ended polls
        }
      },
      select: { 
        id: true,
        status: true
      }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Prevent adding new comments to ended polls
    if (poll.status === 'ended') {
      return NextResponse.json(
        { error: 'Cannot add comments to ended polls' },
        { status: 400 }
      );
    }

    // Get total count of all comments (top-level + replies)
    const total = await prisma.comment.count({
      where: {
        pollNumber: pollNumber,
      },
    });

    // If parentId is provided, validate that the parent comment exists
    if (parentId) {
      // Debug: Check all comments in the database
      const allComments = await prisma.comment.findMany({
        where: { pollNumber: pollNumber },
        select: { id: true, content: true, pollNumber: true, parentId: true }
      });
      // Try multiple approaches to find the parent comment
      let parentComment = null;
      
      // First try: Direct ID lookup
      try {
        parentComment = await prisma.comment.findFirst({
          where: {
            id: parentId,
            pollNumber: pollNumber,
          },
        });
      } catch (error) {
      }
      
      // Second try: If not found, try without pollNumber filter to see if it exists
      if (!parentComment) {
        try {
          const commentWithoutPollFilter = await prisma.comment.findFirst({
            where: {
              id: parentId,
            },
          });
          if (commentWithoutPollFilter && commentWithoutPollFilter.pollNumber !== pollNumber) {
            console.log('Comment API - Parent comment found but belongs to different poll:', { 
              commentPollNumber: commentWithoutPollFilter.pollNumber, 
              requestedPollNumber: pollNumber 
            });
            return NextResponse.json(
              { error: 'Parent comment does not belong to this poll' },
              { status: 404 }
            );
          }
        } catch (error) {
        }
      }
      
      // Third try: Check if the ID exists in the allComments array we fetched earlier
      if (!parentComment) {
        const foundInArray = allComments.find(c => c.id === parentId);
        if (foundInArray) {
          // If found in array, fetch the full comment from database to get all properties
          try {
            parentComment = await prisma.comment.findFirst({
              where: {
                id: parentId,
                pollNumber: pollNumber,
              },
            });
          } catch (error) {
            // If database fetch fails, use the array comment but we'll need to handle parentId differently
            parentComment = foundInArray;
          }
        }
      }

      if (!parentComment) {
        return NextResponse.json(
          { error: 'Parent comment not found' },
          { status: 404 }
        );
      }

      // Check nesting depth (limit to 3 levels)
      let depth = 1;
      let currentParent = parentComment;
      
      // Only check depth if we have a full comment object with parentId
      if ('parentId' in currentParent && currentParent.parentId) {
        while (currentParent.parentId) {
          depth++;
          if (depth > 3) {
            return NextResponse.json(
              { error: 'Comment nesting too deep (max 3 levels)' },
              { status: 400 }
            );
          }
          const nextParent = await prisma.comment.findFirst({
            where: { id: currentParent.parentId },
          });
          if (!nextParent) break;
          currentParent = nextParent;
        }
      }
    }
    
    // Use a transaction to create the comment and update the poll's commentCount
    const result = await prisma.$transaction(async (tx) => {
      // Create the comment
      const comment = await tx.comment.create({
        data: {
          content: content.trim(),
          pollNumber: pollNumber,
          userId: session.user.id,
          parentId: parentId || null,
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

      // Update the poll's commentCount using secureHash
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
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json(
      { error: 'Failed to create comment' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { pollNumber } = await params;
    const body = await request.json();
    const { commentId, content } = body;
    if (!commentId) {
      return NextResponse.json(
        { error: 'Comment ID is required' },
        { status: 400 }
      );
    }

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: 'Comment content is required' },
        { status: 400 }
      );
    }

    // First find the poll by secureHash to get its id
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { 
        id: true
      }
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
        { error: 'Unauthorized to edit this comment' },
        { status: 403 }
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
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { pollNumber } = await params;
    
    // First find the poll by secureHash to get its id
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { 
        id: true
      }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }
    
    const { commentId } = await request.json();
    
    if (!commentId) {
      return NextResponse.json(
        { error: 'Comment ID is required' },
        { status: 400 }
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

      // Update the poll's commentCount using secureHash
      await tx.poll.update({
        where: {
          secureHash: pollNumber,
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