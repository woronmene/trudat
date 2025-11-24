import { PrismaClient } from '@prisma/client';
import { calculateMarkerGenderBreakdown, MarkerGenderBreakdown } from './gender-breakdown-calculator';

const prisma = new PrismaClient();

export interface EnhancedMarkerData {
  type: string;
  label: string;
  date: string;
  priority: number;
  data: {
    totalVotes: number;
    uniqueVoters: number;
    optionBreakdown: Array<{
      id: string;
      text: string;
      color: string;
      votes: number;
      percentage: number;
      genderBreakdown?: {
        male: number;
        female: number;
        other: number;
      };
    }>;
    genderSummary?: {
      male: number;
      female: number;
      other: number;
      total: number;
    };
    lastCalculated: string;
  };
}

export interface EnhancedMarkers {
  [filterKey: string]: {
    milestones: EnhancedMarkerData[];
    metadata?: {
      lastUpdated?: string;
      calculationVersion?: string;
      pollCreatedAt?: string;
      hasLocationFilter?: boolean;
      hasGenderBreakdowns?: boolean;
      totalMilestones?: number;
    };
  };
}

/**
 * Process and enhance existing markers with gender breakdown data
 */
export async function enhanceMarkersWithGenderBreakdowns(
  pollNumber: string,
  locationFilter: string = 'glo_bal'
): Promise<EnhancedMarkers | null> {
  try {
    // Get current poll with markers
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        markers: true,
        createdAt: true,
        defaultFilter: true,
        locationFilterType: true,
        locationFilterLocations: true
      }
    });

    if (!poll || !poll.markers) {
      console.log(`No markers found for poll: ${pollNumber}`);
      return null;
    }

    const markers = poll.markers as any;
    const filterData = markers[locationFilter];

    if (!filterData || !filterData.milestones) {
      console.log(`No milestones found for filter: ${locationFilter}`);
      return null;
    }

    // Process each milestone
    const enhancedMilestones: EnhancedMarkerData[] = [];
    
    for (const milestone of filterData.milestones) {
      try {
        const enhancedMilestone = await enhanceMilestoneWithGenderBreakdown(
          pollNumber,
          milestone,
          locationFilter
        );
        
        if (enhancedMilestone) {
          enhancedMilestones.push(enhancedMilestone);
        } else {
          // Keep original milestone if enhancement fails
          enhancedMilestones.push(milestone);
        }
      } catch (error) {
        console.error(`Error enhancing milestone ${milestone.type}:`, error);
        // Keep original milestone on error
        enhancedMilestones.push(milestone);
      }
    }

    // Create enhanced markers structure
    const enhancedMarkers: EnhancedMarkers = {
      [locationFilter]: {
        milestones: enhancedMilestones,
        metadata: {
          ...filterData.metadata,
          lastUpdated: new Date().toISOString(),
          calculationVersion: "2.0",
          pollCreatedAt: poll.createdAt.toISOString(),
          hasLocationFilter: poll.defaultFilter !== 'glo_bal',
          hasGenderBreakdowns: true,
          totalMilestones: enhancedMilestones.length
        }
      }
    };

    return enhancedMarkers;

  } catch (error) {
    console.error('Error enhancing markers with gender breakdowns:', error);
    return null;
  }
}

/**
 * Enhance a single milestone with gender breakdown data
 */
async function enhanceMilestoneWithGenderBreakdown(
  pollNumber: string,
  milestone: any,
  locationFilter: string
): Promise<EnhancedMarkerData | null> {
  try {
    const markerDate = new Date(milestone.date);
    
    // Calculate gender breakdown for this marker
    const genderBreakdown = await calculateMarkerGenderBreakdown(
      pollNumber,
      markerDate,
      locationFilter
    );

    // Enhance option breakdown with gender data
    const enhancedOptionBreakdown = milestone.data.optionBreakdown.map((option: any) => {
      const genderData = genderBreakdown.optionBreakdown.find(
        (gb: any) => gb.id === option.id
      );

      return {
        ...option,
        genderBreakdown: genderData ? genderData.genderBreakdown : {
          male: 0,
          female: 0,
          other: 0
        }
      };
    });

    // Create enhanced milestone
    const enhancedMilestone: EnhancedMarkerData = {
      type: milestone.type,
      label: milestone.label,
      date: milestone.date,
      priority: milestone.priority,
      data: {
        totalVotes: milestone.data.totalVotes,
        uniqueVoters: milestone.data.uniqueVoters,
        optionBreakdown: enhancedOptionBreakdown,
        genderSummary: genderBreakdown.genderSummary,
        lastCalculated: genderBreakdown.calculatedAt.toISOString()
      }
    };

    return enhancedMilestone;

  } catch (error) {
    console.error('Error enhancing milestone:', error);
    return null;
  }
}

/**
 * Update Poll collection with enhanced markers
 */
export async function updatePollWithEnhancedMarkers(
  pollNumber: string,
  enhancedMarkers: EnhancedMarkers
): Promise<boolean> {
  try {
    await prisma.poll.update({
      where: { secureHash: pollNumber },
      data: {
        markers: enhancedMarkers
      }
    });

    console.log(`Successfully updated poll ${pollNumber} with enhanced markers`);
    return true;

  } catch (error) {
    console.error('Error updating poll with enhanced markers:', error);
    return false;
  }
}

/**
 * Process all markers for a poll (multiple filters)
 */
export async function processAllPollMarkers(
  pollNumber: string
): Promise<boolean> {
  try {
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: {
        markers: true,
        availableFilters: true
      }
    });

    if (!poll || !poll.markers) {
      console.log(`No markers found for poll: ${pollNumber}`);
      return false;
    }

    const markers = poll.markers as any;
    const filters = poll.availableFilters || ['glo_bal'];
    
    let allEnhancedMarkers: EnhancedMarkers = {};

    // Process each filter
    for (const filter of filters) {
      if (markers[filter]) {
        const enhancedMarkers = await enhanceMarkersWithGenderBreakdowns(pollNumber, filter);
        if (enhancedMarkers) {
          allEnhancedMarkers = { ...allEnhancedMarkers, ...enhancedMarkers };
        }
      }
    }

    // Update poll with all enhanced markers
    if (Object.keys(allEnhancedMarkers).length > 0) {
      return await updatePollWithEnhancedMarkers(pollNumber, allEnhancedMarkers);
    }

    return false;

  } catch (error) {
    console.error('Error processing all poll markers:', error);
    return false;
  }
}

/**
 * Verify gender breakdown data integrity
 */
export async function verifyGenderBreakdownIntegrity(
  pollNumber: string,
  locationFilter: string = 'glo_bal'
): Promise<{
  isValid: boolean;
  issues: string[];
  summary: {
    totalMilestones: number;
    milestonesWithGenderData: number;
    milestonesWithoutGenderData: number;
  };
}> {
  try {
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { markers: true }
    });

    if (!poll || !poll.markers) {
      return {
        isValid: false,
        issues: ['No markers found'],
        summary: { totalMilestones: 0, milestonesWithGenderData: 0, milestonesWithoutGenderData: 0 }
      };
    }

    const markers = poll.markers as any;
    const filterData = markers[locationFilter];

    if (!filterData || !filterData.milestones) {
      return {
        isValid: false,
        issues: [`No milestones found for filter: ${locationFilter}`],
        summary: { totalMilestones: 0, milestonesWithGenderData: 0, milestonesWithoutGenderData: 0 }
      };
    }

    const issues: string[] = [];
    let milestonesWithGenderData = 0;
    let milestonesWithoutGenderData = 0;

    for (const milestone of filterData.milestones) {
      const hasGenderSummary = milestone.data.genderSummary;
      const hasOptionGenderData = milestone.data.optionBreakdown?.some(
        (option: any) => option.genderBreakdown
      );

      if (hasGenderSummary && hasOptionGenderData) {
        milestonesWithGenderData++;
      } else {
        milestonesWithoutGenderData++;
        issues.push(`Milestone ${milestone.type} (${milestone.label}) missing gender data`);
      }
    }

    const totalMilestones = filterData.milestones.length;
    const isValid = milestonesWithoutGenderData === 0;

    return {
      isValid,
      issues,
      summary: {
        totalMilestones,
        milestonesWithGenderData,
        milestonesWithoutGenderData
      }
    };

  } catch (error) {
    console.error('Error verifying gender breakdown integrity:', error);
    return {
      isValid: false,
      issues: [`Verification error: ${error}`],
      summary: { totalMilestones: 0, milestonesWithGenderData: 0, milestonesWithoutGenderData: 0 }
    };
  }
}

/**
 * Get gender breakdown for a specific marker (historical or real-time)
 */
export async function getMarkerGenderBreakdown(
  pollNumber: string,
  markerTimestamp: Date,
  locationFilter: string = 'glo_bal',
  useHistoricalData: boolean = true
): Promise<{
  optionBreakdown: any[];
  genderSummary: any;
  lastCalculated: Date;
  source: 'historical' | 'real-time';
} | null> {

  
  try {
          if (useHistoricalData) {
        // Try to get from historical markers first
        const poll = await prisma.poll.findUnique({
          where: { secureHash: pollNumber },
          select: { markers: true }
        });

        if (poll?.markers) {
        const markers = poll.markers as any;
        const filterData = markers[locationFilter];

        if (filterData?.milestones) {
          // Find closest historical marker
          const targetTime = markerTimestamp.getTime();
          let closestMarker = null;
          let minDifference = Infinity;

          for (const milestone of filterData.milestones) {
            const milestoneTime = new Date(milestone.date).getTime();
            const difference = Math.abs(targetTime - milestoneTime);
            
            if (difference < minDifference) {
              minDifference = difference;
              closestMarker = milestone;
            }
          }

          if (closestMarker?.data.genderSummary) {
            return {
              optionBreakdown: closestMarker.data.optionBreakdown,
              genderSummary: closestMarker.data.genderSummary,
              lastCalculated: new Date(closestMarker.data.lastCalculated),
              source: 'historical'
            };
          }
        }
      }
    }

    // Fallback to real-time calculation
    const genderBreakdown = await calculateMarkerGenderBreakdown(
      pollNumber,
      markerTimestamp,
      locationFilter
    );

    return {
      optionBreakdown: genderBreakdown.optionBreakdown,
      genderSummary: genderBreakdown.genderSummary,
      lastCalculated: genderBreakdown.calculatedAt,
      source: 'real-time'
    };

  } catch (error) {
    console.error('Error getting marker gender breakdown:', error);
    return null;
  }
} 