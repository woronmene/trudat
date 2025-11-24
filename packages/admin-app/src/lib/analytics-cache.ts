/**
 * Analytics Data Cache
 * 
 * Intelligent caching system for analytics data with:
 * - Time-based expiration
 * - Poll-specific caching
 * - Automatic cleanup
 * - Memory optimization
 */

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  accessCount: number;
  lastAccessed: number;
}

export interface CacheConfig {
  defaultTTL: number; // Time to live in milliseconds
  maxEntries: number;
  cleanupInterval: number;
  enableCompression: boolean;
}

export class AnalyticsCache {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private config: CacheConfig;
  private cleanupTimer?: ReturnType<typeof setInterval>;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      defaultTTL: 5 * 60 * 1000, // 5 minutes
      maxEntries: 100,
      cleanupInterval: 60 * 1000, // 1 minute
      enableCompression: false,
      ...config
    };

    this.startCleanupTimer();
  }

  /**
   * Generate cache key for analytics data
   */
  private generateKey(operation: string, pollNumber: string, params?: Record<string, any>): string {
    const paramString = params ? JSON.stringify(params) : '';
    return `${operation}_${pollNumber}_${paramString}`;
  }

  /**
   * Get cached data if available and not expired
   */
  get<T>(operation: string, pollNumber: string, params?: Record<string, any>): T | null {
    const key = this.generateKey(operation, pollNumber, params);
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    // Update access statistics
    entry.accessCount++;
    entry.lastAccessed = Date.now();

    return entry.data as T;
  }

  /**
   * Store data in cache
   */
  set<T>(
    operation: string, 
    pollNumber: string, 
    data: T, 
    ttl?: number,
    params?: Record<string, any>
  ): void {
    const key = this.generateKey(operation, pollNumber, params);
    const now = Date.now();
    const expiresAt = now + (ttl || this.config.defaultTTL);

    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      expiresAt,
      accessCount: 1,
      lastAccessed: now
    };

    // Check if we need to evict entries
    if (this.cache.size >= this.config.maxEntries) {
      this.evictLeastUsed();
    }

    this.cache.set(key, entry);
  }

  /**
   * Check if data exists in cache and is valid
   */
  has(operation: string, pollNumber: string, params?: Record<string, any>): boolean {
    const key = this.generateKey(operation, pollNumber, params);
    const entry = this.cache.get(key);

    if (!entry) {
      return false;
    }

    // Check if expired
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Invalidate cache entries for a specific poll
   */
  invalidatePoll(pollNumber: string): void {
    const keysToDelete: string[] = [];
    
    for (const key of Array.from(this.cache.keys())) {
      if (key.includes(`_${pollNumber}_`)) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key));
  }

  /**
   * Invalidate specific cache entry
   */
  invalidate(operation: string, pollNumber: string, params?: Record<string, any>): void {
    const key = this.generateKey(operation, pollNumber, params);
    this.cache.delete(key);
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    size: number;
    maxSize: number;
    hitRate: number;
    totalAccesses: number;
    averageTTL: number;
  } {
    let totalAccesses = 0;
    let totalTTL = 0;
    let validEntries = 0;

    for (const entry of Array.from(this.cache.values())) {
      if (Date.now() <= entry.expiresAt) {
        totalAccesses += entry.accessCount;
        totalTTL += (entry.expiresAt - entry.timestamp);
        validEntries++;
      }
    }

    return {
      size: validEntries,
      maxSize: this.config.maxEntries,
      hitRate: validEntries > 0 ? totalAccesses / validEntries : 0,
      totalAccesses,
      averageTTL: validEntries > 0 ? totalTTL / validEntries : 0
    };
  }

  /**
   * Evict least used entries when cache is full
   */
  private evictLeastUsed(): void {
    const entries = Array.from(this.cache.entries());
    
    // Sort by access count and last accessed time
    entries.sort((a, b) => {
      const aScore = a[1].accessCount * 0.7 + (Date.now() - a[1].lastAccessed) * 0.3;
      const bScore = b[1].accessCount * 0.7 + (Date.now() - b[1].lastAccessed) * 0.3;
      return aScore - bScore;
    });

    // Remove 20% of entries
    const toRemove = Math.ceil(entries.length * 0.2);
    for (let i = 0; i < toRemove; i++) {
      this.cache.delete(entries[i][0]);
    }
  }

  /**
   * Clean up expired entries
   */
  private cleanup(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    for (const [key, entry] of Array.from(this.cache.entries())) {
      if (now > entry.expiresAt) {
        keysToDelete.push(key);
      }
    }

    keysToDelete.forEach(key => this.cache.delete(key));
  }

  /**
   * Start automatic cleanup timer
   */
  private startCleanupTimer(): void {
    this.cleanupTimer = setInterval(() => {
      this.cleanup();
    }, this.config.cleanupInterval);
  }

  /**
   * Stop cleanup timer
   */
  destroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }
    this.clear();
  }
}

// Default cache instance
export const analyticsCache = new AnalyticsCache();

// Cache operations for analytics
export const CACHE_OPERATIONS = {
  UNIQUE_VOTES: 'unique_votes',
  POLL_DATA: 'poll_data',
  LOCATION_DATA: 'location_data',
  ACTIVITY_DATA: 'activity_data',
  MARKERS: 'markers',
  GENDER_BREAKDOWN: 'gender_breakdown'
} as const;

// Utility function to get cached data or fetch with caching
export async function getCachedOrFetch<T>(
  operation: string,
  pollNumber: string,
  fetchFunction: () => Promise<T>,
  ttl?: number,
  params?: Record<string, any>
): Promise<T> {
  // Try to get from cache first
  const cached = analyticsCache.get<T>(operation, pollNumber, params);
  if (cached !== null) {
    return cached;
  }

  // Fetch fresh data
  const data = await fetchFunction();
  
  // Cache the result
  analyticsCache.set(operation, pollNumber, data, ttl, params);
  
  return data;
} 