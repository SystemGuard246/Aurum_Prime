// src/security/audit-log.ts
// Central structured audit log for all stacks.
// Every security, agent, system, and evolution event goes through logAudit().
// HMAC chain integrity is wired via audit-chain.ts.

import { createHash } from 'crypto';

// ── Category / severity enums ────────────────────────────────────────────────

export type AuditCategory =
  | 'security'
  | 'heartbeat'
  | 'agent'
  | 'system'
  | 'evolution'
  | 'gateway'
  | 'llm'
  | 'hitl'
  | 'agi';

export type AuditSeverity = 'info' | 'warn' | 'error' | 'critical';

// ── Audit entry ──────────────────────────────────────────────────────────────

export interface AuditEntry {
  id: string;               // sha256(timestamp + stack + category + event)[:16]
  timestamp: string;        // ISO-8601
  stack: string;
  agentId: string;
  category: AuditCategory;
  severity: AuditSeverity;
  event: string;            // SCREAMING_SNAKE_CASE event name
  payload: Record<string, unknown>;
  chainHash?: string;       // HMAC chain — set by audit-chain.ts
  requestId?: string;       // propagated for cascade depth tracking
}

// ── In-process log + optional external sink ──────────────────────────────────

type AuditSink = (entry: AuditEntry) => void | Promise<void>;

const _log: AuditEntry[] = [];
const _sinks: AuditSink[] = [];

export function registerAuditSink(sink: AuditSink): void {
  _sinks.push(sink);
}

export function getAuditLog(): readonly AuditEntry[] {
  return _log;
}

export function clearAuditLog(): void {
  _log.length = 0;
}

// ── Core logAudit() ──────────────────────────────────────────────────────────

export function logAudit(
  stack: string,
  agentId: string,
  category: AuditCategory,
  severity: AuditSeverity,
  event: string,
  payload: Record<string, unknown> = {},
  requestId?: string,
): AuditEntry {
  const timestamp = new Date().toISOString();
  const id = createHash('sha256')
    .update(`${timestamp}${stack}${category}${event}`)
    .digest('hex')
    .slice(0, 16);

  const entry: AuditEntry = {
    id,
    timestamp,
    stack,
    agentId,
    category,
    severity,
    event,
    payload,
    requestId,
  };

  _log.push(entry);
  for (const sink of _sinks) {
    void sink(entry);
  }

  if (severity === 'critical' || severity === 'error') {
    console.error(`[AUDIT][${severity.toUpperCase()}] ${stack}/${agentId} ${event}`, payload);
  }

  return entry;
}

// ── Convenience wrappers ──────────────────────────────────────────────────────

export const audit = {
  info:     (stack: string, agentId: string, cat: AuditCategory, event: string, payload?: Record<string, unknown>, requestId?: string) =>
              logAudit(stack, agentId, cat, 'info',     event, payload, requestId),
  warn:     (stack: string, agentId: string, cat: AuditCategory, event: string, payload?: Record<string, unknown>, requestId?: string) =>
              logAudit(stack, agentId, cat, 'warn',     event, payload, requestId),
  error:    (stack: string, agentId: string, cat: AuditCategory, event: string, payload?: Record<string, unknown>, requestId?: string) =>
              logAudit(stack, agentId, cat, 'error',    event, payload, requestId),
  critical: (stack: string, agentId: string, cat: AuditCategory, event: string, payload?: Record<string, unknown>, requestId?: string) =>
              logAudit(stack, agentId, cat, 'critical', event, payload, requestId),
};
