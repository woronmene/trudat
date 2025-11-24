import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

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

    // First find the poll to get its ID
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Remove the poll from the user's voted list by updating the user's votedPolls relation
    await prisma.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        votedPolls: {
          disconnect: {
            id: poll.id,
          },
        },
      },
    });

    return NextResponse.json(
      { message: 'Poll removed from voted list' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error removing poll from voted list:', error);
    return NextResponse.json(
      { error: 'Failed to remove poll from voted list' },
      { status: 500 }
    );
  }
} 