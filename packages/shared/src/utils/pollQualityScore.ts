import { PollWithStats } from '../types/poll';


/**
 * Calculates the quality score (0-5 stars) for a poll based on various engagement metrics
 * @param poll The poll with its statistics
 * @returns A number between 0 and 5 representing the poll's quality score
 */
export function calculatePollQualityScore(poll: PollWithStats): number {
  // Vote-based stars (0-2 stars)
  let voteStars = 0;
  if (poll._count.votes >= 100000) {
    voteStars = 2;
  } else if (poll._count.votes >= 10000) {
    voteStars = 1;
  }

  // Comment-based star (0-1 star)
  const commentStar = poll._count.comments >= 999 ? 1 : 0;

  // High engagement star (0-1 star) for polls with 999+ comments within 48 hours
  const highEngagementStar = poll._count.comments >= 999 && 
    (new Date().getTime() - new Date(poll.createdAt).getTime()) <= 48 * 60 * 60 * 1000 ? 1 : 0;

  // Like/Dislike ratio star (0-1 star)
  const totalReactions = (poll._count.likes || 0) + (poll._count.dislikes || 0);
  const likeRatio = totalReactions > 0 ? (poll._count.likes || 0) / totalReactions : 0;
  const likeDislikeStar = likeRatio >= 0.7 && totalReactions >= 100 ? 1 : 0;

  // Total score (0-5 stars)
  return voteStars + commentStar + highEngagementStar + likeDislikeStar;
}

/**
 * Returns a description of how the quality score was calculated
 * @param poll The poll with its statistics
 * @returns An object containing the breakdown of the quality score
 */
export function getQualityScoreBreakdown(poll: PollWithStats) {
  const voteStars = poll._count.votes >= 100000 ? 2 :
                   poll._count.votes >= 10000 ? 1 : 0;
                   
  const commentStar = poll._count.comments >= 999 ? 1 : 0;
  
  const highEngagementStar = poll._count.comments >= 999 && 
    (new Date().getTime() - new Date(poll.createdAt).getTime()) <= 48 * 60 * 60 * 1000 ? 1 : 0;

  const totalReactions = (poll._count.likes || 0) + (poll._count.dislikes || 0);
  const likeRatio = totalReactions > 0 ? (poll._count.likes || 0) / totalReactions : 0;
  const likeDislikeStar = likeRatio >= 0.7 && totalReactions >= 100 ? 1 : 0;

  return {
    total: voteStars + commentStar + highEngagementStar + likeDislikeStar,
    breakdown: {
      voteStars,
      commentStar,
      highEngagementStar,
      likeDislikeStar,
      voteCount: poll._count.votes,
      commentCount: poll._count.comments,
      likeCount: poll._count.likes || 0,
      dislikeCount: poll._count.dislikes || 0,
      likeRatio,
      isHighEngagement: highEngagementStar === 1
    }
  };
} 