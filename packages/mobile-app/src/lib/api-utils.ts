/**
 * Utility functions for API URL construction
 */

/**
 * Get the base URL for API calls
 * Uses environment variables or constructs from current context
 */
export function getApiBaseUrl(): string {
  // Prefer NEXT_PUBLIC_APP_URL for all environments
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }

  // Fallback to NEXTAUTH_URL if set
  if (process.env.NEXTAUTH_URL) {
    return process.env.NEXTAUTH_URL;
  }

  // On the client, use the current origin
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }

  // Server-side fallback (development)
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

/**
 * Construct a full API URL for a given endpoint
 */
export function getApiUrl(endpoint: string): string {
  const baseUrl = getApiBaseUrl();
  return `${baseUrl}/api${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
}

/**
 * Get the unique votes API URL for a poll
 */
export function getUniqueVotesApiUrl(pollNumber: string, date: string, showLocationFilter: boolean = false): string {
  const params = new URLSearchParams({
    date,
    ...(showLocationFilter && { showLocationFilter: 'true' })
  });
  
  return getApiUrl(`/polls/${pollNumber}/unique-votes?${params}`);
} 