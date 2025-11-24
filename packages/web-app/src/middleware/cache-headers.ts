import { NextRequest, NextResponse } from 'next/server';

export interface CacheHeaderOptions {
  maxAge: number;           // Browser cache duration (seconds)
  sMaxAge: number;          // CDN cache duration (seconds)
  staleWhileRevalidate?: number; // Grace period for stale content
  mustRevalidate?: boolean; // Force revalidation
  public?: boolean;         // Allow public caching
  vary?: string[];          // Vary headers for cache keys
  etag?: boolean;           // Generate ETags
}

/**
 * TruDat-specific cache configurations for different API endpoints
 */
export const CACHE_CONFIGURATIONS: Record<string, CacheHeaderOptions> = {
  // Live analytics - Short cache, frequent updates
  'analytics-live': {
    maxAge: 30,              // 30 seconds browser cache
    sMaxAge: 30,             // 30 seconds CDN cache
    staleWhileRevalidate: 60, // 1 minute grace period
    public: true,
    vary: ['Authorization', 'User-Agent'],
    etag: true
  },

  // Historical analytics - Medium cache, stable data
  'analytics-historical': {
    maxAge: 3600,            // 1 hour browser cache
    sMaxAge: 3600,           // 1 hour CDN cache
    staleWhileRevalidate: 1800, // 30 minutes grace period
    public: true,
    vary: ['Authorization'],
    etag: true
  },

  // Poll metadata - Long cache, rarely changes
  'poll-metadata': {
    maxAge: 43200,           // 12 hours browser cache
    sMaxAge: 43200,          // 12 hours CDN cache
    staleWhileRevalidate: 86400, // 24 hours grace period
    public: true,
    vary: ['Authorization'],
    etag: true
  },

  // Heatmap data - Geographic-aware caching
  'heatmap-data': {
    maxAge: 1800,            // 30 minutes browser cache
    sMaxAge: 1800,           // 30 minutes CDN cache
    staleWhileRevalidate: 3600, // 1 hour grace period
    public: true,
    vary: ['Authorization', 'CloudFront-Viewer-Country', 'CloudFront-Viewer-City'],
    etag: true
  },

  // Export files - Very long cache, immutable once generated
  'export-files': {
    maxAge: 604800,          // 7 days browser cache
    sMaxAge: 2592000,        // 30 days CDN cache
    public: true,
    vary: ['Authorization'],
    etag: false              // Files are immutable
  },

  // Dynamic content - No cache
  'no-cache': {
    maxAge: 0,
    sMaxAge: 0,
    mustRevalidate: true,
    public: false,
    etag: false
  }
};

/**
 * Determine cache configuration based on request path
 */
export function getCacheConfigForPath(pathname: string): CacheHeaderOptions {
  // Live analytics endpoints
  if (pathname.includes('/api/analytics') && 
      (pathname.includes('live') || pathname.includes('query'))) {
    return CACHE_CONFIGURATIONS['analytics-live'];
  }

  // Historical analytics endpoints
  if (pathname.includes('/api/analytics') || 
      pathname.includes('/key-dates') || 
      pathname.includes('/analytics/filtered')) {
    return CACHE_CONFIGURATIONS['analytics-historical'];
  }

  // Heatmap endpoints
  if (pathname.includes('/heat-map') || 
      pathname.includes('/analytics/filters')) {
    return CACHE_CONFIGURATIONS['heatmap-data'];
  }

  // Export endpoints
  if (pathname.includes('/export') || 
      pathname.includes('/api/analytics/export')) {
    return CACHE_CONFIGURATIONS['export-files'];
  }

  // Poll metadata endpoints
  if (pathname.includes('/api/polls/') || 
      pathname.includes('/api/public/polls/')) {
    return CACHE_CONFIGURATIONS['poll-metadata'];
  }

  // Default to no cache for unmatched paths
  return CACHE_CONFIGURATIONS['no-cache'];
}

/**
 * Generate cache control header string
 */
export function generateCacheControlHeader(config: CacheHeaderOptions): string {
  const directives: string[] = [];

  if (config.public) {
    directives.push('public');
  } else {
    directives.push('private');
  }

  directives.push(`max-age=${config.maxAge}`);
  directives.push(`s-maxage=${config.sMaxAge}`);

  if (config.staleWhileRevalidate) {
    directives.push(`stale-while-revalidate=${config.staleWhileRevalidate}`);
  }

  if (config.mustRevalidate) {
    directives.push('must-revalidate');
  }

  return directives.join(', ');
}

/**
 * Generate ETag for response content
 */
export function generateETag(content: string): string {
  // Simple hash-based ETag generation
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return `"${Math.abs(hash).toString(36)}"`;
}

/**
 * Main cache headers middleware
 */
export function addCacheHeaders(
  request: NextRequest,
  response: NextResponse,
  responseData?: any
): NextResponse {
  const pathname = request.nextUrl.pathname;
  const config = getCacheConfigForPath(pathname);

  // Set Cache-Control header
  const cacheControl = generateCacheControlHeader(config);
  response.headers.set('Cache-Control', cacheControl);

  // Set Vary header for cache key variations
  if (config.vary && config.vary.length > 0) {
    response.headers.set('Vary', config.vary.join(', '));
  }

  // Set ETag if enabled and response data is available
  if (config.etag && responseData) {
    const content = typeof responseData === 'string' 
      ? responseData 
      : JSON.stringify(responseData);
    const etag = generateETag(content);
    response.headers.set('ETag', etag);

    // Handle If-None-Match header for 304 responses
    const ifNoneMatch = request.headers.get('If-None-Match');
    if (ifNoneMatch === etag) {
      return new NextResponse(null, { 
        status: 304,
        headers: response.headers
      });
    }
  }

  // Add TruDat-specific headers for debugging and monitoring
  response.headers.set('X-TruDat-Cache-Config', pathname.split('/').pop() || 'unknown');
  response.headers.set('X-TruDat-Cache-TTL', config.sMaxAge.toString());
  response.headers.set('X-TruDat-Timestamp', new Date().toISOString());

  // Add CORS headers for cross-origin requests
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  response.headers.set('Access-Control-Max-Age', '86400'); // 24 hours

  return response;
}

/**
 * Middleware wrapper for API routes
 */
export function withCacheHeaders(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    // Handle preflight OPTIONS requests
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          'Access-Control-Max-Age': '86400'
        }
      });
    }

    // Execute the main handler
    const response = await handler(request);

    // Add cache headers to the response
    return addCacheHeaders(request, response);
  };
}

/**
 * Special handling for analytics API responses
 */
export function addAnalyticsCacheHeaders(
  request: NextRequest,
  response: NextResponse,
  analyticsData: any,
  options?: {
    isLive?: boolean;
    pollNumber?: string;
    timeRange?: string;
  }
): NextResponse {
  const { isLive = false, pollNumber, timeRange } = options || {};

  // Determine cache configuration based on data type
  let config: CacheHeaderOptions;
  
  if (isLive) {
    config = CACHE_CONFIGURATIONS['analytics-live'];
  } else if (timeRange && timeRange !== 'live') {
    config = CACHE_CONFIGURATIONS['analytics-historical'];
  } else {
    config = getCacheConfigForPath(request.nextUrl.pathname);
  }

  // Add analytics-specific headers
  response.headers.set('X-TruDat-Analytics-Type', isLive ? 'live' : 'historical');
  if (pollNumber) {
    response.headers.set('X-TruDat-Poll-Number', pollNumber);
  }

  // Calculate data freshness score (for monitoring)
  const dataTimestamp = analyticsData?.lastUpdated || new Date().toISOString();
  const freshnessMinutes = (Date.now() - new Date(dataTimestamp).getTime()) / (1000 * 60);
  response.headers.set('X-TruDat-Data-Freshness', Math.round(freshnessMinutes).toString());

  return addCacheHeaders(request, response, analyticsData);
}

/**
 * Cache invalidation helpers
 */
export class CacheInvalidationTrigger {
  /**
   * Trigger cache invalidation when poll data changes
   */
  static async onPollUpdate(pollNumber: string, changeType: 'vote' | 'metadata' | 'status') {
    // This would integrate with your CloudFront invalidation system
    const invalidationPaths = [];

    switch (changeType) {
      case 'vote':
        invalidationPaths.push(
          `/api/polls/${pollNumber}/analytics/*`,
          `/api/analytics/query*`,
          `/api/public/polls/${pollNumber}/heat-map*`
        );
        break;
      
      case 'metadata':
        invalidationPaths.push(
          `/api/polls/${pollNumber}`,
          `/api/public/polls/${pollNumber}`
        );
        break;
      
      case 'status':
        invalidationPaths.push(
          `/api/polls/${pollNumber}*`
        );
        break;
    }
    // Here you would call your CloudFront invalidation service
    // await cloudFrontInvalidation.invalidateAnalyticsCache(pollNumber);
  }

  /**
   * Trigger cache invalidation when forum is created
   */
  static async onForumCreated(pollNumber: string) {
    const invalidationPaths = [
      `/api/polls/${pollNumber}/forum*`,
      `/api/public/polls/${pollNumber}/forum*`
    ];
  }

  /**
   * Emergency cache clear
   */
  static async emergencyInvalidation(reason: string) {
    // await cloudFrontInvalidation.invalidateAllCache();
  }
}

/**
 * Cache performance monitoring
 */
export class CachePerformanceMonitor {
  /**
   * Log cache hit/miss metrics
   */
  static logCacheMetrics(
    request: NextRequest,
    response: NextResponse,
    cacheHit: boolean,
    responseTime: number
  ) {
    const metrics = {
      timestamp: new Date().toISOString(),
      path: request.nextUrl.pathname,
      method: request.method,
      cacheHit,
      responseTime,
      userAgent: request.headers.get('User-Agent'),
      country: request.headers.get('CloudFront-Viewer-Country'),
      cacheConfig: response.headers.get('X-TruDat-Cache-Config')
    };

    // Send to your analytics/monitoring service
  }

  /**
   * Monitor cache efficiency
   */
  static calculateCacheEfficiency(metrics: any[]) {
    const totalRequests = metrics.length;
    const cacheHits = metrics.filter(m => m.cacheHit).length;
    const efficiency = totalRequests > 0 ? (cacheHits / totalRequests) * 100 : 0;
    return efficiency;
  }
}

/**
 * Example usage in API route
 */
export function exampleApiRoute() {
  return withCacheHeaders(async (request: NextRequest) => {
    const startTime = Date.now();
    
    try {
      // Your API logic here
      const data = { message: 'Hello from cached API' };
      
      const response = NextResponse.json(data);
      
      // Log performance metrics
      const responseTime = Date.now() - startTime;
      CachePerformanceMonitor.logCacheMetrics(request, response, false, responseTime);
      
      return response;
    } catch (error) {
      console.error('API Error:', error);
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }
  });
} 