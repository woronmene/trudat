import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');
    
    // Await params as required by Next.js 15
    const { pollNumber } = await params;
    // Get the poll to verify it exists
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: {
          in: ['live', 'ended']
        }
      },
      select: {
        id: true,
        title: true,
        createdAt: true
      }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // Parse the target date
    let targetDate: Date;
    if (dateParam) {
      try {
        // Clean up the date string by removing invalid parts and ensuring proper format
        let cleanDateParam = dateParam;
        
        // Remove milliseconds and timezone issues
        if (cleanDateParam.includes('.')) {
          cleanDateParam = cleanDateParam.split('.')[0] + 'Z';
        }
        
        // Ensure it ends with Z for UTC
        if (!cleanDateParam.endsWith('Z')) {
          cleanDateParam += 'Z';
        }
        
        targetDate = new Date(cleanDateParam);
        
        // Validate the date
        if (isNaN(targetDate.getTime())) {
          targetDate = new Date();
        } else {
        }
      } catch (error) {
        targetDate = new Date();
      }
    } else {
      targetDate = new Date();
    }
    // Get votes up to the target date with user and option data
    const votes = await prisma.vote.findMany({
      where: {
        pollNumber: pollNumber,
        createdAt: {
          lte: targetDate
        }
      },
      select: {
        userId: true,
        optionId: true,
        createdAt: true,
        user: {
          select: {
            gender: true
          }
        },
        option: {
          select: {
            text: true,
            color: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    // Get unique votes per user (latest vote per user)
    const userLatestVotes = new Map();
    votes.forEach(vote => {
      if (!userLatestVotes.has(vote.userId)) {
        userLatestVotes.set(vote.userId, vote);
      }
    });

    const uniqueVotes = Array.from(userLatestVotes.values());

    // Calculate gender breakdown by option
    const genderByOption: Record<string, Record<string, number>> = {};

    uniqueVotes.forEach(vote => {
      const optionText = vote.option?.text || 'Unknown';
      let gender = vote.user?.gender || 'Unknown';
      
      // Convert gender to proper case for consistency with analytics
      if (gender === 'male') gender = 'Male';
      else if (gender === 'female') gender = 'Female';
      else if (gender === 'other') gender = 'Other';
      else if (gender === 'unknown' || !gender) gender = 'Unknown';
      
      if (!genderByOption[optionText]) {
        genderByOption[optionText] = {};
      }
      
      genderByOption[optionText][gender] = (genderByOption[optionText][gender] || 0) + 1;
    });
    console.log('Sample votes with gender:', uniqueVotes.slice(0, 5).map(v => ({
      userId: v.userId,
      optionText: v.option?.text,
      gender: v.user?.gender
    })));

    return NextResponse.json({
      pollNumber,
      targetDate: targetDate.toISOString(),
      genderByOption,
      totalUniqueVoters: uniqueVotes.length
    });

  } catch (error) {
    console.error('Error fetching gender by option:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 