import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCountryCode } from '@trudat/shared';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const defaultFilter = searchParams.get('defaultFilter');
    const range = (searchParams.get('range') || 'cumulative').toLowerCase(); // 'daily' | 'cumulative'

    console.log('🔍 Indexed Option Breakdown API:', {
      pollNumber,
      date,
      defaultFilter
    });

    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }

    // Get poll with options using secureHash
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        title: true,
        options: {
          select: { id: true, text: true, color: true },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    console.log('🔍 Poll found:', {
      id: poll.id,
      title: poll.title,
      optionsCount: poll.options.length
    });

    // Build date filter with a single robust parser:
    // - Accepts YYYY-MM-DD, ISO strings, or timestamps
    // - Always computes end-of-day UTC for inclusive boundary
    const dateFilter: any = {};
    const parseToEodUtc = (input: string): Date | null => {
      if (!input) return null;
      // Try epoch ms
      if (/^\d{13}$/.test(input)) {
        const d = new Date(Number(input));
        if (!isNaN(d.getTime())) {
          return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
        }
      }
      // Try YYYY-MM-DD
      const ymd = input.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (ymd) {
        const y = Number(ymd[1]);
        const m = Number(ymd[2]);
        const d = Number(ymd[3]);
        return new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999));
      }
      // Fallback: native parse (handles full ISO)
      const parsed = new Date(input);
      if (!isNaN(parsed.getTime())) {
        return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 23, 59, 59, 999));
      }
      return null;
    };

    let startOfDayUtc: Date | null = null;
    if (date) {
      const eod = parseToEodUtc(date);
      if (eod) {
        if (range === 'daily') {
          // Compute start-of-day UTC from EOD
          startOfDayUtc = new Date(Date.UTC(eod.getUTCFullYear(), eod.getUTCMonth(), eod.getUTCDate(), 0, 0, 0, 0));
          dateFilter.createdAt = { gte: startOfDayUtc, lte: eod };
        } else {
          dateFilter.createdAt = { lte: eod };
        }
      } else {
        dateFilter.createdAt = { lte: new Date() };
      }
    }

    // Build indexed where predicate based on defaultFilter
    let whereBySelector: any = { pollNumber, ...dateFilter };
    let excludePredicate: any | null = null;

    if (defaultFilter && defaultFilter !== 'glo_bal' && defaultFilter !== 'global') {
      // Parse the defaultFilter (e.g., "NGA_inc", "USA_exc")
      const parts = defaultFilter.split('_');
      if (parts.length >= 2) {
        const code = parts[0].toUpperCase();
        const mode = parts[1];
        
        // Use shared mapper; fall back to provided code if already ISO3
        const fromShared = getCountryCode(code);
        const countryCode3 = fromShared || (code.length === 3 ? code : undefined);
        
        if (countryCode3) {
          if (mode === 'exc') {
            // Exclude mode: get all votes except those from the specified country
            excludePredicate = { pollNumber, countryCode3, ...dateFilter };
            whereBySelector = { pollNumber, ...dateFilter };
          } else if (mode === 'inc') {
            // Include mode: get only votes from the specified country
            whereBySelector = { pollNumber, countryCode3, ...dateFilter };
          }
        }
      }
    }

    console.log('🔍 Indexed where clause:', {
      whereBySelector,
      excludePredicate,
      defaultFilter
    });

    // Fetch votes using indexed predicates
    const votes = await prisma.vote.findMany({
      where: excludePredicate ? { AND: [whereBySelector], NOT: excludePredicate } : whereBySelector,
      select: {
        id: true,
        optionId: true,
        userId: true,
        createdAt: true,
        countryCode3: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    // Apply the SAME logic as VDT: find latest vote per user across ALL options
    const latestVotes = new Map<string, any>();
    votes.forEach(vote => {
      const existingVote = latestVotes.get(vote.userId);
      if (!existingVote || vote.createdAt > existingVote.createdAt) {
        latestVotes.set(vote.userId, vote);
      }
    });

    const uniqueVotesArray = Array.from(latestVotes.values());

    // For global/unfiltered polls only: align with markers' unique voter count by using
    // the same uniqueness rule (latest vote per user up to end-of-day). This already matches
    // VDT logic; we also expose the count so frontends can compare if needed.
    // Calculate option breakdown
    const optionVoteCounts = new Map<string, number>();
    poll.options.forEach(option => {
      optionVoteCounts.set(option.id, 0);
    });

    uniqueVotesArray.forEach(vote => {
      const currentCount = optionVoteCounts.get(vote.optionId) || 0;
      optionVoteCounts.set(vote.optionId, currentCount + 1);
    });

    // Build response with option breakdown
    const optionsWithVotes = poll.options.map(option => {
      const voteCount = optionVoteCounts.get(option.id) || 0;
      const percentage = uniqueVotesArray.length > 0 ? (voteCount / uniqueVotesArray.length) * 100 : 0;
      
      return {
        id: option.id,
        text: option.text,
        color: option.color || '#4F46E5',
        votes: voteCount,
        percentage: Math.round(percentage * 10) / 10
      };
    });
    // Return response in the same format as the existing unique-votes API
    const response = {
      pollId: poll.id,
      pollNumber: pollNumber,
      title: poll.title,
      targetDate: date ? new Date(date).toISOString() : new Date().toISOString(),
      totalUniqueVotes: uniqueVotesArray.length,
      options: optionsWithVotes,
      uniqueVotes: uniqueVotesArray.slice(0, 100), // Sample for debugging
      defaultFilter: defaultFilter,
      indexed: true // Flag to indicate this uses indexed data
    };

    console.log('🔍 Returning indexed option breakdown:', {
      totalUniqueVotes: response.totalUniqueVotes,
      optionsCount: response.options.length,
      defaultFilter: response.defaultFilter
    });

    return NextResponse.json(response);

  } catch (error) {
    console.error('❌ Error in indexed option breakdown API:', error);
    console.error('❌ Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      pollNumber,
      date,
      defaultFilter
    });
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
        pollNumber,
        date,
        defaultFilter
      },
      { status: 500 }
    );
  }
}