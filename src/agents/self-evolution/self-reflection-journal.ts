// src/agents/self-evolution/self-reflection-journal.ts
// Logs structured reflections; generates LLM learnings via heartbeatThink();
// detects trends when 5+ reflections share the same tag.

import { heartbeatThink } from '../../brain.js';
import { audit } from '../../security/audit-log.js';

export interface ReflectionEntry {
  id: string;
  agentId: string;
  stack: string;
  event: string;
  outcome: 'success' | 'failure' | 'partial';
  wouldDoDifferently?: string;
  learning?: string;
  tags: string[];
  ts: string;
}

export interface TrendReport {
  tag: string;
  count: number;
  recentEntries: string[];
  suggestedAction: string;
}

const TREND_THRESHOLD = 5;
const _journal: ReflectionEntry[] = [];

export function logReflection(entry: Omit<ReflectionEntry, 'id' | 'ts'>): ReflectionEntry {
  const full: ReflectionEntry = {
    ...entry,
    id: `reflection-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ts: new Date().toISOString(),
  };
  _journal.push(full);

  audit.info(entry.stack, entry.agentId, 'evolution', 'REFLECTION_LOGGED', {
    event: entry.event, outcome: entry.outcome, tags: entry.tags,
  });

  return full;
}

export async function generateLearning(entryId: string, stack: string): Promise<void> {
  const entry = _journal.find(e => e.id === entryId);
  if (!entry) return;

  const prompt = `Reflect on this agent event:
Event: ${entry.event}
Outcome: ${entry.outcome}
Agent: ${entry.agentId}

Provide:
1. Key learning (1 sentence)
2. What would you do differently? (1 sentence or "Nothing")`;

  const response = await heartbeatThink(prompt, entry.agentId, stack);

  const learningMatch = response.match(/Key learning[:\s]+(.+?)(?:\n|$)/i);
  const diffMatch = response.match(/differently[:\s]+(.+?)(?:\n|$)/i);

  entry.learning = learningMatch?.[1]?.trim() ?? response.slice(0, 120);
  entry.wouldDoDifferently = diffMatch?.[1]?.trim();

  audit.info(stack, entry.agentId, 'evolution', 'LEARNING_GENERATED', { entryId });
}

export function getRecentReflections(stack: string, limit = 20): ReflectionEntry[] {
  return _journal
    .filter(e => e.stack === stack)
    .slice(-limit);
}

export function getTrends(stack: string): TrendReport[] {
  const tagCounts = new Map<string, ReflectionEntry[]>();

  for (const entry of _journal.filter(e => e.stack === stack)) {
    for (const tag of entry.tags) {
      const existing = tagCounts.get(tag) ?? [];
      existing.push(entry);
      tagCounts.set(tag, existing);
    }
  }

  const trends: TrendReport[] = [];
  for (const [tag, entries] of tagCounts) {
    if (entries.length >= TREND_THRESHOLD) {
      const failCount = entries.filter(e => e.outcome === 'failure').length;
      trends.push({
        tag,
        count: entries.length,
        recentEntries: entries.slice(-3).map(e => e.event),
        suggestedAction: failCount > entries.length / 2
          ? `High failure rate (${failCount}/${entries.length}) — consider skill synthesis`
          : `Recurring pattern — consider automation`,
      });
    }
  }

  return trends;
}

export function clearJournal(): void {
  _journal.length = 0;
}

export function journalSize(): number {
  return _journal.length;
}
