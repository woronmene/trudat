import { format } from 'date-fns';

export interface TimeBarMarker {
  id: string;
  date: Date;
  eventType: string;
  eventTitle: string;
  priority: number;
  mkAnalytics?: string | {
    X: number; // unique votes (cumulative from poll creation)
    Y: number; // total votes (cumulative from poll creation)
    Z: number; // sentiment changes (Y - X)
    V: number; // volatility percentage (Z/X * 100)
  };
  filterInfo?: string;
  isLive?: boolean;
  tooltip: string;
}

export interface UniqueVotesData {
  pollId: string;
  pollNumber: string;
  title: string;
  targetDate: string;
  totalUniqueVotes: number;
  options: {
    id: string;
    text: string;
    color: string;
    votes: number;
    percentage: number;
  }[];
  uniqueVotes: any[];
}

/**
 * Extract precalculated analytics data from TimeBar markers
 * @param markers Array of TimeBar markers
 * @param targetDate The date to find data for
 * @param selectedMarkerIndex Optional specific marker index
 * @param poll Poll data for fallback
 * @returns UniqueVotesData if found, null otherwise
 */
export function extractAnalyticsFromMarkers(
  markers: TimeBarMarker[],
  targetDate: Date,
  selectedMarkerIndex?: number,
  poll?: any
): UniqueVotesData | null {
  console.log('🔍 extractAnalyticsFromMarkers called with:', {
    markersCount: markers.length,
    targetDate: targetDate.toISOString(),
    selectedMarkerIndex,
    hasPoll: !!poll
  });

  // If we have a specific marker index, use that
  if (selectedMarkerIndex !== undefined && selectedMarkerIndex >= 0 && selectedMarkerIndex < markers.length) {
    const marker = markers[selectedMarkerIndex];
    if (marker.mkAnalytics) {
      const parsedAnalytics = parseMkAnalytics(marker.mkAnalytics);
      if (parsedAnalytics) {
        return createUniqueVotesDataFromMkAnalytics(parsedAnalytics, targetDate, poll);
      }
    } else {
    }
  }

  // Otherwise, find matching marker by date
  const matchingMarker = markers.find(marker => {
    const markerDate = new Date(marker.date);
    const targetDateOnly = targetDate.toISOString().split('T')[0];
    const markerDateOnly = markerDate.toISOString().split('T')[0];
    return markerDateOnly === targetDateOnly;
  });
  if (matchingMarker?.mkAnalytics) {
    const parsedAnalytics = parseMkAnalytics(matchingMarker.mkAnalytics);
    if (parsedAnalytics) {
      return createUniqueVotesDataFromMkAnalytics(parsedAnalytics, targetDate, poll);
    }
  }
  return null;
}

/**
 * Parse mkAnalytics from string or object format
 */
function parseMkAnalytics(mkAnalytics: string | any): { X: number; Y: number; Z: number; V: number } | null {
  try {
    if (typeof mkAnalytics === 'string') {
      const parsed = JSON.parse(mkAnalytics);
      return parsed;
    } else if (typeof mkAnalytics === 'object' && mkAnalytics !== null) {
      return mkAnalytics;
    }
    return null;
  } catch (error) {
    console.error('Error parsing mkAnalytics:', error);
    return null;
  }
}

/**
 * Create UniqueVotesData from mkAnalytics
 * 
 * Fundamental Principle: "Poll Created" marker represents the absolute baseline with zero votes.
 * All other markers reference this zero baseline for cumulative measurements.
 */
function createUniqueVotesDataFromMkAnalytics(
  mkAnalytics: { X: number; Y: number; Z: number; V: number },
  targetDate: Date,
  poll?: any
): UniqueVotesData {
  if (!mkAnalytics || !poll) {
    throw new Error('MkAnalytics and poll data are required');
  }

  // Check if this is a "Poll Created" marker (all analytics values are 0)
  // This represents the absolute baseline - the moment when the poll was created with zero votes
  const isPollCreated = mkAnalytics.X === 0 && mkAnalytics.Y === 0 && mkAnalytics.Z === 0 && mkAnalytics.V === 0;

  return {
    pollId: poll.id,
    pollNumber: poll.secureHash || poll.pollNumber,
    title: poll.title,
    targetDate: targetDate.toISOString(),
    totalUniqueVotes: mkAnalytics.X,
    options: poll.options.map((option: any) => {
      // For "Poll Created" markers, all votes must be 0 (absolute baseline)
      if (isPollCreated) {
        return {
          id: option.id,
          text: option.text,
          color: option.color || '#4F46E5',
          votes: 0, // Always 0 for Poll Created - represents the zero baseline
          percentage: 0 // Always 0 for Poll Created - represents the zero baseline
        };
      }
      
      // For other markers, use the actual poll option vote counts
      // These represent the current state of the poll
      const actualVotes = option.votes || 0;
      const totalVotes = poll.options.reduce((sum: number, opt: any) => sum + (opt.votes || 0), 0);
      const percentage = totalVotes > 0 ? Math.round((actualVotes / totalVotes) * 100) : 0;
      
      return {
        id: option.id,
        text: option.text,
        color: option.color || '#4F46E5',
        votes: actualVotes,
        percentage: percentage
      };
    }),
    uniqueVotes: []
  };
}

/**
 * Check if a marker has analytics data
 */
export function hasAnalyticsData(marker: TimeBarMarker): boolean {
  return !!marker.mkAnalytics;
}

/**
 * Get the best matching marker for a given date
 */
export function getBestMatchingMarker(
  markers: TimeBarMarker[],
  targetDate: Date,
  selectedMarkerIndex?: number
): TimeBarMarker | null {
  // If we have a specific marker index, use that
  if (selectedMarkerIndex !== undefined && selectedMarkerIndex >= 0 && selectedMarkerIndex < markers.length) {
    return markers[selectedMarkerIndex];
  }

  // Otherwise, find matching marker by date
  return markers.find(marker => {
    const markerDate = new Date(marker.date);
    const targetDateOnly = targetDate.toISOString().split('T')[0];
    const markerDateOnly = markerDate.toISOString().split('T')[0];
    return markerDateOnly === targetDateOnly;
  }) || null;
} 

/**
 * TimeBar Analytics Utilities for New System
 * Handles calculations for TimeBar tooltips and analytics display
 */

export interface MkAnalytics {
  X: number; // unique votes (cumulative from poll creation)
  Y: number; // total votes (cumulative from poll creation)
  Z: number; // sentiment changes (Y - X)
  V: number; // volatility percentage (Z/X * 100)
}

/**
 * Calculate mkAnalytics metrics for TimeBar tooltips
 * @param mkAnalytics - Analytics data from new KeyDate system
 * @returns MkAnalytics object with calculated values
 */
export function calculateMkAnalytics(mkAnalytics: MkAnalytics): MkAnalytics {
  return mkAnalytics;
}

/**
 * Format tooltip text using the new system
 * @param eventTitle - Title of the event
 * @param date - Formatted date string
 * @param mkAnalytics - MkAnalytics object
 * @returns Formatted tooltip string
 */
export function formatTooltip(eventTitle: string, date: string, mkAnalytics?: MkAnalytics): string {
  const line1 = `${eventTitle}: ${date}`;
  
  if (mkAnalytics) {
    const line2 = `${mkAnalytics.X} unique votes, ${mkAnalytics.Y} total votes`;
    const line3 = `${mkAnalytics.Z} sentiment changes, ${mkAnalytics.V.toFixed(1)}% volatility`;
    return `${line1}\n${line2}\n${line3}`;
  }
  
  return line1;
} 