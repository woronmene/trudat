import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const pollNumber = await Promise.resolve(await params.pollNumber);
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || 'week';

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    switch (timeRange) {
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default: // week
        startDate.setDate(now.getDate() - 7);
    }

    // Get poll first
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      include: {
        options: {
          include: {
            votes: {
              where: {
                createdAt: {
                  gte: startDate,
                  lte: now
                }
              },
              orderBy: {
                createdAt: 'asc'
              }
            }
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Process votes into time series data
    const timeSeriesData = poll.options.map(option => ({
      id: option.id,
      text: option.text,
      color: option.color,
      data: option.votes.map(vote => ({
        timestamp: vote.createdAt,
        count: 1
      }))
    }));

    return NextResponse.json(timeSeriesData);
  } catch (error) {
    console.error('Error fetching poll trends:', error);
    return NextResponse.json(
      { error: 'Failed to fetch poll trends' },
      { status: 500 }
    );
  }
} 