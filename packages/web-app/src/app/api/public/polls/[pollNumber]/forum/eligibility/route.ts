import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PollStatus, UserLevel } from '@prisma/client';

// Default threshold for automatic forum creation
const DEFAULT_COMMENT_THRESHOLD = 1000;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const { pollNumber } = await params;

    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Get the poll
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
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Get forum settings
    const forumSettings = await prisma.forumSettings.findFirst();
    const commentThreshold = forumSettings?.commentThreshold || DEFAULT_COMMENT_THRESHOLD;

    // Count total comments (including replies)
    const totalComments = poll._count.comments;

    // Check if forum already exists
    const existingForum = await prisma.forum.findUnique({
      where: { pollNumber: pollNumber }
    });

    // Check if forum post already exists
    const existingForumPost = await prisma.forumPost.findFirst({
      where: { pollId: poll.id }
    });

    const hasForum = !!existingForum || !!existingForumPost;
    const eligible = totalComments >= commentThreshold;

    return NextResponse.json({
      eligible,
      currentComments: totalComments,
      threshold: commentThreshold,
      hasForum,
      remainingComments: Math.max(0, commentThreshold - totalComments),
      canCreate: eligible && !hasForum,
      message: hasForum 
        ? 'Forum already exists for this poll'
        : eligible 
          ? 'Poll is eligible for forum creation'
          : `Poll needs ${commentThreshold - totalComments} more comments to qualify for forum creation`
    });
  } catch (error) {
    console.error('Error checking forum eligibility:', error);
    return NextResponse.json(
      { error: 'Failed to check forum eligibility' },
      { status: 500 }
    );
  }
} 