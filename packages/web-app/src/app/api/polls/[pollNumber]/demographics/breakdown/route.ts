import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import { getEthnicityLabel } from '@/lib/ethnicity-config';

// Simple country resolution function for breakdown API
function getCountryFromCoordinates(latitude: number, longitude: number): string {
  // Simple fallback implementation - you can enhance this later
  if (latitude >= 6.0 && latitude <= 14.0 && longitude >= 3.0 && longitude <= 15.0) {
    return 'Nigeria';
  } else if (latitude >= 4.0 && latitude <= 12.0 && longitude >= -4.0 && longitude <= 2.0) {
    return 'Ghana';
  } else if (latitude >= 35.0 && latitude <= 50.0 && longitude >= -125.0 && longitude <= -65.0) {
    return 'USA';
  } else if (latitude >= 50.0 && latitude <= 60.0 && longitude >= -10.0 && longitude <= 5.0) {
    return 'UK';
  } else {
    return 'Others';
  }
}

// Function to get proper English display names for ethnicities
function getEthnicityDisplayName(ethnicityValue: string): string {
  // Map common database values to proper English names
  const ethnicityMapping: Record<string, string> = {
    'nigerian': 'Nigerian',
    'american': 'American',
    'british': 'British',
    'ghanaian': 'Ghanaian',
    'south_african': 'South African',
    'canadian': 'Canadian',
    'australian': 'Australian',
    'indian': 'Indian',
    'chinese': 'Chinese',
    'brazilian': 'Brazilian',
    'mixed': 'Mixed Race',
    'prefer_not_to_say': 'Prefer not to say',
    'unknown': 'Unknown',
    'african_black': 'Black African',
    'white_caucasian': 'White/Caucasian',
    'hispanic_latino': 'Hispanic/Latino',
    'middle_eastern': 'Middle Eastern',
    'east_asian': 'East Asian',
    'southeast_asian': 'Southeast Asian',
    'south_asian': 'South Asian',
    'pacific_islander': 'Pacific Islander',
    'native_american': 'Native American',
    'mixed_race': 'Mixed Race',
    'other': 'Other'
  };
  
  // Try to get from the ethnicity config first
  const configLabel = getEthnicityLabel(ethnicityValue);
  if (configLabel && configLabel !== ethnicityValue) {
    return configLabel;
  }
  
  // Fall back to the mapping
  return ethnicityMapping[ethnicityValue.toLowerCase()] || ethnicityValue;
}
import { indexManager } from '@/lib/services/IndexManager';

// Simple in-memory cache for performance
const breakdownCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const MONGODB_URL = process.env.DATABASE_URL || "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const optionText = searchParams.get('optionText');
    const optionId = searchParams.get('optionId');
    const genderFilter = searchParams.get('genderFilter'); // Male, Female, Other, Total
    const breakdownType = searchParams.get('type'); // age, ethnicity, location
    const date = searchParams.get('date');

    if ((!optionText && !optionId) || !breakdownType) {
      return NextResponse.json({ error: 'Option text/ID and breakdown type are required' }, { status: 400 });
    }

    // Create cache key
    const cacheKey = `${resolvedParams.pollNumber}-${optionText || optionId}-${genderFilter}-${breakdownType}-${date}`;
    
    // Check cache first
    const cachedResult = breakdownCache.get(cacheKey);
    if (cachedResult && (Date.now() - cachedResult.timestamp) < CACHE_TTL) {
      return NextResponse.json(cachedResult.data);
    }
    


    console.log('🔍 Breakdown query:', { 
      pollNumber: resolvedParams.pollNumber, 
      optionText, 
      optionId,
      genderFilter, 
      breakdownType, 
      date 
    });

    // Connect to MongoDB
    const mongoClient = new MongoClient(MONGODB_URL);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    const tpvVoteIndexDemo = db.collection('TPVVoteIndexDemographic');

    // Ensure indexes exist for performance (database-agnostic)
    await indexManager.ensureCoreIndexes();

    // Build the match query
    const matchQuery: any = {
      pollNumber: resolvedParams.pollNumber
    };

    // Add option filter - prefer optionId if available, otherwise use optionText
    if (optionId) {
      matchQuery.optionId = optionId;
    } else if (optionText) {
      matchQuery['option.text'] = optionText;
    }

    // Add date filter if provided
    if (date) {
      const queryDate = new Date(date);
      const startOfDay = new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate());
      const endOfDay = new Date(queryDate.getFullYear(), queryDate.getMonth(), queryDate.getDate() + 1);
      
      matchQuery.createdAt = {
        $gte: startOfDay,
        $lt: endOfDay
      };
    }

    // Add gender filter if specified (not Total)
    if (genderFilter && genderFilter !== 'Total') {
      matchQuery['demographics.gender'] = genderFilter.toLowerCase();
    }
    // OPTIMIZED: Use direct aggregation for better performance
    let breakdown = [];

    if (breakdownType === 'age') {
      // Optimized age breakdown using MongoDB aggregation
      const ageBreakdown = await tpvVoteIndexDemo.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: "$userId",
            latestVote: { $first: "$$ROOT" }
          }
        },
        {
          $replaceRoot: { newRoot: "$latestVote" }
        },
        {
          $group: {
            _id: {
              $switch: {
                branches: [
                  { case: { $lt: ["$demographics.age", 18] }, then: "Under 18" },
                  { case: { $and: [{ $gte: ["$demographics.age", 18] }, { $lte: ["$demographics.age", 24] }] }, then: "18-24" },
                  { case: { $and: [{ $gte: ["$demographics.age", 25] }, { $lte: ["$demographics.age", 34] }] }, then: "25-34" },
                  { case: { $and: [{ $gte: ["$demographics.age", 35] }, { $lte: ["$demographics.age", 44] }] }, then: "35-44" },
                  { case: { $and: [{ $gte: ["$demographics.age", 45] }, { $lte: ["$demographics.age", 54] }] }, then: "45-54" },
                  { case: { $and: [{ $gte: ["$demographics.age", 55] }, { $lte: ["$demographics.age", 64] }] }, then: "55-64" },
                  { case: { $gte: ["$demographics.age", 65] }, then: "65+" }
                ],
                default: "Unknown"
              }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]).toArray();
       breakdown = ageBreakdown.map((item: any) => ({
         label: item._id,
         count: item.count,
         percentage: 0 // Will calculate after getting total
       }));

    } else if (breakdownType === 'ethnicity') {
      // Optimized ethnicity breakdown
      const ethnicityBreakdown = await tpvVoteIndexDemo.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: "$userId",
            latestVote: { $first: "$$ROOT" }
          }
        },
        {
          $replaceRoot: { newRoot: "$latestVote" }
        },
        {
          $group: {
            _id: "$demographics.ethnicity",
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]).toArray();

      breakdown = ethnicityBreakdown.map((item: any) => ({
        label: getEthnicityDisplayName(item._id || 'Unknown'),
        count: item.count,
        percentage: 0 // Will calculate after getting total
      }));

    } else if (breakdownType === 'location') {
      // Optimized location breakdown
      const locationBreakdown = await tpvVoteIndexDemo.aggregate([
        { $match: { ...matchQuery, latitude: { $exists: true }, longitude: { $exists: true } } },
        {
          $group: {
            _id: "$userId",
            latestVote: { $first: "$$ROOT" }
          }
        },
        {
          $replaceRoot: { newRoot: "$latestVote" }
        },
        {
          $addFields: {
            country: {
              $function: {
                body: function(lat, lng) {
                  // This would be your getCountryFromCoordinates function
                  // For now, return a placeholder
                  return 'Unknown Location';
                },
                args: ["$latitude", "$longitude"],
                lang: "js"
              }
            }
          }
        },
        {
          $group: {
            _id: "$country",
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]).toArray();

      breakdown = locationBreakdown.map((item: any) => ({
        label: item._id,
        count: item.count,
        percentage: 0 // Will calculate after getting total
      }));
    }

    // Get total count for percentage calculation
    const totalCount = breakdown.reduce((sum, item) => sum + item.count, 0);
    
    // Calculate percentages based on the breakdown total
    breakdown = breakdown.map(item => ({
      ...item,
      percentage: totalCount > 0 ? (item.count / totalCount) * 100 : 0
    }));

    await mongoClient.close();
    const result = {
      data: breakdown,
      total: totalCount,
      userCount: totalCount
    };

    // Cache the result
    breakdownCache.set(cacheKey, {
      data: result,
      timestamp: Date.now()
    });

    return NextResponse.json(result);

  } catch (error) {
    console.error('❌ Error in breakdown API:', error);
    return NextResponse.json(
      { error: 'Failed to fetch breakdown data' },
      { status: 500 }
    );
  }
}



 