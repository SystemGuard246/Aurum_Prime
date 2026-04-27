// src/agents/solomon/legislative-digest.ts
// Synthesizes intel_signals into brief-ready legislative digest.
// /intel command (Phase 3+).

import { think } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import { getDb } from '../../db.js';

const AGENT_ID = 'curie';

export interface LegislativeDigest {
  windowDays: number;
  signalCount: number;
  digest: string;
  highRelevanceItems: Array<{ title: string; relevance: number; source: string }>;
  generatedAt: string;
}

export async function legislativeDigest(stack: string, days = 7): Promise<LegislativeDigest> {
  audit.info(stack, AGENT_ID, 'agent', 'SOLOMON_LEGISLATIVE_DIGEST', { days });

  const db = getDb();
  const rows = db.prepare(`
    SELECT title, summary, source, relevance, captured_at
    FROM intel_signals
    WHERE captured_at >= datetime('now', '-${days} days')
    ORDER BY relevance DESC, captured_at DESC
    LIMIT 50
  `).all() as Array<{ title: string; summary?: string; source: string; relevance: number }>;

  const highRelevance = rows.filter(r => r.relevance >= 70);

  let digest = `No intel signals in the last ${days} days.`;
  if (rows.length > 0) {
    const prompt = `Synthesize the following ${rows.length} defense tech intelligence signals into a 3-paragraph brief-ready digest for a defense-AV startup. Focus on actionable insights.\n\n${rows.slice(0, 10).map(r => `- [${r.source}] ${r.title}: ${r.summary ?? ''}`).join('\n')}`;
    const result = await think(prompt, AGENT_ID, stack);
    digest = result.response;
  }

  return {
    windowDays: days,
    signalCount: rows.length,
    digest,
    highRelevanceItems: highRelevance.map(r => ({ title: r.title, relevance: r.relevance, source: r.source })),
    generatedAt: new Date().toISOString(),
  };
}
