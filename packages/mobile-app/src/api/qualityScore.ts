import { API_BASE_URL } from '../config';
import { Poll } from '../types/poll';

export async function getQualityScore(pollId: string): Promise<{
  score: number;
  breakdown: {
    voteStars: number;
    commentStar: number;
    highEngagementStar: number;
    likeRatioStar: number;
  };
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/polls/${pollId}`);

    if (!response.ok) {
      throw new Error('Failed to fetch poll');
    }

    const poll = await response.json();
    
    // Use the stored quality score from the database
    const score = poll.qualityScore || 0;

    // For now, return a simple breakdown since we're using stored scores
    // In the future, this could be enhanced to store breakdown data as well
    return {
      score,
      breakdown: {
        voteStars: Math.min(Math.floor(score / 2), 2),
        commentStar: score >= 3 ? 1 : 0,
        highEngagementStar: score >= 4 ? 1 : 0,
        likeRatioStar: score >= 5 ? 1 : 0,
      },
    };
  } catch (error) {
    console.error('Error fetching quality score:', error);
    throw error;
  }
}

export async function getQualityScoreBreakdown(pollId: string): Promise<{
  voteStars: number;
  commentStar: number;
  highEngagementStar: number;
  likeRatioStar: number;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/polls/${pollId}`);

    if (!response.ok) {
      throw new Error('Failed to fetch poll');
    }

    const poll = await response.json();
    
    // Use the stored quality score from the database
    const score = poll.qualityScore || 0;

    // Return breakdown based on stored score
    return {
      voteStars: Math.min(Math.floor(score / 2), 2),
      commentStar: score >= 3 ? 1 : 0,
      highEngagementStar: score >= 4 ? 1 : 0,
      likeRatioStar: score >= 5 ? 1 : 0,
    };
  } catch (error) {
    console.error('Error fetching quality score breakdown:', error);
    throw error;
  }
}

export const check3x3StarPlay = async (userId: string): Promise<{
  isQualified: boolean;
  qualifiedPolls: Poll[];
}> => {
  const response = await fetch(`${API_BASE_URL}/api/users/${userId}/3x3-star-play`);
  if (!response.ok) {
    throw new Error('Failed to check 3x3StarPlay qualification');
  }
  return response.json();
}; 