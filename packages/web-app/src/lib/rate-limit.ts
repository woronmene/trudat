import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Rate limit configuration for middleware
const MIDDLEWARE_RATE_LIMITS = {
  default: {
    requestsPerMinute: 60,
    window: '1 m'
  },
  authenticated: {
    requestsPerMinute: 120,
    window: '1 m'
  },
  premium: {
    requestsPerMinute: 300,
    window: '1 m'
  }
};

// Simple in-memory rate limiting for middleware (no Redis dependency)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export async function rateLimit(request: NextRequest): Promise<NextResponse | null> {
  try {
    // Get user token to determine rate limit tier
    const token = await getToken({ req: request });
    const userLevel = token?.userLevel || 'default';
    
    // Determine rate limit tier based on user level
    let rateLimitTier = 'default';
    if (token) {
      if (userLevel === 'platinum' || userLevel === 'gold') {
        rateLimitTier = 'premium';
      } else if (userLevel === 'silver' || userLevel === 'bronze') {
        rateLimitTier = 'authenticated';
      }
    }

    const limits = MIDDLEWARE_RATE_LIMITS[rateLimitTier as keyof typeof MIDDLEWARE_RATE_LIMITS];
    
    // Create identifier for rate limiting (IP + user ID if authenticated)
    const identifier = token ? `${request.ip}-${token.sub}` : request.ip || 'unknown';
    
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute window
    
    // Get current rate limit data
    const current = rateLimitStore.get(identifier);
    
    if (!current || now > current.resetTime) {
      // First request or window expired
      rateLimitStore.set(identifier, {
        count: 1,
        resetTime: now + windowMs
      });
    } else if (current.count >= limits.requestsPerMinute) {
      // Rate limit exceeded
      return new NextResponse('Rate limit exceeded', {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((current.resetTime - now) / 1000).toString()
        }
      });
    } else {
      // Increment count
      current.count++;
    }

    // Rate limit passed, return null to continue
    return null;
  } catch (error) {
    console.error('Rate limiting error:', error);
    // On error, allow the request to proceed
    return null;
  }
}

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of rateLimitStore.entries()) {
    if (now > data.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);
