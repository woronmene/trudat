type Outcome = 'SUCCESS' | 'FORBIDDEN' | 'ERROR';

function metricsEnabled(): boolean {
  // Default ON unless explicitly disabled with '0'
  const adminFlag = process.env.ADMIN_METRICS_ENABLED;
  const publicFlag = process.env.NEXT_PUBLIC_ADMIN_METRICS_ENABLED;
  if (adminFlag === '0' || publicFlag === '0') return false;
  return true;
}

export function startTimer(action: string) {
  if (!metricsEnabled()) return { action, start: 0, disabled: true as const };
  return { action, start: Date.now(), disabled: false as const };
}

export function recordTimer(ctx: { action: string; start: number; disabled?: boolean }, metadata?: Record<string, any>) {
  if ((ctx as any).disabled) return;
  const durationMs = Math.max(0, Date.now() - ctx.start);
  try {
    // Structured log for ingestion by log-based metrics or APM if desired
    // Keep extremely lightweight and synchronous
    console.log(JSON.stringify({
      type: 'metric.timer',
      action: ctx.action,
      durationMs,
      ...(metadata ? { metadata } : {}),
      ts: new Date().toISOString(),
    }));
  } catch {
    // swallow
  }
}

export function incrementCounter(action: string, outcome: Outcome, metadata?: Record<string, any>) {
  if (!metricsEnabled()) return;
  try {
    console.log(JSON.stringify({
      type: 'metric.counter',
      action,
      outcome,
      ...(metadata ? { metadata } : {}),
      ts: new Date().toISOString(),
    }));
  } catch {
    // swallow
  }
}


