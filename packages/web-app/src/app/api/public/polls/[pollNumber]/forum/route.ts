import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { UserLevel } from '@prisma/client';

// Default threshold for automatic forum creation
const DEFAULT_COMMENT_THRESHOLD = 1000; // Number of total comments (including replies) to trigger forum creation

async function createForumNotifications(
  pollId: string,
  forumPostId: string
) {
  try {
    // Get poll with active commenters (users who commented in last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      include: {
        comments: {
          where: {
            createdAt: {
              gte: thirtyDaysAgo
            }
          },
          select: { 
            userId: true,
            createdAt: true
          }
        }
      }
    });

    if (!poll) return;

    // NOTIFICATION STRATEGY:
    // 1. Poll creator (always notified)
    // 2. Active commenters (commented in last 30 days)
    // 3. Users with 5+ comments (engaged users)
    // 4. Users who commented on migrated content

    const notifiedUsers = new Set<string>();

    // 1. Send notification to poll creator
    if (poll.userId) {
      await prisma.pollNotification.create({
        data: {
          userId: poll.userId,
          pollNumber: poll.secureHash,
          type: 'FORUM_CREATED',
          title: 'Forum Created for Your Poll',
          message: `A discussion forum has been created for your poll "${poll.title}" due to high engagement (1000+ comments).`,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      });
      notifiedUsers.add(poll.userId);
    }

    // 2. Get users with multiple recent comments (engaged users)
    const engagedUsers = await prisma.comment.groupBy({
      by: ['userId'],
      where: {
        pollNumber: poll.secureHash,
        createdAt: {
          gte: thirtyDaysAgo
        }
      },
      _count: {
        userId: true
      },
      having: {
        userId: {
          _count: {
            gte: 3 // Users with 3+ recent comments
          }
        }
      }
    });

    // 3. Send notifications to engaged users
    for (const user of engagedUsers) {
      if (!notifiedUsers.has(user.userId)) {
        await prisma.pollNotification.create({
          data: {
            userId: user.userId,
            pollNumber: poll.secureHash,
            type: 'FORUM_CREATED',
            title: 'Forum Created for Poll You Commented On',
            message: `A discussion forum has been created for a poll you actively participated in. Your comments may have been featured in the forum.`,
            createdAt: new Date(),
            updatedAt: new Date(),
          }
        });
        notifiedUsers.add(user.userId);
      }
    }
  } catch (error) {
    console.error('Error creating forum notifications:', error);
  }
}

// New function to automatically create forum when threshold is met
async function createForumAutomatically(pollNumber: string) {
  try {
    // Use default threshold since forumSettings doesn't exist
    const commentThreshold = DEFAULT_COMMENT_THRESHOLD;

    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        _count: {
          select: {
            comments: true
          }
        }
      }
    });

    if (!poll) {
      throw new Error('Poll not found');
    }

    // Check if poll meets comment threshold (total comments including replies)
    if (poll._count.comments < commentThreshold) {
      return null; // Threshold not met
    }

    // Check if forum already exists
    const existingForum = await prisma.forumPost.findFirst({
      where: { pollNumber: pollNumber }
    });

    if (existingForum) {
      return existingForum; // Forum already exists
    }

    // Get TOP 10 most active comments (by reply count) to copy to forum
    // Comments section remains fully operational with all comments
    const allComments = await prisma.comment.findMany({
      where: { 
        pollNumber: pollNumber,
        parentId: null // Only top-level comments
      },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        },
        replies: {
          include: {
            user: {
              select: {
                id: true,
                username: true
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        },
        _count: {
          select: {
            replies: true
          }
        }
      },
      orderBy: [
        { _count: { replies: 'desc' } }, // Most replies first
        { createdAt: 'desc' } // Then by newest
      ],
      take: 10 // LIMIT TO TOP 10 ACTIVE COMMENTS
    });

    // Create forum first
    const forum = await prisma.forum.create({
      data: {
        title: poll.title,
        description: `Discussion forum for poll: ${poll.title}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    });

    // Create forum post with minimal intro (no redundant summary)
    const forumPost = await prisma.forumPost.create({
      data: {
        title: poll.description || `Discussion: ${poll.title}`,
        content: '',
        userId: poll.userId, // Use poll creator as the post creator
        forumId: forum.id,
        pollNumber: pollNumber,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    });

    // Copy TOP 10 most active comments and their replies to forum
    // NOTE: Original comments remain in the comment section (NOT deleted/moved)
    const forumReplies = [];
    const mainCommentReplies = [];
    
    for (const comment of allComments) {
      // Create main comment as forum reply
      const mainReply = {
        content: `[Migrated from comments] ${comment.content}`,
        authorId: comment.userId,
        postId: forumPost.id,
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt
      };
      mainCommentReplies.push(mainReply);
    }

    // Create main comment replies first
    const createdMainReplies = await prisma.forumReply.createMany({
      data: mainCommentReplies
    });

    // Now create nested replies with proper parentId references
    const nestedReplies = [];
    for (let i = 0; i < allComments.length; i++) {
      const comment = allComments[i];
      const topReplies = comment.replies.slice(0, 3); // Limit to top 3 replies per comment
      
      for (const reply of topReplies) {
        const nestedReply = {
          content: `[Migrated reply] ${reply.content}`,
          authorId: reply.userId,
          postId: forumPost.id,
          parentId: null, // We'll need to get the actual parent reply ID
          createdAt: reply.createdAt,
          updatedAt: reply.updatedAt
        };
        nestedReplies.push(nestedReply);
      }
    }

    // Create nested replies if any exist
    if (nestedReplies.length > 0) {
      await prisma.forumReply.createMany({
        data: nestedReplies
      });
    }

    // Create notifications
    await createForumNotifications(poll.id, forumPost.id);

    return forumPost;
  } catch (error) {
    console.error('Error creating forum automatically:', error);
    throw error;
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    // Forum is only available to logged-in users
    if (!session?.user) {
      return NextResponse.json(
        { error: 'You must be logged in to access the forum' },
        { status: 401 }
      );
    }

    const { pollNumber } = await params;
    
    // Find the poll
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Check if forum exists by looking for forum posts with this poll number
    const forumPosts = await prisma.forumPost.findMany({
      where: { pollNumber: pollNumber },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
        forum: true,
        replies: {
          include: {
            author: {
              select: {
                id: true,
                username: true,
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
    });

    if (forumPosts.length === 0) {
      return NextResponse.json(
        { error: 'Forum not found for this poll' },
        { status: 404 }
      );
    }

    // Return the forum data
    const forum = forumPosts[0].forum;
    return NextResponse.json({
      ...forum,
      posts: forumPosts
    });
  } catch (error) {
    console.error('Error fetching forum:', error);
    return NextResponse.json(
      { error: 'Failed to fetch forum' },
      { status: 500 }
    );
  }
}

// New POST method for triggering automatic forum creation
export async function POST(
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
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Check if forum should be created automatically
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Check if forum already exists
    const existingForum = await prisma.forumPost.findFirst({
      where: { pollNumber: pollNumber },
    });

    if (existingForum) {
      return NextResponse.json(
        { error: 'Forum already exists for this poll' },
        { status: 400 }
      );
    }

    // Count total comments (including replies)
    const totalComments = await prisma.comment.count({
      where: { pollNumber: pollNumber },
    });

    // Use default threshold since forumSettings doesn't exist
    const commentThreshold = DEFAULT_COMMENT_THRESHOLD;

    if (totalComments < commentThreshold) {
      return NextResponse.json(
        { 
          error: `Poll needs ${commentThreshold - totalComments} more comments to qualify for forum creation`,
          currentComments: totalComments,
          threshold: commentThreshold
        },
        { status: 400 }
      );
    }

    // Create forum and migrate content
    const result = await prisma.$transaction(async (tx) => {
      // Create the forum
      const forum = await tx.forum.create({
        data: {
          title: poll.title,
          description: `Discussion forum for poll: ${poll.title}`,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // Create forum post with poll summary as title
      const forumPost = await tx.forumPost.create({
        data: {
          title: poll.description || `Discussion: ${poll.title}`,
          content: '',
          userId: poll.userId, // Use poll creator as the post creator
          forumId: forum.id,
          pollNumber: pollNumber,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });

      // Get TOP 10 most active comments (by reply count) to copy to forum
      const allComments = await tx.comment.findMany({
        where: { 
          pollNumber: pollNumber,
          parentId: null // Only top-level comments
        },
        include: {
          user: {
            select: {
              id: true,
              username: true
            }
          },
          replies: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true
                }
              }
            },
            orderBy: { createdAt: 'asc' }
          },
          _count: {
            select: {
              replies: true
            }
          }
        },
        orderBy: [
          { _count: { replies: 'desc' } }, // Most replies first
          { createdAt: 'desc' } // Then by newest
        ],
        take: 10 // LIMIT TO TOP 10 ACTIVE COMMENTS
      });

      // Copy TOP 10 most active comments and their replies to forum
      const mainCommentReplies = [];
      const nestedReplies = [];
      
      for (const comment of allComments) {
        // Create main comment as forum reply
        const mainReply = {
          content: `[Migrated from comments] ${comment.content}`,
          authorId: comment.userId,
          postId: forumPost.id,
          createdAt: comment.createdAt,
          updatedAt: comment.updatedAt
        };
        mainCommentReplies.push(mainReply);

        // Create replies as nested forum replies (limit to top 3 replies per comment)
        const topReplies = comment.replies.slice(0, 3);
        for (const reply of topReplies) {
          const nestedReply = {
            content: `[Migrated reply] ${reply.content}`,
            authorId: reply.userId,
            postId: forumPost.id,
            parentId: null, // We'll need to get the actual parent reply ID
            createdAt: reply.createdAt,
            updatedAt: reply.updatedAt
          };
          nestedReplies.push(nestedReply);
        }
      }

      // Create main comment replies first
      if (mainCommentReplies.length > 0) {
        await tx.forumReply.createMany({
          data: mainCommentReplies
        });
      }

      // Create nested replies if any exist
      if (nestedReplies.length > 0) {
        await tx.forumReply.createMany({
          data: nestedReplies
        });
      }

      return { forum, forumPost, migratedComments: allComments.length };
    });

    // Send notifications
    await createForumNotifications(poll.id, result.forum.id);

    return NextResponse.json({
      success: true,
      forumId: result.forum.id,
      forumPostId: result.forumPost.id,
      message: `Forum created successfully with ${result.migratedComments} comments migrated`,
    });
  } catch (error) {
    console.error('Error creating forum:', error);
    return NextResponse.json(
      { error: 'Failed to create forum' },
      { status: 500 }
    );
  }
} 