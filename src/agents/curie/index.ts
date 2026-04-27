// src/agents/curie/index.ts
// Solomon (curie slot): strategic advisor. Advisory-only mandate enforced.
// approveSkill() routes to skill-synthesizer via HITL.
// No direct action execution — all outputs are recommendations.

import { think } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import { constitutionLoader } from '../../constitutions/constitution-loader.js';
import { evaluateDecision } from '../../core/decision-gate.js';

const AGENT_ID = 'curie';

export interface StrategicFlagRequest {
  stack: string;
  topic: string;
  context: string;
  requestId?: string;
}

export interface OKRReview {
  objective: string;
  keyResults: string[];
  progressSummary: string;
  recommendation: string;
}

export async function monthlyReview(stack: string): Promise<string> {
  constitutionLoader.getMandate('curie');

  audit.info(stack, AGENT_ID, 'agent', 'SOLOMON_MONTHLY_REVIEW', {});

  const prompt = 'Produce a monthly strategic review for Aurum Prime. Cover: mission progress, risk landscape, resource utilization, strategic alignment. Advisory only.';
  const result = await think(prompt, AGENT_ID, stack);
  return result.response;
}

export async function quarterlyOKR(stack: string): Promise<OKRReview[]> {
  audit.info(stack, AGENT_ID, 'agent', 'SOLOMON_QUARTERLY_OKR', {});

  const prompt = 'Generate quarterly OKR review for Aurum Prime. List 3 objectives with key results and recommended adjustments. Format as JSON array.';
  const result = await think(prompt, AGENT_ID, stack);

  try {
    return JSON.parse(result.response) as OKRReview[];
  } catch {
    return [{ objective: 'Parse error', keyResults: [], progressSummary: result.response, recommendation: 'Review manually' }];
  }
}

export async function burnRate(stack: string, context: string): Promise<string> {
  audit.info(stack, AGENT_ID, 'agent', 'SOLOMON_BURN_RATE', {});

  const prompt = `Analyze the burn rate situation: ${context}. Provide advisory recommendations only. Flag if approaching critical threshold.`;
  const result = await think(prompt, AGENT_ID, stack);
  return result.response;
}

export async function strategicFlag(req: StrategicFlagRequest): Promise<string> {
  audit.warn(req.stack, AGENT_ID, 'agent', 'SOLOMON_STRATEGIC_FLAG', {
    topic: req.topic, requestId: req.requestId,
  });

  const gate = evaluateDecision({
    type: 'solomon::strategic_flag',
    agent: AGENT_ID,
    confidence: 0.85,
    cost_estimate: 0,
    reversible: true,
    stack: req.stack,
    requestId: req.requestId,
  });

  const prompt = `Strategic flag raised on topic: ${req.topic}\nContext: ${req.context}\nProvide advisory analysis. No directives — recommendations only.`;
  const result = await think(prompt, AGENT_ID, req.stack, req.requestId);
  return result.response;
}

export async function approveSkill(
  stack: string,
  skillId: string,
  rationale: string,
): Promise<{ approved: boolean; requiresHITL: boolean; reason: string }> {
  audit.warn(stack, AGENT_ID, 'agent', 'SOLOMON_APPROVE_SKILL', { skillId });

  // Skill approvals always require operator HITL — PD-4 protects the skill layer
  return {
    approved: false,
    requiresHITL: true,
    reason: `PD-4: skill synthesis for ${skillId} requires operator review before activation`,
  };
}
