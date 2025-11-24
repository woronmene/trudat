import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
// Simple country resolution function for controlled group breakdown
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
import { ControlledGroupIndexManager } from '@/lib/services/ControlledGroupIndexManager';

const MONGODB_URL = process.env.DATABASE_URL || "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

// Simple in-memory rate limiting (in production, use Redis or similar)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 100; // 100 requests per minute

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const userLimit = rateLimitMap.get(identifier);
  
  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (userLimit.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  
  userLimit.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let mongoClient: MongoClient | null = null;
  
  try {
    // Rate limiting
    const clientIP = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
    if (!checkRateLimit(clientIP)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    // Validate request method
    if (request.method !== 'POST') {
      return NextResponse.json(
        { error: 'Method not allowed. Use POST.' },
        { status: 405 }
      );
    }

    // Parse and validate request body
    let requestBody;
    try {
      requestBody = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }

    const { pollNumber, selectedButton, breakdownType, markerTimestamp } = requestBody;

    // Comprehensive parameter validation
    if (!pollNumber || typeof pollNumber !== 'string') {
      return NextResponse.json(
        { error: 'pollNumber is required and must be a string' },
        { status: 400 }
      );
    }

    if (!selectedButton || typeof selectedButton !== 'string') {
      return NextResponse.json(
        { error: 'selectedButton is required and must be a string' },
        { status: 400 }
      );
    }

    if (!breakdownType || typeof breakdownType !== 'string') {
      return NextResponse.json(
        { error: 'breakdownType is required and must be a string' },
        { status: 400 }
      );
    }

    // Validate breakdownType enum
    const validBreakdownTypes = ['age', 'ethnicity', 'location'];
    if (!validBreakdownTypes.includes(breakdownType)) {
      return NextResponse.json(
        { error: `Invalid breakdownType. Must be one of: ${validBreakdownTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Validate pollNumber format
    const pollNumberInt = parseInt(pollNumber);
    if (isNaN(pollNumberInt) || pollNumberInt <= 0) {
      return NextResponse.json(
        { error: 'pollNumber must be a positive integer' },
        { status: 400 }
      );
    }

    console.log('🔍 Controlled Group Breakdown API called with:', { 
      pollNumber: pollNumberInt, 
      selectedButton, 
      breakdownType, 
      markerTimestamp,
      timestamp: new Date().toISOString(),
      clientIP
    });

    // Parse selected button to get row and column
    const [row, column] = selectedButton.split('-').map(Number);
    if (isNaN(row) || isNaN(column)) {
      return NextResponse.json(
        { error: 'Invalid selectedButton format. Expected format: "row-column"' },
        { status: 400 }
      );
    }
    // Determine gender filter based on column
    let genderFilter = '';
    if (column === 2) genderFilter = 'male';
    else if (column === 3) genderFilter = 'female';
    else if (column === 4) genderFilter = 'other';
    else {
      return NextResponse.json(
        { error: 'Invalid column. Must be 2 (male), 3 (female), or 4 (other)' },
        { status: 400 }
      );
    }
    // Database connection with timeout and retry logic
    mongoClient = new MongoClient(MONGODB_URL, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 1
    });

    try {
      await mongoClient.connect();
    } catch (dbError) {
      console.error('❌ MongoDB connection failed:', dbError);
      return NextResponse.json(
        { error: 'Database connection failed. Please try again later.' },
        { status: 503 }
      );
    }

    const db = mongoClient.db('trudat');

    // Get poll data with proper error handling
    let poll;
    try {
      poll = await db.collection('Poll').findOne({ pollNumber: pollNumberInt });
    } catch (pollError) {
      console.error('❌ Error fetching poll:', pollError);
      return NextResponse.json(
        { error: 'Failed to fetch poll data. Please try again later.' },
        { status: 500 }
      );
    }

    if (!poll) {
      return NextResponse.json(
        { error: `Poll ${pollNumberInt} not found` },
        { status: 404 }
      );
    }

    if (!poll.options || !Array.isArray(poll.options) || poll.options.length === 0) {
      return NextResponse.json(
        { error: `Poll ${pollNumberInt} has no options configured` },
        { status: 400 }
      );
    }

    if (row < 1 || row > poll.options.length) {
      return NextResponse.json(
        { error: `Invalid row selection. Poll has ${poll.options.length} options, but row ${row} was requested` },
        { status: 400 }
      );
    }

    const selectedOption = poll.options[row - 1].text;
    if (!selectedOption) {
      return NextResponse.json(
        { error: `Selected option is empty or invalid` },
        { status: 400 }
      );
    }
    // Build match query for the controlled group collection
    const matchQuery: any = {
      pollNumber: pollNumberInt,
      'option.text': selectedOption,
      'demographics.gender': genderFilter
    };

    // Add timestamp filter if provided
    if (markerTimestamp) {
      try {
        const timestamp = new Date(markerTimestamp);
        if (isNaN(timestamp.getTime())) {
          return NextResponse.json(
            { error: 'Invalid markerTimestamp format. Use ISO 8601 format.' },
            { status: 400 }
          );
        }
        matchQuery.createdAt = { $lte: timestamp };
      } catch (timestampError) {
        return NextResponse.json(
          { error: 'Invalid markerTimestamp format. Use ISO 8601 format.' },
          { status: 400 }
        );
      }
    }
    // Get the controlled group collection with validation
    const controlledCollection = db.collection('TPVVoteIndexDemographicControlled');

    // Check if collection exists and has data
    let collectionStats;
    try {
      collectionStats = await controlledCollection.stats();
      console.log('🔍 Controlled collection stats:', {
        count: collectionStats.count,
        size: collectionStats.size,
        avgObjSize: collectionStats.avgObjSize
      });
    } catch (statsError) {
      console.error('❌ Error getting collection stats:', statsError);
      return NextResponse.json(
        { error: 'Controlled group collection not available. Please contact support.' },
        { status: 503 }
      );
    }

    // Ensure controlled group indexes exist
    try {
      const controlledGroupIndexManager = ControlledGroupIndexManager.getInstance();
      await controlledGroupIndexManager.createControlledGroupIndexes();
    } catch (indexError) {
      console.error('❌ Error creating indexes:', indexError);
      // Continue without indexes for now, but log the error
    }

    let breakdownResult: any[] = [];

    switch (breakdownType) {
      case 'age':
        try {
          // Age breakdown using MongoDB aggregation
          breakdownResult = await controlledCollection.aggregate([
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
        } catch (aggregationError) {
          console.error('❌ Age breakdown aggregation failed:', aggregationError);
          return NextResponse.json(
            { error: 'Failed to process age breakdown. Please try again later.' },
            { status: 500 }
          );
        }
        break;

      case 'ethnicity':
        try {
          // Ethnicity breakdown using MongoDB aggregation
          breakdownResult = await controlledCollection.aggregate([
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
        } catch (aggregationError) {
          console.error('❌ Ethnicity breakdown aggregation failed:', aggregationError);
          return NextResponse.json(
            { error: 'Failed to process ethnicity breakdown. Please try again later.' },
            { status: 500 }
          );
        }
        break;

      case 'location':
        try {
          // Location breakdown using MongoDB aggregation with client-side country resolution
          const locationData = await controlledCollection.aggregate([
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
              $project: {
                latitude: 1,
                longitude: 1
              }
            }
          ]).toArray();

          // Process location data on the server side
          const countryCounts: { [key: string]: number } = {};
          for (const vote of locationData) {
            if (vote.latitude && vote.longitude) {
              const country = getCountryFromCoordinates(vote.latitude, vote.longitude);
              countryCounts[country] = (countryCounts[country] || 0) + 1;
            }
          }

          breakdownResult = Object.entries(countryCounts)
            .map(([country, count]) => ({ _id: country, count }))
            .sort((a, b) => b.count - a.count);
        } catch (aggregationError) {
          console.error('❌ Location breakdown aggregation failed:', aggregationError);
          return NextResponse.json(
            { error: 'Failed to process location breakdown. Please try again later.' },
            { status: 500 }
          );
        }
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid breakdownType. Must be "age", "ethnicity", or "location"' },
          { status: 400 }
        );
    }
    // Format the response with validation
    const formattedBreakdown = breakdownResult.map(item => ({
      category: item._id || 'Unknown',
      count: typeof item.count === 'number' ? item.count : 0
    })).filter(item => item.count > 0); // Filter out zero counts

    const totalCount = formattedBreakdown.reduce((sum, item) => sum + item.count, 0);

    // Performance monitoring
    const endTime = Date.now();
    const processingTime = endTime - startTime;

    console.log('🔍 Final response:', { 
      formattedBreakdown, 
      totalCount, 
      processingTimeMs: processingTime,
      requestId: `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });

    // Set response headers for caching and monitoring
    const response = NextResponse.json({
      success: true,
      data: {
        pollNumber: pollNumberInt,
        selectedOption,
        genderFilter,
        breakdownType,
        totalCount,
        breakdown: formattedBreakdown,
        metadata: {
          processingTimeMs: processingTime,
          timestamp: new Date().toISOString(),
          collectionStats: {
            totalDocuments: collectionStats.count,
            collectionSize: collectionStats.size
          }
        }
      }
    });

    // Set cache headers (5 minutes for breakdown data)
    response.headers.set('Cache-Control', 'public, max-age=300, s-maxage=300');
    response.headers.set('X-Processing-Time', processingTime.toString());
    
    // Security headers
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    return response;

  } catch (error) {
    console.error('❌ Controlled Group Breakdown API Error:', error);
    
    // Return appropriate error response based on error type
    if (error instanceof Error) {
      if (error.message.includes('timeout')) {
        return NextResponse.json(
          { error: 'Request timeout. Please try again.' },
          { status: 408 }
        );
      }
      if (error.message.includes('connection')) {
        return NextResponse.json(
          { error: 'Database connection error. Please try again later.' },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  } finally {
    // Ensure database connection is always closed
    if (mongoClient) {
      try {
        await mongoClient.close();
      } catch (closeError) {
        console.error('❌ Error closing MongoDB connection:', closeError);
      }
    }
  }
} 