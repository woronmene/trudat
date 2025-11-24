// Map Usage Monitor
// Tracks and limits API calls to stay within daily limits

interface MapUsageStats {
  date: string;
  tileRequests: number;
  geocodingRequests: number;
  totalRequests: number;
  limit: number;
  remaining: number;
}

class MapUsageMonitor {
  private static readonly DAILY_LIMIT = 100;
  private static readonly STORAGE_KEY = 'map_usage_stats';

  /**
   * Check if we can make another API request
   */
  static canMakeRequest(): boolean {
    const stats = this.getTodayStats();
    return stats.remaining > 0;
  }

  /**
   * Record a tile request
   */
  static recordTileRequest(): void {
    this.recordRequest('tileRequests');
  }

  /**
   * Record a geocoding request
   */
  static recordGeocodingRequest(): void {
    this.recordRequest('geocodingRequests');
  }

  /**
   * Get current usage statistics
   */
  static getUsageStats(): MapUsageStats {
    return this.getTodayStats();
  }

  /**
   * Get usage warning level
   */
  static getWarningLevel(): 'safe' | 'warning' | 'critical' {
    const stats = this.getTodayStats();
    const percentage = (stats.totalRequests / stats.limit) * 100;

    if (percentage >= 90) return 'critical';
    if (percentage >= 75) return 'warning';
    return 'safe';
  }

  /**
   * Reset daily usage (for testing or manual reset)
   */
  static resetDailyUsage(): void {
    const today = new Date().toISOString().split('T')[0];
    const stats: MapUsageStats = {
      date: today,
      tileRequests: 0,
      geocodingRequests: 0,
      totalRequests: 0,
      limit: this.DAILY_LIMIT,
      remaining: this.DAILY_LIMIT
    };

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(stats));
  }

  /**
   * Get usage analytics for the last 7 days
   */
  static getWeeklyAnalytics(): MapUsageStats[] {
    const analytics: MapUsageStats[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const stats = this.getStatsForDate(dateStr);
      analytics.push(stats);
    }

    return analytics;
  }

  private static recordRequest(type: 'tileRequests' | 'geocodingRequests'): void {
    const stats = this.getTodayStats();
    
    stats[type]++;
    stats.totalRequests++;
    stats.remaining = Math.max(0, stats.limit - stats.totalRequests);

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(stats));

    // Log warning if approaching limit
    if (stats.totalRequests >= stats.limit * 0.8) {
      console.warn(`Map API usage warning: ${stats.totalRequests}/${stats.limit} requests used`);
    }

    if (stats.totalRequests >= stats.limit) {
      console.error(`Map API limit reached: ${stats.totalRequests}/${stats.limit} requests used`);
    }
  }

  private static getTodayStats(): MapUsageStats {
    const today = new Date().toISOString().split('T')[0];
    return this.getStatsForDate(today);
  }

  private static getStatsForDate(date: string): MapUsageStats {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      
      if (stored) {
        const stats: MapUsageStats = JSON.parse(stored);
        
        // If it's a different date, reset the stats
        if (stats.date !== date) {
          return this.createNewStats(date);
        }
        
        return stats;
      }
    } catch (error) {
      console.warn('Error reading map usage stats:', error);
    }

    return this.createNewStats(date);
  }

  private static createNewStats(date: string): MapUsageStats {
    return {
      date,
      tileRequests: 0,
      geocodingRequests: 0,
      totalRequests: 0,
      limit: this.DAILY_LIMIT,
      remaining: this.DAILY_LIMIT
    };
  }
}

export default MapUsageMonitor;
