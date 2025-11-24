import { TrendMonitorJob } from './trendMonitorJob';

let trendMonitorJob: TrendMonitorJob | null = null;

export function startTrendMonitor() {
  if (!trendMonitorJob) {
    trendMonitorJob = new TrendMonitorJob();
    trendMonitorJob.start();
  }
}

export function stopTrendMonitor() {
  if (trendMonitorJob) {
    trendMonitorJob.stop();
    trendMonitorJob = null;
  }
} 