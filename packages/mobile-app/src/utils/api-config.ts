import { Platform } from 'react-native';

/**
 * Get the appropriate API base URL based on environment and platform
 */
export function getApiBaseUrl(): string {
  // Use environment variable if set (for production)
  if (process.env.EXPO_PUBLIC_API_BASE_URL) {
    return process.env.EXPO_PUBLIC_API_BASE_URL;
  }

  // Use environment variable for API URL if set
  if (process.env.EXPO_PUBLIC_API_URL) {
    return `${process.env.EXPO_PUBLIC_API_URL}/api`;
  }

  // Development: use platform-specific URLs
  const baseUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
  return Platform.select({
    ios: `${baseUrl}/api`,
    android: `${baseUrl}/api`,
    default: `${baseUrl}/api`,
  }) || `${baseUrl}/api`;
}

/**
 * Get the base URL without /api suffix
 */
export function getBaseUrl(): string {
  const apiUrl = getApiBaseUrl();
  return apiUrl.replace('/api', '');
} 