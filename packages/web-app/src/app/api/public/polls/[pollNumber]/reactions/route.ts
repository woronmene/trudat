import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { PollVisibility } from '@prisma/client';

type ReactionType = 'LIKE' | 'DISLIKE';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    const resolvedParams = await params;
    const pollNumber = resolvedParams.pollNumber;

    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true }
    });
    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get reaction counts (always)
    const [likeCount, dislikeCount] = await Promise.all([
      prisma.pollReaction.count({ where: { pollId: poll.id, reaction: 'LIKE' } }),
      prisma.pollReaction.count({ where: { pollId: poll.id, reaction: 'DISLIKE' } })
    ]);

    // Get user's reaction (only if logged in)
    let userReaction = null;
    if (session?.user?.id) {
      const reaction = await prisma.pollReaction.findFirst({
        where: { userId: session.user.id, pollId: poll.id }
      });
      userReaction = reaction?.reaction || null;
    }

    return NextResponse.json({
      userReaction,
      counts: { likes: likeCount, dislikes: dislikeCount }
    });
  } catch (error) {
    console.error('Error fetching reactions:', error);
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
    }
    return NextResponse.json(
      { error: 'Failed to fetch reactions', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    console.log('Session in POST:', {
      userId: session?.user?.id,
      email: session?.user?.email
    });
    
    const resolvedParams = await params;
    const pollNumber = resolvedParams.pollNumber;
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type: reaction } = body;
    if (!reaction || !['LIKE', 'DISLIKE'].includes(reaction)) {
      return NextResponse.json(
        { error: 'Invalid reaction type' },
        { status: 400 }
      );
    }

    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true, visibility: true }
    });
    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    if (poll.visibility !== PollVisibility.public) {
      return NextResponse.json(
        { error: 'Poll is not public' },
        { status: 403 }
      );
    }

    try {
      // Use a transaction to handle the reaction update
      const result = await prisma.$transaction(async (tx) => {
        // Check for existing reaction
        const existingReaction = await tx.pollReaction.findFirst({
          where: {
            userId: session.user.id,
            pollId: poll.id
          }
        });
        if (existingReaction) {
          if (existingReaction.reaction === reaction) {
            // Remove reaction if clicking the same type
            await tx.pollReaction.delete({
              where: {
                id: existingReaction.id
              }
            });
          } else {
            // Update reaction if changing type
            await tx.pollReaction.update({
              where: {
                id: existingReaction.id
              },
              data: { reaction }
            });
          }
        } else {
          // Create new reaction
          await tx.pollReaction.create({
            data: {
              reaction,
              userId: session.user.id,
              pollId: poll.id
            }
          });
        }

        // Get updated counts
        const [likeCount, dislikeCount] = await Promise.all([
          tx.pollReaction.count({
            where: { pollId: poll.id, reaction: 'LIKE' }
          }),
          tx.pollReaction.count({
            where: { pollId: poll.id, reaction: 'DISLIKE' }
          })
        ]);
        return { likeCount, dislikeCount };
      });

      return NextResponse.json(result);
    } catch (error) {
      console.error('Database transaction error:', error);
      if (error instanceof Error) {
        console.error('Transaction error details:', {
          message: error.message,
          stack: error.stack,
          name: error.name,
          cause: error.cause
        });
      }
      return NextResponse.json(
        { error: 'Failed to update reaction', details: error instanceof Error ? error.message : 'Unknown error' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error updating reaction:', error);
    if (error instanceof Error) {
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
    }
    return NextResponse.json(
      { error: 'Failed to update reaction', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 