// src/learning/pattern-engine.ts
// Detects recurring patterns across agent operations.
// Tracks time-of-day, revenue stage, ops success rates, agent usage frequency.

import { getDb } from '../db.js';
import { audit } from '../security/audit-log.js';

export interface PatternRecord {
  patternKey: string;
  count: number;
  lastSeen: string;
  metadata?: unknown;
}

export function logPattern(
  patternKey: string,
  stack: string,
  agentId: string,
  metadata?: unknown,
): void {
  const db = getDb();
  const existing = db.prepare('SELECT count FROM ops_patterns WHERE pattern_key = ?').get(patternKey) as { count: number } | undefined;

  if (existing) {
    db.prepare(`
      UPDATE ops_patterns SET count = count + 1, last_seen = datetime('now'), metadata = ?
      WHERE pattern_key = ?
    `).run(metadata ? JSON.stringify(metadata) : null, patternKey);
  } else {
    db.prepare(`
      INSERT INTO ops_patterns (id, pattern_key, count, last_seen, metadata)
      VALUES (?, ?, 1, datetime('now'), ?)
    `).run(`pattern-${Date.now()}`, patternKey, metadata ? JSON.stringify(metadata) : null);
  }

  audit.info(stack, agentId, 'agent', 'PATTERN_LOGGED', { patternKey });
}

export function getTopPatterns(limit = 10): PatternRecord[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT pattern_key, count, last_seen, metadata
    FROM ops_patterns ORDER BY count DESC LIMIT ?
  `).all(limit) as Array<{ pattern_key: string; count: number; last_seen: string; metadata?: string }>;

  return rows.map(r => ({
    patternKey: r.pattern_key,
    count: r.count,
    lastSeen: r.last_seen,
    metadata: r.metadata ? JSON.parse(r.metadata) : undefined,
  }));
}

export function getPattern(patternKey: string): PatternRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM ops_patterns WHERE pattern_key = ?').get(patternKey) as
    { pattern_key: string; count: number; last_seen: string; metadata?: string } | undefined;

  if (!row) return null;
  return {
    patternKey: row.pattern_key,
    count: row.count,
    lastSeen: row.last_seen,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
  };
}
