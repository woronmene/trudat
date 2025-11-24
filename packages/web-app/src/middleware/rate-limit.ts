import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Redis } from '@upstash/redis';

// Initialize Redis with error handling
let redis: Redis | null = null;

try {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  } else {
    console.warn('Redis credentials not found, rate limiting will be disabled');
  }
} catch (error) {
  console.warn('Failed to initialize Redis, rate limiting will be disabled:', error);
}

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  blockDuration?: number;
}

const defaultConfig: RateLimitConfig = {
  maxRequests: 100,
  windowMs: 60 * 1000, // 1 minute
  blockDuration: 15 * 60 * 1000, // 15 minutes
};

export async function rateLimit(
  request: NextRequest,
  config: RateLimitConfig = defaultConfig
) {
  // If Redis is not available, skip rate limiting
  if (!redis) {
    return null;
  }

  try {
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    const key = `rate-limit:${ip}`;
    const blockKey = `rate-limit-block:${ip}`;

    // Check if IP is blocked
    const isBlocked = await redis.get(blockKey);
    if (isBlocked) {
      return new NextResponse('Too Many Requests', { status: 429 });
    }

    // Get current request count
    const current = await redis.incr(key);
    
    // Set expiry if this is the first request
    if (current === 1) {
      await redis.expire(key, Math.floor(config.windowMs / 1000));
    }

    // Check if rate limit exceeded
    if (current > config.maxRequests) {
      // Block the IP if blockDuration is set
      if (config.blockDuration) {
        await redis.set(blockKey, '1', { ex: Math.floor(config.blockDuration / 1000) });
      }
      return new NextResponse('Too Many Requests', { status: 429 });
    }

    return null;
  } catch (error) {
    console.warn('Rate limiting failed, proceeding without it:', error);
    return null;
  }
}

export async function suspiciousActivityCheck(request: NextRequest) {
  // If Redis is not available, skip suspicious activity check
  if (!redis) {
    return false;
  }

  try {
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown';
    
    const key = `suspicious:${ip}`;
    const count = await redis.incr(key);
    
    if (count === 1) {
      await redis.expire(key, 3600); // 1 hour
    }

    // If more than 5 suspicious activities in an hour
    if (count > 5) {
      await redis.set(`rate-limit-block:${ip}`, '1', { ex: 3600 }); // Block for 1 hour
      return true;
    }

    return false;
  } catch (error) {
    console.warn('Suspicious activity check failed, proceeding without it:', error);
    return false;
  }
}

export async function validateRequestHeaders(request: NextRequest) {
  const requiredHeaders = ['user-agent', 'accept'];
  const missingHeaders = requiredHeaders.filter(header => !request.headers.get(header));

  if (missingHeaders.length > 0) {
    return false;
  }

  // Check for suspicious user agents
  const userAgent = request.headers.get('user-agent')?.toLowerCase() || '';
  const suspiciousPatterns = [
    'curl',
    'wget',
    'python-requests',
    'postman',
    'insomnia',
  ];

  if (suspiciousPatterns.some(pattern => userAgent.includes(pattern))) {
    return false;
  }

  return true;
} 