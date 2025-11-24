import { NextRequest, NextResponse } from 'next/server';
import { DemographicQueryService } from '@/lib/services/DemographicQueryService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'age', 'location', 'ethnicity'
    const optionText = searchParams.get('optionText');
    const optionId = searchParams.get('optionId');
    const date = searchParams.get('date');
    const genderFilter = searchParams.get('genderFilter');

    if (!type) {
      return NextResponse.json({ error: 'Type parameter is required (age, location, ethnicity)' }, { status: 400 });
    }

    const resolvedParams = await params;
    console.log('🔍 Demographic breakdown query:', { 
      pollNumber: resolvedParams.pollNumber, 
      type, 
      optionText, 
      optionId, 
      date, 
      genderFilter 
    });

    // If optionId is provided as a number (1-4), we need to get the actual option ID
    let actualOptionId = optionId;
    if (optionId && /^\d+$/.test(optionId)) {
      // optionId is a number (1-4), we need to get the actual option ID from the poll
      const { prisma } = await import('@/lib/prisma');
      const poll = await prisma.poll.findUnique({
        where: { secureHash: resolvedParams.pollNumber },
        include: {
          options: {
            select: { id: true, text: true },
            orderBy: { createdAt: 'asc' }
          }
        }
      });

      if (poll && poll.options) {
        const optionIndex = parseInt(optionId) - 1;
        if (optionIndex >= 0 && optionIndex < poll.options.length) {
          actualOptionId = poll.options[optionIndex].id;
        }
      }
    }

    const demographicService = DemographicQueryService.getInstance();
    
    const options = {
      pollNumber: resolvedParams.pollNumber,
      optionText: optionText || undefined,
      optionId: actualOptionId || undefined,
      date: date ? new Date(date) : undefined,
      genderFilter: genderFilter || undefined
    };

    let result;
    
    switch (type) {
      case 'age':
        result = await demographicService.getAgeBreakdown(options);
        break;
      case 'location':
        result = await demographicService.getLocationBreakdown(options);
        break;
      case 'ethnicity':
        result = await demographicService.getEthnicityBreakdown(options);
        break;
      default:
        return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 });
    }

    console.log(`✅ ${type} breakdown result:`, {
      dataLength: result.data.length,
      total: result.total,
      queryTime: result.queryTime
    });

    return NextResponse.json({
      data: result.data,
      total: result.total,
      queryTime: result.queryTime
    });

  } catch (error) {
    console.error('❌ Error in demographic breakdown API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch demographic breakdown data' },
      { status: 500 }
    );
  }
} 