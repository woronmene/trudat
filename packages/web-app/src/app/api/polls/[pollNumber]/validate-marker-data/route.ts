import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const { pollNumber } = await params;
    
    // Get the poll with markers
    const poll = await prisma.poll.findFirst({
      where: { secureHash: pollNumber },
      select: {
        id: true,
        secureHash: true,
        title: true,
        markers: true,
        options: {
          select: {
            id: true,
            text: true
          }
        }
      }
    });

    if (!poll) {
      return NextResponse.json({ error: 'Poll not found' }, { status: 404 });
    }

    if (!poll.markers || typeof poll.markers !== 'object') {
      return NextResponse.json({
        isValid: false,
        error: 'No markers found',
        needsRegeneration: true
      });
    }

    const validationResults = {
      isValid: true,
      totalMarkers: 0,
      validMarkers: 0,
      issues: [] as any[],
      needsRegeneration: false
    };

    // Check each filter's markers
    for (const [filterKey, filterData] of Object.entries(poll.markers)) {
      if (filterKey === 'metadata') continue;
      
      if (!filterData.milestones || !Array.isArray(filterData.milestones)) {
        validationResults.issues.push({
          type: 'INVALID_STRUCTURE',
          filter: filterKey,
          message: 'Invalid milestones structure'
        });
        validationResults.isValid = false;
        continue;
      }

      for (const marker of filterData.milestones) {
        validationResults.totalMarkers++;
        
        // Check if marker has option breakdown - be very specific about what's missing
        if (!marker.data?.options || !Array.isArray(marker.data.options) || marker.data.options.length === 0) {
          validationResults.issues.push({
            type: 'MISSING_OPTION_BREAKDOWN',
            filter: filterKey,
            marker: marker.label,
            date: marker.date,
            message: 'Missing option breakdown data'
          });
          validationResults.isValid = false;
          validationResults.needsRegeneration = true;
          continue;
        }

        // Check if all poll options are represented - be flexible with data structure
        const markerOptions = marker.data.options;
        const pollOptions = poll.options;
        
        // Check if we have data for all poll options (be flexible with field names)
        const missingOptions = pollOptions.filter(option => {
          const hasOptionData = markerOptions.some(opt => 
            (opt.optionId === option.id || opt.id === option.id) && 
            (typeof opt.uniqueVotes === 'number' || typeof opt.votes === 'number' || typeof opt.percentage === 'number')
          );
          return !hasOptionData;
        });

        if (missingOptions.length > 0) {
          validationResults.issues.push({
            type: 'MISSING_OPTIONS',
            filter: filterKey,
            marker: marker.label,
            date: marker.date,
            missingOptions: missingOptions.map(o => o.text),
            message: `Missing options: ${missingOptions.map(o => o.text).join(', ')}`
          });
          validationResults.isValid = false;
          validationResults.needsRegeneration = true;
          continue;
        }

        // Check data validity - only flag if we have NO valid data at all
        const invalidOptions = markerOptions.filter(opt => {
          // Check if we have any vote data at all
          const hasVoteData = (typeof opt.uniqueVotes === 'number' && opt.uniqueVotes >= 0) ||
                             (typeof opt.votes === 'number' && opt.votes >= 0) ||
                             (typeof opt.percentage === 'number' && opt.percentage >= 0);
          
          // Check if we have required fields
          const hasRequiredFields = opt.optionId || opt.id;
          
          return !hasVoteData || !hasRequiredFields;
        });

        if (invalidOptions.length > 0) {
          validationResults.issues.push({
            type: 'INVALID_DATA',
            filter: filterKey,
            marker: marker.label,
            date: marker.date,
            invalidOptions,
            message: 'Invalid option data found'
          });
          validationResults.isValid = false;
          validationResults.needsRegeneration = true;
          continue;
        }

        validationResults.validMarkers++;
      }
    }

    return NextResponse.json(validationResults);

  } catch (error) {
    console.error('Error validating marker data:', error);
    return NextResponse.json({ error: 'Validation failed' }, { status: 500 });
  }
}