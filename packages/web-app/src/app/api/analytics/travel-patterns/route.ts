import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Get all votes for the user with location data
    const votes = await prisma.vote.findMany({
      where: {
        userId: userId || session.user.id,
        createdAt: {
          gte: startDate ? new Date(startDate) : undefined,
          lte: endDate ? new Date(endDate) : undefined
        }
      },
      select: {
        id: true,
        createdAt: true,
        latitude: true,
        longitude: true,
        poll: {
          select: {
            id: true,
            title: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Filter votes that have location data
    const votesWithLocation = votes.filter(vote => 
      vote.latitude !== null && vote.longitude !== null
    );

    // Analyze travel patterns
    const travelPatterns = votesWithLocation.reduce((acc, vote) => {
      const date = vote.createdAt.toISOString().split('T')[0];
      
      if (!acc[date]) {
        acc[date] = {
          date,
          locations: [],
          totalVotes: 0
        };
      }

      acc[date].locations.push({
        latitude: vote.latitude,
        longitude: vote.longitude,
        pollId: vote.poll.id,
        pollTitle: vote.poll.title
      });
      
      acc[date].totalVotes++;

      return acc;
    }, {} as Record<string, {
      date: string;
      locations: Array<{
        latitude: number;
        longitude: number;
        pollId: string;
        pollTitle: string;
      }>;
      totalVotes: number;
    }>);

    // Calculate travel metrics
    const metrics = {
      totalVotes: votesWithLocation.length,
      dateRange: {
        start: votesWithLocation[0]?.createdAt,
        end: votesWithLocation[votesWithLocation.length - 1]?.createdAt
      }
    };

    return NextResponse.json({
      travelPatterns: Object.values(travelPatterns),
      metrics
    });
  } catch (error) {
    console.error('Error analyzing travel patterns:', error);
    return NextResponse.json(
      { error: 'Failed to analyze travel patterns' },
      { status: 500 }
    );
  }
} 