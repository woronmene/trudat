import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { recordVote, getUserPollVotes, getPollVoteStats, getVoteLocationStats } from '@/lib/votes';
import { authOptions } from '@/lib/auth';

// POST /api/votes - Record a new vote
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { pollId, optionId, latitude, longitude, metadata } = body;

    // Validate required fields
    if (!pollId || !optionId || latitude === undefined || longitude === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const vote = await recordVote({
      userId: session.user.id,
      pollId,
      optionId,
      latitude,
      longitude,
      metadata,
    });

    return NextResponse.json(vote);
  } catch (error: any) {
    console.error('Error recording vote:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to record vote' },
      { status: 500 }
    );
  }
}

// GET /api/votes/poll/:pollId - Get votes for a poll
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const pollId = searchParams.get('pollId');
    const type = searchParams.get('type') || 'user'; // user, stats, or location

    if (!pollId) {
      return NextResponse.json(
        { error: 'Poll ID is required' },
        { status: 400 }
      );
    }

    let data;
    switch (type) {
      case 'user':
        data = await getUserPollVotes(session.user.id, pollId);
        break;
      case 'stats':
        data = await getPollVoteStats(pollId);
        break;
      case 'location':
        data = await getVoteLocationStats(pollId);
        break;
      default:
        return NextResponse.json(
          { error: 'Invalid type parameter' },
          { status: 400 }
        );
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching votes:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch votes' },
      { status: 500 }
    );
  }
} 