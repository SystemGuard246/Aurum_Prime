// src/runtime/war-room.ts
// War-room mode: activated when a high-value RFP (>$5M, relevance >75) lands.
//
// On activation, Marcus fires a coordinated parallel sprint:
//   1. Iris pulls all existing intel signals for the agency/program
//   2. Victor starts a proposal skeleton in the background
//   3. Asimov creates a mission with a 72-hour budget and 4 milestones
//   4. Solomon flags strategic risks and win/no-win recommendation
//   5. Heinrich (if NAICS is defense) reviews preliminary safety/compliance risk
//
// All actions run via Promise.all (swarm pattern) — the operator gets a
// war-room brief in Telegram within 60 seconds of alert.
//
// Future: wire to watchlist alerts so amendment drops auto-trigger war-room.

import { dispatchSwarm } from './subagent-swarm.js';
import { createMission, startMission } from './mission-service.js';
import { audit } from '../security/audit-log.js';
import { think } from '../brain.js';

const WAR_ROOM_AGENT = 'marcus-local';
const WAR_ROOM_BUDGET_SECONDS = 72 * 3600;

export interface WarRoomTrigger {
  opportunityId: string;
  title: string;
  agency: string;
  naicsCode: string;
  valueUsd: number;
  relevanceScore: number;
  dueDate?: string;
  stack: string;
}

export interface WarRoomBrief {
  opportunityId: string;
  missionId: string;
  intelSummary: string;
  proposalSkeleton: string;
  strategicAssessment: string;
  safetyFlags: string;
  activatedAt: string;
}

const DEFENSE_NAICS = new Set(['336411', '336413', '517410', '541330', '541512', '336412']);

export async function activateWarRoom(trigger: WarRoomTrigger): Promise<WarRoomBrief> {
  audit.warn(trigger.stack, WAR_ROOM_AGENT, 'agent', 'WAR_ROOM_ACTIVATED', {
    opportunityId: trigger.opportunityId,
    valueUsd: trigger.valueUsd,
    relevanceScore: trigger.relevanceScore,
  });

  // Create the tracking mission immediately
  const missionId = `war-room-${trigger.opportunityId}`;
  createMission({
    id: missionId,
    stack: trigger.stack,
    agentId: WAR_ROOM_AGENT,
    title: `War Room: ${trigger.title}`,
    description: `High-value RFP sprint for ${trigger.agency}`,
    budgetSeconds: WAR_ROOM_BUDGET_SECONDS,
    milestones: [
      { id: 'intel-gathered',    description: 'Intel signals collated' },
      { id: 'skeleton-ready',    description: 'Proposal skeleton drafted' },
      { id: 'strategy-reviewed', description: 'Solomon strategic review complete' },
      { id: 'go-no-go',          description: 'Operator go/no-go decision received' },
    ],
  });
  startMission(missionId);

  const isDefense = DEFENSE_NAICS.has(trigger.naicsCode.slice(0, 6));

  // Parallel sprint
  const [intelResult, proposalResult, strategyResult, safetyResult] = await Promise.allSettled([

    // 1. Intel aggregation
    think(
      `Summarize all known intelligence about ${trigger.agency} and program area ${trigger.naicsCode}. Focus on: incumbent contractors, recent awards, political momentum, our competitive position. 3 paragraphs max.`,
      'iris',
      trigger.stack,
    ).then(r => r.response),

    // 2. Proposal skeleton
    think(
      `Create a proposal skeleton for: "${trigger.title}" (${trigger.agency}, $${(trigger.valueUsd / 1e6).toFixed(1)}M, due ${trigger.dueDate ?? 'TBD'}). List section headers + 1-sentence placeholder for each. Mark unknowns with [HUMAN_REQUIRED:].`,
      'victor-local',
      trigger.stack,
    ).then(r => r.response),

    // 3. Strategic risk assessment
    think(
      `Provide a go/no-go strategic assessment for bidding on: "${trigger.title}" ($${(trigger.valueUsd / 1e6).toFixed(1)}M). Consider: our NAICS fit (${trigger.naicsCode}), team capacity, win probability, strategic value. Recommend GO or NO-GO with one key risk.`,
      'curie',
      trigger.stack,
    ).then(r => r.response),

    // 4. Safety/compliance pre-screen (defense only)
    isDefense
      ? think(
          `Pre-screen "${trigger.title}" for functional safety and ITAR/DFARS compliance flags. Is this likely to require DO-178C, MIL-STD-882, or CMMC Level 2+? One paragraph.`,
          'heinrich',
          trigger.stack,
        ).then(r => r.response)
      : Promise.resolve('Non-defense NAICS — safety pre-screen not required.'),
  ]);

  const brief: WarRoomBrief = {
    opportunityId: trigger.opportunityId,
    missionId,
    intelSummary:        intelResult.status    === 'fulfilled' ? intelResult.value    : `Intel error: ${(intelResult as PromiseRejectedResult).reason}`,
    proposalSkeleton:    proposalResult.status === 'fulfilled' ? proposalResult.value : `Proposal error: ${(proposalResult as PromiseRejectedResult).reason}`,
    strategicAssessment: strategyResult.status === 'fulfilled' ? strategyResult.value : `Strategy error: ${(strategyResult as PromiseRejectedResult).reason}`,
    safetyFlags:         safetyResult.status   === 'fulfilled' ? safetyResult.value   : `Safety error: ${(safetyResult as PromiseRejectedResult).reason}`,
    activatedAt: new Date().toISOString(),
  };

  audit.info(trigger.stack, WAR_ROOM_AGENT, 'agent', 'WAR_ROOM_BRIEF_READY', {
    opportunityId: trigger.opportunityId, missionId,
  });

  return brief;
}

export function formatWarRoomBrief(brief: WarRoomBrief): string {
  return [
    `🚨 WAR ROOM ACTIVATED`,
    `Opportunity: ${brief.opportunityId}`,
    `Mission: ${brief.missionId}`,
    ``,
    `📡 INTEL`,
    brief.intelSummary,
    ``,
    `📄 PROPOSAL SKELETON`,
    brief.proposalSkeleton,
    ``,
    `♟ STRATEGIC ASSESSMENT`,
    brief.strategicAssessment,
    ``,
    `⚠ SAFETY / COMPLIANCE FLAGS`,
    brief.safetyFlags,
    ``,
    `Send /confirm <mission_id> to proceed with full proposal, or /cancel to stand down.`,
  ].join('\n');
}

// ── Threshold check — called by Iris before deciding to alert ────────────────

export const WAR_ROOM_THRESHOLDS = {
  minValueUsd:     5_000_000,
  minRelevance:    75,
};

export function shouldActivateWarRoom(trigger: Omit<WarRoomTrigger, 'stack'>): boolean {
  return (
    trigger.valueUsd     >= WAR_ROOM_THRESHOLDS.minValueUsd &&
    trigger.relevanceScore >= WAR_ROOM_THRESHOLDS.minRelevance
  );
}
