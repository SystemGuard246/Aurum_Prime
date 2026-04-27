// src/tools/sam-tracker/opportunity-scorer.ts
// Scores SAM.gov opportunities against a tracking profile.
// Scoring factors: NAICS match, agency match, keyword density, set-aside alignment, dollar fit.

import { audit } from '../../security/audit-log.js';
import type { TrackingProfile } from './profile-manager.js';

const AGENT_ID = 'victor-local';

export interface ScoredOpportunity {
  noticeId: string;
  title: string;
  agency: string;
  naicsCode: string;
  awardAmountUsd: number;
  responseDeadline: string;
  score: number;               // 0–100
  scoreBreakdown: ScoreBreakdown;
  url: string;
}

export interface ScoreBreakdown {
  naicsMatch: number;          // 0 or 25
  agencyMatch: number;         // 0 or 20
  keywordHits: number;         // 0–25
  setAsideMatch: number;       // 0 or 15
  dollarFit: number;           // 0 or 15
}

export async function scoreOpportunities(
  stack: string,
  profile: TrackingProfile,
  rawOpportunities: unknown[],
): Promise<ScoredOpportunity[]> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_SCORE', { profileId: profile.id, rawCount: rawOpportunities.length });
  // TODO: implement — map rawOpportunities (SAM.gov API shape) through scoring rubric,
  //   filter score >= 40, sort descending
  return [];
}
