/**
 * Shared TimeBar Analytics Utilities
 * Handles calculations for TimeBar tooltips and analytics display
 * Used by both web and mobile applications
 */

export interface TB1Metrics {
  X: number; // Total unique votes (on that date)
  Y: number; // Total sentiment changes since poll creation (on that date)
  Z: number; // Total votes (including sentiment changes) since poll creation (on that date)
  V: number; // Volatility percentage (Z/X * 100%)
}

export interface TimeBarAnalytics {
  newVotersOnDate?: number;
  sentimentChangesCount?: number; // Simple count for TB1
  uniqueVotersOnDate?: number;
  volatilityPercentage?: number;
  totalVotesOnDate?: number;
}

/**
 * Calculate TB1 metrics for TimeBar tooltips
 * @param analytics - Analytics data from KeyDate
 * @returns TB1Metrics object with calculated values
 */
export function calculateTB1Metrics(analytics: TimeBarAnalytics): TB1Metrics {
  // X = total unique votes (on that date)
  const X = analytics.uniqueVotersOnDate || 0;
  
  // Z = total votes (including sentiment changes) since poll creation (on that date)
  const Z = analytics.totalVotesOnDate || analytics.newVotersOnDate || 0;
  
  // Y = total sentiment changes since poll creation (on that date)
  // Use stored count if available and not null/undefined, otherwise calculate
  const Y = (analytics.sentimentChangesCount !== null && analytics.sentimentChangesCount !== undefined) 
    ? analytics.sentimentChangesCount 
    : (Z - X);
  
  // V = volatility percentage (Z/X * 100%)
  const V = X > 0 ? ((Z / X) * 100) : 0;
  
  return { X, Y, Z, V };
}

/**
 * Format TB1 tooltip text
 * @param eventType - Type of event (e.g., "Vote Surge", "Poll Created")
 * @param date - Formatted date string
 * @param metrics - TB1 metrics
 * @returns Formatted 3-line tooltip text
 */
export function formatTB1Tooltip(eventType: string, date: string, metrics: TB1Metrics): string {
  const line1 = `${eventType} - ${date}`;
  const line2 = `${metrics.X} unique voters, ${metrics.Y} sentiment changes`;
  const line3 = `${metrics.Z} total votes, ${metrics.V.toFixed(1)}% volatility`;
  
  return `${line1}\n${line2}\n${line3}`;
}

/**
 * Extract event type from key date description
 * @param description - Key date description
 * @returns Event type string
 */
export function extractEventType(description: string): string {
  if (description?.includes('Poll created')) {
    return 'Poll Created';
  } else if (description?.includes('Today')) {
    return 'Today';
  } else if (description?.includes('milestone')) {
    return 'Vote Surge';
  } else {
    // Extract event type from description
    const eventType = description?.split(' ')[0] || 'Key Date';
    return eventType;
  }
}

/**
 * Get fallback tooltip when no analytics data is available
 * @param eventType - Type of event
 * @param date - Formatted date string
 * @returns Fallback tooltip text
 */
export function getFallbackTooltip(eventType: string, date: string): string {
  const line1 = `${eventType} - ${date}`;
  const line2 = 'No analytics data';
  const line3 = 'available for this date';
  
  return `${line1}\n${line2}\n${line3}`;
} 