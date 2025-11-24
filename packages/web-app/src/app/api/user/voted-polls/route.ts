import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const votedPolls = await prisma.userVotedPolls.findMany({
      where: {
        userId: session.user.id
      },
      include: {
        poll: {
          select: {
            id: true,
            secureHash: true,
            pollNumber: true,
            title: true,
            description: true,
            createdAt: true,
            status: true,
            options: {
              select: {
                id: true,
                text: true,
                votes: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const formattedPolls = votedPolls.map(vp => ({
      id: vp.poll.id,
      secureHash: vp.poll.secureHash,
      pollNumber: vp.poll.pollNumber,
      title: vp.poll.title,
      description: vp.poll.description,
      createdAt: vp.poll.createdAt,
      status: vp.poll.status,
      options: vp.poll.options
    }));

    return NextResponse.json(formattedPolls);
  } catch (error) {
    console.error('Error fetching voted polls:', error);
    return NextResponse.json(
      { error: 'Failed to fetch voted polls' },
      { status: 500 }
    );
  }
} 