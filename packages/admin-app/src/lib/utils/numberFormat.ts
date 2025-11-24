/**
 * Utility functions for consistent number formatting across the application
 */

/**
 * Format a number with proper decimal places (2 decimal places for percentages/ratios)
 * @param value - The number to format
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted number string
 */
export function formatNumber(value: number, decimals: number = 2): string {
  if (typeof value !== 'number' || isNaN(value)) {
    return '0';
  }
  
  // For whole numbers, don't show decimal places
  if (Number.isInteger(value)) {
    return value.toLocaleString();
  }
  
  // For decimal numbers, show specified decimal places
  return value.toFixed(decimals);
}

/**
 * Format a percentage with 2 decimal places
 * @param value - The percentage value (0-100)
 * @returns Formatted percentage string
 */
export function formatPercentage(value: number): string {
  return formatNumber(value, 2) + '%';
}

/**
 * Format a vote count with proper thousands separators
 * @param value - The vote count
 * @returns Formatted vote count string
 */
export function formatVoteCount(value: number): string {
  if (typeof value !== 'number' || isNaN(value)) {
    return '0';
  }
  
  // For whole numbers, use locale string for thousands separators
  if (Number.isInteger(value)) {
    return value.toLocaleString();
  }
  
  // For decimal numbers, format with 2 decimal places
  return formatNumber(value, 2);
}

/**
 * Format volatility with 2 decimal places
 * @param value - The volatility value
 * @returns Formatted volatility string
 */
export function formatVolatility(value: number): string {
  return formatNumber(value, 2);
} 