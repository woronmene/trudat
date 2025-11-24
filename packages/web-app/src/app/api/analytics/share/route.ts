import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber, platform, userId } = await req.json();

    if (!pollNumber || !platform) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find the poll
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Create share analytics record
    // const shareAnalytics = await prisma.pollShareAnalytics.create({
    //   data: {
    //     pollId: poll.id,
    //     userId: session.user.id,
    //     platform,
    //     sharedAt: new Date(),
    //     pollNumber
    //   }
    // });

    // Update poll share count
    // await prisma.poll.update({
    //   where: { id: poll.id },
    //   data: {
    //     shareCount: {
    //       increment: 1
    //     }
    //   }
    // });

    return NextResponse.json({
      success: true,
      // shareAnalytics
    });

  } catch (error) {
    console.error('Error tracking share:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 