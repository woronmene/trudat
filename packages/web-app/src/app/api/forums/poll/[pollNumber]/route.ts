import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    
    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        user: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if poll has enough comments to create a forum
    const hasEnoughComments = poll.commentCount >= 1000;
    
    // Check if a forum post already exists for this poll
    const existingForum = await prisma.forumPost.findFirst({
      where: { 
        OR: [
          { pollNumber: pollNumber },
          { pollNumber: poll.secureHash }
        ]
      }
    });

    console.log('🔍 Forum API Debug:', {
      pollNumber,
      pollSecureHash: poll.secureHash,
      pollId: poll.id,
      commentCount: poll.commentCount,
      hasEnoughComments,
      existingForum,
      exists: !!existingForum
    });

    return NextResponse.json({
      forumPost: existingForum,
      exists: !!existingForum,
      canCreate: hasEnoughComments && !existingForum,
      debug: {
        pollNumber,
        pollSecureHash: poll.secureHash,
        pollId: poll.id,
        commentCount: poll.commentCount,
        hasEnoughComments
      }
    });
  } catch (error) {
    console.error('Error checking forum:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 