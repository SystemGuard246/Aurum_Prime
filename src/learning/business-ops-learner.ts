// src/learning/business-ops-learner.ts
// Correlates strategies to revenue stage advancement.
// Tracks which approaches produce pipeline movement.

import { getDb } from '../db.js';
import { audit } from '../security/audit-log.js';

export interface StrategyRecord {
  id: string;
  strategy: string;
  context: string;
  outcomeType: 'revenue_stage_advance' | 'pipeline_move' | 'deal_closed' | 'neutral' | 'negative';
  confidence: number;
  ts: string;
}

export function trackStrategy(
  strategy: string,
  context: string,
  outcomeType: StrategyRecord['outcomeType'],
  confidence: number,
  stack: string,
  agentId: string,
): void {
  const db = getDb();
  const id = `strategy-${Date.now()}`;

  // Store as an ops_pattern keyed by strategy+outcome
  const patternKey = `strategy:${strategy}:${outcomeType}`;
  const existing = db.prepare('SELECT count FROM ops_patterns WHERE pattern_key = ?').get(patternKey) as { count: number } | undefined;

  const metadata = JSON.stringify({ context, confidence, strategy, outcomeType });
  if (existing) {
    db.prepare(`UPDATE ops_patterns SET count = count + 1, last_seen = datetime('now'), metadata = ? WHERE pattern_key = ?`)
      .run(metadata, patternKey);
  } else {
    db.prepare(`INSERT INTO ops_patterns (id, pattern_key, count, last_seen, metadata) VALUES (?, ?, 1, datetime('now'), ?)`)
      .run(id, patternKey, metadata);
  }

  audit.info(stack, agentId, 'agent', 'STRATEGY_TRACKED', { strategy, outcomeType, confidence });
}

export function getWinningStrategies(limit = 5): Array<{ strategy: string; count: number; confidence: number }> {
  const db = getDb();
  const rows = db.prepare(`
    SELECT pattern_key, count, metadata
    FROM ops_patterns
    WHERE pattern_key LIKE 'strategy:%:revenue_stage_advance'
       OR pattern_key LIKE 'strategy:%:deal_closed'
    ORDER BY count DESC LIMIT ?
  `).all(limit) as Array<{ pattern_key: string; count: number; metadata?: string }>;

  return rows.map(r => {
    const meta = r.metadata ? JSON.parse(r.metadata) as { strategy?: string; confidence?: number } : {};
    return {
      strategy: meta.strategy ?? r.pattern_key,
      count: r.count,
      confidence: meta.confidence ?? 0.5,
    };
  });
}
