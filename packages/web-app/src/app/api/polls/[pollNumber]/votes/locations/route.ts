import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { GPSAggregationMiddleware, GPSData, hasLocationAccess } from '@/lib/gps-aggregation-middleware';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has location access using the middleware utility
    if (!hasLocationAccess(session.user.userLevel)) {
      return NextResponse.json(
        { error: 'Upgrade to Gold or Platinum to access location analytics' },
        { status: 403 }
      );
    }

    const pollNumber = await params.pollNumber;

    // Get poll first
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Get all votes with location data for this poll (server-side only)
    const votes = await prisma.vote.findMany({
      where: {
        pollId: poll.id,
        latitude: { not: 0 },
        longitude: { not: 0 }
      },
      select: {
        latitude: true,
        longitude: true,
        userId: true,
        createdAt: true,
        pollId: true,
        optionId: true,
        option: {
          select: {
            color: true
          }
        }
      }
    });

    // Convert to GPSData format for middleware processing
    const gpsData: GPSData[] = votes.map(vote => ({
      latitude: vote.latitude!,
      longitude: vote.longitude!,
      userId: vote.userId,
      timestamp: vote.createdAt,
      pollId: vote.pollId
    }));

    // Process through GPS aggregation middleware
    const aggregatedData = GPSAggregationMiddleware.processGPSData(gpsData);

    // Return privacy-safe aggregated data
    return NextResponse.json({
      success: true,
      data: aggregatedData,
      privacy: {
        note: 'All location data is aggregated and anonymized for privacy protection',
        precision: '2 decimal places (reduced for privacy)',
        radius: '5km minimum privacy radius',
        totalVotes: votes.length,
        uniqueLocations: aggregatedData.uniqueLocations
      }
    });

  } catch (error) {
    console.error('Error fetching vote locations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vote locations' },
      { status: 500 }
    );
  }
} 