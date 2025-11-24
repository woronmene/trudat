/**
 * Analytics Error Handler
 * 
 * Centralized error handling for analytics components with:
 * - Consistent error messages
 * - Automatic retry logic
 * - Fallback data strategies
 * - Performance monitoring
 */

export interface AnalyticsError {
  code: string;
  message: string;
  details?: any;
  retryable: boolean;
  fallbackData?: any;
}

export interface ErrorHandlerConfig {
  maxRetries: number;
  retryDelay: number;
  enableFallbacks: boolean;
  logErrors: boolean;
}

export class AnalyticsErrorHandler {
  private config: ErrorHandlerConfig;
  private retryCounts: Map<string, number> = new Map();

  constructor(config: Partial<ErrorHandlerConfig> = {}) {
    this.config = {
      maxRetries: 3,
      retryDelay: 1000,
      enableFallbacks: true,
      logErrors: process.env.NODE_ENV === 'development',
      ...config
    };
  }

  /**
   * Handle API errors with automatic retry and fallback logic
   */
  async handleApiError<T>(
    operation: () => Promise<T>,
    operationName: string,
    fallbackData?: T
  ): Promise<{ data: T | null; error: AnalyticsError | null }> {
    const retryKey = `${operationName}_${Date.now()}`;
    let lastError: AnalyticsError | null = null;

    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      try {
        const data = await operation();
        return { data, error: null };
      } catch (error) {
        lastError = this.createError(error, operationName, attempt);
        
        if (this.config.logErrors) {
          console.error(`Analytics Error (${operationName}) - Attempt ${attempt + 1}:`, lastError);
        }

        // If this is the last attempt, return error with fallback
        if (attempt === this.config.maxRetries) {
          if (this.config.enableFallbacks && fallbackData) {
            if (this.config.logErrors) {
              console.warn(`Using fallback data for ${operationName}`);
            }
            return { data: fallbackData, error: lastError };
          }
          return { data: null, error: lastError };
        }

        // Wait before retry
        await this.delay(this.config.retryDelay * Math.pow(2, attempt));
      }
    }

    return { data: null, error: lastError };
  }

  /**
   * Create standardized error objects
   */
  private createError(error: any, operation: string, attempt: number): AnalyticsError {
    const isNetworkError = error.name === 'TypeError' && error.message.includes('fetch');
    const isServerError = error.status >= 500;
    const isClientError = error.status >= 400 && error.status < 500;
    
    let code = 'UNKNOWN_ERROR';
    let message = 'An unexpected error occurred';
    let retryable = false;

    if (isNetworkError) {
      code = 'NETWORK_ERROR';
      message = 'Network connection failed';
      retryable = true;
    } else if (isServerError) {
      code = 'SERVER_ERROR';
      message = 'Server temporarily unavailable';
      retryable = true;
    } else if (isClientError) {
      code = 'CLIENT_ERROR';
      message = error.message || 'Invalid request';
      retryable = false;
    } else if (error.message) {
      message = error.message;
    }

    return {
      code,
      message: `${message} (${operation})`,
      details: error,
      retryable,
      fallbackData: this.getFallbackData(operation)
    };
  }

  /**
   * Get appropriate fallback data based on operation
   */
  private getFallbackData(operation: string): any {
    switch (operation) {
      case 'fetchUniqueVotes':
        return {
          pollId: '',
          pollNumber: '',
          title: '',
          targetDate: new Date().toISOString(),
          totalUniqueVotes: 0,
          options: [],
          uniqueVotes: []
        };
      case 'fetchPollData':
        return {
          id: '',
          title: 'Poll data unavailable',
          options: [],
          totalVotes: 0,
          uniqueVoters: 0,
          createdAt: new Date().toISOString()
        };
      case 'fetchLocationData':
        return [];
      case 'fetchActivityData':
        return [];
      default:
        return null;
    }
  }

  /**
   * Delay utility for retry logic
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Reset retry counts for an operation
   */
  resetRetryCount(operationName: string): void {
    this.retryCounts.delete(operationName);
  }

  /**
   * Get error message for user display
   */
  getUserFriendlyMessage(error: AnalyticsError): string {
    switch (error.code) {
      case 'NETWORK_ERROR':
        return 'Connection failed. Please check your internet connection and try again.';
      case 'SERVER_ERROR':
        return 'Server is temporarily unavailable. Please try again in a few moments.';
      case 'CLIENT_ERROR':
        return 'Unable to load data. Please refresh the page and try again.';
      case 'POLL_NOT_FOUND':
        return 'This poll could not be found or may have been removed.';
      case 'ACCESS_DENIED':
        return 'You do not have permission to view this poll\'s analytics.';
      default:
        return 'Something went wrong. Please try again.';
    }
  }

  /**
   * Check if error is retryable
   */
  isRetryableError(error: AnalyticsError): boolean {
    return error.retryable;
  }

  /**
   * Log error for monitoring
   */
  logError(error: AnalyticsError, context?: any): void {
    if (this.config.logErrors) {
      console.error('Analytics Error:', {
        code: error.code,
        message: error.message,
        retryable: error.retryable,
        context,
        timestamp: new Date().toISOString()
      });
    }
  }
}

// Default error handler instance
export const analyticsErrorHandler = new AnalyticsErrorHandler();

// Predefined error types
export const ANALYTICS_ERRORS = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  CLIENT_ERROR: 'CLIENT_ERROR',
  POLL_NOT_FOUND: 'POLL_NOT_FOUND',
  ACCESS_DENIED: 'ACCESS_DENIED',
  INVALID_DATA: 'INVALID_DATA',
  TIMEOUT: 'TIMEOUT'
} as const; 