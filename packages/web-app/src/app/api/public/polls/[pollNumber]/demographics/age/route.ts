import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { params } = await context.params;
    const { searchParams } = new URL(request.url);
    const optionText = searchParams.get('optionText');
    const date = searchParams.get('date');
    const genderFilter = searchParams.get('genderFilter'); // Male, Female, Other, or null for all

    if (!optionText) {
      return NextResponse.json({ error: 'Option text is required' }, { status: 400 });
    }
    // Build the where clause for the vote query
    const voteWhere: any = {
      pollNumber: params.pollNumber,
      option: {
        text: optionText
      }
    };

    // Add date filter if provided
    if (date) {
      const queryDate = new Date(date);
      voteWhere.createdAt = {
        gte: new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate()),
        lt: new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate() + 1)
      };
    }

    // Get votes with user age data
    const votesWithAge = await prisma.vote.findMany({
      where: voteWhere,
      include: {
        user: {
          select: {
            age: true,
            gender: true
          }
        }
      }
    });
    // Filter by gender if specified
    let filteredVotes = votesWithAge;
    if (genderFilter && genderFilter !== 'Total') {
      filteredVotes = votesWithAge.filter(vote => 
        vote.user.gender && vote.user.gender.toLowerCase() === genderFilter.toLowerCase()
      );
    }

    // Group by age ranges
    const ageGroups = {
      '18-24': 0,
      '25-34': 0,
      '35-44': 0,
      '45-54': 0,
      '55-64': 0,
      '65+': 0
    };

    filteredVotes.forEach(vote => {
      const age = vote.user.age;
      if (age) {
        if (age >= 18 && age <= 24) ageGroups['18-24']++;
        else if (age >= 25 && age <= 34) ageGroups['25-34']++;
        else if (age >= 35 && age <= 44) ageGroups['35-44']++;
        else if (age >= 45 && age <= 54) ageGroups['45-54']++;
        else if (age >= 55 && age <= 64) ageGroups['55-64']++;
        else if (age >= 65) ageGroups['65+']++;
      }
    });

    // Convert to array format and filter out zero counts
    const breakdown = Object.entries(ageGroups)
      .filter(([_, count]) => count > 0)
      .map(([label, count]) => ({
        count,
        label
      }));
    return NextResponse.json({
      data: breakdown,
      total: filteredVotes.length
    });

  } catch (error) {
    console.error('❌ Error in age breakdown API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch age breakdown data' },
      { status: 500 }
    );
  }
} 