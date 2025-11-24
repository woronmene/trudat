import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const resolvedParams = await params;
    const pollNumber = resolvedParams.pollNumber;

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : new Date(0);
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : new Date();

    // Get the poll using secureHash
    const poll = await prisma.poll.findFirst({
      where: {
        secureHash: pollNumber,
        status: 'live'
      },
      include: {
        options: true,
      },
    });

    if (!poll) {
      return new NextResponse('Poll not found', { status: 404 });
    }

    // Get votes with timestamps
    const votes = await prisma.vote.findMany({
      where: {
        pollNumber: pollNumber,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        optionId: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    // Calculate moving averages for each option
    const windowSize = 24; // 24-hour window for hourly data
    const movingAverages = poll.options.map(option => {
      const optionVotes = votes.filter(vote => vote.optionId === option.id);
      const timestamps = optionVotes.map(vote => vote.createdAt);
      const counts = optionVotes.map((_, index) => index + 1);

      const movingAverage = timestamps.map((timestamp, i) => {
        const startIndex = Math.max(0, i - windowSize + 1);
        const windowVotes = counts.slice(startIndex, i + 1);
        const average = windowVotes.reduce((sum, count) => sum + count, 0) / windowVotes.length;
        return {
          timestamp,
          average,
        };
      });

      return {
        optionId: option.id,
        optionText: option.text,
        movingAverage,
      };
    });

    // Calculate growth rates
    const growthRates = poll.options.map(option => {
      const optionVotes = votes.filter(vote => vote.optionId === option.id);
      const timestamps = optionVotes.map(vote => vote.createdAt);
      const counts = optionVotes.map((_, index) => index + 1);

      const rates = timestamps.map((timestamp, i) => {
        if (i === 0) return { timestamp, rate: 0 };
        const previousCount = counts[i - 1];
        const currentCount = counts[i];
        const rate = previousCount === 0 ? 100 : ((currentCount - previousCount) / previousCount) * 100;
        return {
          timestamp,
          rate,
        };
      });

      return {
        optionId: option.id,
        optionText: option.text,
        growthRates: rates,
      };
    });

    // Calculate momentum (rate of change of growth rate)
    const momentum = poll.options.map(option => {
      const optionVotes = votes.filter(vote => vote.optionId === option.id);
      const timestamps = optionVotes.map(vote => vote.createdAt);
      const counts = optionVotes.map((_, index) => index + 1);

      const momentumValues = timestamps.map((timestamp, i) => {
        if (i < 2) return { timestamp, momentum: 0 };
        const previousRate = ((counts[i - 1] - counts[i - 2]) / counts[i - 2]) * 100;
        const currentRate = ((counts[i] - counts[i - 1]) / counts[i - 1]) * 100;
        const momentum = currentRate - previousRate;
        return {
          timestamp,
          momentum,
        };
      });

      return {
        optionId: option.id,
        optionText: option.text,
        momentum: momentumValues,
      };
    });

    // Calculate correlation between options
    const correlations = [];
    for (let i = 0; i < poll.options.length; i++) {
      for (let j = i + 1; j < poll.options.length; j++) {
        const option1Votes = votes.filter(vote => vote.optionId === poll.options[i].id);
        const option2Votes = votes.filter(vote => vote.optionId === poll.options[j].id);

        const option1Counts = option1Votes.map((_, index) => index + 1);
        const option2Counts = option2Votes.map((_, index) => index + 1);

        // Calculate correlation coefficient
        const mean1 = option1Counts.reduce((sum, count) => sum + count, 0) / option1Counts.length;
        const mean2 = option2Counts.reduce((sum, count) => sum + count, 0) / option2Counts.length;

        const numerator = option1Counts.reduce((sum, count1, index) => {
          const count2 = option2Counts[index] || 0;
          return sum + (count1 - mean1) * (count2 - mean2);
        }, 0);

        const denominator1 = Math.sqrt(
          option1Counts.reduce((sum, count) => sum + Math.pow(count - mean1, 2), 0)
        );
        const denominator2 = Math.sqrt(
          option2Counts.reduce((sum, count) => sum + Math.pow(count - mean2, 2), 0)
        );

        const correlation = denominator1 * denominator2 === 0 ? 0 : numerator / (denominator1 * denominator2);

        correlations.push({
          option1Id: poll.options[i].id,
          option1Text: poll.options[i].text,
          option2Id: poll.options[j].id,
          option2Text: poll.options[j].text,
          correlation,
        });
      }
    }

    return NextResponse.json({
      pollId: poll.id,
      startDate,
      endDate,
      movingAverages,
      growthRates,
      momentum,
      correlations,
      totalVotes: votes.length,
    });
  } catch (error) {
    console.error('Error fetching trend analysis data:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 