import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const pollNumber = await Promise.resolve(await params.pollNumber);
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: {
        secureHash: pollNumber,
        visibility: 'PUBLIC',
        status: 'live',
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Get subscription status
    const subscription = await prisma.pollSubscription.findUnique({
      where: {
        userId_pollId: {
          userId: session.user.id,
          pollId: poll.id,
        },
      },
    });

    return NextResponse.json({
      pollId: poll.id,
      isSubscribed: !!subscription,
      subscription,
    });
  } catch (error) {
    console.error('Error fetching subscription status:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: {
        secureHash: await params.pollNumber,
        visibility: 'PUBLIC',
        status: 'live',
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Create subscription
    const subscription = await prisma.pollSubscription.create({
      data: {
        userId: session.user.id,
        pollId: poll.id,
      },
    });

    return NextResponse.json({
      pollId: poll.id,
      subscription,
    });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: {
        secureHash: await params.pollNumber,
        visibility: 'PUBLIC',
        status: 'live',
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Delete subscription
    await prisma.pollSubscription.delete({
      where: {
        userId_pollId: {
          userId: session.user.id,
          pollId: poll.id,
        },
      },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Error deleting subscription:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 