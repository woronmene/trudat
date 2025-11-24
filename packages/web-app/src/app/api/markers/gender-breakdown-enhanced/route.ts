import { NextRequest, NextResponse } from 'next/server';
import { MongoClient } from 'mongodb';
import prisma from '@/lib/prisma';

const MONGODB_URL = process.env.DATABASE_URL || "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

// MongoDB client
let mongoClient: MongoClient | null = null;

async function getMongoClient() {
  if (!mongoClient) {
    mongoClient = new MongoClient(MONGODB_URL);
    await mongoClient.connect();
  }
  return mongoClient;
}

// Utility functions
function getCurrentHour(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0);
}

function normalizeGender(gender: string): string {
  const normalized = gender.toLowerCase().trim();
  if (['male', 'm', 'man', 'men'].includes(normalized)) return 'male';
  if (['female', 'f', 'woman', 'women', 'w'].includes(normalized)) return 'female';
  return 'other';
}

function getLocationFilter(userLocation: any, defaultFilter = "default"): string {
  if (!userLocation) return defaultFilter;
  
  const { country, city, state } = userLocation;
  
  if (country && city) {
    return `${country.toLowerCase()}_${city.toLowerCase()}`;
  } else if (country) {
    return country.toLowerCase();
  } else if (state) {
    return state.toLowerCase();
  }
  
  return defaultFilter;
}

// Check if real-time system is enabled for a poll
async function isRealTimeEnabled(pollNumber: string): Promise<boolean> {
  const client = await getMongoClient();
  const db = client.db('trudat');
  
  const setting = await db.collection('PollSettings').findOne({ pollNumber });
  return setting?.realTimeEnabled ?? false;
}

// Real-time gender breakdown with location support
async function getRealTimeGenderBreakdown(
  pollNumber: string,
  locationFilter: string = "default"
): Promise<any> {
  const client = await getMongoClient();
  const db = client.db('trudat');
  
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

  // Get current counters for the location filter
  const counters = await db.collection('PollGenderCounters')
    .find({ 
      pollNumber, 
      locationFilter, 
      timestamp: getCurrentHour() 
    })
    .toArray();

  // Process counters into API format
  const options = poll.options.map(option => {
    const counter = counters.find(c => c.optionId === option.id);
    
    return {
      optionId: option.id,
      optionText: option.text,
      votes: counter?.totalVotes || 0,
      genderBreakdown: {
        male: counter?.genderCounts?.male || 0,
        female: counter?.genderCounts?.female || 0,
        other: counter?.genderCounts?.other || 0
      }
    };
  });

  const totalVotes = options.reduce((sum, option) => sum + option.votes, 0);

  return {
    markerId: `realtime_${Date.now()}`,
    timestamp: new Date(),
    totalVotes,
    optionBreakdown: options,
    calculatedAt: new Date(),
    locationFilter,
    dataSource: 'realtime'
  };
}

// Historical gender breakdown with location support
async function getHistoricalGenderBreakdown(
  pollNumber: string,
  markerTimestamp: Date,
  locationFilter: string = "default"
): Promise<any> {
  const client = await getMongoClient();
  const db = client.db('trudat');
  
  // Try to get from snapshots first
  const snapshot = await db.collection('PollGenderSnapshots')
    .findOne({
      pollNumber,
      locationFilter,
      timestamp: { $lte: markerTimestamp }
    }, {
      sort: { timestamp: -1 }
    });

  if (snapshot) {
    // Process snapshot data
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

    const options = poll.options.map(option => {
      const counter = snapshot.optionId === option.id ? snapshot : null;
      
      return {
        optionId: option.id,
        optionText: option.text,
        votes: counter?.totalVotes || 0,
        genderBreakdown: {
          male: counter?.genderCounts?.male || 0,
          female: counter?.genderCounts?.female || 0,
          other: counter?.genderCounts?.other || 0
        }
      };
    });

    const totalVotes = options.reduce((sum, option) => sum + option.votes, 0);

    return {
      markerId: `snapshot_${snapshot.timestamp.getTime()}`,
      timestamp: snapshot.timestamp,
      totalVotes,
      optionBreakdown: options,
      calculatedAt: snapshot.createdAt,
      locationFilter,
      dataSource: 'snapshot'
    };
  }

  // Fallback to existing aggregation system
  return await getExistingGenderBreakdown(pollNumber, markerTimestamp, locationFilter);
}

// Fallback to existing aggregation system
async function getExistingGenderBreakdown(
  pollNumber: string,
  markerTimestamp: Date,
  locationFilter: string = "default"
): Promise<any> {
  const client = await getMongoClient();
  const db = client.db('trudat');
  const tpvVoteIndexDemo = db.collection('TPVVoteIndexDemographic');

  // Get poll options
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

  // Build location filter query
  const locationQuery = locationFilter === "default" ? {} : { locationFilter };

  // Single optimized aggregation for all options
  const genderBreakdownByOption = await tpvVoteIndexDemo.aggregate([
    {
      $match: {
        pollNumber: pollNumber,
        createdAt: { $lte: markerTimestamp },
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
  const options = poll.options.map(option => {
    const optionResult = genderBreakdownByOption.find(result => result._id === option.id);
    
    const genderBreakdown = {
      male: 0,
      female: 0,
      other: 0
    };

    if (optionResult) {
      optionResult.genderBreakdown.forEach((item: any) => {
        const gender = item.gender || 'unknown';
        const normalizedGender = gender.toLowerCase().trim();
        
        if (['male', 'm', 'man', 'men'].includes(normalizedGender)) {
          genderBreakdown.male += item.count;
        } else if (['female', 'f', 'woman', 'women', 'w'].includes(normalizedGender)) {
          genderBreakdown.female += item.count;
        } else {
          genderBreakdown.other += item.count;
        }
      });
    }

    return {
      optionId: option.id,
      optionText: option.text,
      votes: optionResult?.totalVotes || 0,
      genderBreakdown
    };
  });

  const totalVotes = options.reduce((sum, option) => sum + option.votes, 0);

  return {
    markerId: `aggregation_${markerTimestamp.getTime()}`,
    timestamp: markerTimestamp,
    totalVotes,
    optionBreakdown: options,
    calculatedAt: new Date(),
    locationFilter,
    dataSource: 'aggregation'
  };
}

// Main API handler with compatibility layer
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pollNumber = searchParams.get('pollNumber');
    const markerData = searchParams.get('marker');
    const isTodayMarker = searchParams.get('isTodayMarker') === 'true';
    const locationFilter = searchParams.get('locationFilter') || 'default';

    if (!pollNumber) {
      return NextResponse.json({ error: 'Poll number is required' }, { status: 400 });
    }

    if (!markerData) {
      return NextResponse.json({ error: 'Marker data is required' }, { status: 400 });
    }

    // Parse marker data
    const marker = JSON.parse(decodeURIComponent(markerData));

    // Check if real-time system is enabled
    const useRealTime = await isRealTimeEnabled(pollNumber);

    let genderBreakdown;

    if (useRealTime) {
      if (isTodayMarker) {
        genderBreakdown = await getRealTimeGenderBreakdown(pollNumber, locationFilter);
      } else {
        genderBreakdown = await getHistoricalGenderBreakdown(pollNumber, new Date(marker.timestamp), locationFilter);
      }
    } else {
      // Use existing aggregation system
      genderBreakdown = await getExistingGenderBreakdown(pollNumber, new Date(marker.timestamp), locationFilter);
    }

    return NextResponse.json({
      success: true,
      data: genderBreakdown,
      system: useRealTime ? 'realtime' : 'aggregation',
      locationFilter
    });

  } catch (error) {
    console.error('Error fetching gender breakdown:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 