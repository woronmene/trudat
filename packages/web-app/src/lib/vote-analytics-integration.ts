import { AnalyticsIndexer } from './analytics-indexer';

/**
 * Integrate analytics indexing with vote creation
 * This should be called after a vote is successfully created
 */
export async function indexVoteForAnalytics(voteId: string, pollNumber: string): Promise<void> {
  try {
    // Index the vote for real-time analytics
    await AnalyticsIndexer.indexVote(voteId, pollNumber);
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
    await AnalyticsIndexer.batchProcessAllPolls();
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
    await AnalyticsIndexer.recalculatePollAnalytics(pollNumber);
  } catch (error) {
    console.error(`❌ VoteAnalyticsIntegration: Error recalculating poll ${pollNumber}:`, error);
    throw error;
  }
} 