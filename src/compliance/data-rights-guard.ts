// src/compliance/data-rights-guard.ts
// DFARS data rights clause checker.
// Before any contract finalize(), verifies data_rights_clauses for restricted rights
// and inserts [DATA_RIGHTS_FLAG: reason] markers into the draft.

import { audit } from '../security/audit-log.js';
import { getDb } from '../db.js';

export interface DataRightsCheck {
  contractId: string;
  flagged: boolean;
  clauses: Array<{ clauseRef: string; rightsRetained: string; notes?: string }>;
  flags: string[];
}

export class DataRightsFlagError extends Error {
  constructor(readonly contractId: string, readonly flags: string[]) {
    super(`DATA_RIGHTS_FLAGGED: contract ${contractId} — ${flags.join('; ')}`);
    this.name = 'DataRightsFlagError';
  }
}

const RESTRICTED_RIGHTS = new Set(['limited', 'restricted', 'government']);

export function checkContractFinalize(
  contractId: string,
  contractType: string,
  stack: string,
  agentId: string,
): DataRightsCheck {
  const db = getDb();

  const rows = db.prepare(`
    SELECT clause_ref, rights_retained, notes
    FROM data_rights_clauses
    WHERE contract_id = ? AND contract_type = ?
  `).all(contractId, contractType) as Array<{ clause_ref: string; rights_retained: string; notes?: string }>;

  const clauses = rows.map(r => ({
    clauseRef: r.clause_ref,
    rightsRetained: r.rights_retained,
    notes: r.notes,
  }));

  const flags: string[] = [];
  for (const c of clauses) {
    if (RESTRICTED_RIGHTS.has(c.rightsRetained)) {
      flags.push(`[DATA_RIGHTS_FLAG: ${c.clauseRef} — ${c.rightsRetained} rights retained]`);
    }
  }

  const result: DataRightsCheck = {
    contractId,
    flagged: flags.length > 0,
    clauses,
    flags,
  };

  if (flags.length > 0) {
    audit.warn(stack, agentId, 'security', 'DATA_RIGHTS_FLAGGED', {
      contractId, contractType, flagCount: flags.length,
    });
  }

  return result;
}
