// KeyDate type not needed - using string for keyDateId

export interface AnalyticsData {
  totalVotes: number;
  uniqueVoters: number;
  optionBreakdown?: Array<{
    optionId: string;
    optionText: string;
    uniqueVotes: number;
    percentage: number;
    color?: string;
  }>;
  genderBreakdown?: Record<string, number>;
  genderByOption?: Record<string, Record<string, number>>;
  ageGroupBreakdown?: Record<string, number>;
  geographicSpread?: Record<string, number>;
  topCountries?: Array<{ country: string; count: number }>;
  totalUniqueVoters?: number;
}

export interface TimeBarMarker {
  date: Date;
  keyDateId?: string;
  analytics?: AnalyticsData;
  isKeyDate?: boolean;
}

export interface VoteDistributionData {
  options: Array<{
    id: string;
    text: string;
    color: string;
    votes: number;
    percentage: number;
  }>;
  totalVotes: number;
  uniqueVoters: number;
  averageVotesPerUser: number;
  pollTitle?: string;
}

/**
 * Transform TimeBar analytics data to VoteDistributionTable format
 */
export function transformTimeBarToVoteDistribution(
  timeBarAnalytics: any,
  pollTitle?: string
): VoteDistributionData | null {
  if (!timeBarAnalytics) {
    return null;
  }
  
  if (!timeBarAnalytics.optionBreakdown) {
    return null;
  }
  
  if (!Array.isArray(timeBarAnalytics.optionBreakdown)) {
    return null;
  }
  
  if (timeBarAnalytics.optionBreakdown.length === 0) {
    return null;
  }

  const options = timeBarAnalytics.optionBreakdown.map((option: any) => ({
    id: option.optionId,
    text: option.optionText,
    color: option.color || '#3B82F6', // Default color if not provided
    votes: option.uniqueVotes || option.votes || 0, // Use uniqueVotes if available, fallback to votes
    percentage: option.percentage || 0
  }));

  const totalVotes = timeBarAnalytics.totalVotesOnDate || timeBarAnalytics.totalVotes || timeBarAnalytics.newVotersOnDate || 0;
  const uniqueVoters = timeBarAnalytics.uniqueVotersOnDate || timeBarAnalytics.uniqueVoters || 0;
  const averageVotesPerUser = timeBarAnalytics.averageVotesPerUser || 
    (uniqueVoters > 0 ? totalVotes / uniqueVoters : 0);
  return {
    options,
    totalVotes,
    uniqueVoters,
    averageVotesPerUser,
    pollTitle
  };
}

/**
 * Extract analytics data from TimeBar markers for a specific date
 */
export function getAnalyticsFromTimeBar(
  markers: TimeBarMarker[],
  targetDate: Date
): AnalyticsData | null {
  // Find the marker that matches the target date
  const targetDateStr = targetDate.toISOString().split('T')[0];
  
  const marker = markers.find(marker => {
    const markerDateStr = marker.date.toISOString().split('T')[0];
    return markerDateStr === targetDateStr;
  });

  if (marker?.analytics) {
    return marker.analytics;
  }

  // If no exact match, find the closest marker before the target date
  const sortedMarkers = markers
    .filter(marker => marker.date <= targetDate && marker.analytics)
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  if (sortedMarkers.length > 0) {
    return sortedMarkers[0].analytics!;
  }
  return null;
}

/**
 * Extract all available analytics data from TimeBar markers
 */
export function getAllAnalyticsFromTimeBar(markers: TimeBarMarker[]): Record<string, AnalyticsData> {
  const analyticsMap: Record<string, AnalyticsData> = {};
  
  markers.forEach(marker => {
    if (marker.analytics) {
      const dateStr = marker.date.toISOString().split('T')[0];
      analyticsMap[dateStr] = marker.analytics;
    }
  });

  return analyticsMap;
}

/**
 * Check if we have analytics data for a specific date in TimeBar markers
 */
export function hasAnalyticsInTimeBar(markers: TimeBarMarker[], targetDate: Date): boolean {
  const targetDateStr = targetDate.toISOString().split('T')[0];
  
  return markers.some(marker => {
    const markerDateStr = marker.date.toISOString().split('T')[0];
    return markerDateStr === targetDateStr && marker.analytics;
  });
}

/**
 * Get missing dates that need API calls
 */
export function getMissingAnalyticsDates(
  markers: TimeBarMarker[],
  requestedDates: Date[]
): Date[] {
  return requestedDates.filter(date => !hasAnalyticsInTimeBar(markers, date));
} 