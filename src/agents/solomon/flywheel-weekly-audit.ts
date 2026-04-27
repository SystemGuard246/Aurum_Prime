// src/agents/solomon/flywheel-weekly-audit.ts
// Friday 09:00 cron: reads 7d of flywheel telemetry events and produces structured audit.

import { think } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import { getDb } from '../../db.js';

const AGENT_ID = 'curie';

export interface FlywheelAudit {
  weekEnding: string;
  eventCount: number;
  byFamily: Record<string, number>;
  highLights: string[];
  narrative: string;
  generatedAt: string;
}

export async function flywheelWeeklyAudit(stack: string): Promise<FlywheelAudit> {
  audit.info(stack, AGENT_ID, 'agent', 'SOLOMON_FLYWHEEL_AUDIT', {});

  const db = getDb();
  const rows = db.prepare(`
    SELECT family, event_type, COUNT(*) as cnt
    FROM flywheel_events
    WHERE stack = ? AND created_at >= datetime('now', '-7 days')
    GROUP BY family, event_type
    ORDER BY cnt DESC
  `).all(stack) as Array<{ family: string; event_type: string; cnt: number }>;

  const byFamily: Record<string, number> = {};
  for (const row of rows) {
    byFamily[row.family] = (byFamily[row.family] ?? 0) + row.cnt;
  }

  const totalEvents = rows.reduce((s, r) => s + r.cnt, 0);
  const topEvents = rows.slice(0, 5).map(r => `${r.family}/${r.event_type}: ${r.cnt}`);

  let narrative = `${totalEvents} flywheel events this week. Top events: ${topEvents.join('; ')}.`;
  if (totalEvents > 0) {
    const prompt = `Generate a brief weekly flywheel audit for Aurum Prime. Events this week:\n${rows.map(r => `- ${r.family}/${r.event_type}: ${r.cnt}`).join('\n')}\n\nHighlight key trends, anomalies, and recommended actions. 2 paragraphs max.`;
    const result = await think(prompt, AGENT_ID, stack);
    narrative = result.response;
  }

  return {
    weekEnding: new Date().toISOString(),
    eventCount: totalEvents,
    byFamily,
    highLights: topEvents,
    narrative,
    generatedAt: new Date().toISOString(),
  };
}
