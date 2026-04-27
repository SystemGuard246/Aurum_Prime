// Hook Runner — prime
// Fixes §43.2: all 5 AGI hooks registered and scheduled at stack startup.
// Phase 6A Gate 2.

import { getDb } from '../../db.js';
import { audit } from '../../security/audit-log.js';

export interface HookSchedule {
  cron: string;          // human-readable schedule description
  intervalMs?: number;   // for interval-based hooks
}

export interface RegisteredHook {
  name: string;
  fn: () => Promise<void>;
  schedule: HookSchedule;
  registeredAt: string;
}

export interface HookRunnerVerification {
  verified: boolean;
  registeredHooks: string[];
  missingHooks: string[];
  timestamp: string;
}

const REQUIRED_HOOKS = [
  'nudgeOverdueGoals',
  'processExpiredDecisions',
  'runWatchCycle',
  'predictiveActionsRunner',
  'selfAssessmentLoop',
] as const;

export type HookName = typeof REQUIRED_HOOKS[number];

// Hook registry — populated by initHookRunner()
const _registry = new Map<HookName, RegisteredHook>();

export function registerHook(name: HookName, fn: () => Promise<void>, schedule: HookSchedule): void {
  _registry.set(name, { name, fn, schedule, registeredAt: new Date().toISOString() });
}

export function resetHookRegistry(): void {
  _registry.clear();
}

// ── The 5 required hook implementations ────────────────────────────────────

export async function nudgeOverdueGoals(): Promise<void> {
  let db: ReturnType<typeof getDb>;
  try { db = getDb(); } catch { return; } // no-op if DB not ready
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const stale = db.prepare(`
    SELECT id, stack, agent_id, key FROM agent_memory
    WHERE key LIKE 'goal:%' AND updated_at < ?
    ORDER BY updated_at ASC LIMIT 50
  `).all(thirtyDaysAgo) as Array<{ id: string; stack: string; agent_id: string; key: string }>;

  for (const row of stale) {
    audit.warn(row.stack, 'hook-runner', 'agent', 'GOAL_OVERDUE', {
      goalKey: row.key, agentId: row.agent_id, staleSince: thirtyDaysAgo,
    });
  }
}

export async function processExpiredDecisions(): Promise<void> {
  let db: ReturnType<typeof getDb>;
  try { db = getDb(); } catch { return; }
  const now = new Date().toISOString();
  const expired = db.prepare(`
    SELECT id, stack FROM hitl_requests
    WHERE status = 'PENDING' AND expires_at < ?
    LIMIT 100
  `).all(now) as Array<{ id: string; stack: string }>;

  for (const row of expired) {
    db.prepare(`UPDATE hitl_requests SET status = 'EXPIRED' WHERE id = ?`).run(row.id);
    audit.info(row.stack, 'hook-runner', 'agent', 'DECISION_EXPIRED', { hitlId: row.id });
  }
}

export async function runWatchCycle(): Promise<void> {
  let db: ReturnType<typeof getDb>;
  try { db = getDb(); } catch { return; }
  const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const recentHeartbeats = db.prepare(`
    SELECT stack, COUNT(*) as cnt FROM heartbeat_records
    WHERE recorded_at > ? GROUP BY stack
  `).all(fiveMinAgo) as Array<{ stack: string; cnt: number }>;

  const activeStacks = new Set(recentHeartbeats.map(r => r.stack));
  const knownStacks = ['prime', 'engineering', 'capital', 'commercial', 'people', 'marketing', 'executive'];
  for (const s of knownStacks) {
    if (!activeStacks.has(s)) {
      audit.warn('prime', 'hook-runner', 'agent', 'WATCH_CYCLE_SILENT_STACK', { silentStack: s });
    }
  }
}

export async function predictiveActionsRunner(): Promise<void> {
  let db: ReturnType<typeof getDb>;
  try { db = getDb(); } catch { return; }
  const signals = db.prepare(`
    SELECT id, stack, agent_id, value FROM agent_memory
    WHERE key LIKE 'signal:%' AND updated_at > datetime('now', '-6 hours')
    ORDER BY updated_at DESC LIMIT 200
  `).all() as Array<{ id: string; stack: string; agent_id: string; value: string }>;

  for (const sig of signals) {
    try {
      const parsed = JSON.parse(sig.value) as { priority?: string; actionable?: boolean };
      if (parsed.priority === 'high' && parsed.actionable) {
        audit.info(sig.stack, 'hook-runner', 'agent', 'PREDICTIVE_ACTION_QUEUED', {
          signalId: sig.id, agentId: sig.agent_id,
        });
      }
    } catch {
      // malformed signal — skip
    }
  }
}

export async function selfAssessmentLoop(): Promise<void> {
  let db: ReturnType<typeof getDb>;
  try { db = getDb(); } catch { return; }
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const tasks = db.prepare(`
    SELECT agent_id, stack,
           COUNT(*) as total,
           SUM(CASE WHEN value LIKE '%"status":"completed"%' THEN 1 ELSE 0 END) as completed
    FROM agent_memory
    WHERE key LIKE 'task:%' AND created_at > ?
    GROUP BY agent_id, stack
  `).all(oneWeekAgo) as Array<{ agent_id: string; stack: string; total: number; completed: number }>;

  for (const row of tasks) {
    const successRate = row.total > 0 ? row.completed / row.total : 0;
    if (successRate < 0.5 && row.total >= 5) {
      audit.warn(row.stack, 'hook-runner', 'agent', 'AGENT_LOW_SUCCESS_RATE', {
        agentId: row.agent_id, successRate, total: row.total,
      });
    }
  }
}

// ── Init ────────────────────────────────────────────────────────────────────

export function initHookRunner(): void {
  registerHook('nudgeOverdueGoals', nudgeOverdueGoals, {
    cron: 'daily at 08:00 local',
    intervalMs: 86_400_000,
  });
  registerHook('processExpiredDecisions', processExpiredDecisions, {
    cron: 'daily at 08:00 local',
    intervalMs: 86_400_000,
  });
  registerHook('runWatchCycle', runWatchCycle, {
    cron: 'every 4 hours',
    intervalMs: 14_400_000,
  });
  registerHook('predictiveActionsRunner', predictiveActionsRunner, {
    cron: 'every 6 hours',
    intervalMs: 21_600_000,
  });
  registerHook('selfAssessmentLoop', selfAssessmentLoop, {
    cron: 'weekly Sunday 22:00 local',
    intervalMs: 604_800_000,
  });
}

// ── Verification ────────────────────────────────────────────────────────────

export async function verifyHookRunner(): Promise<HookRunnerVerification> {
  const registeredHooks = Array.from(_registry.keys());
  const missingHooks = REQUIRED_HOOKS.filter(h => !_registry.has(h));

  if (missingHooks.length > 0) {
    throw new Error(`HOOK_MISSING_ERROR: missing hooks: ${missingHooks.join(', ')}`);
  }

  const result: HookRunnerVerification = {
    verified: true,
    registeredHooks,
    missingHooks: [],
    timestamp: new Date().toISOString(),
  };

  console.log(`HOOKS_VERIFIED stack=prime hooks=${registeredHooks.join(',')} timestamp=${result.timestamp}`);
  return result;
}

export const hookRunner = {
  nudgeOverdueGoals,
  processExpiredDecisions,
  runWatchCycle,
  predictiveActionsRunner,
  selfAssessmentLoop,
  verifyHookRunner,
  initHookRunner,
  registerHook,
  resetHookRegistry,
  getRegistry: () => new Map(_registry),
};
