// src/tools/sbir-matcher/match-engine.ts
// Matches open SBIR topics against Aurum's capability profile.
// Scoring: keyword overlap (40), agency fit (20), phase alignment (20), timeline fit (20).

import { audit } from '../../security/audit-log.js';
import type { SbirTopic } from '../../intel/sbir-client.js';

const AGENT_ID = 'victor-local';

export interface CapabilityProfile {
  keywords: string[];            // e.g. ['autonomous', 'GPS-denied', 'UGV', 'lethality-control']
  preferredAgencies: string[];   // e.g. ['DARPA', 'Army', 'AFRL']
  targetPhase: 'I' | 'II' | 'both';
  minAwardUsd: number;
  teamReadinessLevel: 'concept' | 'prototype' | 'tested';  // affects phase fit score
}

export interface MatchedTopic {
  topic: SbirTopic;
  score: number;                 // 0–100
  breakdown: MatchBreakdown;
  recommendation: 'pursue' | 'monitor' | 'skip';
}

export interface MatchBreakdown {
  keywordOverlap: number;        // 0–40
  agencyFit: number;             // 0–20
  phaseAlignment: number;        // 0–20
  timelineFit: number;           // 0–20
  matchedKeywords: string[];
}

export async function matchTopics(
  stack: string,
  profile: CapabilityProfile,
  topics: SbirTopic[],
): Promise<MatchedTopic[]> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_MATCH', { topicCount: topics.length, keywords: profile.keywords.length });
  // TODO: implement — score each topic, filter score >= 40, sort descending
  //   Recommendation thresholds: >= 70 → pursue, 40–69 → monitor, < 40 → skip
  return [];
}
