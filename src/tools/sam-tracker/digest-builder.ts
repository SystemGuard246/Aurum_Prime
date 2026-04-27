// src/tools/sam-tracker/digest-builder.ts
// Builds a weekly SAM.gov opportunity digest from scored opportunities.
// Groups by agency, surfaces top-3 per group, flags imminent deadlines.

import { audit } from '../../security/audit-log.js';
import type { ScoredOpportunity } from './opportunity-scorer.js';

const AGENT_ID = 'solomon';

export interface OpportunityDigest {
  weekLabel: string;
  totalScanned: number;
  qualifyingCount: number;
  imminentDeadlines: ScoredOpportunity[];   // deadline within 14 days
  topByAgency: Record<string, ScoredOpportunity[]>;  // top-3 per agency
  composedAt: string;
}

export async function buildDigest(
  stack: string,
  opportunities: ScoredOpportunity[],
  totalScanned: number,
): Promise<OpportunityDigest> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_DIGEST_BUILD', { qualifying: opportunities.length, totalScanned });
  // TODO: implement — group by agency, sort by score, flag deadlines within 14 days
  return {
    weekLabel: `STUB-${new Date().toISOString().slice(0, 10)}`,
    totalScanned,
    qualifyingCount: opportunities.length,
    imminentDeadlines: [],
    topByAgency: {},
    composedAt: new Date().toISOString(),
  };
}
