import { AnalyticsIndexer } from './analytics-indexer';

/**
 * Integrate analytics indexing with vote creation
 * This should be called after a vote is successfully created
 */
export async function indexVoteForAnalytics(voteId: string, pollNumber: string): Promise<void> {
  try {
    console.log(`🔍 VoteAnalyticsIntegration: Indexing vote ${voteId} for analytics`);
    
    // Index the vote for real-time analytics
    await AnalyticsIndexer.indexVote(voteId, pollNumber);
    
    console.log(`✅ VoteAnalyticsIntegration: Successfully indexed vote ${voteId}`);
  } catch (error) {
    console.error(`❌ VoteAnalyticsIntegration: Error indexing vote ${voteId}:`, error);
    // Don't throw error to avoid breaking vote creation
  }
}

/**
 * Batch process analytics for all polls
 * This should be called by cron jobs
 */
export async function batchProcessAnalytics(): Promise<void> {
  try {
    console.log('🔄 VoteAnalyticsIntegration: Starting batch analytics processing');
    
    await AnalyticsIndexer.batchProcessAllPolls();
    
    console.log('✅ VoteAnalyticsIntegration: Completed batch analytics processing');
  } catch (error) {
    console.error('❌ VoteAnalyticsIntegration: Error in batch processing:', error);
    throw error; // Re-throw for cron job error handling
  }
}

/**
 * Recalculate analytics for a specific poll
 * This can be called manually or for specific polls
 */
export async function recalculatePollAnalytics(pollNumber: string): Promise<void> {
  try {
    console.log(`🔄 VoteAnalyticsIntegration: Recalculating analytics for poll ${pollNumber}`);
    
    await AnalyticsIndexer.recalculatePollAnalytics(pollNumber);
    
    console.log(`✅ VoteAnalyticsIntegration: Completed recalculation for poll ${pollNumber}`);
  } catch (error) {
    console.error(`❌ VoteAnalyticsIntegration: Error recalculating poll ${pollNumber}:`, error);
    throw error;
  }
} 