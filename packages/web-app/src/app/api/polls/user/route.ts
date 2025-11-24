import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession();
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const polls = await prisma.poll.findMany({
      where: {
        user: {
          email: session.user.email
        }
      },
      include: {
        _count: {
          select: {
            votes: true
          }
        },
        options: {
          select: {
            id: true,
            text: true,
            color: true,
            votes: {
              orderBy: {
                createdAt: 'desc'
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Transform the polls to include vote counts
    const transformedPolls = polls.map(poll => ({
      ...poll,
      _count: {
        votes: poll.options.reduce((sum, option) => 
          sum + option.votes.length, 0
        )
      },
      options: poll.options.map(option => ({
        ...option,
        _count: {
          votes: option.votes.length
        }
      }))
    }));

    return NextResponse.json(transformedPolls);
  } catch (error) {
    console.error('Error fetching user polls:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 