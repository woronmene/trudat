import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    // Check if request is from mobile app
    const userAgent = request.headers.get('user-agent') || '';
    const isAppRequest = userAgent.includes('TruDat-App');

    if (!isAppRequest) {
      return NextResponse.json(
        { error: 'Unauthorized: This endpoint is for mobile app use only' },
        { status: 401 }
      );
    }

    const pollNumber = (await params).pollNumber;
    
    // First get the poll to get its ID
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get unique count of users who voted on this poll
    const uniqueUsers = await prisma.vote.groupBy({
      by: ['userId'],
      where: {
        pollNumber: pollNumber
      },
      _count: true
    });

    return NextResponse.json({
      uniqueUsers: uniqueUsers.length,
      success: true
    });
  } catch (error) {
    console.error('Error calculating unique users:', error);
    return NextResponse.json(
      { error: 'Failed to get unique users count', success: false },
      { status: 500 }
    );
  }
} 