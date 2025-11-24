import { NextRequest, NextResponse } from 'next/server';
import { DemographicQueryService } from '@/lib/services/DemographicQueryService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const optionText = searchParams.get('optionText');
    const date = searchParams.get('date');
    const genderFilter = searchParams.get('genderFilter'); // Male, Female, Other, or null for all

    if (!optionText) {
      return NextResponse.json({ error: 'Option text is required' }, { status: 400 });
    }

    const resolvedParams = await params;
    const demographicService = DemographicQueryService.getInstance();
    
    const options = {
      pollNumber: resolvedParams.pollNumber,
      optionText: optionText || undefined,
      date: date ? new Date(date) : undefined,
      genderFilter: genderFilter || undefined
    };

    const result = await demographicService.getEthnicityBreakdown(options);

    console.log('🔍 Ethnicity breakdown result:', {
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
    console.error('❌ Error in ethnicity breakdown API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch ethnicity breakdown data' },
      { status: 500 }
    );
  }
} 