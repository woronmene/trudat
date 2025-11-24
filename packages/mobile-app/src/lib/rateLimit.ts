import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import prisma from './prisma';

// Default rate limits (can be overridden by admin settings)
const DEFAULT_RATE_LIMITS = {
  silver: {
    requestsPerMonth: 1000,
    window: '30 d'
  },
  gold: {
    requestsPerMonth: 3000,
    window: '30 d'
  },
  platinum: {
    requestsPerMonth: 5000,
    window: '30 d'
  }
};

export async function getRateLimits() {
  try {
    const settings = await prisma.rateLimitSettings.findFirst();
    return settings || DEFAULT_RATE_LIMITS;
  } catch (error) {
    console.error('Error fetching rate limits:', error);
    return DEFAULT_RATE_LIMITS;
  }
}

export async function checkRateLimit(identifier: string, userLevel: string) {
  const limits = await getRateLimits();
  const userLimit = limits[userLevel as keyof typeof limits] || limits.silver;

  const ratelimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(userLimit.requestsPerMonth, userLimit.window),
    analytics: true,
    prefix: `ratelimit:${userLevel}`,
  });

  const { success, limit, reset, remaining } = await ratelimit.limit(identifier);
  
  return {
    success,
    limit,
    reset,
    remaining,
    headers: {
      'X-RateLimit-Limit': limit.toString(),
      'X-RateLimit-Remaining': remaining.toString(),
      'X-RateLimit-Reset': reset.toString(),
    }
  };
}

// Different rate limits for different user levels
export const ANALYTICS_RATE_LIMITS = {
  silver: {
    requestsPerDay: 100,
    window: '24 h'
  },
  gold: {
    requestsPerDay: 500,
    window: '24 h'
  },
  platinum: {
    requestsPerDay: 2000,
    window: '24 h'
  }
}; 