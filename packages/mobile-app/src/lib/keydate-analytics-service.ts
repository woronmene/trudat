import prisma from '@/lib/prisma';
import { AnalyticsCacheService, CacheKey } from './analytics-cache-service';

export interface KeyDateAnalytics {
  pollNumber: string;
  keyDate: string; // YYYY-MM-DD format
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
  fromCache: boolean;
}

export class KeyDateAnalyticsService {
  /**
   * Get analytics for a specific KeyDate (YYYY-MM-DD format)
   */
  static async getKeyDateAnalytics(
    pollNumber: string,
    keyDate: string,
    locationFilter?: string,
    filterMode: 'include' | 'exclude' = 'include'
  ): Promise<KeyDateAnalytics> {
    console.log('🔍 KeyDateAnalytics: Getting analytics for', { pollNumber, keyDate, locationFilter, filterMode });
    
    const targetDate = new Date(keyDate);
    
    // Create cache key
    const cacheKey: CacheKey = {
      pollNumber,
      locationFilter,
      filterMode,
      targetDate
    };
    
    // Get analytics from cache or calculate
    const analytics = await AnalyticsCacheService.getAnalytics(cacheKey);
    
    return {
      pollNumber: analytics.pollNumber,
      keyDate,
      totalVotes: analytics.totalVotes,
      totalUniqueVotes: analytics.totalUniqueVotes,
      sentimentChanges: analytics.sentimentChanges,
      options: analytics.options,
      ageBreakdown: analytics.ageBreakdown,
      genderBreakdown: analytics.genderBreakdown,
      locationFilter: analytics.locationFilter,
      filterMode: analytics.filterMode,
      fromCache: analytics.fromCache
    };
  }
  
  /**
   * Get analytics for multiple KeyDates
   */
  static async getMultipleKeyDateAnalytics(
    pollNumber: string,
    keyDates: string[],
    locationFilter?: string,
    filterMode: 'include' | 'exclude' = 'include'
  ): Promise<KeyDateAnalytics[]> {
    console.log('🔍 KeyDateAnalytics: Getting analytics for', keyDates.length, 'KeyDates');
    
    const results = await Promise.all(
      keyDates.map(keyDate => 
        this.getKeyDateAnalytics(pollNumber, keyDate, locationFilter, filterMode)
      )
    );
    
    return results;
  }
  
  /**
   * Get available KeyDates for a poll
   */
  static async getAvailableKeyDates(pollNumber: string): Promise<string[]> {
    console.log('🔍 KeyDateAnalytics: Getting available KeyDates for', pollNumber);
    
    try {
      // Get the poll first
      const poll = await prisma.poll.findUnique({
        where: { userPollNumber: pollNumber },
        select: { id: true }
      });
      
      if (!poll) {
        throw new Error('Poll not found');
      }
      
      // Get all unique dates where votes exist
      const voteDates = await prisma.vote.findMany({
        where: { pollId: poll.id },
        select: { createdAt: true },
        distinct: ['createdAt']
      });
      
      // Extract unique dates in YYYY-MM-DD format
      const keyDates = [...new Set(
        voteDates.map(vote => vote.createdAt.toISOString().split('T')[0])
      )].sort();
      
      console.log('✅ KeyDateAnalytics: Found', keyDates.length, 'KeyDates');
      return keyDates;
      
    } catch (error) {
      console.error('❌ KeyDateAnalytics: Error getting KeyDates:', error);
      return [];
    }
  }
  
  /**
   * Pre-cache analytics for all KeyDates of a poll
   */
  static async preCacheAllKeyDates(
    pollNumber: string,
    locationFilter?: string,
    filterMode: 'include' | 'exclude' = 'include'
  ): Promise<void> {
    console.log('🔥 KeyDateAnalytics: Pre-caching all KeyDates for', pollNumber);
    
    try {
      const keyDates = await this.getAvailableKeyDates(pollNumber);
      
      if (keyDates.length === 0) {
        console.log('⚠️ KeyDateAnalytics: No KeyDates found for', pollNumber);
        return;
      }
      
      console.log('🔄 KeyDateAnalytics: Pre-caching', keyDates.length, 'KeyDates');
      
      // Cache in batches to avoid overwhelming the system
      const batchSize = 5;
      for (let i = 0; i < keyDates.length; i += batchSize) {
        const batch = keyDates.slice(i, i + batchSize);
        
        await Promise.all(
          batch.map(keyDate => 
            this.getKeyDateAnalytics(pollNumber, keyDate, locationFilter, filterMode)
          )
        );
        
        console.log(`✅ KeyDateAnalytics: Cached batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(keyDates.length/batchSize)}`);
        
        // Small delay between batches
        if (i + batchSize < keyDates.length) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }
      
      console.log('🎉 KeyDateAnalytics: Pre-caching complete for', pollNumber);
      
    } catch (error) {
      console.error('❌ KeyDateAnalytics: Error pre-caching KeyDates:', error);
    }
  }
  
  /**
   * Get KeyDate analytics summary
   */
  static async getKeyDateSummary(
    pollNumber: string,
    startDate: string,
    endDate: string,
    locationFilter?: string,
    filterMode: 'include' | 'exclude' = 'include'
  ): Promise<{
    totalVotes: number;
    totalUniqueVotes: number;
    averageVotesPerDay: number;
    peakDay: { date: string; votes: number };
    trend: 'increasing' | 'decreasing' | 'stable';
    keyDates: string[];
  }> {
    console.log('📊 KeyDateAnalytics: Getting summary for', { pollNumber, startDate, endDate });
    
    try {
      // Get all KeyDates in the range
      const allKeyDates = await this.getAvailableKeyDates(pollNumber);
      const keyDates = allKeyDates.filter(date => date >= startDate && date <= endDate);
      
      if (keyDates.length === 0) {
        return {
          totalVotes: 0,
          totalUniqueVotes: 0,
          averageVotesPerDay: 0,
          peakDay: { date: startDate, votes: 0 },
          trend: 'stable',
          keyDates: []
        };
      }
      
      // Get analytics for each KeyDate
      const analytics = await this.getMultipleKeyDateAnalytics(
        pollNumber, 
        keyDates, 
        locationFilter, 
        filterMode
      );
      
      // Calculate summary
      const totalVotes = analytics.reduce((sum, a) => sum + a.totalVotes, 0);
      const totalUniqueVotes = analytics.reduce((sum, a) => sum + a.totalUniqueVotes, 0);
      const averageVotesPerDay = totalVotes / keyDates.length;
      
      // Find peak day
      const peakDay = analytics.reduce((peak, current) => 
        current.totalVotes > peak.votes ? { date: current.keyDate, votes: current.totalVotes } : peak,
        { date: keyDates[0], votes: 0 }
      );
      
      // Determine trend (simple: compare first half vs second half)
      const midPoint = Math.floor(analytics.length / 2);
      const firstHalf = analytics.slice(0, midPoint);
      const secondHalf = analytics.slice(midPoint);
      
      const firstHalfAvg = firstHalf.reduce((sum, a) => sum + a.totalVotes, 0) / firstHalf.length;
      const secondHalfAvg = secondHalf.reduce((sum, a) => sum + a.totalVotes, 0) / secondHalf.length;
      
      let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
      if (secondHalfAvg > firstHalfAvg * 1.1) trend = 'increasing';
      else if (secondHalfAvg < firstHalfAvg * 0.9) trend = 'decreasing';
      
      return {
        totalVotes,
        totalUniqueVotes,
        averageVotesPerDay: Math.round(averageVotesPerDay),
        peakDay,
        trend,
        keyDates
      };
      
    } catch (error) {
      console.error('❌ KeyDateAnalytics: Error getting summary:', error);
      throw error;
    }
  }
  
  /**
   * Get KeyDate analytics with cache status
   */
  static async getKeyDateAnalyticsWithCacheStatus(
    pollNumber: string,
    keyDate: string,
    locationFilter?: string,
    filterMode: 'include' | 'exclude' = 'include'
  ): Promise<KeyDateAnalytics & { cacheStatus: 'hit' | 'miss' | 'warming' }> {
    const startTime = Date.now();
    
    const analytics = await this.getKeyDateAnalytics(pollNumber, keyDate, locationFilter, filterMode);
    const responseTime = Date.now() - startTime;
    
    let cacheStatus: 'hit' | 'miss' | 'warming' = 'miss';
    if (analytics.fromCache) {
      cacheStatus = responseTime < 50 ? 'hit' : 'warming';
    }
    
    return {
      ...analytics,
      cacheStatus
    };
  }
} 