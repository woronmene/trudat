import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { PROFESSIONAL_COLORS } from '@/lib/utils/pollColors';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    const { options } = await request.json();

    if (!options || !Array.isArray(options)) {
      return NextResponse.json(
        { error: 'Options array is required' },
        { status: 400 }
      );
    }

    // Find the poll
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Update poll options
    const updatedPoll = await prisma.poll.update({
      where: { userPollNumber: pollNumber },
      data: {
        options: options
      }
    });

    return NextResponse.json(updatedPoll);
  } catch (error) {
    console.error('Error updating poll options:', error);
    return NextResponse.json(
      { error: 'Failed to update poll options' },
      { status: 500 }
    );
  }
} 