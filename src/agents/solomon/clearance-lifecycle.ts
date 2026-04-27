// src/agents/solomon/clearance-lifecycle.ts
// Returns clearance lifecycle summary: FCL stage, personnel counts, open DD254s.

import { audit } from '../../security/audit-log.js';
import { getDb } from '../../db.js';

const AGENT_ID = 'curie';

export interface ClearanceLifecycle {
  fcl_stage: string;
  personnel_secret_count: number;
  personnel_ts_count: number;
  open_dd254_by_contract: Array<{ contract_id: string; clause_ref: string; status: string }>;
  summary: string;
}

export function clearanceLifecycle(stack: string): ClearanceLifecycle {
  audit.info(stack, AGENT_ID, 'agent', 'SOLOMON_CLEARANCE_LIFECYCLE', {});

  const db = getDb();

  const fclRow = db.prepare(`
    SELECT level FROM clearances WHERE holder_type = 'facility' AND status = 'active' LIMIT 1
  `).get() as { level: string } | undefined;

  const secretCount = (db.prepare(`
    SELECT COUNT(*) as cnt FROM clearances WHERE holder_type = 'personnel' AND level = 'SECRET' AND status = 'active'
  `).get() as { cnt: number }).cnt;

  const tsCount = (db.prepare(`
    SELECT COUNT(*) as cnt FROM clearances WHERE holder_type = 'personnel' AND level IN ('TOP_SECRET','SCI') AND status = 'active'
  `).get() as { cnt: number }).cnt;

  const openDd254 = db.prepare(`
    SELECT contract_id, clause_ref, rights_retained as status FROM data_rights_clauses LIMIT 20
  `).all() as Array<{ contract_id: string; clause_ref: string; status: string }>;

  return {
    fcl_stage: fclRow?.level ?? 'not_initiated',
    personnel_secret_count: secretCount,
    personnel_ts_count: tsCount,
    open_dd254_by_contract: openDd254,
    summary: `FCL: ${fclRow?.level ?? 'N/A'} | SECRET: ${secretCount} | TS/SCI: ${tsCount} | DD254s: ${openDd254.length}`,
  };
}
