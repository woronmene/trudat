import prisma from '@/lib/prisma';
import { checkRateLimit } from './rateLimit';

export type AnalyticsLevel = 'silver' | 'gold' | 'platinum';

interface AnalyticsOptions {
  includeVoteHistory?: boolean;
  includeLocationData?: boolean;
  includeDemographics?: boolean;
  includeTrends?: boolean;
  includePredictions?: boolean;
}

const ANALYTICS_LEVELS: Record<AnalyticsLevel, AnalyticsOptions> = {
  silver: {
    includeVoteHistory: true,
    includeLocationData: false,
    includeDemographics: false,
    includeTrends: false,
    includePredictions: false
  },
  gold: {
    includeVoteHistory: true,
    includeLocationData: true,
    includeDemographics: true,
    includeTrends: true,
    includePredictions: false
  },
  platinum: {
    includeVoteHistory: true,
    includeLocationData: true,
    includeDemographics: true,
    includeTrends: true,
    includePredictions: true
  }
};

export async function getPollAnalytics(pollNumber: string, userLevel: AnalyticsLevel, userId: string) {
  // Check rate limit
  const rateLimit = await checkRateLimit(`analytics:${userId}`, userLevel);
  if (!rateLimit.success) {
    throw new Error('Rate limit exceeded');
  }

  const options = ANALYTICS_LEVELS[userLevel];
  const analytics: any = {};

  // Basic vote statistics (available to all levels)
  const voteStats = await prisma.vote.groupBy({
    by: ['optionId'],
    where: { pollNumber },
    _count: true
  });
  analytics.voteStats = voteStats;

  // Vote history (silver and above)
  if (options.includeVoteHistory) {
    const voteHistory = await prisma.vote.findMany({
      where: { pollNumber },
      orderBy: { createdAt: 'asc' },
      select: {
        optionId: true,
        createdAt: true
      }
    });
    analytics.voteHistory = voteHistory;
  }

  // Location data (gold and above)
  if (options.includeLocationData) {
    const locationData = await prisma.vote.findMany({
      where: { pollNumber },
      select: {
        latitude: true,
        longitude: true,
        optionId: true,
        createdAt: true
      }
    });
    analytics.locationData = locationData;
  }

  // Demographics (gold and above)
  if (options.includeDemographics) {
    const demographics = await prisma.vote.groupBy({
      by: ['optionId'],
      where: { pollNumber },
      _count: true,
      _avg: {
        latitude: true,
        longitude: true
      }
    });
    analytics.demographics = demographics;
  }

  // Trends (gold and above)
  if (options.includeTrends) {
    const trends = await prisma.vote.groupBy({
      by: ['optionId', 'createdAt'],
      where: { pollNumber },
      _count: true,
      orderBy: {
        createdAt: 'desc'
      },
      take: 24 // Last 24 hours
    });
    analytics.trends = trends;
  }

  // Predictions (platinum only)
  if (options.includePredictions) {
    // Implement prediction algorithm here
    // This could include:
    // - Time series analysis
    // - Machine learning predictions
    // - Trend extrapolation
    analytics.predictions = {
      projectedVotes: [],
      confidence: 0.95,
      timeframe: '24h'
    };
  }

  return {
    analytics,
    rateLimit: {
      remaining: rateLimit.remaining,
      reset: rateLimit.reset
    }
  };
} 