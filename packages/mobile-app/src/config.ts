// API Configuration
import { getApiBaseUrl, getBaseUrl } from './utils/api-config';

// Use dynamic API URL resolution
export const API_URL = getBaseUrl();
export const API_BASE_URL = getApiBaseUrl();

// App Configuration
export const APP_NAME = 'TruDat';
export const APP_VERSION = '1.0.0';

// Feature Flags
export const FEATURES = {
  FORUMS: true, // Updated to use new /forums route
  ANALYTICS: true,
  HEATMAP: true,
  TIMEBAR: true,
  QR_SCANNER: true,
  SHARING: true,
  BOOKMARKS: true,
  NOTIFICATIONS: true,
  ADS: true,
  SUBSCRIPTIONS: true,
} as const;

// User Level Configuration
export const USER_LEVELS = {
  BRONZE: 1,
  SILVER: 2,
  GOLD: 3,
  PLATINUM: 4,
} as const;

// Poll Status Configuration
export const POLL_STATUS = {
  DRAFT: 'draft',
  LIVE: 'live',
  ENDED: 'ended',
  ARCHIVED: 'archived',
} as const;

// Theme Configuration
export const THEME = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
} as const; 