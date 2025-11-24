import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');

    if (!query) {
      return NextResponse.json({ suggestions: [] });
    }

    const threads = await prisma.thread.findMany({
      where: {
        OR: [
          { content: { contains: query, mode: 'insensitive' } }
        ]
      },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            username: true
          }
        }
      }
    });

    // Search for authors
    const authorSuggestions = await prisma.user.findMany({
      where: {
        username: { contains: query, mode: 'insensitive' }
      },
      select: {
        id: true,
        username: true
      },
      take: 3
    });

    const suggestions = [
      ...threads.map(t => ({
        id: t.id,
        title: t.content,
        type: 'thread' as const
      })),
      ...authorSuggestions.map(a => ({
        id: a.id,
        title: a.username,
        type: 'author' as const
      }))
    ];

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error('Error fetching search suggestions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch search suggestions' },
      { status: 500 }
    );
  }
} 