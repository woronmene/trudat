import prisma from '@/lib/prisma';

export type SchedulerStatus = 'running' | 'stopped' | 'error';

export interface JobState {
  jobName: string;
  status: SchedulerStatus;
  lastRunAt: string | null;
  nextRunAt: string | null;
  lastError?: string | null;
}

export interface SchedulerStore {
  getState(): Promise<{ schedulerStatus: SchedulerStatus; jobs: JobState[] }>;
  setJobRun(jobName: string, when: string, outcome: 'SUCCESS' | 'ERROR', error?: string): Promise<void>;
}

class MongoSchedulerStore implements SchedulerStore {
  async getState() {
    // store state under AdminSetting keys
    const stateKey = 'scheduler_state_v1';
    const rec = await prisma.adminSetting.findUnique({ where: { key: stateKey } }).catch(() => null);
    const data = rec?.value ? JSON.parse(rec.value) : { schedulerStatus: 'running', jobs: [] };
    return data;
  }

  async setJobRun(jobName: string, when: string, outcome: 'SUCCESS' | 'ERROR', error?: string) {
    const stateKey = 'scheduler_state_v1';
    const rec = await prisma.adminSetting.findUnique({ where: { key: stateKey } }).catch(() => null);
    const data = rec?.value ? JSON.parse(rec.value) : { schedulerStatus: 'running', jobs: [] as JobState[] };
    const existing = data.jobs.find((j: JobState) => j.jobName === jobName);
    if (existing) {
      existing.lastRunAt = when;
      existing.status = outcome === 'SUCCESS' ? 'running' : 'error';
      existing.lastError = outcome === 'ERROR' ? (error || 'Unknown error') : null;
    } else {
      data.jobs.push({ jobName, status: outcome === 'SUCCESS' ? 'running' : 'error', lastRunAt: when, nextRunAt: null, lastError: outcome === 'ERROR' ? (error || 'Unknown error') : null });
    }
    await prisma.adminSetting.upsert({ where: { key: stateKey }, create: { key: stateKey, value: JSON.stringify(data) }, update: { value: JSON.stringify(data) } });
  }
}

class DynamoSchedulerStore implements SchedulerStore {
  async getState() {
    // Placeholder; to be wired to AWS SDK DynamoDB client
    return { schedulerStatus: 'running', jobs: [] };
  }
  async setJobRun(_jobName: string, _when: string, _outcome: 'SUCCESS' | 'ERROR') {
    return;
  }
}

export function getSchedulerStore(): SchedulerStore {
  const mode = process.env.SCHEDULER_STORE || 'mongo';
  if (mode === 'dynamo') return new DynamoSchedulerStore();
  return new MongoSchedulerStore();
}


