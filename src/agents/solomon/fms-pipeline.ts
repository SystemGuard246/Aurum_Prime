// src/agents/solomon/fms-pipeline.ts
// Returns FMS pipeline grouped by country.
// /fms command (Phase 4+); fms.contract_* events via ledger.

import { audit } from '../../security/audit-log.js';
import { getDb } from '../../db.js';

const AGENT_ID = 'curie';

export interface FMSPipeline {
  byCountry: Record<string, Array<{
    program: string;
    stage: string;
    value_usd?: number;
    letter_of_offer?: string;
  }>>;
  totalOpportunities: number;
  summary: string;
}

export function fmsPipeline(stack: string): FMSPipeline {
  audit.info(stack, AGENT_ID, 'agent', 'SOLOMON_FMS_PIPELINE', {});

  const db = getDb();
  const rows = db.prepare(`
    SELECT country, program_name, stage, contract_value_usd as value_usd, letter_of_offer
    FROM fms_opportunities ORDER BY country, stage
  `).all() as Array<{
    country: string; program_name: string; stage: string;
    value_usd?: number; letter_of_offer?: string;
  }>;

  const byCountry: FMSPipeline['byCountry'] = {};
  for (const row of rows) {
    byCountry[row.country] = byCountry[row.country] ?? [];
    byCountry[row.country].push({
      program: row.program_name,
      stage: row.stage,
      value_usd: row.value_usd,
      letter_of_offer: row.letter_of_offer,
    });
  }

  const totalValue = rows.reduce((s, r) => s + (r.value_usd ?? 0), 0);
  return {
    byCountry,
    totalOpportunities: rows.length,
    summary: `${rows.length} FMS opportunities across ${Object.keys(byCountry).length} countries | ~$${(totalValue / 1e6).toFixed(1)}M`,
  };
}
