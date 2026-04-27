// src/scheduler.ts
// node-cron wiring for all scheduled hooks.
// Each hook's schedule string (cron or human-readable) is converted to a cron expression.

import cron from 'node-cron';
import { audit } from './security/audit-log.js';

export interface ScheduledJob {
  name: string;
  expression: string;
  fn: () => Promise<void>;
}

const _jobs: cron.ScheduledTask[] = [];

// Human-readable → cron expression
const SCHEDULE_MAP: Record<string, string> = {
  'daily 08:00':        '0 8 * * *',
  'every 4h':          '0 */4 * * *',
  'every 6h':          '0 */6 * * *',
  'weekly Sun 22:00':  '0 22 * * 0',
  'daily 09:00':       '0 9 * * *',
  'friday 09:00':      '0 9 * * 5',
};

function resolveCron(schedule: string): string {
  return SCHEDULE_MAP[schedule] ?? schedule;
}

export function scheduleJob(stack: string, job: ScheduledJob): void {
  const expression = resolveCron(job.expression);

  if (!cron.validate(expression)) {
    audit.warn(stack, 'scheduler', 'system', 'INVALID_CRON_EXPRESSION', { name: job.name, expression });
    return;
  }

  const task = cron.schedule(expression, async () => {
    audit.info(stack, 'scheduler', 'system', 'SCHEDULED_JOB_FIRE', { name: job.name });
    try {
      await job.fn();
    } catch (err) {
      audit.error(stack, 'scheduler', 'system', 'SCHEDULED_JOB_ERROR', {
        name: job.name, error: (err as Error).message,
      });
    }
  });

  _jobs.push(task);
  audit.info(stack, 'scheduler', 'system', 'JOB_SCHEDULED', { name: job.name, expression });
}

export async function initScheduler(stack: string): Promise<void> {
  const { nudgeOverdueGoals, processExpiredDecisions, runWatchCycle, predictiveActionsRunner, selfAssessmentLoop } =
    await import('./agents/prime/hook-runner.js');

  const { scanSAMGov } = await import('./agents/iris/index.js');
  const { scanCongress } = await import('./agents/iris/scanners/congress.js');
  const { scanThinkTanks } = await import('./agents/iris/scanners/thinktanks.js');
  const { scanDoDAnnouncments } = await import('./agents/iris/scanners/dod-announcements.js');
  const { flywheelWeeklyAudit } = await import('./agents/solomon/flywheel-weekly-audit.js');
  const { runRetention } = await import('./db.js');

  const jobs: ScheduledJob[] = [
    { name: 'nudge-overdue-goals',      expression: 'daily 08:00',      fn: () => nudgeOverdueGoals() },
    { name: 'process-expired-decisions',expression: 'daily 08:00',      fn: () => processExpiredDecisions() },
    { name: 'watch-cycle',              expression: 'every 4h',         fn: () => runWatchCycle() },
    { name: 'predictive-actions',       expression: 'every 6h',         fn: () => predictiveActionsRunner() },
    { name: 'self-assessment',          expression: 'weekly Sun 22:00', fn: () => selfAssessmentLoop() },
    { name: 'sam-gov-scan',             expression: 'every 6h',         fn: () => scanSAMGov(stack).then(() => {}) },
    { name: 'congress-scan',            expression: 'every 6h',         fn: () => scanCongress(stack).then(() => {}) },
    { name: 'thinktank-scan',           expression: 'every 6h',         fn: () => scanThinkTanks(stack).then(() => {}) },
    { name: 'dod-announcements',        expression: '0 17 * * *',       fn: () => scanDoDAnnouncments(stack).then(() => {}) },
    { name: 'flywheel-weekly-audit',    expression: 'friday 09:00',     fn: () => flywheelWeeklyAudit(stack).then(() => {}) },
    { name: 'db-retention',            expression: '0 3 * * *',        fn: async () => { runRetention(); } },
  ];

  for (const job of jobs) {
    scheduleJob(stack, job);
  }

  audit.info(stack, 'scheduler', 'system', 'SCHEDULER_INITIALIZED', { jobCount: jobs.length });
}

export function stopAllJobs(): void {
  for (const task of _jobs) task.stop();
  _jobs.length = 0;
}
