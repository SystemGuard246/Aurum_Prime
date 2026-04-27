// src/runtime/ledger-producer.ts
// Appends typed events to the flywheel_events ledger table.
// Event families: clearance | prime | intel | fms | itar | aukus | stanag | export | telemetry | flywheel

import { getDb } from '../db.js';
import { audit } from '../security/audit-log.js';

export type LedgerFamily =
  | 'clearance' | 'prime' | 'intel' | 'fms'
  | 'itar' | 'aukus' | 'stanag' | 'export'
  | 'telemetry' | 'flywheel';

export interface LedgerEvent {
  id: string;
  family: LedgerFamily;
  event_type: string;
  stack: string;
  agent_id?: string;
  payload: unknown;
}

export function emitLedgerEvent(params: {
  family: LedgerFamily;
  event_type: string;
  stack: string;
  agent_id?: string;
  payload?: unknown;
}): string {
  const id = `${params.family}-${params.event_type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  const db = getDb();
  db.prepare(`
    INSERT INTO flywheel_events (id, family, event_type, stack, agent_id, payload, created_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
  `).run(
    id,
    params.family,
    params.event_type,
    params.stack,
    params.agent_id ?? null,
    JSON.stringify(params.payload ?? {}),
  );

  audit.info(params.stack, params.agent_id ?? 'system', 'agent', 'LEDGER_EVENT_EMITTED', {
    id, family: params.family, event_type: params.event_type,
  });

  return id;
}

// Typed convenience emitters
export const ledger = {
  clearance: (stack: string, event: string, payload?: unknown) =>
    emitLedgerEvent({ family: 'clearance', event_type: event, stack, payload }),
  prime: (stack: string, event: string, payload?: unknown) =>
    emitLedgerEvent({ family: 'prime', event_type: event, stack, payload }),
  intel: (stack: string, event: string, payload?: unknown) =>
    emitLedgerEvent({ family: 'intel', event_type: event, stack, payload }),
  fms: (stack: string, event: string, payload?: unknown) =>
    emitLedgerEvent({ family: 'fms', event_type: event, stack, payload }),
  itar: (stack: string, event: string, payload?: unknown) =>
    emitLedgerEvent({ family: 'itar', event_type: event, stack, payload }),
  telemetry: (stack: string, event: string, payload?: unknown) =>
    emitLedgerEvent({ family: 'telemetry', event_type: event, stack, payload }),
  flywheel: (stack: string, event: string, payload?: unknown) =>
    emitLedgerEvent({ family: 'flywheel', event_type: event, stack, payload }),
};
