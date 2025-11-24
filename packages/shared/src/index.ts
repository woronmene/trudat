/**
 * Shared package exports for TruDat platform
 * Used by both web and mobile applications
 */

// Poll Quality Score
export * from './utils/pollQualityScore';

// TimeBar Analytics Utilities
export * from './utils/timebar-utils';

// Demographics Utilities
export * from './utils/demographics';

// Chart Utilities
export * from './utils/chart-utils';

// Location Filtering Utilities
export * from './utils/locationFilter';

// Unified Geocoding Service
export * from './lib/unified-geocoding-service';

// Vote Distribution Types and Utilities
export * from './utils/vote-distribution';

// Constants
export * from './constants/accessLevels';
export * from './constants/featureFlags';
export * from './constants/system-feature-flags';
export * from './constants/countryMappings';

// Types
export * from './types/poll';
export * from './types/comment'; 
export * from './types/theme';

// Auth utilities
export * from './lib/auth';

// Legal Content Management
export * from './lib/legal-content';

// Translations
export * from './lib/i18n/translations';

// Re-export commonly used Vote Distribution utilities for convenience
export {
  VoteDistributionAPI,
  VoteDistributionResponsive,
  VoteDistributionValidator,
  VoteDistributionTransformer,
  VoteDistributionErrorHandler,
  VoteDistributionPerformance,
  VOTE_DISTRIBUTION_CONSTANTS,
  formatVoteCount,
  calculatePercentage,
  generateButtonKey,
  parseButtonKey,
  createVoteDistributionError,
  getUserFriendlyErrorMessage,
} from './utils/vote-distribution';

// Type guards and validation
export {
  isVoteDistributionData,
} from './types/vote-distribution'; 