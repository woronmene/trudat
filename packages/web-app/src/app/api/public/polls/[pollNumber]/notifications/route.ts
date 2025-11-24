import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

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
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { enabled } = body;

    if (typeof enabled !== 'boolean') {
      return NextResponse.json(
        { error: 'Enabled flag is required' },
        { status: 400 }
      );
    }

    // Find the poll
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live',
      },
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found or not active' },
        { status: 404 }
      );
    }

    if (enabled) {
      // Create or update notification
      await prisma.pollNotification.upsert({
        where: {
          userId_pollNumber: {
            userId: session.user.id,
            pollNumber: pollNumber,
          },
        },
        update: {},
        create: {
          pollNumber: pollNumber,
          userId: session.user.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      });
    } else {
      // Remove notification
      await prisma.pollNotification.deleteMany({
        where: {
          pollNumber: pollNumber,
          userId: session.user.id,
        },
      });
    }

    return NextResponse.json({
      success: true,
      enabled: enabled,
    });
  } catch (error) {
    console.error('Error toggling notification:', error);
    return NextResponse.json(
      { error: 'Failed to toggle notification' },
      { status: 500 }
    );
  }
} 