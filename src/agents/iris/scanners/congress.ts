// src/agents/iris/scanners/congress.ts
// Tracks NDAA amendments, HASC/SASC markups, appropriations drafts via Congress.gov API.
// 6h cadence. Writes to intel_signals table.

import { audit } from '../../../security/audit-log.js';
import { getDb } from '../../../db.js';

const AGENT_ID = 'iris';
const SOURCE = 'congress';

const RELEVANCE_KEYWORDS = [
  'autonomous', 'unmanned', 'UAS', 'drone', 'loitering munition',
  'GPS-denied', 'EW', 'electronic warfare', 'replicator', 'CCA',
  'counter-UAS', 'counter-drone', 'autonomy', 'AI', 'machine learning',
];

interface CongressRecord {
  billNumber?: string;
  title: string;
  summary?: string;
  committee?: string;
  updateDate?: string;
  url?: string;
}

function scoreRelevance(text: string): number {
  const lower = text.toLowerCase();
  const hits = RELEVANCE_KEYWORDS.filter(k => lower.includes(k.toLowerCase())).length;
  return Math.min(hits * 15, 100);
}

export async function scanCongress(stack: string): Promise<number> {
  audit.info(stack, AGENT_ID, 'agent', 'IRIS_CONGRESS_SCAN', {});

  // Stub: real Congress.gov API call via CONGRESS_GOV_API_KEY pending Batch 5.6 activation
  const records: CongressRecord[] = [];

  const db = getDb();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO intel_signals
      (id, source, signal_type, title, summary, url, relevance, raw_json, captured_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  let inserted = 0;
  for (const rec of records) {
    const relevance = scoreRelevance(`${rec.title} ${rec.summary ?? ''}`);
    if (relevance < 20) continue;

    const id = `congress-${rec.billNumber ?? Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    insert.run(id, SOURCE, 'ndaa_amendment', rec.title, rec.summary ?? '', rec.url ?? '', relevance, JSON.stringify(rec));
    inserted++;
  }

  audit.info(stack, AGENT_ID, 'agent', 'IRIS_CONGRESS_COMPLETE', { inserted });
  return inserted;
}
