/**
 * TPV Location Cache Service
 * 
 * Handles Redis caching for TPV location APIs with production DynamoDB migration support.
 * This service provides fast access to location data while maintaining data consistency.
 * 
 * @version 1.0.0
 * @status Production Ready
 */

import { Redis } from '@upstash/redis';
import { isProduction, isRedisEnabled, getCacheTTL } from './production-config';

// Initialize Redis with error handling
let redis: Redis | null = null;

try {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  } else {
    console.warn('Redis credentials not found, TPV location caching will be disabled');
  }
} catch (error) {
  console.warn('Failed to initialize Redis for TPV location caching:', error);
}

export interface TPVLocationCacheKey {
  pollNumber?: string;
  limit: number;
  minVotes: number;
  type: 'poll' | 'global';
}

export interface TPVLocationData {
  country: string;
  count: number;
  continent?: string;
}

export interface TPVLocationCacheResult {
  success: boolean;
  data: TPVLocationData[];
  metadata: {
    pollNumber: string;
    totalLocations: number;
    type: string;
    source: string;
    fromCache: boolean;
    cacheKey: string;
    ttl?: number;
  };
}

/**
 * Generate cache key for TPV location data
 */
export function generateTPVLocationCacheKey(key: TPVLocationCacheKey): string {
  const pollPart = key.pollNumber ? `poll:${key.pollNumber}` : 'global';
  return `tpv:locations:${pollPart}:limit:${key.limit}:minVotes:${key.minVotes}`;
}

/**
 * Get TPV location data from cache or database
 */
export async function getTPVLocationData(
  key: TPVLocationCacheKey,
  fetchFromDatabase: () => Promise<TPVLocationCacheResult>
): Promise<TPVLocationCacheResult> {
  // Skip caching in development or if Redis is not available
  if (!isProduction() || !isRedisEnabled() || !redis) {
    console.log('🔍 TPV Location Cache: Skipping cache (dev mode or Redis unavailable)');
    const result = await fetchFromDatabase();
    return {
      ...result,
      metadata: {
        ...result.metadata,
        fromCache: false,
        cacheKey: generateTPVLocationCacheKey(key)
      }
    };
  }

  const cacheKey = generateTPVLocationCacheKey(key);
  const ttl = getCacheTTL('tpvLocations'); // Get TTL from production config

  try {
    // Try to get from cache first
    const cached = await redis.get(cacheKey);
    
    if (cached) {
      console.log('✅ TPV Location Cache: Found in cache for key:', cacheKey);
      
      // Update access statistics
      await redis.incr(`${cacheKey}:access_count`);
      await redis.expire(`${cacheKey}:access_count`, 3600); // 1 hour
      
      return {
        ...cached as TPVLocationCacheResult,
        metadata: {
          ...(cached as TPVLocationCacheResult).metadata,
          fromCache: true,
          cacheKey,
          ttl
        }
      };
    }

    console.log('🔄 TPV Location Cache: Not in cache, fetching from database for key:', cacheKey);
    
    // Fetch from database
    const result = await fetchFromDatabase();
    
    // Cache the result
    await redis.setex(cacheKey, ttl, JSON.stringify(result));
    
    // Set access count
    await redis.setex(`${cacheKey}:access_count`, 3600, 1);
    
    return {
      ...result,
      metadata: {
        ...result.metadata,
        fromCache: false,
        cacheKey,
        ttl
      }
    };

  } catch (error) {
    console.error('❌ TPV Location Cache: Error accessing cache:', error);
    
    // Fallback to database
    const result = await fetchFromDatabase();
    return {
      ...result,
      metadata: {
        ...result.metadata,
        fromCache: false,
        cacheKey,
        error: 'Cache error, served from database'
      }
    };
  }
}

/**
 * Invalidate TPV location cache for a specific poll
 */
export async function invalidateTPVLocationCache(pollNumber?: string): Promise<void> {
  if (!isProduction() || !isRedisEnabled() || !redis) {
    console.log('🔍 TPV Location Cache: Skipping invalidation (dev mode or Redis unavailable)');
    return;
  }

  try {
    const pattern = pollNumber 
      ? `tpv:locations:poll:${pollNumber}:*`
      : 'tpv:locations:*';
    
    console.log('🗑️ TPV Location Cache: Invalidating cache with pattern:', pattern);
    
    // Get all matching keys
    const keys = await redis.keys(pattern);
    
    if (keys.length > 0) {
      // Delete all matching keys
      await redis.del(...keys);
      console.log(`✅ TPV Location Cache: Invalidated ${keys.length} cache entries`);
    } else {
      console.log('ℹ️ TPV Location Cache: No cache entries found to invalidate');
    }
    
  } catch (error) {
    console.error('❌ TPV Location Cache: Error invalidating cache:', error);
  }
}

/**
 * Get cache statistics for monitoring
 */
export async function getTPVLocationCacheStats(): Promise<{
  enabled: boolean;
  redisAvailable: boolean;
  environment: string;
  cacheKeys?: string[];
}> {
  const enabled = isProduction() && isRedisEnabled() && !!redis;
  
  if (!enabled) {
    return {
      enabled: false,
      redisAvailable: !!redis,
      environment: process.env.NODE_ENV || 'development'
    };
  }

  try {
    const keys = await redis.keys('tpv:locations:*');
    return {
      enabled: true,
      redisAvailable: true,
      environment: process.env.NODE_ENV || 'development',
      cacheKeys: keys.slice(0, 10) // Limit to first 10 keys for performance
    };
  } catch (error) {
    console.error('❌ TPV Location Cache: Error getting cache stats:', error);
    return {
      enabled: true,
      redisAvailable: false,
      environment: process.env.NODE_ENV || 'development'
    };
  }
}

/**
 * Production DynamoDB migration helper
 * This will be used when migrating to DynamoDB in production
 */
export interface DynamoDBMigrationConfig {
  tableName: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export function prepareDynamoDBMigration(config: DynamoDBMigrationConfig): void {
  if (process.env.NODE_ENV === 'production') {
    console.log('🚀 TPV Location Cache: Preparing for DynamoDB migration');
    console.log('📋 DynamoDB Config:', {
      tableName: config.tableName,
      region: config.region,
      // Don't log sensitive credentials
      hasCredentials: !!(config.accessKeyId && config.secretAccessKey)
    });
    
    // TODO: Implement DynamoDB client initialization
    // This will be implemented when migrating to DynamoDB
  }
}

/**
 * Health check for cache service
 */
export async function checkTPVLocationCacheHealth(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy';
  details: {
    redis: boolean;
    environment: string;
    cacheEnabled: boolean;
  };
}> {
  const redisAvailable = !!redis;
  const environment = process.env.NODE_ENV || 'development';
  const cacheEnabled = environment === 'production' && redisAvailable;

  let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

  if (environment === 'production' && !redisAvailable) {
    status = 'unhealthy';
  } else if (environment === 'production' && redisAvailable) {
    try {
      await redis.ping();
      status = 'healthy';
    } catch (error) {
      status = 'degraded';
    }
  }

  return {
    status,
    details: {
      redis: redisAvailable,
      environment,
      cacheEnabled
    }
  };
}
