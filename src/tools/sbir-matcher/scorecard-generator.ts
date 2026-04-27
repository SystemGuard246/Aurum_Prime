// src/tools/sbir-matcher/scorecard-generator.ts
// Generates a one-page scorecard for a matched SBIR topic.
// Output is a structured object — rendering (Telegram/PDF) handled by delivery.ts.

import { audit } from '../../security/audit-log.js';
import type { MatchedTopic } from './match-engine.js';

const AGENT_ID = 'solomon';

export interface SbirScorecard {
  topicId: string;
  topicTitle: string;
  agency: string;
  phase: string;
  awardAmountUsd: number;
  closeDate: string;
  overallScore: number;
  recommendation: 'pursue' | 'monitor' | 'skip';
  executiveSummary: string;       // 2–3 sentences on fit
  keyStrengths: string[];         // top-3 match reasons
  keyGaps: string[];              // top-3 gaps to address
  suggestedTeamActions: string[]; // concrete next steps
  pmName?: string;                // populated by pm-lookup.ts if available
  pmEmail?: string;
  generatedAt: string;
}

export async function generateScorecard(stack: string, match: MatchedTopic): Promise<SbirScorecard> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_SCORECARD_GEN', { topicId: match.topic.topicId, score: match.score });
  // TODO: implement — run LLM chain (mandate-verified) to generate executiveSummary,
  //   keyStrengths, keyGaps, suggestedTeamActions from topic abstract + capability profile
  return {
    topicId: match.topic.topicId,
    topicTitle: match.topic.topicTitle,
    agency: match.topic.agency,
    phase: match.topic.phase,
    awardAmountUsd: match.topic.awardAmountUsd,
    closeDate: match.topic.closeDate,
    overallScore: match.score,
    recommendation: match.recommendation,
    executiveSummary: 'STUB — not yet generated',
    keyStrengths: [],
    keyGaps: [],
    suggestedTeamActions: [],
    generatedAt: new Date().toISOString(),
  };
}
