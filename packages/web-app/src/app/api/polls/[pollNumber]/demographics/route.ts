import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const pollNumber = resolvedParams.pollNumber;

    // Get demographics data for this poll
    const demographics = await prisma.pollDemographics.findMany({
      where: { 
        pollNumber,
        optionId: {
          not: null
        }
      },
      include: {
        option: {
          select: {
            text: true,
            color: true
          }
        }
      }
    });

    // Transform data to match the expected format
    const transformedData = demographics
      .filter(demo => demo.option) // Filter out records with null options
      .map(demo => ({
        optionText: demo.option.text,
        optionColor: demo.option.color,
        totalUniqueVoters: demo.totalUniqueVoters,
        maleCount: demo.maleCount,
        femaleCount: demo.femaleCount,
        otherCount: demo.otherCount,
        under18: demo.under18,
        age18to24: demo.age18to24,
        age25to34: demo.age25to34,
        age35to44: demo.age35to44,
        age45to54: demo.age45to54,
        age55plus: demo.age55plus
      }));

    return NextResponse.json({
      success: true,
      data: transformedData
    });

  } catch (error) {
    console.error('Error fetching demographics:', error);
    
    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes('Inconsistent query result')) {
        return NextResponse.json(
          { error: 'Demographics data is corrupted. Please contact support.' },
          { status: 500 }
        );
      }
    }
    
    return NextResponse.json(
      { error: 'Failed to fetch demographics data' },
      { status: 500 }
    );
  }
} 