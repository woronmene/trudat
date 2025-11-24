import { PrismaClient } from '@prisma/client';
import { MongoClient } from 'mongodb';

const prisma = new PrismaClient();
import { getMongoDBUrl } from '@/lib/database-config';

const MONGODB_URL = getMongoDBUrl();

export interface GenderBreakdown {
  male: number;
  female: number;
  other: number;
}

export interface OptionGenderBreakdown {
  id: string;
  text: string;
  color: string;
  votes: number;
  percentage: number;
  genderBreakdown: GenderBreakdown;
}

export interface MarkerGenderData {
  optionBreakdown: OptionGenderBreakdown[];
  genderSummary: GenderBreakdown & { total: number };
  lastCalculated: Date;
}

export interface MarkerGenderBreakdown {
  markerId: string;
  timestamp: Date;
  totalVotes: number;
  optionBreakdown: OptionGenderBreakdown[];
  genderSummary: GenderBreakdown & { total: number };
  calculatedAt: Date;
}

/**
 * Calculate gender breakdown for a specific marker using Enhanced TPV system
 * BACKEND ONLY - This function uses MongoDB and should not be imported in frontend
 */
export async function calculateMarkerGenderBreakdown(
  pollNumber: string,
  markerTimestamp: Date,
  locationFilter: string = 'glo_bal',
  endTimestamp?: Date
): Promise<MarkerGenderBreakdown> {
  let mongoClient: MongoClient | null = null;
  
  try {
    // Connect to MongoDB
    mongoClient = new MongoClient(MONGODB_URL);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    const tpvVoteIndexDemo = db.collection('TPVVoteIndexDemographic');

    // Get poll options for reference
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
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
      throw new Error(`Poll not found: ${pollNumber}`);
    }

    if (!poll.options || poll.options.length === 0) {
      throw new Error(`Poll ${pollNumber} has no options`);
    }

    // Build date range query
    const endDate = endTimestamp || markerTimestamp;
    
    // Build location filter query
    const locationQuery = buildLocationFilterQuery(locationFilter, poll);
    
    // Single optimized aggregation for all options
    const genderBreakdownByOption = await tpvVoteIndexDemo.aggregate([
      {
        $match: {
          pollNumber: pollNumber,
          createdAt: {
            $lte: endDate
          },
          ...locationQuery
        }
      },
      {
        $sort: { userId: 1, createdAt: -1 }
      },
      {
        $group: {
          _id: "$userId",
          latestVote: { $first: "$$ROOT" }
        }
      },
      {
        $group: {
          _id: {
            optionId: "$latestVote.optionId",
            gender: "$latestVote.demographics.gender"
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: "$_id.optionId",
          genderBreakdown: {
            $push: {
              gender: "$_id.gender",
              count: "$count"
            }
          },
          totalVotes: { $sum: "$count" }
        }
      }
    ]).toArray();

    // Process results
    const optionBreakdown: OptionGenderBreakdown[] = [];
    let totalVotes = 0;
    let totalMale = 0;
    let totalFemale = 0;
    let totalOther = 0;

    // Create a map for quick lookup
    const breakdownMap = new Map(
      genderBreakdownByOption.map(item => [item._id, item])
    );

    // Process each option
    for (const option of poll.options) {
      const breakdown = breakdownMap.get(option.id);
      
      if (breakdown) {
        const genderBreakdown = processGenderBreakdown(breakdown.genderBreakdown);
        const votes = breakdown.totalVotes;
        
        optionBreakdown.push({
          id: option.id,
          text: option.text,
          color: option.color || '#4A90E2',
          votes,
          percentage: 0, // Will be calculated after total is known
          genderBreakdown
        });

        totalVotes += votes;
        totalMale += genderBreakdown.male;
        totalFemale += genderBreakdown.female;
        totalOther += genderBreakdown.other;
      } else {
        // Option with no votes
        optionBreakdown.push({
          id: option.id,
          text: option.text,
          color: option.color || '#4A90E2',
          votes: 0,
          percentage: 0,
          genderBreakdown: { male: 0, female: 0, other: 0 }
        });
      }
    }

    // Calculate percentages
    optionBreakdown.forEach(option => {
      option.percentage = totalVotes > 0 ? Math.round((option.votes / totalVotes) * 1000) / 10 : 0;
    });

    // Create gender summary
    const genderSummary = {
      male: totalMale,
      female: totalFemale,
      other: totalOther,
      total: totalVotes
    };

    // Import validation functions from frontend-safe file
    const { validateGenderBreakdown, fixGenderBreakdown } = await import('./gender-validation');
    
    // Validate and fix gender breakdown to ensure mathematical integrity
    const validation = validateGenderBreakdown(optionBreakdown, genderSummary);
    
    if (!validation.isValid) {
      console.warn('⚠️ Gender breakdown validation failed:', validation.issues);
      
      // Fix the breakdown to ensure Male + Female + Other = Total
      const fixed = fixGenderBreakdown(optionBreakdown, genderSummary);
      
      // Validate again after fixing
      const revalidation = validateGenderBreakdown(fixed.optionBreakdown, fixed.genderSummary);
      
      if (!revalidation.isValid) {
        console.error('❌ Failed to fix gender breakdown:', revalidation.issues);
        throw new Error(`Gender breakdown validation failed: ${revalidation.issues.join(', ')}`);
      }
      
      console.log('✅ Gender breakdown fixed and validated');
      
      return {
        markerId: `marker_${markerTimestamp.getTime()}`,
        timestamp: markerTimestamp,
        totalVotes: fixed.genderSummary.total,
        optionBreakdown: fixed.optionBreakdown,
        genderSummary: fixed.genderSummary,
        calculatedAt: new Date()
      };
    }

    console.log('✅ Gender breakdown validation passed');
    
    return {
      markerId: `marker_${markerTimestamp.getTime()}`,
      timestamp: markerTimestamp,
      totalVotes,
      optionBreakdown,
      genderSummary,
      calculatedAt: new Date()
    };

  } finally {
    if (mongoClient) {
      await mongoClient.close();
    }
  }
}

/**
 * Build location filter query based on poll settings and filter type
 * BACKEND ONLY
 */
function buildLocationFilterQuery(locationFilter: string, poll: any): any {
  // Global filter - no location restrictions
  if (locationFilter === 'glo_bal') {
    return {};
  }

  // Check if poll has location filtering
  const isLocationFiltered = poll.defaultFilter !== 'glo_bal' || 
                           poll.locationFilterType === 'INCLUDE' || 
                           poll.locationFilterType === 'EXCLUDE';

  if (!isLocationFiltered) {
    return {};
  }

  // Build location query based on filter type
  if (locationFilter.startsWith('NIG_')) {
    return {
      'location.country': 'Nigeria'
    };
  }

  if (locationFilter.startsWith('USA_')) {
    return {
      'location.country': 'United States'
    };
  }

  if (locationFilter.startsWith('UK_')) {
    return {
      'location.country': 'United Kingdom'
    };
  }

  // Default - no location filter
  return {};
}

/**
 * Process gender breakdown from aggregation results
 * Ensures all users are classified and totals are valid
 * BACKEND ONLY
 */
function processGenderBreakdown(genderBreakdownArray: any[]): GenderBreakdown {
  const breakdown = {
    male: 0,
    female: 0,
    other: 0
  };

  let totalProcessed = 0;

  genderBreakdownArray.forEach(item => {
    const gender = item.gender || 'unknown';
    const count = item.count || 0;
    
    if (gender === 'male') {
      breakdown.male += count;
    } else if (gender === 'female') {
      breakdown.female += count;
    } else {
      // Classify everything else as 'other'
      breakdown.other += count;
    }
    
    totalProcessed += count;
  });

  // Validate that we processed all votes
  const calculatedTotal = breakdown.male + breakdown.female + breakdown.other;
  
  if (calculatedTotal !== totalProcessed) {
    console.warn(`⚠️ Gender breakdown mismatch: calculated (${calculatedTotal}) vs processed (${totalProcessed})`);
    
    // If there's a mismatch, ensure the total is correct by adjusting 'other'
    const difference = totalProcessed - calculatedTotal;
    if (difference !== 0) {
      breakdown.other += difference;
      console.log(`🔧 Adjusted 'other' by ${difference} to ensure total validity`);
    }
  }

  return breakdown;
}

/**
 * Calculate gender breakdown for a specific time range
 * BACKEND ONLY
 */
export async function calculateTimeRangeGenderBreakdown(
  pollNumber: string,
  startTimestamp: Date,
  endTimestamp: Date,
  locationFilter: string = 'glo_bal'
): Promise<MarkerGenderData> {
  const breakdown = await calculateMarkerGenderBreakdown(
    pollNumber,
    endTimestamp,
    locationFilter,
    endTimestamp
  );

  return {
    optionBreakdown: breakdown.optionBreakdown,
    genderSummary: breakdown.genderSummary,
    lastCalculated: breakdown.calculatedAt
  };
}

/**
 * Get gender breakdown for historical marker (from stored data)
 * BACKEND ONLY
 */
export function getHistoricalGenderBreakdown(
  markers: any,
  markerTimestamp: Date,
  locationFilter: string = 'glo_bal'
): MarkerGenderData | null {
  try {
    const filterData = markers[locationFilter];
    if (!filterData || !filterData.milestones) {
      return null;
    }

    // Find the closest marker to the timestamp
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

    if (!closestMarker || !closestMarker.data.genderSummary) {
      return null;
    }

    return {
      optionBreakdown: closestMarker.data.optionBreakdown.map((option: any) => ({
        ...option,
        genderBreakdown: option.genderBreakdown || { male: 0, female: 0, other: 0 }
      })),
      genderSummary: closestMarker.data.genderSummary,
      lastCalculated: new Date(closestMarker.data.lastCalculated)
    };

  } catch (error) {
    console.error('Error getting historical gender breakdown:', error);
    return null;
  }
}

/**
 * Check if marker has gender breakdown data
 * BACKEND ONLY
 */
export function hasGenderBreakdownData(markers: any, locationFilter: string = 'glo_bal'): boolean {
  try {
    const filterData = markers[locationFilter];
    if (!filterData || !filterData.milestones) {
      return false;
    }

    // Check if any milestone has gender breakdown data
    return filterData.milestones.some((milestone: any) => 
      milestone.data && milestone.data.genderSummary
    );

  } catch (error) {
    console.error('Error checking gender breakdown data:', error);
    return false;
  }
} 