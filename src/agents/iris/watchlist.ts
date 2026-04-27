// src/agents/iris/watchlist.ts
// Solicitation watchlist — pin a SAM.gov notice ID and get alerted the instant
// an amendment, Q&A posting, or award notice drops against it.
//
// Operator commands:
//   /watch <noticeId> [label]   — add to watchlist
//   /unwatch <noticeId>         — remove from watchlist
//   /watchlist                  — list all watched solicitations

import { audit } from '../../security/audit-log.js';
import { getDb } from '../../db.js';

const AGENT_ID = 'iris';

export interface WatchEntry {
  noticeId: string;
  label: string;
  addedBy: string;    // chatId
  addedAt: string;
  lastCheckedAt?: string;
  lastEventType?: string;
  alertCount: number;
}

export interface WatchAlert {
  noticeId: string;
  label: string;
  eventType: 'AMENDMENT' | 'QA_POSTED' | 'AWARD_NOTICE' | 'CANCELLED' | 'EXTENDED';
  summary: string;
  detectedAt: string;
}

// ── Storage (agent_memory table, key = watchlist:<noticeId>) ──────────────────

export function addToWatchlist(noticeId: string, label: string, chatId: string, stack: string): WatchEntry {
  const db = getDb();
  const entry: WatchEntry = {
    noticeId,
    label: label || noticeId,
    addedBy: chatId,
    addedAt: new Date().toISOString(),
    alertCount: 0,
  };

  db.prepare(`
    INSERT OR REPLACE INTO agent_memory (id, stack, agent_id, key, value, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).run(
    `watchlist-${noticeId}`,
    stack,
    AGENT_ID,
    `watchlist:${noticeId}`,
    JSON.stringify(entry),
  );

  audit.info(stack, AGENT_ID, 'agent', 'WATCHLIST_ADD', { noticeId, label, chatId });
  return entry;
}

export function removeFromWatchlist(noticeId: string, stack: string): boolean {
  const db = getDb();
  const result = db.prepare(`DELETE FROM agent_memory WHERE stack = ? AND agent_id = ? AND key = ?`)
    .run(stack, AGENT_ID, `watchlist:${noticeId}`);
  return result.changes > 0;
}

export function getWatchlist(stack: string): WatchEntry[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT value FROM agent_memory WHERE stack = ? AND agent_id = ? AND key LIKE 'watchlist:%'
  `).all(stack, AGENT_ID) as Array<{ value: string }>;

  return rows.map(r => JSON.parse(r.value) as WatchEntry);
}

// ── Check for updates ─────────────────────────────────────────────────────────

export async function checkWatchlist(stack: string): Promise<WatchAlert[]> {
  const entries = getWatchlist(stack);
  if (entries.length === 0) return [];

  audit.info(stack, AGENT_ID, 'agent', 'WATCHLIST_CHECK', { count: entries.length });

  const alerts: WatchAlert[] = [];

  for (const entry of entries) {
    // Stub: real SAM.gov polling via /opportunities/<noticeId>/history pending API activation
    const changes = await pollNoticeChanges(entry.noticeId);

    for (const change of changes) {
      const alert: WatchAlert = {
        noticeId: entry.noticeId,
        label: entry.label,
        eventType: change.type,
        summary: change.summary,
        detectedAt: new Date().toISOString(),
      };
      alerts.push(alert);

      // Update entry
      entry.lastCheckedAt = new Date().toISOString();
      entry.lastEventType = change.type;
      entry.alertCount++;

      const db = getDb();
      db.prepare(`UPDATE agent_memory SET value = ?, updated_at = datetime('now') WHERE key = ? AND stack = ?`)
        .run(JSON.stringify(entry), `watchlist:${entry.noticeId}`, stack);

      audit.info(stack, AGENT_ID, 'agent', 'WATCHLIST_ALERT', {
        noticeId: entry.noticeId, eventType: change.type,
      });
    }
  }

  return alerts;
}

async function pollNoticeChanges(
  _noticeId: string,
): Promise<Array<{ type: WatchAlert['eventType']; summary: string }>> {
  // Stub — real SAM.gov /opportunities/{id}/changes API call pending
  return [];
}

export function formatWatchlistForTelegram(entries: WatchEntry[]): string {
  if (entries.length === 0) return 'No solicitations on watchlist.';
  return [
    `Watching ${entries.length} solicitation(s):`,
    ...entries.map(e =>
      `• [${e.label}] ${e.noticeId} — added ${e.addedAt.slice(0, 10)}, ${e.alertCount} alerts`
    ),
  ].join('\n');
}
