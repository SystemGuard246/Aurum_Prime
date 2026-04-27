// src/agents/iris/scanners/por-strategy.ts
// Tracks Replicator, CCA, RCV, FTUAS acquisition-strategy documents.
// Parses strategy doc changes and writes intel_signals.

import { audit } from '../../../security/audit-log.js';
import { getDb } from '../../../db.js';

const AGENT_ID = 'iris';
const SOURCE = 'dod';

interface StrategyDoc {
  programName: string;
  docType: string;   // POR|RFI|RFP|DRFP|Amendment
  title: string;
  summary?: string;
  url?: string;
  publishedAt?: string;
}

const TRACKED_PROGRAMS = [
  'Replicator',
  'CCA',        // Collaborative Combat Aircraft
  'RCV',        // Robotic Combat Vehicle
  'FTUAS',      // Future Tactical UAS
  'SUAS',       // Small UAS
  'MUMT-X',     // Manned-Unmanned Teaming
  'FLRAA',      // Future Long-Range Assault Aircraft
];

export async function scanPORStrategy(stack: string): Promise<number> {
  audit.info(stack, AGENT_ID, 'agent', 'IRIS_POR_SCAN', { programs: TRACKED_PROGRAMS.length });

  // Stub: real POR tracking via SAM.gov advanced search + DoD PRAT pending Batch 5.6 activation
  const docs: StrategyDoc[] = [];

  const db = getDb();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO intel_signals
      (id, source, signal_type, title, summary, url, relevance, raw_json, captured_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  let inserted = 0;
  for (const doc of docs) {
    const isTracked = TRACKED_PROGRAMS.some(p => doc.title.includes(p) || doc.programName.includes(p));
    if (!isTracked) continue;

    const id = `por-${doc.programName.replace(/\s+/g, '-')}-${Date.now()}`;
    insert.run(id, SOURCE, 'strategy_doc', doc.title, doc.summary ?? '', doc.url ?? '', 85, JSON.stringify(doc));
    inserted++;
  }

  audit.info(stack, AGENT_ID, 'agent', 'IRIS_POR_COMPLETE', { inserted });
  return inserted;
}
