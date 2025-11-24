import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      select: {
        id: true,
        title: true,
        description: true,
        youtubeVideoUrl: true,
        image: true,
        user: {
          select: {
            id: true,
            username: true,
            userLevel: true
          }
        },
        options: {
          select: {
            id: true,
            text: true,
            color: true,
            votes: {
              select: {
                id: true,
                userId: true,
                createdAt: true
              }
            }
          },
        },
        comments: {
          select: {
            id: true,
            text: true,
            createdAt: true,
            user: {
              select: {
                username: true,
                userLevel: true
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
      },
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Process votes to get counts and percentages
    const optionVotes = new Map<string, number>();
    let totalVotes = 0;
    const uniqueVoters = new Set<string>();

    poll.options.forEach(option => {
      const voteCount = option.votes.length;
      optionVotes.set(option.id, voteCount);
      totalVotes += voteCount;
      option.votes.forEach(vote => uniqueVoters.add(vote.userId));
    });

    // Transform options to include vote counts and percentages
    const transformedPoll = {
      ...poll,
      _count: {
        votes: totalVotes
      },
      options: poll.options.map(option => {
        const voteCount = optionVotes.get(option.id) || 0;
        const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;
        
        return {
        ...option,
        _count: {
            votes: voteCount
          },
          chartVotes: voteCount,
          lifeVotes: voteCount,
          percentage: Math.round(percentage * 10) / 10
        };
      }),
      totalVotes,
      uniqueVoters: uniqueVoters.size
    };

    return NextResponse.json(transformedPoll);
  } catch (error) {
    console.error('Error fetching poll:', error);
    return NextResponse.json(
      { error: 'Failed to fetch poll' },
      { status: 500 }
    );
  }
} 