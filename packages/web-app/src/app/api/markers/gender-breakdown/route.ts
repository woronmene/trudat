import { NextRequest, NextResponse } from 'next/server';
import { getMarkerGenderBreakdown } from '@/lib/marker-gender-processor';

export interface MarkerGenderBreakdownRequest {
  pollNumber: string;
  markerTimestamp: string;
  locationFilter?: string;
  useHistoricalData?: boolean;
}

export interface MarkerGenderBreakdownResponse {
  success: boolean;
  data?: {
    optionBreakdown: Array<{
      id: string;
      text: string;
      color: string;
      votes: number;
      percentage: number;
      genderBreakdown: {
        male: number;
        female: number;
        other: number;
      };
    }>;
    genderSummary: {
      male: number;
      female: number;
      other: number;
      total: number;
    };
    lastCalculated: string;
    source: 'historical' | 'real-time';
  };
  error?: string;
}

/**
 * GET /api/markers/gender-breakdown
 * Get gender breakdown for a specific marker
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const pollNumber = searchParams.get('pollNumber');
    const markerTimestamp = searchParams.get('markerTimestamp');
    const locationFilter = searchParams.get('locationFilter') || 'glo_bal';
    const useHistoricalData = searchParams.get('useHistoricalData') !== 'false';



    if (!pollNumber || !markerTimestamp) {
      return NextResponse.json({
        success: false,
        error: 'Missing required parameters: pollNumber and markerTimestamp'
      }, { status: 400 });
    }

    const timestamp = new Date(markerTimestamp);
    if (isNaN(timestamp.getTime())) {
      return NextResponse.json({
        success: false,
        error: 'Invalid markerTimestamp format'
      }, { status: 400 });
    }

    const genderBreakdown = await getMarkerGenderBreakdown(
      pollNumber,
      timestamp,
      locationFilter,
      useHistoricalData
    );

    if (!genderBreakdown) {
      return NextResponse.json({
        success: false,
        error: 'Failed to calculate gender breakdown'
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: {
        optionBreakdown: genderBreakdown.optionBreakdown,
        genderSummary: genderBreakdown.genderSummary,
        lastCalculated: genderBreakdown.lastCalculated.toISOString(),
        source: genderBreakdown.source
      }
    });

  } catch (error) {
    console.error('Error in gender breakdown API:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}

/**
 * POST /api/markers/gender-breakdown
 * Calculate and store gender breakdown for markers
 */
export async function POST(request: NextRequest) {
  try {
    const body: MarkerGenderBreakdownRequest = await request.json();
    
    const { pollNumber, markerTimestamp, locationFilter = 'glo_bal' } = body;

    if (!pollNumber || !markerTimestamp) {
      return NextResponse.json({
        success: false,
        error: 'Missing required parameters: pollNumber and markerTimestamp'
      }, { status: 400 });
    }

    const timestamp = new Date(markerTimestamp);
    if (isNaN(timestamp.getTime())) {
      return NextResponse.json({
        success: false,
        error: 'Invalid markerTimestamp format'
      }, { status: 400 });
    }

    // Force real-time calculation for POST requests
    const genderBreakdown = await getMarkerGenderBreakdown(
      pollNumber,
      timestamp,
      locationFilter,
      false // Always use real-time for POST
    );

    if (!genderBreakdown) {
      return NextResponse.json({
        success: false,
        error: 'Failed to calculate gender breakdown'
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      data: {
        optionBreakdown: genderBreakdown.optionBreakdown,
        genderSummary: genderBreakdown.genderSummary,
        lastCalculated: genderBreakdown.lastCalculated.toISOString(),
        source: genderBreakdown.source
      }
    });

  } catch (error) {
    console.error('Error in gender breakdown API POST:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
} 