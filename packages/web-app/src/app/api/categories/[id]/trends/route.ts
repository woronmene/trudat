import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: categoryId } = await params;
    
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'month';
    
    const now = new Date();
    let startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1);
    }

    // Get daily trends using standard Prisma queries
    // Note: Since Poll model doesn't have a categoryId field, we can't filter by category
    // This will return all polls in the date range. If you need category-specific trends,
    // you'll need to add a categoryId field to the Poll model.
    const trends = await prisma.poll.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: now
        }
      },
      select: {
        createdAt: true,
        id: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Group by date
    const trendsByDate = trends.reduce((acc, poll) => {
      const date = poll.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { date, polls: 0 };
      }
      acc[date].polls++;
      return acc;
    }, {} as Record<string, { date: string; polls: number }>);

    // Convert to array and fill missing dates
    const result = Object.values(trendsByDate);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching category trends:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 