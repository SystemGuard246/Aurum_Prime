// src/agents/iris/scanners/dod-announcements.ts
// Daily ~5PM ET fetch of DoD contract announcements.
// Cross-references with USASpending.gov; tags competitors.

import { audit } from '../../../security/audit-log.js';
import { getDb } from '../../../db.js';

const AGENT_ID = 'iris';
const SOURCE = 'dod';

const COMPETITOR_KEYWORDS = [
  'Shield AI', 'Joby', 'Joby Aviation', 'Anduril', 'Skydio',
  'AeroVironment', 'Textron', 'General Atomics', 'Northrop Grumman',
  'L3Harris', 'Kratos', 'Joby', 'Wisk', 'Reliable Robotics',
];

const RELEVANCE_NAICS = ['336411', '336413', '517410', '541512', '541330'];

interface DoDAnnouncement {
  id: string;
  title: string;
  awardee: string;
  value_usd: number;
  naics?: string;
  description?: string;
  award_date?: string;
}

function isCompetitorAward(ann: DoDAnnouncement): boolean {
  const text = `${ann.title} ${ann.awardee}`.toLowerCase();
  return COMPETITOR_KEYWORDS.some(c => text.includes(c.toLowerCase()));
}

export async function scanDoDAnnouncments(stack: string): Promise<number> {
  audit.info(stack, AGENT_ID, 'agent', 'IRIS_DOD_SCAN', {});

  // Stub: real DoD announcements API + USASpending.gov pending Batch 5.6 activation
  const announcements: DoDAnnouncement[] = [];

  const db = getDb();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO intel_signals
      (id, source, signal_type, title, summary, relevance, raw_json, captured_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  let inserted = 0;
  for (const ann of announcements) {
    const naicsMatch = RELEVANCE_NAICS.some(n => ann.naics?.startsWith(n));
    const competitor = isCompetitorAward(ann);
    if (!naicsMatch && !competitor) continue;

    const relevance = competitor ? 80 : 55;
    const summary = `${ann.awardee} awarded $${ann.value_usd.toLocaleString()}${competitor ? ' [COMPETITOR]' : ''}`;
    insert.run(ann.id, SOURCE, 'contract_award', ann.title, summary, relevance, JSON.stringify(ann));
    inserted++;
  }

  audit.info(stack, AGENT_ID, 'agent', 'IRIS_DOD_COMPLETE', { inserted });
  return inserted;
}
