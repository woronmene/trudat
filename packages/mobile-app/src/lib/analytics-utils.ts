import { KeyDate } from '@/types/keyDate';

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
  console.log('Transforming TimeBar analytics:', timeBarAnalytics);
  
  if (!timeBarAnalytics) {
    console.log('No timeBarAnalytics provided');
    return null;
  }
  
  if (!timeBarAnalytics.optionBreakdown) {
    console.log('No optionBreakdown in timeBarAnalytics:', timeBarAnalytics);
    return null;
  }
  
  if (!Array.isArray(timeBarAnalytics.optionBreakdown)) {
    console.log('optionBreakdown is not an array:', timeBarAnalytics.optionBreakdown);
    return null;
  }
  
  if (timeBarAnalytics.optionBreakdown.length === 0) {
    console.log('optionBreakdown array is empty');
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

  console.log('Transformed options:', options);
  console.log('Total votes:', totalVotes, 'Unique voters:', uniqueVoters);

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
    console.log('Using precalculated analytics from TimeBar for date:', targetDateStr);
    return marker.analytics;
  }

  // If no exact match, find the closest marker before the target date
  const sortedMarkers = markers
    .filter(marker => marker.date <= targetDate && marker.analytics)
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  if (sortedMarkers.length > 0) {
    console.log('Using closest precalculated analytics from TimeBar for date:', targetDateStr);
    return sortedMarkers[0].analytics!;
  }

  console.log('No precalculated analytics found in TimeBar for date:', targetDateStr);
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