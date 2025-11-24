import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const activeForums = await prisma.forumPost.findMany({
      take: 10,
      orderBy: {
        createdAt: 'desc'
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        pollNumber: true,
        _count: {
          select: {
            replies: true
          }
        }
      }
    });

    return NextResponse.json({ forums: activeForums });
  } catch (error) {
    console.error('Error fetching active forums:', error);
    return NextResponse.json({ error: 'Failed to fetch forums' }, { status: 500 });
  }
}
