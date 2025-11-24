import prisma from '@/lib/prisma';
import { AnalyticsCacheService, CacheKey } from './analytics-cache-service';
import { LocationService } from './location-service';

export interface VoteClassification {
  pollNumber: string;
  voteId: string;
  userId: string;
  optionId: string;
  location?: string;
  ageGroup?: string;
  gender?: string;
  timestamp: Date;
  keyDate: string; // YYYY-MM-DD format
}

export class LiveVoteClassifier {
  /**
   * Classify a new vote and update cache in real-time
   */
  static async classifyVote(voteData: {
    pollId: string;
    voteId: string;
    userId: string;
    optionId: string;
    location?: string;
    timestamp: Date;
  }): Promise<void> {
    try {
      console.log('🔍 LiveVoteClassifier: Processing new vote:', voteData.voteId);
      
      // Get poll number
      const poll = await prisma.poll.findUnique({
        where: { id: voteData.pollId },
        select: { secureHash: true }
      });
      
      if (!poll) {
        console.error('❌ LiveVoteClassifier: Poll not found:', voteData.pollId);
        return;
      }
      
      // Get user demographics
      const user = await prisma.user.findUnique({
        where: { id: voteData.userId },
        select: { dateOfBirth: true, gender: true }
      });
      
      // Calculate age group
      const ageGroup = user?.dateOfBirth ? this.calculateAgeGroup(user.dateOfBirth) : undefined;
      
      // Get location from VoteLocation table
      const location = await LocationService.getLocationString(voteData.voteId);
      
      // Get key date (YYYY-MM-DD format)
      const keyDate = voteData.timestamp.toISOString().split('T')[0];
      
      const classification: VoteClassification = {
        pollNumber: poll.secureHash,
        voteId: voteData.voteId,
        userId: voteData.userId,
        optionId: voteData.optionId,
        location: location || voteData.location,
        ageGroup,
        gender: user?.gender,
        timestamp: voteData.timestamp,
        keyDate
      };
      
      console.log('📊 LiveVoteClassifier: Vote classified:', {
        pollNumber: classification.pollNumber,
        keyDate: classification.keyDate,
        location: classification.location,
        ageGroup: classification.ageGroup,
        gender: classification.gender
      });
      
      // Update cache for this specific date and location combinations
      await this.updateCacheForVote(classification);
      
    } catch (error) {
      console.error('❌ LiveVoteClassifier: Error classifying vote:', error);
    }
  }
  
  /**
   * Calculate age group from date of birth
   */
  private static calculateAgeGroup(dateOfBirth: Date): string {
    const currentYear = new Date().getFullYear();
    const birthYear = new Date(dateOfBirth).getFullYear();
    const age = currentYear - birthYear;
    
    if (age >= 18 && age <= 24) return '18-24';
    if (age >= 25 && age <= 34) return '25-34';
    if (age >= 35 && age <= 44) return '35-44';
    if (age >= 45 && age <= 54) return '45-54';
    if (age >= 55 && age <= 64) return '55-64';
    if (age >= 65) return '65+';
    
    return 'Unknown';
  }
  
  /**
   * Update cache for all relevant combinations for this vote
   */
  private static async updateCacheForVote(classification: VoteClassification): Promise<void> {
    const { pollNumber, keyDate, location } = classification;
    const targetDate = new Date(keyDate);
    
    // Cache combinations to update
    const cacheKeys: CacheKey[] = [
      // Global data (no location filter)
      {
        pollNumber,
        targetDate,
        filterMode: 'include'
      }
    ];
    
    // Add location-specific cache keys if location exists
    if (location) {
      cacheKeys.push(
        // Include this location
        {
          pollNumber,
          locationFilter: location,
          targetDate,
          filterMode: 'include'
        },
        // Exclude this location (for other countries)
        {
          pollNumber,
          locationFilter: location,
          targetDate,
          filterMode: 'exclude'
        }
      );
    }
    
    console.log('🔄 LiveVoteClassifier: Updating cache for', cacheKeys.length, 'combinations');
    
    // Update each cache combination in background
    for (const cacheKey of cacheKeys) {
      try {
        // Force recalculation and cache update
        await AnalyticsCacheService.getAnalytics(cacheKey);
        console.log('✅ LiveVoteClassifier: Updated cache for', cacheKey);
      } catch (error) {
        console.error('❌ LiveVoteClassifier: Failed to update cache for', cacheKey, error);
      }
    }
  }
  
  /**
   * Batch classify multiple votes (for bulk operations)
   */
  static async batchClassifyVotes(votes: Array<{
    pollId: string;
    voteId: string;
    userId: string;
    optionId: string;
    location?: string;
    timestamp: Date;
  }>): Promise<void> {
    console.log('🔄 LiveVoteClassifier: Batch processing', votes.length, 'votes');
    
    // Process votes in batches to avoid overwhelming the system
    const batchSize = 10;
    for (let i = 0; i < votes.length; i += batchSize) {
      const batch = votes.slice(i, i + batchSize);
      
      await Promise.all(
        batch.map(vote => this.classifyVote(vote))
      );
      
      // Small delay between batches
      if (i + batchSize < votes.length) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    console.log('✅ LiveVoteClassifier: Batch processing complete');
  }
  
  /**
   * Get classification statistics
   */
  static async getClassificationStats(): Promise<{
    totalClassified: number;
    todayClassified: number;
    byLocation: Record<string, number>;
    byAgeGroup: Record<string, number>;
    byGender: Record<string, number>;
  }> {
    const today = new Date().toISOString().split('T')[0];
    
    // This would typically query a classification log table
    // For now, we'll return mock data
    return {
      totalClassified: 0,
      todayClassified: 0,
      byLocation: {},
      byAgeGroup: {},
      byGender: {}
    };
  }
} 