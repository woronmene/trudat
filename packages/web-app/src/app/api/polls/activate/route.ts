import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { pollNumber } = await req.json();

    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      include: { options: true },
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Check if the user owns the poll
    if (poll.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Check if the poll is already live
    if (poll.status === 'live') {
      return NextResponse.json({ error: 'Poll is already live' }, { status: 400 });
    }

    // Check if the poll is archived
    if (poll.status === 'archived') {
      return NextResponse.json({ error: 'Archived polls cannot be activated' }, { status: 400 });
    }

    // Get user's level and current active poll count
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        userLevel: true,
        _count: {
          select: {
            polls: {
              where: {
                status: 'live'
              }
            }
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Determine max active polls based on current userLevel
    const level = (user.userLevel || 'bronze').toLowerCase();
    const maxActivePolls = level === 'platinum' ? 30 : level === 'gold' ? 10 : level === 'silver' ? 3 : 1;

    // Check if user has reached the active poll limit
    if (user._count.polls >= maxActivePolls) {
      return NextResponse.json(
        { error: `You have reached the maximum number of active polls (${maxActivePolls}) for your current plan. Please deactivate a poll first.` },
        { status: 403 }
      );
    }

    // Activate the poll
    const updatedPoll = await prisma.poll.update({
      where: { userPollNumber: pollNumber },
      data: { status: 'live' },
      include: { options: true },
    });

    // NEW RULE: Add or update Poll Created marker in the new multi-filter format (no legacy fields)
    try {
      // Determine filter structure
      let availableFilters = ["glo_bal"];
      let defaultFilter = "glo_bal";
      let filterKeys = ["glo_bal"];
      let filterInfo = undefined;
      // If filtered, set up filters
      if (updatedPoll.locationFilterType && updatedPoll.locationFilterType !== 'GLOBAL' && Array.isArray(updatedPoll.locationFilterLocations) && updatedPoll.locationFilterLocations.length > 0) {
        const mainFilter = updatedPoll.locationFilterType + '_' + updatedPoll.locationFilterLocations[0];
        availableFilters = ["glo_bal", mainFilter];
        defaultFilter = mainFilter;
        filterKeys = ["glo_bal", mainFilter];
        filterInfo = `${updatedPoll.locationFilterType}: ${updatedPoll.locationFilterLocations.join(', ')}`;
      }
      // Create Poll Created marker
      const pollCreatedMarker = {
        type: 'poll_creation',
        label: 'Poll Created',
        date: new Date().toISOString(),
        priority: 0,
        data: {
          totalVotes: 0,
          uniqueVoters: 0,
          sentimentChanges: 0,
          volatility: 0,
          options: [],
          lastCalculated: new Date().toISOString()
        },
        filterInfo: filterInfo,
        tooltip: 'Poll Created: ' + new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) + (filterInfo ? '\nResults filtered to ' + filterInfo : '')
      };
      // Build markers object
      const markers = {};
      filterKeys.forEach(filterKey => {
        markers[filterKey] = { milestones: [pollCreatedMarker] };
      });
      // Update poll with new marker/filter structure
      await prisma.poll.update({
        where: { id: updatedPoll.id },
        data: { markers, availableFilters, defaultFilter }
      });
    } catch (error) {
      console.error(`❌ Error creating Poll Created marker in new format for poll ${updatedPoll.secureHash}:`, error);
      // Don't fail the activation if marker creation fails
    }

    return NextResponse.json(updatedPoll);
  } catch (error) {
    console.error('Error activating poll:', error);
    return NextResponse.json(
      { error: 'Failed to activate poll' },
      { status: 500 }
    );
  }
} 