import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    const { dates } = await request.json();
    if (!Array.isArray(dates) || dates.length === 0) {
      return NextResponse.json(
        { error: 'Invalid dates array' },
        { status: 400 }
      );
    }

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
    const results: Record<string, any> = {};

    // Process each date
    for (const dateParam of dates) {
      try {
        // Parse the target date
        let targetDate: Date;
        if (dateParam) {
          try {
            const cleanDateParam = dateParam.replace(/\.\d+[A-Z]+$/, '');
            targetDate = new Date(cleanDateParam);
            
            if (isNaN(targetDate.getTime())) {
              targetDate = new Date();
            }
          } catch (error) {
            targetDate = new Date();
          }
        } else {
          targetDate = new Date();
        }
        // Get unique votes up to the target date
        const uniqueVotes = await prisma.vote.findMany({
          where: {
            pollNumber: pollNumber,
            createdAt: {
              lte: targetDate
            }
          },
          select: {
            userId: true,
            user: {
              select: {
                gender: true,
                demographics: {
                  select: {
                    ageGroup: true
                  }
                }
              }
            }
          },
          distinct: ['userId']
        });
        // Calculate demographics from real data
        const genderCounts: Record<string, number> = {};
        const ageGroupCounts: Record<string, number> = {};
        const countryCounts: Record<string, number> = {};

        uniqueVotes.forEach(vote => {
          // Gender distribution
          const gender = vote.user?.gender;
          if (gender && ['Male', 'Female'].includes(gender)) {
            genderCounts[gender] = (genderCounts[gender] || 0) + 1;
          } else {
            genderCounts['Others'] = (genderCounts['Others'] || 0) + 1;
          }

          // Age group distribution
          const ageGroup = vote.user?.demographics?.ageGroup;
          if (ageGroup) {
            ageGroupCounts[ageGroup] = (ageGroupCounts[ageGroup] || 0) + 1;
          } else {
            ageGroupCounts['Unknown'] = (ageGroupCounts['Unknown'] || 0) + 1;
          }

          // Geographic distribution - we'll need to get this from VoteLocation
          // For now, we'll set it as Unknown since we removed the country field
          countryCounts['Unknown'] = (countryCounts['Unknown'] || 0) + 1;
        });

        // Convert country counts to top countries format
        const topCountries = Object.entries(countryCounts)
          .map(([country, count]) => ({ country, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5); // Top 5 countries

        const dateStr = targetDate.toISOString().split('T')[0];
        results[dateStr] = {
          genderBreakdown: genderCounts,
          ageGroupBreakdown: ageGroupCounts,
          geographicSpread: countryCounts,
          topCountries: topCountries,
          totalUniqueVoters: uniqueVotes.length
        };
      } catch (error) {
        console.error(`Error processing date ${dateParam}:`, error);
        const dateStr = new Date(dateParam).toISOString().split('T')[0];
        results[dateStr] = { error: 'Failed to process date' };
      }
    }
    return NextResponse.json(results, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'CDN-Cache-Control': 'public, max-age=300',
        'Vercel-CDN-Cache-Control': 'public, max-age=300'
      }
    });

  } catch (error) {
    console.error('Error in batch demographics API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch batch demographics data' },
      { status: 500 }
    );
  }
} 