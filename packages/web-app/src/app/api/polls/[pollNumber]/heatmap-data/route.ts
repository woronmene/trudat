import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    // Await params as required by Next.js 15
    const { pollNumber } = await params;
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const userLevel = parseInt(searchParams.get('userLevel') || '1');

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Start date and end date are required' },
        { status: 400 }
      );
    }

    // Fix date parsing to handle malformed date strings
    let parsedStartDate: Date;
    let parsedEndDate: Date;
    
    try {
      // Clean up the date strings by removing invalid parts and ensuring proper format
      let cleanStartDate = startDate;
      let cleanEndDate = endDate;
      
      // Remove milliseconds and timezone issues
      if (cleanStartDate.includes('.')) {
        cleanStartDate = cleanStartDate.split('.')[0] + 'Z';
      }
      if (cleanEndDate.includes('.')) {
        cleanEndDate = cleanEndDate.split('.')[0] + 'Z';
      }
      
      // Ensure they end with Z for UTC
      if (!cleanStartDate.endsWith('Z')) {
        cleanStartDate += 'Z';
      }
      if (!cleanEndDate.endsWith('Z')) {
        cleanEndDate += 'Z';
      }
      
      parsedStartDate = new Date(cleanStartDate);
      parsedEndDate = new Date(cleanEndDate);
      
      // Validate the dates
      if (isNaN(parsedStartDate.getTime()) || isNaN(parsedEndDate.getTime())) {
        const now = new Date();
        parsedStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
        parsedEndDate = now;
      } else {
        console.log('Successfully parsed dates:', { 
          startDate: parsedStartDate.toISOString(), 
          endDate: parsedEndDate.toISOString() 
        });
      }
    } catch (error) {
      const now = new Date();
      parsedStartDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago
      parsedEndDate = now;
    }

    // Get poll information
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        secureHash: true,
        title: true,
        createdAt: true,
        options: {
          select: {
            id: true,
            text: true,
            color: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json(
        { error: 'Poll not found' },
        { status: 404 }
      );
    }

    // OPTIMIZATION: Fetch pre-stored key dates for HeatMap
    const keyDates = await prisma.keyDate.findMany({
      where: {
        pollNumber: pollNumber,
        date: {
          gte: parsedStartDate,
          lte: parsedEndDate
        }
      },
      orderBy: {
        date: 'asc'
      },
      select: {
        id: true,
        date: true,
        description: true,
        title: true,
        significance: true,
        changeAmount: true,
        changeType: true,
        changePercentage: true
      }
    });

    // Get vote data for each key date to build HeatMap
    const heatmapData = [];
    
    for (const keyDate of keyDates) {
      // OPTIMIZATION: Use pre-calculated demographics data instead of real-time vote counting
      const demographicsData = await prisma.pollDemographics.findMany({
        where: {
          pollNumber: pollNumber
        },
        select: {
          optionId: true,
          totalUniqueVoters: true,
          maleCount: true,
          femaleCount: true,
          otherCount: true,
          under18: true,
          age18to24: true,
          age25to34: true,
          age35to44: true,
          age45to54: true,
          age55plus: true
        }
      });

      // Calculate total votes from demographics (sum of all option voters)
      const totalVotes = demographicsData.reduce((sum, demo) => sum + demo.totalUniqueVoters, 0);

      // Format data for HeatMap with demographics
      const dateData = {
        date: keyDate.date.toISOString(),
        title: keyDate.title,
        description: keyDate.description,
        significance: keyDate.significance,
        changeAmount: keyDate.changeAmount,
        changeType: keyDate.changeType,
        changePercentage: keyDate.changePercentage,
        totalVotes: totalVotes,
        optionVotes: poll.options.map(option => {
          const demo = demographicsData.find(d => d.optionId === option.id);
          return {
            optionId: option.id,
            text: option.text,
            color: option.color || '#000000',
            votes: demo?.totalUniqueVoters || 0,
            demographics: demo ? {
              male: demo.maleCount,
              female: demo.femaleCount,
              other: demo.otherCount,
              under18: demo.under18,
              age18to24: demo.age18to24,
              age25to34: demo.age25to34,
              age35to44: demo.age35to44,
              age45to54: demo.age45to54,
              age55plus: demo.age55plus
            } : null
          };
        })
      };

      heatmapData.push(dateData);
    }
    return NextResponse.json({
      poll: {
        id: poll.id,
        title: poll.title,
        secureHash: poll.secureHash,
        createdAt: poll.createdAt.toISOString()
      },
      heatmapData,
      keyDatesCount: keyDates.length,
      optimization: {
        type: 'demographics_based',
        description: 'HeatMap data generated using pre-calculated demographics counters',
        performance: 'highly_optimized',
        dataSource: 'PollDemographics table'
      }
    });

  } catch (error) {
    console.error('Error generating HeatMap data:', error);
    return NextResponse.json(
      { error: 'Failed to generate HeatMap data' },
      { status: 500 }
    );
  }
} 