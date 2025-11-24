import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const pollNumber = await Promise.resolve(await params.pollNumber);
    const { searchParams } = new URL(request.url);
    const ageRange = searchParams.get('ageRange') || 'all';
    const ethnicity = searchParams.get('ethnicity') || 'all';
    const gender = searchParams.get('gender') || 'all';
    const country = searchParams.get('country');
    const region = searchParams.get('region');
    const state = searchParams.get('state');
    const city = searchParams.get('city');

    // Get the poll first to get its ID
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      include: {
        options: {
          include: {
            _count: {
              select: {
                votes: true,
              },
            },
          },
        },
      },
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Build the where clause for the vote query
    const whereClause: any = {
      pollId: poll.id,
    };

    // Add demographic filters
    if (ageRange !== 'all') {
      const [minAge, maxAge] = ageRange.split('-').map(Number);
      whereClause.user = {
        dateOfBirth: {
          gte: new Date(new Date().setFullYear(new Date().getFullYear() - maxAge)),
          lte: new Date(new Date().setFullYear(new Date().getFullYear() - minAge)),
        },
      };
    }

    if (ethnicity !== 'all') {
      whereClause.user = {
        ...whereClause.user,
        ethnicity,
      };
    }

    if (gender !== 'all') {
      whereClause.user = {
        ...whereClause.user,
        gender,
      };
    }

    // Add location filters
    if (country) {
      whereClause.country = country;
    }
    if (region) {
      whereClause.region = region;
    }
    if (state) {
      whereClause.state = state;
    }
    if (city) {
      whereClause.location = city;
    }

    // Get the filtered vote counts
    const filteredPoll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      include: {
        options: {
          include: {
            _count: {
              select: {
                votes: {
                  where: whereClause,
                },
              },
            },
          },
        },
      },
    });

    // Calculate total votes and format the response
    const totalVotes = filteredPoll.options.reduce((sum, option) => sum + option._count.votes, 0);

    const formattedPoll = {
      id: poll.id,
      title: poll.title,
      description: poll.description,
      totalVotes,
      options: filteredPoll.options.map(option => ({
        id: option.id,
        text: option.text,
        color: option.color,
        voteCount: option._count.votes,
      })),
      filters: {
        country,
        region,
        state,
        city,
        ageRange,
        ethnicity,
        gender
      }
    };

    return NextResponse.json(formattedPoll);
  } catch (error) {
    console.error('Error fetching filtered poll data:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 