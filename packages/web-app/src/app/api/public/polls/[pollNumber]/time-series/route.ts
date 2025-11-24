import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const interval = searchParams.get('interval') || 'hour';
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : new Date(0);
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : new Date();

    const { pollNumber } = await params;
    if (!pollNumber) {
      return NextResponse.json(
        { error: 'Poll number is required' },
        { status: 400 }
      );
    }

    // Get the poll
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live'
      },
      include: {
        options: true,
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Get votes for each option within the time range
    const timeSeriesData = await Promise.all(
      poll.options.map(async (option) => {
        const votes = await prisma.vote.findMany({
          where: {
            optionId: option.id,
            createdAt: {
              gte: startDate,
              lte: endDate,
            },
          },
          select: {
            createdAt: true,
          },
          orderBy: {
            createdAt: 'asc',
          },
        });

        // Group votes by time interval
        const groupedVotes = votes.reduce((acc, vote) => {
          const date = new Date(vote.createdAt);
          let key: string;

          if (interval === 'hour') {
            key = date.toISOString().slice(0, 13); // YYYY-MM-DDTHH
          } else if (interval === 'day') {
            key = date.toISOString().slice(0, 10); // YYYY-MM-DD
          } else if (interval === 'week') {
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay());
            key = weekStart.toISOString().slice(0, 10);
          } else if (interval === 'month') {
            key = date.toISOString().slice(0, 7); // YYYY-MM
          } else {
            key = date.toISOString().slice(0, 10); // Default to daily
          }

          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        return {
          optionId: option.id,
          optionText: option.text,
          data: Object.entries(groupedVotes).map(([timestamp, count]) => ({
            timestamp,
            count,
          })),
        };
      })
    );

    // Get total votes over time
    const totalVotes = await prisma.vote.findMany({
      where: {
        option: {
          pollNumber: pollNumber,
        },
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Group total votes by time interval
    const groupedTotalVotes = totalVotes.reduce((acc, vote) => {
      const date = new Date(vote.createdAt);
      let key: string;

      if (interval === 'hour') {
        key = date.toISOString().slice(0, 13);
      } else if (interval === 'day') {
        key = date.toISOString().slice(0, 10);
      } else if (interval === 'week') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().slice(0, 10);
      } else if (interval === 'month') {
        key = date.toISOString().slice(0, 7);
      } else {
        key = date.toISOString().slice(0, 10);
      }

      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const totalVotesData = Object.entries(groupedTotalVotes).map(([timestamp, count]) => ({
      timestamp,
      count,
    }));

    return NextResponse.json({
      pollId: poll.id,
      interval,
      startDate,
      endDate,
      options: timeSeriesData,
      totalVotes: totalVotesData,
    });
  } catch (error) {
    console.error('Error fetching time series data:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 