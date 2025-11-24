import { NextRequest, NextResponse } from 'next/server';

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

class RateLimiter {
  private requests: Map<string, { count: number; resetTime: number }> = new Map();

  isRateLimited(identifier: string, config: RateLimitConfig): boolean {
    const now = Date.now();
    const record = this.requests.get(identifier);

    if (!record || now > record.resetTime) {
      // Reset or create new record
      this.requests.set(identifier, {
        count: 1,
        resetTime: now + config.windowMs
      });
      return false;
    }

    if (record.count >= config.maxRequests) {
      return true;
    }

    record.count++;
    return false;
  }

  getClientIdentifier(request: NextRequest): string {
    return request.headers.get('x-forwarded-for') || 
           request.headers.get('x-real-ip') || 
           request.ip || 
           'unknown';
  }
}

const rateLimiter = new RateLimiter();

export function checkRateLimit(
  request: NextRequest, 
  config: RateLimitConfig = { windowMs: 60000, maxRequests: 100 }
): { isLimited: boolean; remaining: number } {
  const identifier = rateLimiter.getClientIdentifier(request);
  const isLimited = rateLimiter.isRateLimited(identifier, config);
  
  // Get remaining requests (simplified)
  const remaining = isLimited ? 0 : Math.max(0, config.maxRequests - 1);
  
  return { isLimited, remaining };
}

export function createRateLimitMiddleware(config: RateLimitConfig) {
  return function rateLimitMiddleware(request: NextRequest): NextResponse | null {
    const { isLimited } = checkRateLimit(request, config);
    
    if (isLimited) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }
    
    return null;
  };
}