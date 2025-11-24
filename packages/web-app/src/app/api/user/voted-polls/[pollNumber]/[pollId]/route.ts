import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pollId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { pollId } = await params;

    // Remove the poll from the user's voted list by updating the user's votedPolls relation
    await prisma.user.update({
      where: {
        id: session.user.id,
      },
      data: {
        votedPolls: {
          disconnect: {
            id: pollId,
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