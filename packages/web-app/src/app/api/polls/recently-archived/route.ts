import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const recentlyArchivedPolls = await prisma.poll.findMany({
      where: {
        status: 'archived',
        updatedAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      },
      take: 5,
      orderBy: {
        updatedAt: 'desc'
      },
      select: {
        id: true,
        title: true,
        secureHash: true,
        updatedAt: true,
        _count: {
          select: {
            comments: true
          }
        }
      }
    });

    return NextResponse.json({ polls: recentlyArchivedPolls });
  } catch (error) {
    console.error('Error fetching recently archived polls:', error);
    return NextResponse.json({ error: 'Failed to fetch polls' }, { status: 500 });
  }
}
