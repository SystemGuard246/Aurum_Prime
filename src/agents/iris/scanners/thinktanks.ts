// src/agents/iris/scanners/thinktanks.ts
// Polls RSS feeds: CSIS, RUSI, CNAS, War on the Rocks.
// Filters for autonomy / unmanned / GPS-denial / EW. 6h cadence.

import { audit } from '../../../security/audit-log.js';
import { getDb } from '../../../db.js';

const AGENT_ID = 'iris';
const SOURCE = 'thinktank';

const RSS_FEEDS = [
  { name: 'CSIS',            url: 'https://www.csis.org/rss.xml' },
  { name: 'RUSI',            url: 'https://rusi.org/rss.xml' },
  { name: 'CNAS',            url: 'https://www.cnas.org/rss' },
  { name: 'WarOnTheRocks',   url: 'https://warontherocks.com/feed/' },
];

const FILTER_TERMS = [
  'autonomy', 'autonomous', 'unmanned', 'UAS', 'drone',
  'GPS-denied', 'electronic warfare', 'loitering', 'Replicator',
  'counter-UAS', 'CCA', 'attritable',
];

interface RSSItem {
  title: string;
  link: string;
  summary?: string;
  pubDate?: string;
  feedName: string;
}

function isRelevant(item: RSSItem): boolean {
  const text = `${item.title} ${item.summary ?? ''}`.toLowerCase();
  return FILTER_TERMS.some(t => text.includes(t.toLowerCase()));
}

export async function scanThinkTanks(stack: string): Promise<number> {
  audit.info(stack, AGENT_ID, 'agent', 'IRIS_THINKTANK_SCAN', { feeds: RSS_FEEDS.length });

  // Stub: real RSS fetch via node-fetch/xml2js pending Batch 5.6 activation
  const items: RSSItem[] = [];

  const db = getDb();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO intel_signals
      (id, source, signal_type, title, summary, url, relevance, raw_json, captured_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  let inserted = 0;
  for (const item of items.filter(isRelevant)) {
    const id = `thinktank-${encodeURIComponent(item.link).slice(0, 40)}-${Date.now()}`;
    insert.run(id, SOURCE, 'rss_item', item.title, item.summary ?? '', item.link, 60, JSON.stringify(item));
    inserted++;
  }

  audit.info(stack, AGENT_ID, 'agent', 'IRIS_THINKTANK_COMPLETE', { inserted });
  return inserted;
}
