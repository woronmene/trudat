export interface QueryMetrics {
  queryType: string;
  pollNumber: string;
  queryTime: number;
  resultCount: number;
  timestamp: Date;
  databaseType: string;
}

/**
 * Performance monitoring for demographic queries
 * Helps track performance as the system scales to 10M users
 */
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: QueryMetrics[] = [];
  private maxMetrics = 1000; // Keep last 1000 queries

  private constructor() {}

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  /**
   * Record a query metric
   */
  public recordQuery(metric: QueryMetrics): void {
    this.metrics.push(metric);
    
    // Keep only the last maxMetrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }

    // Log slow queries (> 1000ms)
    if (metric.queryTime > 1000) {
      console.warn(`⚠️ Slow query detected: ${metric.queryType} for poll ${metric.pollNumber} took ${metric.queryTime}ms`);
    }
  }

  /**
   * Get performance statistics
   */
  public getStats(): {
    totalQueries: number;
    averageQueryTime: number;
    slowQueries: number;
    queriesByType: { [key: string]: number };
    recentPerformance: QueryMetrics[];
  } {
    if (this.metrics.length === 0) {
      return {
        totalQueries: 0,
        averageQueryTime: 0,
        slowQueries: 0,
        queriesByType: {},
        recentPerformance: []
      };
    }

    const totalQueries = this.metrics.length;
    const averageQueryTime = this.metrics.reduce((sum, m) => sum + m.queryTime, 0) / totalQueries;
    const slowQueries = this.metrics.filter(m => m.queryTime > 1000).length;
    
    const queriesByType: { [key: string]: number } = {};
    this.metrics.forEach(m => {
      queriesByType[m.queryType] = (queriesByType[m.queryType] || 0) + 1;
    });

    const recentPerformance = this.metrics.slice(-10); // Last 10 queries

    return {
      totalQueries,
      averageQueryTime: Math.round(averageQueryTime),
      slowQueries,
      queriesByType,
      recentPerformance
    };
  }

  /**
   * Get performance alerts
   */
  public getAlerts(): string[] {
    const alerts: string[] = [];
    const stats = this.getStats();

    if (stats.averageQueryTime > 500) {
      alerts.push(`High average query time: ${stats.averageQueryTime}ms`);
    }

    if (stats.slowQueries > stats.totalQueries * 0.1) {
      alerts.push(`High percentage of slow queries: ${((stats.slowQueries / stats.totalQueries) * 100).toFixed(1)}%`);
    }

    return alerts;
  }

  /**
   * Clear metrics (for testing)
   */
  public clearMetrics(): void {
    this.metrics = [];
  }
} 