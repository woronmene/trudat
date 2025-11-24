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

    const { pollNumber } = await params;
    const { searchParams } = new URL(request.url);
    
    // Get filter parameters
    const locationFilter = searchParams.get('locationFilter');
    const filterMode = (searchParams.get('filterMode') || 'include') as 'include' | 'exclude';
    const dateParam = searchParams.get('date');
    
    // Parse date (default to today if not provided)
    const targetDate = dateParam ? new Date(dateParam) : new Date();
    
    console.log('🔍 Filtered analytics request:', {
      pollNumber,
      locationFilter,
      filterMode,
      targetDate: targetDate.toISOString()
    });

    // Get the poll
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: pollNumber },
      include: {
        options: {
          include: {
            _count: {
              select: { votes: true }
            }
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    // Build the where clause for votes
    const whereClause: any = {
      pollId: poll.id,
      createdAt: {
        lte: targetDate
      }
    };

    // Note: Location filtering removed as User model doesn't have location field
    // Location data is stored in vote coordinates and processed via geocoding

    // Get all votes with user demographics
    const votes = await prisma.vote.findMany({
      where: whereClause,
      include: {
        option: true,
        user: {
          select: {
            id: true,
            dateOfBirth: true,
            age: true,  // Include age field for optimized processing
            gender: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Calculate unique votes (latest vote per user per poll)
    const userVoteMap = new Map();
    votes.forEach(vote => {
      const key = `${vote.userId}-${vote.pollId}`;
      if (!userVoteMap.has(key) || vote.createdAt > userVoteMap.get(key).createdAt) {
        userVoteMap.set(key, vote);
      }
    });
    const uniqueVotes = Array.from(userVoteMap.values());

    // Calculate sentiment changes (users who changed their vote)
    const sentimentChanges = votes.length - uniqueVotes.length;

    // Calculate option breakdown
    const optionStats = new Map();
    uniqueVotes.forEach(vote => {
      const optionId = vote.optionId;
      if (!optionStats.has(optionId)) {
        optionStats.set(optionId, {
          id: optionId,
          text: vote.option?.text || 'Unknown',
          color: vote.option?.color || '#gray',
          votes: 0
        });
      }
      optionStats.get(optionId).votes++;
    });

    const optionsBreakdown = Array.from(optionStats.values()).map(option => ({
      ...option,
      percentage: uniqueVotes.length > 0 ? Math.round((option.votes / uniqueVotes.length) * 100) : 0
    }));

    // Calculate age breakdown
    const ageBreakdown: Record<string, number> = {};
    uniqueVotes.forEach(vote => {
      const age = vote.user?.age;
      let ageGroup = 'unknown';
      
      if (age !== null && age !== undefined) {
        // Use pre-calculated age field for faster processing
        if (age < 18) ageGroup = 'under_18';
        else if (age < 25) ageGroup = '18_24';
        else if (age < 35) ageGroup = '25_34';
        else if (age < 45) ageGroup = '35_44';
        else if (age < 55) ageGroup = '45_54';
        else if (age < 65) ageGroup = '55_64';
        else ageGroup = '65_plus';
        
        ageBreakdown[ageGroup] = (ageBreakdown[ageGroup] || 0) + 1;
      } else if (vote.user?.dateOfBirth) {
        // Fallback to dateOfBirth calculation if age field is not available
        const calculatedAge = new Date().getFullYear() - new Date(vote.user.dateOfBirth).getFullYear();
        if (calculatedAge < 18) ageGroup = 'under_18';
        else if (calculatedAge < 25) ageGroup = '18_24';
        else if (calculatedAge < 35) ageGroup = '25_34';
        else if (calculatedAge < 45) ageGroup = '35_44';
        else if (calculatedAge < 55) ageGroup = '45_54';
        else if (calculatedAge < 65) ageGroup = '55_64';
        else ageGroup = '65_plus';
        
        ageBreakdown[ageGroup] = (ageBreakdown[ageGroup] || 0) + 1;
      } else {
        ageBreakdown['unknown'] = (ageBreakdown['unknown'] || 0) + 1;
      }
    });

    // Calculate gender breakdown
    const genderBreakdown: Record<string, number> = {};
    uniqueVotes.forEach(vote => {
      const gender = vote.user?.gender || 'unknown';
      genderBreakdown[gender] = (genderBreakdown[gender] || 0) + 1;
    });

    // Prepare response
    const analytics = {
      pollId: poll.id,
      pollNumber: poll.userPollNumber,
      title: poll.title,
      targetDate: targetDate.toISOString(),
      totalVotes: votes.length,
      totalUniqueVotes: uniqueVotes.length,
      sentimentChanges,
      options: optionsBreakdown,
      ageBreakdown,
      genderBreakdown,
      locationFilter: locationFilter || undefined,
      filterMode,
      date: targetDate.toISOString(),
      fromCache: false
    };

    console.log('✅ Returning simplified analytics:', {
      totalVotes: analytics.totalVotes,
      totalUniqueVotes: analytics.totalUniqueVotes,
      optionsCount: analytics.options.length,
      locationFilter: analytics.locationFilter,
      filterMode: analytics.filterMode,
      hasAgeBreakdown: Object.keys(analytics.ageBreakdown).length > 0,
      hasGenderBreakdown: Object.keys(analytics.genderBreakdown).length > 0
    });

    return NextResponse.json(analytics);
  } catch (error) {
    console.error('Error fetching filtered analytics:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 