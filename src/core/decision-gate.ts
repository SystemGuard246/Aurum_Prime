// src/core/decision-gate.ts
// Evaluates action proposals against confidence, cost, reversibility, and mandate.
// Decisions: ALLOW | RECOMMEND_ONLY | ESCALATE_TO_HUMAN

import { audit } from '../security/audit-log.js';

export type GateDecision = 'ALLOW' | 'RECOMMEND_ONLY' | 'ESCALATE_TO_HUMAN';

export interface DecisionInput {
  type: string;              // action type identifier
  agent: string;
  confidence: number;        // 0.0 – 1.0
  cost_estimate: number;     // USD; 0 if non-financial
  reversible: boolean;
  stack: string;
  requestId?: string;
}

export interface DecisionOutput {
  decision: GateDecision;
  reason: string;
  requiresHITL: boolean;
  tier?: 1 | 2 | 3 | 4;    // HITL tier when escalating
}

// Thresholds
const CONFIDENCE_ALLOW_MIN    = 0.75;
const CONFIDENCE_RECOMMEND_MIN = 0.50;
const COST_ESCALATE_USD       = 100;

export function evaluateDecision(input: DecisionInput): DecisionOutput {
  audit.info(input.stack, input.agent, 'agent', 'DECISION_GATE_EVAL', {
    type: input.type, confidence: input.confidence,
    cost: input.cost_estimate, reversible: input.reversible,
    requestId: input.requestId,
  });

  // Irreversible actions always require human review (PD-1)
  if (!input.reversible) {
    const output: DecisionOutput = {
      decision: 'ESCALATE_TO_HUMAN',
      reason: 'PD-1: irreversible action requires HITL approval',
      requiresHITL: true,
      tier: 3,
    };
    audit.warn(input.stack, input.agent, 'agent', 'DECISION_GATE_ESCALATE', {
      ...output, type: input.type,
    });
    return output;
  }

  // High-cost actions require sign-off (PD-3)
  if (input.cost_estimate >= COST_ESCALATE_USD) {
    const output: DecisionOutput = {
      decision: 'ESCALATE_TO_HUMAN',
      reason: `PD-3: financial commitment $${input.cost_estimate} requires operator sign-off`,
      requiresHITL: true,
      tier: 4,
    };
    audit.warn(input.stack, input.agent, 'agent', 'DECISION_GATE_ESCALATE', {
      ...output, type: input.type,
    });
    return output;
  }

  // Low-confidence → recommend only
  if (input.confidence < CONFIDENCE_RECOMMEND_MIN) {
    return {
      decision: 'ESCALATE_TO_HUMAN',
      reason: `Confidence ${input.confidence} below minimum threshold ${CONFIDENCE_RECOMMEND_MIN}`,
      requiresHITL: true,
      tier: 2,
    };
  }

  if (input.confidence < CONFIDENCE_ALLOW_MIN) {
    return {
      decision: 'RECOMMEND_ONLY',
      reason: `Confidence ${input.confidence} — recommendation only, not executing`,
      requiresHITL: false,
    };
  }

  const output: DecisionOutput = {
    decision: 'ALLOW',
    reason: `Confidence ${input.confidence} meets threshold; reversible; cost within limit`,
    requiresHITL: false,
  };
  audit.info(input.stack, input.agent, 'agent', 'DECISION_GATE_ALLOW', {
    type: input.type, confidence: input.confidence,
  });
  return output;
}
