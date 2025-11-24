import { MongoClient } from 'mongodb';
import Redis from 'ioredis';

import { getMongoDBUrl } from '@/lib/database-config';

const MONGODB_URL = getMongoDBUrl();
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Redis client for caching
const redis = new Redis(REDIS_URL);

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

// Real-time counter updates
export async function updateGenderCounters(
  pollNumber: string,
  optionId: string,
  gender: string,
  increment: number
): Promise<void> {
  const client = await getMongoClient();
  const db = client.db('trudat');
  const normalizedGender = normalizeGender(gender);
  
  await db.collection('PollGenderCounters').updateOne(
    {
      pollNumber,
      optionId,
      timestamp: getCurrentHour()
    },
    {
      $inc: {
        [`genderCounts.${normalizedGender}`]: increment,
        totalVotes: increment
      },
      $set: {
        lastUpdated: new Date()
      }
    },
    { upsert: true }
  );
  
  // Invalidate cache
  await redis.del(`gender-breakdown:${pollNumber}:current`);
}

// Process a new vote with real-time updates
export async function processVote(voteData: {
  pollNumber: string;
  optionId: string;
  userId: string;
  gender: string;
  previousOptionId?: string;
}): Promise<void> {
  const { pollNumber, optionId, userId, gender, previousOptionId } = voteData;
  
  // 1. Update current option counter
  await updateGenderCounters(pollNumber, optionId, gender, 1);
  
  // 2. If user changed vote, decrement previous option
  if (previousOptionId && previousOptionId !== optionId) {
    await updateGenderCounters(pollNumber, previousOptionId, gender, -1);
  }
  
  // 3. Queue snapshot creation (if needed)
  await queueSnapshotCreation(pollNumber);
}

// Get current gender breakdown (real-time)
export async function getCurrentGenderBreakdown(pollNumber: string): Promise<any> {
  // Check cache first
  const cached = await redis.get(`gender-breakdown:${pollNumber}:current`);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // Get from counters
  const client = await getMongoClient();
  const db = client.db('trudat');
  
  const counters = await db.collection('PollGenderCounters')
    .find({ pollNumber, timestamp: getCurrentHour() })
    .toArray();
  
  const result = processCounters(counters);
  
  // Cache for 30 seconds
  await redis.setex(`gender-breakdown:${pollNumber}:current`, 30, JSON.stringify(result));
  
  return result;
}

// Get historical gender breakdown (marker-based)
export async function getHistoricalGenderBreakdown(
  pollNumber: string,
  markerTimestamp: Date
): Promise<any> {
  const client = await getMongoClient();
  const db = client.db('trudat');
  
  // Find closest snapshot
  const snapshot = await db.collection('PollGenderSnapshots')
    .findOne({
      pollNumber,
      timestamp: { $lte: markerTimestamp }
    }, {
      sort: { timestamp: -1 }
    });
  
  return snapshot ? processCounters([snapshot]) : { options: [] };
}

// Process counters into API format
function processCounters(counters: any[]): any {
  const options = counters.map(counter => ({
    optionId: counter.optionId,
    votes: counter.totalVotes || 0,
    genderBreakdown: {
      male: counter.genderCounts?.male || 0,
      female: counter.genderCounts?.female || 0,
      other: counter.genderCounts?.other || 0
    }
  }));
  
  const totalVotes = options.reduce((sum, option) => sum + option.votes, 0);
  
  return {
    totalVotes,
    options,
    calculatedAt: new Date()
  };
}

// Create hourly snapshot
export async function createHourlySnapshot(pollNumber: string): Promise<void> {
  const client = await getMongoClient();
  const db = client.db('trudat');
  
  const currentCounters = await db.collection('PollGenderCounters')
    .find({ pollNumber, timestamp: getCurrentHour() })
    .toArray();
  
  if (currentCounters.length > 0) {
    // Store snapshot for historical queries
    await db.collection('PollGenderSnapshots').insertMany(
      currentCounters.map(counter => ({
        ...counter,
        snapshotType: 'hourly',
        createdAt: new Date()
      }))
    );
    
    // Clean up old snapshots (keep 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    await db.collection('PollGenderSnapshots').deleteMany({
      createdAt: { $lt: thirtyDaysAgo }
    });
  }
}

// Queue snapshot creation
async function queueSnapshotCreation(pollNumber: string): Promise<void> {
  // Simple implementation - in production, use a proper message queue
  const lastSnapshot = await redis.get(`last-snapshot:${pollNumber}`);
  const currentHour = getCurrentHour().getTime();
  
  if (!lastSnapshot || parseInt(lastSnapshot) < currentHour) {
    await createHourlySnapshot(pollNumber);
    await redis.set(`last-snapshot:${pollNumber}`, currentHour.toString());
  }
}

// Initialize counters for a poll (migration helper)
export async function initializePollCounters(pollNumber: string): Promise<void> {
  const client = await getMongoClient();
  const db = client.db('trudat');
  
  // Get all votes for this poll
  const allVotes = await db.collection('TPVVoteIndexDemographic')
    .aggregate([
      {
        $match: { pollNumber }
      },
      {
        $sort: { userId: 1, createdAt: -1 }
      },
      {
        $group: {
          _id: "$userId",
          latestVote: { $first: "$$ROOT" }
        }
      }
    ]).toArray();
  
  // Initialize counters
  const counters = new Map();
  
  allVotes.forEach(vote => {
    const optionId = vote.latestVote.optionId;
    const gender = normalizeGender(vote.latestVote.demographics.gender);
    
    if (!counters.has(optionId)) {
      counters.set(optionId, { male: 0, female: 0, other: 0, total: 0 });
    }
    
    const counter = counters.get(optionId);
    counter[gender]++;
    counter.total++;
  });
  
  // Save counters
  const currentHour = getCurrentHour();
  for (const [optionId, counts] of counters) {
    await db.collection('PollGenderCounters').updateOne(
      {
        pollNumber,
        optionId,
        timestamp: currentHour
      },
      {
        $set: {
          pollNumber,
          optionId,
          timestamp: currentHour,
          genderCounts: counts,
          totalVotes: counts.total,
          lastUpdated: new Date()
        }
      },
      { upsert: true }
    );
  }
}

// Cleanup function
export async function cleanup(): Promise<void> {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
  }
  await redis.quit();
} 