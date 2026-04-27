// src/tools/sbir-matcher/topic-database.ts
// Local cache of SBIR topics. Syncs from sbir-client.ts on a 24h schedule.
// Prevents repeated API calls and enables offline scoring.

import { audit } from '../../security/audit-log.js';
import type { SbirTopic } from '../../intel/sbir-client.js';

const AGENT_ID = 'iris';

export async function upsertTopics(stack: string, topics: SbirTopic[]): Promise<number> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_DB_UPSERT', { count: topics.length });
  // TODO: implement — INSERT OR REPLACE INTO sbir_topics (topic_id, ...) VALUES (...)
  //   Return count of rows upserted.
  return 0;
}

export async function getOpenTopics(stack: string): Promise<SbirTopic[]> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_DB_GET_OPEN', {});
  // TODO: implement — SELECT * FROM sbir_topics WHERE close_date > datetime('now') ORDER BY close_date ASC
  return [];
}

export async function getTopicById(stack: string, topicId: string): Promise<SbirTopic | null> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_DB_GET_ONE', { topicId });
  // TODO: implement — SELECT * FROM sbir_topics WHERE topic_id = ?
  return null;
}

export async function purgeExpiredTopics(stack: string): Promise<number> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_DB_PURGE', {});
  // TODO: implement — DELETE FROM sbir_topics WHERE close_date < datetime('now', '-30 days')
  return 0;
}
