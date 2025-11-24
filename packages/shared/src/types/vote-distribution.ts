/**
 * Vote Distribution Table - Shared Types and Interfaces
 * 
 * This module contains all shared TypeScript types and interfaces for the
 * Vote Distribution Table component across the TruDat platform.
 * 
 * @version 1.0.0 (Locked)
 * @status Production Ready
 */

// ============================================================================
// CORE INTERFACES
// ============================================================================

/**
 * Props interface for the VoteDistributionChart component
 */
export interface VoteDistributionProps {
  /** The poll number identifier */
  pollNumber: string;
  /** Selected date for analytics (optional) */
  selectedDate?: Date | null;
  /** Whether to display in compact mode */
  compact?: boolean;
  /** TimeBar analytics data for the selected date */
  timeBarAnalytics?: any;
  /** Consistent baseline scale for all charts of this poll */
  baselineMaxVotes?: number;
  /** Current marker data from TimeBar */
  currentMarker?: any;
  /** Whether the current marker is the "Today" marker */
  isTodayMarker?: boolean;
}

/**
 * Individual poll option with voting data
 */
export interface PollOption {
  /** Unique identifier for the option */
  id: string;
  /** Display text for the option */
  text: string;
  /** Color code for the option */
  color: string;
  /** Number of votes for this option */
  votes: number;
  /** Percentage of total votes */
  percentage: number;
}

/**
 * Main data structure for vote distribution
 */
export interface VoteDistributionData {
  /** Array of poll options with voting data */
  options: PollOption[];
  /** Total votes across all options */
  totalVotes: number;
  /** Number of unique voters */
  uniqueVoters: number;
  /** Average votes per user */
  averageVotesPerUser: number;
  /** Optional poll title */
  pollTitle?: string;
}

/**
 * Gender breakdown for a specific option
 */
export interface GenderBreakdown {
  /** Number of male votes */
  male: number;
  /** Number of female votes */
  female: number;
  /** Number of other/unspecified votes */
  other: number;
}

/**
 * Gender breakdown data for a specific option
 */
export interface OptionGenderBreakdown {
  /** Option identifier */
  optionId: string;
  /** Option display text */
  optionText: string;
  /** Total votes for this option */
  votes: number;
  /** Gender breakdown data */
  genderBreakdown: GenderBreakdown;
}

/**
 * Complete gender breakdown for a time marker
 */
export interface MarkerGenderBreakdown {
  /** Marker identifier */
  markerId: string;
  /** Timestamp for this breakdown */
  timestamp: Date;
  /** Total votes across all options */
  totalVotes: number;
  /** Breakdown for each option */
  optionBreakdown: OptionGenderBreakdown[];
  /** When this breakdown was calculated */
  calculatedAt: Date;
}

// ============================================================================
// TIME BAR INTEGRATION
// ============================================================================

/**
 * TimeBar analytics data structure
 */
export interface TimeBarAnalytics {
  /** Array of time markers */
  markers: TimeMarker[];
  /** Current selected marker */
  currentMarker?: TimeMarker;
  /** Whether current marker is "Today" */
  isTodayMarker?: boolean;
}

/**
 * Individual time marker
 */
export interface TimeMarker {
  /** Unique identifier */
  id: string;
  /** Display label */
  label: string;
  /** Timestamp */
  timestamp: Date;
  /** Vote count at this marker */
  voteCount: number;
  /** Whether this is the "Today" marker */
  isToday?: boolean;
}

// ============================================================================
// API RESPONSES
// ============================================================================

/**
 * API response structure for gender breakdown
 */
export interface GenderBreakdownAPIResponse {
  /** Success status */
  success: boolean;
  /** Response data */
  data: {
    /** Array of option breakdowns */
    optionBreakdown: Array<{
      /** Option identifier */
      id: string;
      /** Option text */
      text: string;
      /** Option color */
      color: string;
      /** Vote count */
      votes: number;
      /** Vote percentage */
      percentage: number;
      /** Gender breakdown */
      genderBreakdown: GenderBreakdown;
    }>;
  };
  /** Error message if any */
  error?: string;
}

// ============================================================================
// INTERACTIVE FEATURES
// ============================================================================

/**
 * Button key format for data buttons
 */
export type VoteDistributionButtonKey = string;

/**
 * Grid state management
 */
export interface VoteDistributionGridState {
  /** Currently selected button */
  selectedButton: VoteDistributionButtonKey | null;
  /** Whether modal is open */
  isModalOpen: boolean;
  /** Modal type (age, location, ethnicity) */
  modalType: 'age' | 'location' | 'ethnicity';
  /** Modal data */
  modalData: any;
}

// ============================================================================
// RESPONSIVE DESIGN
// ============================================================================

/**
 * Responsive breakpoint definitions
 */
export interface ResponsiveBreakpoints {
  /** Extra large screens (1280px+) */
  xl: number;
  /** Large screens (1024px+) */
  lg: number;
  /** Medium screens (768px+) */
  md: number;
  /** Small screens (640px+) */
  sm: number;
}

/**
 * Configuration for responsive behavior
 */
export interface VoteDistributionConfig {
  /** Breakpoint values */
  breakpoints: ResponsiveBreakpoints;
  /** Whether to show numbers on small screens */
  showNumbersOnSmallScreens: boolean;
  /** Tooltip configuration */
  tooltips: {
    /** Whether tooltips are enabled */
    enabled: boolean;
    /** Tooltip delay in milliseconds */
    delay: number;
  };
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

/**
 * Error types for vote distribution
 */
export interface VoteDistributionError {
  /** Error type */
  type: 'API_ERROR' | 'NETWORK_ERROR' | 'VALIDATION_ERROR' | 'UNKNOWN_ERROR';
  /** Error message */
  message: string;
  /** Error code */
  code?: string;
  /** Additional error data */
  data?: any;
  /** Timestamp when error occurred */
  timestamp: Date;
}

// ============================================================================
// PERFORMANCE METRICS
// ============================================================================

/**
 * Performance metrics for vote distribution
 */
export interface VoteDistributionMetrics {
  /** API response time in milliseconds */
  apiResponseTime: number;
  /** Component render time in milliseconds */
  renderTime: number;
  /** Data transformation time in milliseconds */
  transformationTime: number;
  /** Memory usage in bytes */
  memoryUsage: number;
  /** Number of API calls made */
  apiCallCount: number;
}

// ============================================================================
// API PARAMETERS
// ============================================================================

/**
 * Parameters for gender breakdown API call
 */
export interface GenderBreakdownAPIParams {
  /** Poll number */
  pollNumber: string;
  /** Marker timestamp */
  markerTimestamp: string;
  /** Location filter */
  locationFilter: string;
  /** Whether to use historical data */
  useHistoricalData: string;
}

/**
 * Utility type for API response with loading state
 */
export type APIResponse<T> = {
  data: T | null;
  loading: boolean;
  error: VoteDistributionError | null;
};

/**
 * Utility type for component state
 */
export type ComponentState = 'idle' | 'loading' | 'success' | 'error';

/**
 * Utility type for modal types
 */
export type ModalType = 'age' | 'location' | 'ethnicity' | null;

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Constants used throughout the vote distribution system
 */
const VOTE_DISTRIBUTION_CONSTANTS = {
  /** Default breakpoint for responsive behavior */
  DEFAULT_BREAKPOINT: 'xl',
  /** Default tooltip delay */
  TOOLTIP_DELAY: 500,
  /** Maximum number of options supported */
  MAX_OPTIONS: 10,
  /** Default loading timeout */
  LOADING_TIMEOUT: 10000,
  /** API retry attempts */
  MAX_RETRY_ATTEMPTS: 3,
  /** Cache duration in milliseconds */
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
} as const;

// ============================================================================
// TYPE GUARDS
// ============================================================================



/**
 * Type guard to check if object is VoteDistributionData
 */
function isVoteDistributionData(obj: any): obj is VoteDistributionData {
  return (
    obj &&
    Array.isArray(obj.options) &&
    typeof obj.totalVotes === 'number' &&
    typeof obj.uniqueVoters === 'number' &&
    typeof obj.averageVotesPerUser === 'number'
  );
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
  VOTE_DISTRIBUTION_CONSTANTS,
  isVoteDistributionData,
}; 