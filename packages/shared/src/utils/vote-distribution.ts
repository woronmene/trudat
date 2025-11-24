/**
 * Vote Distribution Table - Shared Utilities
 * 
 * This module contains shared utility classes and functions for the
 * Vote Distribution Table component across the TruDat platform.
 * 
 * @version 1.0.0 (Locked)
 * @status Production Ready
 */

import {
  VoteDistributionData,
  VoteDistributionError,
  VoteDistributionMetrics,
  GenderBreakdownAPIParams,
  VOTE_DISTRIBUTION_CONSTANTS,
  APIResponse,
} from '../types/vote-distribution';

// Import types from poll.ts to avoid conflicts
import type {
  GenderBreakdown,
  MarkerGenderBreakdown,
} from '../types/poll';

// Define missing types locally
interface PollOption {
  id: string;
  text: string;
  color: string;
  votes: number;
  percentage: number;
}

interface GenderBreakdownAPIResponse {
  success: boolean;
  data: {
    optionBreakdown: Array<{
      id: string;
      text: string;
      color: string;
      votes: number;
      percentage: number;
      genderBreakdown: GenderBreakdown;
    }>;
  };
  error?: string;
}

// Declare window for browser environment
declare const window: any;

// ============================================================================
// API HANDLING
// ============================================================================

/**
 * API handling utilities for vote distribution
 */
class VoteDistributionAPI {
  /**
   * Fetch gender breakdown data from the API
   */
  static async fetchGenderBreakdown(params: GenderBreakdownAPIParams): Promise<APIResponse<MarkerGenderBreakdown>> {
    const startTime = performance.now();
    
    try {
      const response = await fetch('/api/markers/gender-breakdown', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: GenderBreakdownAPIResponse = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch gender breakdown data');
      }

      const totalVotes = data.data.optionBreakdown.reduce((sum: number, option: any) => sum + option.votes, 0);
      const genderSummary = data.data.optionBreakdown.reduce((summary: any, option: any) => {
        summary.male += option.genderBreakdown.male;
        summary.female += option.genderBreakdown.female;
        summary.other += option.genderBreakdown.other;
        return summary;
      }, { male: 0, female: 0, other: 0, total: 0 });
      genderSummary.total = totalVotes;

      const transformedData: MarkerGenderBreakdown = {
        markerId: 'current',
        timestamp: new Date(params.markerTimestamp),
        totalVotes,
        optionBreakdown: data.data.optionBreakdown.map((option: any) => ({
          id: option.id,
          text: option.text,
          color: option.color,
          votes: option.votes,
          percentage: option.percentage,
          genderBreakdown: option.genderBreakdown,
        })),
        genderSummary,
        calculatedAt: new Date(),
      };

      // Record metrics for performance tracking
      VoteDistributionPerformance.endMeasurement(startTime, 'apiResponseTime');
      VoteDistributionPerformance.incrementAPICallCount();

      return {
        data: transformedData,
        loading: false,
        error: null,
      };
    } catch (error) {
      const apiError: VoteDistributionError = {
        type: 'API_ERROR',
        message: error instanceof Error ? error.message : 'Unknown API error',
        code: 'GENDER_BREAKDOWN_FETCH_FAILED',
        data: { params },
        timestamp: new Date(),
      };

      return {
        data: null,
        loading: false,
        error: apiError,
      };
    }
  }

  /**
   * Retry API call with exponential backoff
   */
  static async retryWithBackoff<T>(
    apiCall: () => Promise<T>,
    maxRetries: number = VOTE_DISTRIBUTION_CONSTANTS.MAX_RETRY_ATTEMPTS
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await apiCall();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        
        if (attempt === maxRetries - 1) {
          throw lastError;
        }
        
        // Exponential backoff: 1s, 2s, 4s, 8s...
        const delay = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw lastError!;
  }
}

// ============================================================================
// RESPONSIVE DESIGN
// ============================================================================

/**
 * Responsive design utilities for vote distribution
 */
class VoteDistributionResponsive {
  /**
   * Get responsive class based on breakpoint
   */
  static getResponsiveClass(baseClass: string, breakpoint: 'sm' | 'md' | 'lg' | 'xl'): string {
    return `${breakpoint}:${baseClass}`;
  }

  /**
   * Get responsive text size classes
   */
  static getTextSizeClasses(): string {
    return 'text-xs sm:text-sm lg:text-lg';
  }

  /**
   * Get responsive card size classes
   */
  static getCardSizeClasses(): string {
    return 'h-10 sm:h-14 p-2 sm:p-3';
  }

  /**
   * Get responsive spacing classes
   */
  static getSpacingClasses(): string {
    return 'gap-2 sm:gap-3 lg:gap-5';
  }

  /**
   * Check if screen size is below breakpoint
   */
  static isBelowBreakpoint(breakpoint: 'sm' | 'md' | 'lg' | 'xl'): boolean {
    const breakpoints = {
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
    };
    
    if (typeof window === 'undefined') return false;
    return window.innerWidth < breakpoints[breakpoint];
  }

  /**
   * Get current breakpoint
   */
  static getCurrentBreakpoint(): 'sm' | 'md' | 'lg' | 'xl' {
    if (typeof window === 'undefined') return 'xl';
    
    const width = window.innerWidth;
    if (width < 640) return 'sm';
    if (width < 768) return 'md';
    if (width < 1024) return 'lg';
    return 'xl';
  }
}

// ============================================================================
// DATA VALIDATION
// ============================================================================

/**
 * Data validation utilities for vote distribution
 */
class VoteDistributionValidator {
  /**
   * Validate poll option data
   */
  static validatePollOption(option: any): option is PollOption {
    return (
      option &&
      typeof option.id === 'string' &&
      typeof option.text === 'string' &&
      typeof option.color === 'string' &&
      typeof option.votes === 'number' &&
      typeof option.percentage === 'number' &&
      option.votes >= 0 &&
      option.percentage >= 0 &&
      option.percentage <= 100
    );
  }

  /**
   * Validate gender breakdown data
   */
  static validateGenderBreakdown(breakdown: any): breakdown is GenderBreakdown {
    return (
      breakdown &&
      typeof breakdown.male === 'number' &&
      typeof breakdown.female === 'number' &&
      typeof breakdown.other === 'number' &&
      breakdown.male >= 0 &&
      breakdown.female >= 0 &&
      breakdown.other >= 0
    );
  }

  /**
   * Validate vote distribution data
   */
  static validateVoteDistributionData(data: any): data is VoteDistributionData {
    return (
      data &&
      Array.isArray(data.options) &&
      data.options.length > 0 &&
      data.options.length <= VOTE_DISTRIBUTION_CONSTANTS.MAX_OPTIONS &&
      data.options.every((option: any) => this.validatePollOption(option)) &&
      typeof data.totalVotes === 'number' &&
      typeof data.uniqueVoters === 'number' &&
      typeof data.averageVotesPerUser === 'number' &&
      data.totalVotes >= 0 &&
      data.uniqueVoters >= 0 &&
      data.averageVotesPerUser >= 0
    );
  }

  /**
   * Validate API parameters
   */
  static validateAPIParams(params: any): params is GenderBreakdownAPIParams {
    return (
      params &&
      typeof params.pollNumber === 'string' &&
      params.pollNumber.length > 0 &&
      typeof params.markerTimestamp === 'string' &&
      typeof params.locationFilter === 'string' &&
      typeof params.useHistoricalData === 'string'
    );
  }
}

// ============================================================================
// DATA TRANSFORMATION
// ============================================================================

/**
 * Data transformation utilities for vote distribution
 */
class VoteDistributionTransformer {
  /**
   * Format vote count with locale-specific formatting
   */
  static formatVoteCount(count: number): string {
    return count.toLocaleString();
  }

  /**
   * Calculate percentage with proper rounding
   */
  static calculatePercentage(votes: number, totalVotes: number): number {
    if (totalVotes === 0) return 0;
    return Math.round((votes / totalVotes) * 100 * 10) / 10;
  }

  /**
   * Transform API response to internal format
   */
  static transformAPIResponse(response: GenderBreakdownAPIResponse): MarkerGenderBreakdown {
    const totalVotes = response.data.optionBreakdown.reduce((sum: number, option: any) => sum + option.votes, 0);
    const genderSummary = response.data.optionBreakdown.reduce((summary: any, option: any) => {
      summary.male += option.genderBreakdown.male;
      summary.female += option.genderBreakdown.female;
      summary.other += option.genderBreakdown.other;
      return summary;
    }, { male: 0, female: 0, other: 0, total: 0 });
    genderSummary.total = totalVotes;

    return {
      markerId: 'current',
      timestamp: new Date(),
      totalVotes,
      optionBreakdown: response.data.optionBreakdown.map((option: any) => ({
        id: option.id,
        text: option.text,
        color: option.color,
        votes: option.votes,
        percentage: option.percentage,
        genderBreakdown: option.genderBreakdown,
      })),
      genderSummary,
      calculatedAt: new Date(),
    };
  }

  /**
   * Generate button key for grid interaction
   */
  static generateButtonKey(row: number, column: number): string {
    return `${row}-${column}`;
  }

  /**
   * Parse button key to extract row and column
   */
  static parseButtonKey(buttonKey: string): { row: number; column: number } | null {
    const match = buttonKey.match(/^(\d+)-(\d+)$/);
    if (!match) return null;
    
    const [, rowStr, columnStr] = match;
    return {
      row: parseInt(rowStr),
      column: parseInt(columnStr),
    };
  }
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

/**
 * Error handling utilities for vote distribution
 */
class VoteDistributionErrorHandler {
  /**
   * Create standardized error object
   */
  static createError(
    type: VoteDistributionError['type'],
    message: string,
    code?: string,
    data?: any
  ): VoteDistributionError {
    return {
      type,
      message,
      code,
      data,
      timestamp: new Date(),
    };
  }

  /**
   * Handle API errors with proper logging
   */
  static handleAPIError(error: any, context: string): VoteDistributionError {
    console.error(`❌ ${context} Error:`, error);
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return this.createError('NETWORK_ERROR', 'Network connection failed', 'NETWORK_FAILURE', { context });
    }
    
    if (error.status === 500) {
      return this.createError('API_ERROR', 'Server error occurred', 'SERVER_ERROR', { context, status: error.status });
    }
    
    if (error.status >= 400 && error.status < 500) {
      return this.createError('API_ERROR', 'Invalid request', 'CLIENT_ERROR', { context, status: error.status });
    }
    
    return this.createError('UNKNOWN_ERROR', error.message || 'Unknown error occurred', 'UNKNOWN', { context });
  }

  /**
   * Log error with context
   */
  static logError(error: VoteDistributionError, context: string): void {
    console.error(`❌ ${context}:`, {
      type: error.type,
      message: error.message,
      code: error.code,
      timestamp: error.timestamp,
      data: error.data,
    });
  }

  /**
   * Get user-friendly error message
   */
  static getUserFriendlyMessage(error: VoteDistributionError): string {
    switch (error.type) {
      case 'NETWORK_ERROR':
        return 'Network connection failed. Please check your internet connection and try again.';
      case 'API_ERROR':
        return 'Unable to load data. Please try again later.';
      case 'VALIDATION_ERROR':
        return 'Invalid data received. Please refresh the page.';
      case 'UNKNOWN_ERROR':
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }
}

// ============================================================================
// PERFORMANCE MONITORING
// ============================================================================

/**
 * Performance monitoring utilities for vote distribution
 */
class VoteDistributionPerformance {
  private static metrics: VoteDistributionMetrics = {
    apiResponseTime: 0,
    renderTime: 0,
    transformationTime: 0,
    memoryUsage: 0,
    apiCallCount: 0,
  };

  /**
   * Start performance measurement
   */
  static startMeasurement(): number {
    return performance.now();
  }

  /**
   * End performance measurement and record metrics
   */
  static endMeasurement(startTime: number, type: keyof VoteDistributionMetrics): void {
    const duration = performance.now() - startTime;
    
    switch (type) {
      case 'apiResponseTime':
        this.metrics.apiResponseTime = duration;
        break;
      case 'renderTime':
        this.metrics.renderTime = duration;
        break;
      case 'transformationTime':
        this.metrics.transformationTime = duration;
        break;
    }
  }

  /**
   * Record memory usage
   */
  static recordMemoryUsage(): void {
    if (typeof performance !== 'undefined' && (performance as any).memory) {
      this.metrics.memoryUsage = (performance as any).memory.usedJSHeapSize;
    }
  }

  /**
   * Increment API call count
   */
  static incrementAPICallCount(): void {
    this.metrics.apiCallCount++;
  }

  /**
   * Get current metrics
   */
  static getMetrics(): VoteDistributionMetrics {
    return { ...this.metrics };
  }

  /**
   * Reset metrics
   */
  static resetMetrics(): void {
    this.metrics = {
      apiResponseTime: 0,
      renderTime: 0,
      transformationTime: 0,
      memoryUsage: 0,
      apiCallCount: 0,
    };
  }

  /**
   * Log performance metrics
   */
  static logMetrics(context: string): void {
    console.log(`📊 ${context} Performance Metrics:`, this.metrics);
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format vote count with locale-specific formatting
 */
function formatVoteCount(count: number): string {
  return VoteDistributionTransformer.formatVoteCount(count);
}

/**
 * Calculate percentage with proper rounding
 */
function calculatePercentage(votes: number, totalVotes: number): number {
  return VoteDistributionTransformer.calculatePercentage(votes, totalVotes);
}

/**
 * Generate button key for grid interaction
 */
function generateButtonKey(row: number, column: number): string {
  return VoteDistributionTransformer.generateButtonKey(row, column);
}

/**
 * Parse button key to extract row and column
 */
function parseButtonKey(buttonKey: string): { row: number; column: number } | null {
  return VoteDistributionTransformer.parseButtonKey(buttonKey);
}

/**
 * Check if screen size is below breakpoint
 */
function isBelowBreakpoint(breakpoint: 'sm' | 'md' | 'lg' | 'xl'): boolean {
  return VoteDistributionResponsive.isBelowBreakpoint(breakpoint);
}

/**
 * Get current breakpoint
 */
function getCurrentBreakpoint(): 'sm' | 'md' | 'lg' | 'xl' {
  return VoteDistributionResponsive.getCurrentBreakpoint();
}

/**
 * Create standardized error object
 */
function createVoteDistributionError(
  type: VoteDistributionError['type'],
  message: string,
  code?: string,
  data?: any
): VoteDistributionError {
  return VoteDistributionErrorHandler.createError(type, message, code, data);
}

/**
 * Get user-friendly error message
 */
function getUserFriendlyErrorMessage(error: VoteDistributionError): string {
  return VoteDistributionErrorHandler.getUserFriendlyMessage(error);
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
  VoteDistributionAPI,
  VoteDistributionResponsive,
  VoteDistributionValidator,
  VoteDistributionTransformer,
  VoteDistributionErrorHandler,
  VoteDistributionPerformance,
  formatVoteCount,
  calculatePercentage,
  generateButtonKey,
  parseButtonKey,
  isBelowBreakpoint,
  getCurrentBreakpoint,
  createVoteDistributionError,
  getUserFriendlyErrorMessage,
  VOTE_DISTRIBUTION_CONSTANTS,
}; 