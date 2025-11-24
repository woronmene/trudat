import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pollIds = searchParams.get('pollIds')?.split(',') || [];

    if (!pollIds.length) {
      return NextResponse.json(
        { error: 'No poll IDs provided' },
        { status: 400 }
      );
    }

    // Get comment counts for all provided poll IDs
    const commentCounts = await prisma.comment.groupBy({
      by: ['pollId'],
      where: {
        pollId: {
          in: pollIds
        }
      },
      _count: true
    });

    // Transform into a map of pollId -> count
    const countMap = Object.fromEntries(
      pollIds.map(pollId => [
        pollId,
        commentCounts.find(c => c.pollId === pollId)?._count || 0
      ])
    );
    return NextResponse.json(countMap);
  } catch (error) {
    console.error('Error fetching comment counts:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
} 