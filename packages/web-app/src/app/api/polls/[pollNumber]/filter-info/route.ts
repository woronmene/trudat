import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber } = await params;
    
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Get just the poll's location filter information
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
      },
      select: {
        id: true,
        title: true,
        locationFilterType: true,
        locationFilterLocations: true,
      }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Generate filter info string if location filter is active
    let filterInfo = undefined;
    if (poll.locationFilterType && poll.locationFilterType !== 'GLOBAL' && poll.locationFilterLocations && poll.locationFilterLocations.length > 0) {
      filterInfo = `${poll.locationFilterType.toLowerCase()}: ${poll.locationFilterLocations.join(', ')}`;
    }

    const responseData = {
      id: poll.id,
      title: poll.title,
      locationFilterType: poll.locationFilterType,
      locationFilterLocations: poll.locationFilterLocations || [],
      filterInfo: filterInfo,
      isActive: poll.locationFilterType !== 'GLOBAL' && poll.locationFilterLocations && poll.locationFilterLocations.length > 0
    };

    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching poll filter info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch poll filter info' },
      { status: 500 }
    );
  }
} 