/**
 * Safe fetch utility functions to prevent "Cannot read properties of undefined (reading 'data')" errors
 */

interface SafeFetchResponse<T> {
  data?: T;
  error?: string;
  status?: number;
}

/**
 * Safely fetch data from an API endpoint with proper error handling
 */
export async function safeFetch<T>(
  url: string,
  options: RequestInit = {}
): Promise<SafeFetchResponse<T>> {
  try {
    // Validate URL
    if (!url || typeof url !== 'string') {
      return { error: 'Invalid URL provided' };
    }

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      // Try to parse error response as JSON
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch {
        // If error response is not JSON, use default message
      }
      return { error: errorMessage, status: response.status };
    }

    const data = await response.json();
    return { data, status: response.status };
  } catch (error) {
    console.error('Safe fetch failed:', error);
    return { 
      error: error instanceof Error ? error.message : 'An unknown error occurred' 
    };
  }
}

/**
 * Safely fetch poll data with validation
 */
export async function safeFetchPoll<T>(
  pollNumber: string,
  endpoint: string = '',
  options: RequestInit = {}
): Promise<SafeFetchResponse<T>> {
  // Validate poll number
  if (!pollNumber || typeof pollNumber !== 'string') {
    return { error: 'Invalid poll number provided' };
  }

  const url = `/api/polls/${pollNumber}${endpoint}`;
  return safeFetch<T>(url, options);
}

/**
 * Safely fetch public poll data with validation
 */
export async function safeFetchPublicPoll<T>(
  pollNumber: string,
  endpoint: string = '',
  options: RequestInit = {}
): Promise<SafeFetchResponse<T>> {
  // Validate poll number
  if (!pollNumber || typeof pollNumber !== 'string') {
    return { error: 'Invalid poll number provided' };
  }

  const url = `/api/public/polls/${pollNumber}${endpoint}`;
  return safeFetch<T>(url, options);
}

/**
 * Helper function to check if a response has data
 */
export function hasData<T>(response: SafeFetchResponse<T>): response is { data: T; status?: number } {
  return response.data !== undefined && response.error === undefined;
}

/**
 * Helper function to check if a response has an error
 */
export function hasError<T>(response: SafeFetchResponse<T>): response is { error: string; status?: number } {
  return response.error !== undefined;
} 