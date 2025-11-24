interface PerformanceMetrics {
  translationLoadTime: number;
  cacheHitRate: number;
  translationRequests: number;
  cacheHits: number;
  cacheMisses: number;
  averageResponseTime: number;
  errors: number;
  lastUpdated: Date;
}

interface TranslationEvent {
  type: 'load' | 'cache_hit' | 'cache_miss' | 'error';
  language: string;
  timestamp: number;
  duration?: number;
  error?: string;
}

class TranslationPerformanceMonitor {
  private metrics: PerformanceMetrics = {
    translationLoadTime: 0,
    cacheHitRate: 0,
    translationRequests: 0,
    cacheHits: 0,
    cacheMisses: 0,
    averageResponseTime: 0,
    errors: 0,
    lastUpdated: new Date(),
  };

  private events: TranslationEvent[] = [];
  private readonly MAX_EVENTS = 1000; // Keep last 1000 events

  // Track translation load event
  trackLoad(language: string, duration: number) {
    this.events.push({
      type: 'load',
      language,
      timestamp: Date.now(),
      duration,
    });

    this.metrics.translationRequests++;
    this.metrics.translationLoadTime = duration;
    this.updateAverageResponseTime(duration);
    this.updateMetrics();
  }

  // Track cache hit
  trackCacheHit(language: string) {
    this.events.push({
      type: 'cache_hit',
      language,
      timestamp: Date.now(),
    });

    this.metrics.cacheHits++;
    this.metrics.translationRequests++;
    this.updateMetrics();
  }

  // Track cache miss
  trackCacheMiss(language: string) {
    this.events.push({
      type: 'cache_miss',
      language,
      timestamp: Date.now(),
    });

    this.metrics.cacheMisses++;
    this.metrics.translationRequests++;
    this.updateMetrics();
  }

  // Track error
  trackError(language: string, error: string) {
    this.events.push({
      type: 'error',
      language,
      timestamp: Date.now(),
      error,
    });

    this.metrics.errors++;
    this.updateMetrics();
  }

  // Get current metrics
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  // Get performance report
  getPerformanceReport() {
    const recentEvents = this.events.filter(
      event => Date.now() - event.timestamp < 24 * 60 * 60 * 1000 // Last 24 hours
    );

    const loadEvents = recentEvents.filter(event => event.type === 'load');
    const avgLoadTime = loadEvents.length > 0 
      ? loadEvents.reduce((sum, event) => sum + (event.duration || 0), 0) / loadEvents.length 
      : 0;

    const languageUsage = this.getLanguageUsage(recentEvents);
    const errorRate = this.metrics.translationRequests > 0 
      ? (this.metrics.errors / this.metrics.translationRequests) * 100 
      : 0;

    return {
      summary: {
        totalRequests: this.metrics.translationRequests,
        cacheHitRate: this.metrics.cacheHitRate,
        averageLoadTime: avgLoadTime,
        errorRate,
        lastUpdated: this.metrics.lastUpdated,
      },
      languageUsage,
      recommendations: this.getRecommendations(),
    };
  }

  // Get language usage statistics
  private getLanguageUsage(events: TranslationEvent[]) {
    const usage: Record<string, number> = {};
    
    events.forEach(event => {
      if (event.type === 'load' || event.type === 'cache_hit') {
        usage[event.language] = (usage[event.language] || 0) + 1;
      }
    });

    return Object.entries(usage)
      .map(([language, count]) => ({ language, count }))
      .sort((a, b) => b.count - a.count);
  }

  // Get performance recommendations
  private getRecommendations() {
    const recommendations: string[] = [];

    if (this.metrics.cacheHitRate < 0.7) {
      recommendations.push('Consider increasing cache TTL or implementing preloading for frequently used languages');
    }

    if (this.metrics.averageResponseTime > 1000) {
      recommendations.push('Translation loading is slow. Consider implementing lazy loading or CDN caching');
    }

    if (this.metrics.errors > 0) {
      recommendations.push('Translation errors detected. Review error handling and fallback mechanisms');
    }

    const languageUsage = this.getLanguageUsage(this.events);
    if (languageUsage.length > 0) {
      const topLanguages = languageUsage.slice(0, 3).map(l => l.language);
      recommendations.push(`Consider preloading translations for: ${topLanguages.join(', ')}`);
    }

    return recommendations;
  }

  // Update average response time
  private updateAverageResponseTime(duration: number) {
    const totalRequests = this.metrics.cacheHits + this.metrics.cacheMisses;
    if (totalRequests > 0) {
      this.metrics.averageResponseTime = 
        (this.metrics.averageResponseTime * (totalRequests - 1) + duration) / totalRequests;
    }
  }

  // Update cache hit rate
  private updateMetrics() {
    const totalRequests = this.metrics.cacheHits + this.metrics.cacheMisses;
    this.metrics.cacheHitRate = totalRequests > 0 ? this.metrics.cacheHits / totalRequests : 0;
    this.metrics.lastUpdated = new Date();

    // Clean up old events
    if (this.events.length > this.MAX_EVENTS) {
      this.events = this.events.slice(-this.MAX_EVENTS);
    }
  }

  // Reset metrics
  reset() {
    this.metrics = {
      translationLoadTime: 0,
      cacheHitRate: 0,
      translationRequests: 0,
      cacheHits: 0,
      cacheMisses: 0,
      averageResponseTime: 0,
      errors: 0,
      lastUpdated: new Date(),
    };
    this.events = [];
  }

  // Export metrics for debugging
  exportMetrics() {
    return {
      metrics: this.metrics,
      events: this.events,
      performanceReport: this.getPerformanceReport(),
    };
  }
}

// Singleton instance
export const translationPerformanceMonitor = new TranslationPerformanceMonitor();

// Performance hooks for React components
export const useTranslationPerformance = () => {
  const trackTranslationLoad = (language: string, duration: number) => {
    translationPerformanceMonitor.trackLoad(language, duration);
  };

  const trackCacheHit = (language: string) => {
    translationPerformanceMonitor.trackCacheHit(language);
  };

  const trackCacheMiss = (language: string) => {
    translationPerformanceMonitor.trackCacheMiss(language);
  };

  const trackError = (language: string, error: string) => {
    translationPerformanceMonitor.trackError(language, error);
  };

  const getMetrics = () => {
    return translationPerformanceMonitor.getMetrics();
  };

  const getPerformanceReport = () => {
    return translationPerformanceMonitor.getPerformanceReport();
  };

  return {
    trackTranslationLoad,
    trackCacheHit,
    trackCacheMiss,
    trackError,
    getMetrics,
    getPerformanceReport,
  };
};

// Performance optimization utilities
export const optimizeTranslationLoading = {
  // Preload critical languages based on user location
  preloadByLocation: async (languages: string[]) => {
    const startTime = Date.now();
    try {
      // This would integrate with your translation loading logic
      console.log('Preloading languages:', languages);
      // await Promise.all(languages.map(lang => loadTranslations(lang)));
      const duration = Date.now() - startTime;
      translationPerformanceMonitor.trackLoad('preload', duration);
    } catch (error) {
      translationPerformanceMonitor.trackError('preload', error as string);
    }
  },

  // Optimize based on user behavior
  optimizeByUsage: (usageData: { language: string; frequency: number }[]) => {
    const topLanguages = usageData
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 3)
      .map(item => item.language);

    console.log('Optimizing for languages:', topLanguages);
    return topLanguages;
  },

  // Get performance insights
  getInsights: () => {
    const report = translationPerformanceMonitor.getPerformanceReport();
    return {
      isPerformingWell: report.summary.cacheHitRate > 0.8 && report.summary.averageLoadTime < 500,
      needsOptimization: report.summary.errorRate > 0.05,
      recommendations: report.recommendations,
    };
  },
};
