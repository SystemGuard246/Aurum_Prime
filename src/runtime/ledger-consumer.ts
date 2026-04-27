// src/runtime/ledger-consumer.ts
// Reads and processes flywheel_events ledger entries.
// Supports polling by family, batch processing, and cursor-based replay.

import { getDb } from '../db.js';
import type { LedgerFamily } from './ledger-producer.js';

export interface LedgerEventRow {
  id: string;
  family: string;
  event_type: string;
  stack: string;
  agent_id?: string;
  payload: unknown;
  created_at: string;
}

export type LedgerHandler = (event: LedgerEventRow) => Promise<void> | void;

const _handlers = new Map<string, LedgerHandler[]>();

export function registerLedgerHandler(
  family: LedgerFamily,
  event_type: string,
  handler: LedgerHandler,
): void {
  const key = `${family}:${event_type}`;
  const existing = _handlers.get(key) ?? [];
  existing.push(handler);
  _handlers.set(key, existing);
}

export function registerFamilyHandler(family: LedgerFamily, handler: LedgerHandler): void {
  registerLedgerHandler(family, '*', handler);
}

export async function processNewEvents(
  stack: string,
  sinceId?: string,
  limit = 100,
): Promise<string | undefined> {
  const db = getDb();

  const rows = (sinceId
    ? db.prepare(`
        SELECT * FROM flywheel_events
        WHERE stack = ? AND id > ?
        ORDER BY created_at ASC LIMIT ?
      `).all(stack, sinceId, limit)
    : db.prepare(`
        SELECT * FROM flywheel_events
        WHERE stack = ?
        ORDER BY created_at ASC LIMIT ?
      `).all(stack, limit)
  ) as Array<{ id: string; family: string; event_type: string; stack: string; agent_id?: string; payload: string; created_at: string }>;

  let lastId: string | undefined;

  for (const raw of rows) {
    const event: LedgerEventRow = {
      ...raw,
      payload: JSON.parse(raw.payload),
    };

    const specificHandlers = _handlers.get(`${event.family}:${event.event_type}`) ?? [];
    const wildcardHandlers = _handlers.get(`${event.family}:*`) ?? [];

    for (const h of [...specificHandlers, ...wildcardHandlers]) {
      await h(event);
    }

    lastId = event.id;
  }

  return lastId;
}

export function queryEvents(params: {
  stack: string;
  family?: LedgerFamily;
  event_type?: string;
  since?: string;  // ISO date
  limit?: number;
}): LedgerEventRow[] {
  const db = getDb();

  let sql = `SELECT * FROM flywheel_events WHERE stack = ?`;
  const args: unknown[] = [params.stack];

  if (params.family) { sql += ` AND family = ?`; args.push(params.family); }
  if (params.event_type) { sql += ` AND event_type = ?`; args.push(params.event_type); }
  if (params.since) { sql += ` AND created_at >= ?`; args.push(params.since); }

  sql += ` ORDER BY created_at DESC LIMIT ?`;
  args.push(params.limit ?? 50);

  const rows = db.prepare(sql).all(...args) as Array<{
    id: string; family: string; event_type: string; stack: string;
    agent_id?: string; payload: string; created_at: string;
  }>;

  return rows.map(r => ({ ...r, payload: JSON.parse(r.payload) }));
}

export function clearLedgerHandlers(): void {
  _handlers.clear();
}
