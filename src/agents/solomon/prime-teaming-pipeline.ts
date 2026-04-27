// src/agents/solomon/prime-teaming-pipeline.ts
// Returns prime teaming pipeline grouped by stage.

import { audit } from '../../security/audit-log.js';
import { getDb } from '../../db.js';

const AGENT_ID = 'curie';

export interface PrimeTeamingPipeline {
  byStage: Record<string, Array<{ company: string; contact?: string; opportunity_id?: string }>>;
  totalLeads: number;
  summary: string;
}

export function primeTeamingPipeline(stack: string): PrimeTeamingPipeline {
  audit.info(stack, AGENT_ID, 'agent', 'SOLOMON_PRIME_TEAMING', {});

  const db = getDb();
  const rows = db.prepare(`
    SELECT prime_company as company, contact, stage, opportunity_id
    FROM prime_teaming ORDER BY stage, updated_at DESC
  `).all() as Array<{ company: string; contact?: string; stage: string; opportunity_id?: string }>;

  const byStage: Record<string, Array<{ company: string; contact?: string; opportunity_id?: string }>> = {};
  for (const row of rows) {
    byStage[row.stage] = byStage[row.stage] ?? [];
    byStage[row.stage].push({ company: row.company, contact: row.contact, opportunity_id: row.opportunity_id });
  }

  const stages = ['inquiry', 'nda', 'loi', 'agreement', 'subcontract', 'active'];
  const stageSummary = stages.map(s => `${s}: ${byStage[s]?.length ?? 0}`).join(' | ');

  return {
    byStage,
    totalLeads: rows.length,
    summary: stageSummary,
  };
}
