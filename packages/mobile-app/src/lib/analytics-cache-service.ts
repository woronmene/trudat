import prisma from '@/lib/prisma';

export interface AnalyticsData {
  pollId: string;
  pollNumber: string;
  title: string;
  targetDate: string;
  totalVotes: number;
  totalUniqueVotes: number;
  sentimentChanges: number;
  options: Array<{
    id: string;
    text: string;
    color: string;
    votes: number;
    percentage: number;
  }>;
  ageBreakdown: Record<string, number>;
  genderBreakdown: Record<string, number>;
  locationFilter?: string;
  filterMode: 'include' | 'exclude';
  date: string;
  fromCache: boolean;
}

export interface CacheKey {
  pollNumber: string;
  locationFilter?: string;
  filterMode: 'include' | 'exclude';
  targetDate: Date;
}

export class AnalyticsCacheService {
  /**
   * Generate a unique cache key for analytics data
   */
  public static generateCacheKey(key: CacheKey): string {
    const dateStr = key.targetDate.toISOString().split('T')[0]; // YYYY-MM-DD
    const locationStr = key.locationFilter || 'global';
    return `${key.pollNumber}-${locationStr}-${key.filterMode}-${dateStr}`;
  }

  /**
   * Get analytics data from cache or calculate and cache it
   */
  static async getAnalytics(key: CacheKey): Promise<AnalyticsData> {
    const cacheKey = this.generateCacheKey(key);
    
    console.log('🔍 AnalyticsCache: Checking cache for key:', cacheKey);
    
    // Try to get from cache first
    const cached = await prisma.analyticsCache.findUnique({
      where: { cacheKey }
    });
    
    if (cached) {
      console.log('✅ AnalyticsCache: Found in cache, updating access stats');
      
      // Update access statistics
      await prisma.analyticsCache.update({
        where: { id: cached.id },
        data: {
          lastAccessed: new Date(),
          accessCount: { increment: 1 }
        }
      });
      
      return {
        pollId: cached.pollNumber, // Using pollNumber as pollId for now
        pollNumber: cached.pollNumber,
        title: '', // We'll get this from the poll data
        targetDate: cached.targetDate.toISOString(),
        totalVotes: cached.totalVotes,
        totalUniqueVotes: cached.totalUniqueVotes,
        sentimentChanges: cached.sentimentChanges,
        options: cached.optionsBreakdown as any,
        ageBreakdown: cached.ageBreakdown as any,
        genderBreakdown: cached.genderBreakdown as any,
        locationFilter: cached.locationFilter || undefined,
        filterMode: cached.filterMode as 'include' | 'exclude',
        date: cached.targetDate.toISOString(),
        fromCache: true
      };
    }
    
    console.log('🔄 AnalyticsCache: Not in cache, calculating...');
    
    // Calculate analytics data
    const analytics = await this.calculateAnalytics(key);
    
    // Cache the result (PERMANENT CACHE)
    await this.cacheAnalytics(cacheKey, key, analytics);
    
    // Trigger progressive caching for related dates
    await this.triggerProgressiveCaching(key);
    
    return {
      ...analytics,
      fromCache: false
    };
  }

  /**
   * Calculate comprehensive analytics data
   */
  private static async calculateAnalytics(key: CacheKey): Promise<AnalyticsData> {
    console.log('🧮 AnalyticsCache: Calculating analytics for:', key);
    
    // Get the poll first
    const poll = await prisma.poll.findUnique({
      where: { userPollNumber: key.pollNumber },
      include: {
        options: {
          include: {
            _count: {
              select: { votes: true }
            }
          }
        }
      }
    });

    if (!poll) {
      throw new Error('Poll not found');
    }

    // Build the where clause for votes
    const whereClause: any = {
      pollId: poll.id,
      createdAt: {
        lte: key.targetDate
      }
    };

    // Add location filtering
    if (key.locationFilter) {
      if (key.filterMode === 'include') {
        whereClause.location = {
          contains: key.locationFilter,
          mode: 'insensitive'
        };
      } else {
        whereClause.location = {
          not: {
            contains: key.locationFilter,
            mode: 'insensitive'
          }
        };
      }
    }

    // Get all votes with user demographics
    const votes = await prisma.vote.findMany({
      where: whereClause,
      include: {
        option: true,
        user: {
          select: {
            id: true,
            dateOfBirth: true,
            gender: true
          }
        }
      }
    });

    console.log('🔍 AnalyticsCache: Found', votes.length, 'votes');

    // Calculate core analytics
    const totalVotes = votes.length;
    const uniqueVoters = new Set(votes.map(v => v.userId)).size;
    const sentimentChanges = totalVotes - uniqueVoters;

    // Calculate option breakdown
    const optionVoteCounts = new Map<string, number>();
    votes.forEach(vote => {
      const optionId = vote.optionId;
      optionVoteCounts.set(optionId, (optionVoteCounts.get(optionId) || 0) + 1);
    });

    const options = poll.options.map(option => {
      const voteCount = optionVoteCounts.get(option.id) || 0;
      const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
      
      return {
        id: option.id,
        text: option.text,
        color: option.color,
        votes: voteCount,
        percentage
      };
    });

    // Calculate age breakdown
    const ageBreakdown = this.calculateAgeBreakdown(votes);
    
    // Calculate gender breakdown
    const genderBreakdown = this.calculateGenderBreakdown(votes);

    return {
      pollId: poll.id,
      pollNumber: key.pollNumber,
      title: poll.title,
      targetDate: key.targetDate.toISOString(),
      totalVotes,
      totalUniqueVotes: uniqueVoters,
      sentimentChanges,
      options,
      ageBreakdown,
      genderBreakdown,
      locationFilter: key.locationFilter,
      filterMode: key.filterMode,
      date: key.targetDate.toISOString(),
      fromCache: false
    };
  }

  /**
   * Calculate age breakdown from votes
   */
  private static calculateAgeBreakdown(votes: any[]): Record<string, number> {
    const ageGroups: Record<string, number> = {
      '18-24': 0,
      '25-34': 0,
      '35-44': 0,
      '45-54': 0,
      '55-64': 0,
      '65+': 0
    };

    const currentYear = new Date().getFullYear();

    votes.forEach(vote => {
      if (vote.user?.dateOfBirth) {
        const birthYear = new Date(vote.user.dateOfBirth).getFullYear();
        const age = currentYear - birthYear;
        
        if (age >= 18 && age <= 24) ageGroups['18-24']++;
        else if (age >= 25 && age <= 34) ageGroups['25-34']++;
        else if (age >= 35 && age <= 44) ageGroups['35-44']++;
        else if (age >= 45 && age <= 54) ageGroups['45-54']++;
        else if (age >= 55 && age <= 64) ageGroups['55-64']++;
        else if (age >= 65) ageGroups['65+']++;
      }
    });

    return ageGroups;
  }

  /**
   * Calculate gender breakdown from votes
   */
  private static calculateGenderBreakdown(votes: any[]): Record<string, number> {
    const genderGroups: Record<string, number> = {
      'Male': 0,
      'Female': 0,
      'Other': 0
    };

    votes.forEach(vote => {
      const gender = vote.user?.gender;
      if (gender) {
        if (genderGroups.hasOwnProperty(gender)) {
          genderGroups[gender]++;
        } else {
          genderGroups['Other']++;
        }
      }
    });

    return genderGroups;
  }

  /**
   * Cache analytics data permanently
   */
  private static async cacheAnalytics(
    cacheKey: string, 
    key: CacheKey, 
    analytics: AnalyticsData,
    isOnDemand: boolean = false,
    isDefault: boolean = true
  ): Promise<void> {
    try {
      await prisma.analyticsCache.create({
        data: {
          cacheKey,
          pollNumber: key.pollNumber,
          locationFilter: key.locationFilter || null,
          filterMode: key.filterMode,
          targetDate: key.targetDate,
          totalVotes: analytics.totalVotes,
          totalUniqueVotes: analytics.totalUniqueVotes,
          sentimentChanges: analytics.sentimentChanges,
          optionsBreakdown: analytics.options,
          ageBreakdown: analytics.ageBreakdown,
          genderBreakdown: analytics.genderBreakdown,
          isOnDemand,
          isDefault
        }
      });
      
      console.log(`💾 AnalyticsCache: Cached analytics for key: ${cacheKey} (${isOnDemand ? 'on-demand' : 'default'})`);
    } catch (error) {
      console.error('❌ AnalyticsCache: Failed to cache analytics:', error);
      // Don't throw - caching failure shouldn't break the request
    }
  }

  /**
   * Trigger progressive caching for related dates
   */
  private static async triggerProgressiveCaching(key: CacheKey): Promise<void> {
    console.log('🚀 AnalyticsCache: Triggering progressive caching...');
    
    // Cache the last 30 days for this filter combination
    const datesToCache = [];
    const today = new Date();
    
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      datesToCache.push(date);
    }
    
    // Cache in background (don't wait for completion)
    this.cacheMultipleDates(key, datesToCache).catch(error => {
      console.error('❌ AnalyticsCache: Progressive caching failed:', error);
    });
  }

  /**
   * Cache multiple dates in background
   */
  private static async cacheMultipleDates(key: CacheKey, dates: Date[]): Promise<void> {
    for (const date of dates) {
      try {
        const dateKey = { ...key, targetDate: date };
        const cacheKey = this.generateCacheKey(dateKey);
        
        // Check if already cached
        const existing = await prisma.analyticsCache.findUnique({
          where: { cacheKey }
        });
        
        if (!existing) {
          console.log('🔄 AnalyticsCache: Pre-caching date:', date.toISOString().split('T')[0]);
          await this.calculateAnalytics(dateKey);
          await this.cacheAnalytics(cacheKey, dateKey, await this.calculateAnalytics(dateKey));
          
          // Small delay to prevent overwhelming the database
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      } catch (error) {
        console.error('❌ AnalyticsCache: Failed to cache date:', date, error);
      }
    }
  }

  /**
   * Get cache statistics
   */
  static async getCacheStats(): Promise<{
    totalCached: number;
    mostAccessed: Array<{ cacheKey: string; accessCount: number }>;
    recentlyAccessed: Array<{ cacheKey: string; lastAccessed: Date }>;
  }> {
    const totalCached = await prisma.analyticsCache.count();
    
    const mostAccessed = await prisma.analyticsCache.findMany({
      orderBy: { accessCount: 'desc' },
      take: 10,
      select: { cacheKey: true, accessCount: true }
    });
    
    const recentlyAccessed = await prisma.analyticsCache.findMany({
      orderBy: { lastAccessed: 'desc' },
      take: 10,
      select: { cacheKey: true, lastAccessed: true }
    });
    
    return {
      totalCached,
      mostAccessed,
      recentlyAccessed
    };
  }

  /**
   * Clean up old cache entries (optional maintenance)
   */
  static async cleanupOldCache(olderThanDays: number = 365): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
    
    const result = await prisma.analyticsCache.deleteMany({
      where: {
        lastAccessed: {
          lt: cutoffDate
        }
      }
    });
    
    console.log(`🧹 AnalyticsCache: Cleaned up ${result.count} old cache entries`);
    return result.count;
  }
} 