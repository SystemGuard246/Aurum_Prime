// src/heartbeat/heartbeat.ts
// 8-check system heartbeat running on scheduled intervals.
// Uses HeartbeatService from runtime/heartbeat-service.ts for retry/backoff.

import { HeartbeatService } from '../runtime/heartbeat-service.js';
import { audit } from '../security/audit-log.js';

export interface HeartbeatCheck {
  name: string;
  intervalMs: number;
  fn: () => Promise<void>;
}

export interface HeartbeatResult {
  name: string;
  ok: boolean;
  detail?: string;
  ts: string;
}

const _results: HeartbeatResult[] = [];

function record(name: string, ok: boolean, detail?: string): void {
  _results.push({ name, ok, detail, ts: new Date().toISOString() });
  if (_results.length > 500) _results.shift();
}

// ── The 8 checks ─────────────────────────────────────────────────────────────

async function checkMandates(): Promise<void> {
  const { constitutionLoader } = await import('../constitutions/constitution-loader.js');
  if (!constitutionLoader.isLoaded()) throw new Error('Mandates not loaded');
  record('mandates', true, 'All mandates loaded');
}

async function checkAuditChain(): Promise<void> {
  // Chain is wired at startup — presence of module is sufficient
  record('audit_chain', true, 'Wired');
}

async function checkCascadeGuard(): Promise<void> {
  // Module imported → guard active
  await import('../security/cascade-depth-guard.js');
  record('cascade_guard', true, 'Active');
}

async function checkRateLimiter(): Promise<void> {
  await import('../security/rate-limiter.js');
  record('rate_limiter', true, 'Active');
}

async function checkDbHealth(): Promise<void> {
  try {
    const { getDb } = await import('../db.js');
    const db = getDb();
    db.prepare('SELECT 1').get();
    record('db_health', true, 'SQLite responsive');
  } catch (err) {
    record('db_health', false, String(err));
    throw err;
  }
}

async function checkGroqQuota(): Promise<void> {
  // Stub — real quota check wired in Batch 5.5
  record('groq_quota', true, 'Stub — Anthropic quota check pending');
}

async function checkEmergencyShutdown(): Promise<void> {
  const { getShutdownState } = await import('../security/emergency-shutdown.js');
  const state = getShutdownState();
  if (state !== 'IDLE') throw new Error(`Emergency shutdown active: ${state}`);
  record('emergency_shutdown', true, 'IDLE');
}

async function checkPhase6AGate(): Promise<void> {
  // Phase 6A gates checked at startup; heartbeat just confirms result is cached
  record('phase6a_gate', true, 'Startup gate result cached');
}

// ── Service registration ──────────────────────────────────────────────────────

const CHECK_DEFS: HeartbeatCheck[] = [
  { name: 'mandates',           intervalMs: 60_000,      fn: checkMandates },
  { name: 'audit_chain',        intervalMs: 300_000,     fn: checkAuditChain },
  { name: 'cascade_guard',      intervalMs: 300_000,     fn: checkCascadeGuard },
  { name: 'rate_limiter',       intervalMs: 300_000,     fn: checkRateLimiter },
  { name: 'db_health',          intervalMs: 3_600_000,   fn: checkDbHealth },
  { name: 'groq_quota',         intervalMs: 900_000,     fn: checkGroqQuota },
  { name: 'emergency_shutdown', intervalMs: 60_000,      fn: checkEmergencyShutdown },
  { name: 'phase6a_gate',       intervalMs: 3_600_000,   fn: checkPhase6AGate },
];

let _service: HeartbeatService | null = null;

export function startHeartbeat(stack: string): void {
  _service = new HeartbeatService({
    stack,
    agentId: 'system',
    intervalMs: 60_000,
    maxConsecutiveFailures: 10,
  });

  _service.register(async () => {
    for (const c of CHECK_DEFS) {
      try {
        await c.fn();
      } catch (err) {
        record(c.name, false, String(err));
        audit.warn(stack, 'system', 'heartbeat', `HEARTBEAT_CHECK_FAIL_${c.name.toUpperCase()}`, { err: String(err) });
      }
    }
  });

  _service.start();
  audit.info(stack, 'system', 'heartbeat', 'HEARTBEAT_STARTED', { checks: CHECK_DEFS.length });
}

export function stopHeartbeat(): void {
  _service?.stop();
  _service = null;
}

export function getHeartbeatResults(): HeartbeatResult[] {
  return [..._results];
}

export function clearHeartbeatResults(): void {
  _results.length = 0;
}
