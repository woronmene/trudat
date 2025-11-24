import { TrendMonitor } from './trendMonitor';

// Run the trend monitor every 15 minutes
const TREND_CHECK_INTERVAL = 15 * 60 * 1000; // 15 minutes in milliseconds

export class TrendMonitorJob {
  private monitor: TrendMonitor;
  private intervalId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.monitor = new TrendMonitor();
  }

  start() {
    console.log('Starting trend monitor job...');
    
    // Run immediately on start
    this.checkTrends();
    
    // Then set up interval
    this.intervalId = setInterval(() => {
      this.checkTrends();
    }, TREND_CHECK_INTERVAL);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('Trend monitor job stopped');
    }
  }

  private async checkTrends() {
    console.log('Checking for important trends...');
    try {
      await this.monitor.checkActivePolls();
    } catch (error) {
      console.error('Error in trend monitor job:', error);
    }
  }
} 