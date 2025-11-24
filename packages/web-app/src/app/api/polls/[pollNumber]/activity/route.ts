import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { params } = await context.params;
    if (!params?.pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }
    // Get all votes for this poll with timestamps
    const votes = await prisma.vote.findMany({
      where: {
        pollNumber: params.pollNumber
      },
      select: {
        createdAt: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
    if (votes.length === 0) {
      return NextResponse.json({
        timeSeriesData: [],
        totalVotes: 0
      });
    }

    // Group votes by day and calculate cumulative totals and volatility
    const votesByDay = new Map<string, number>();
    
    votes.forEach(vote => {
      const date = new Date(vote.createdAt).toISOString().split('T')[0];
      votesByDay.set(date, (votesByDay.get(date) || 0) + 1);
    });

    // Convert to sorted array and calculate cumulative totals
    const sortedDays = Array.from(votesByDay.entries()).sort(([a], [b]) => a.localeCompare(b));
    
    let cumulativeVotes = 0;
    const timeSeriesData = sortedDays.map(([date, dailyVotes]) => {
      cumulativeVotes += dailyVotes;
      
      // Calculate volatility (standard deviation of daily vote changes)
      // For simplicity, we'll use the daily vote count as a volatility indicator
      const volatility = dailyVotes;
      
      return {
        date,
        totalVotes: cumulativeVotes,
        volatility
      };
    });
    return NextResponse.json({
      timeSeriesData,
      totalVotes: votes.length
    });

  } catch (error) {
    console.error('❌ Error in activity API:', error);
    
    // Provide more specific error information
    let errorMessage = 'Failed to fetch activity data';
    let statusCode = 500;
    
    if (error instanceof Error) {
      if (error.message.includes('Record to find does not exist')) {
        errorMessage = 'Poll not found';
        statusCode = 404;
      } else if (error.message.includes('connection')) {
        errorMessage = 'Database connection error';
        statusCode = 503;
      } else {
        errorMessage = `Database error: ${error.message}`;
      }
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: error instanceof Error ? error.message : 'Unknown error',
        pollNumber: params?.pollNumber || 'unknown'
      },
      { status: statusCode }
    );
  }
} 