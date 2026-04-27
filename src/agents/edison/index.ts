// src/agents/edison/index.ts
// Edison: prototype engineer agent. Builds MVPs, writes code stubs, logs test runs.
// All shell/file-write actions require Tier-3 HITL (reversibility check applies).
// Not callable by Victor or Curie — only reachable via Marcus or Asimov.

import { think } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import { constitutionLoader } from '../../constitutions/constitution-loader.js';
import { runSkillWithFirewall } from '../../security/skill-firewall.js';
import { evaluateDecision } from '../../core/decision-gate.js';

const AGENT_ID = 'edison';

export interface PrototypeRequest {
  stack: string;
  feature: string;
  context: string;
  targetPath?: string;
  requestId?: string;
}

export interface PrototypeResult {
  sketch: string;
  requiresHITL: boolean;
  reason?: string;
}

export async function sketchPrototype(req: PrototypeRequest): Promise<PrototypeResult> {
  constitutionLoader.getMandate('edison');

  const gate = evaluateDecision({
    type: 'edison::prototype',
    agent: AGENT_ID,
    confidence: 0.82,
    cost_estimate: 0,
    reversible: req.targetPath === undefined,  // writing to a path = less reversible
    stack: req.stack,
    requestId: req.requestId,
  });

  if (gate.decision === 'ESCALATE_TO_HUMAN') {
    return { sketch: '', requiresHITL: true, reason: gate.reason };
  }

  audit.info(req.stack, AGENT_ID, 'agent', 'EDISON_PROTOTYPE_START', {
    feature: req.feature, requestId: req.requestId,
  });

  const prompt = `You are Edison, a prototype engineer. Sketch a minimal working TypeScript implementation for: ${req.feature}\nContext: ${req.context}\nOutput: clean TypeScript code with inline comments. No external dependencies beyond the Aurum stack.`;

  const result = await runSkillWithFirewall(
    'edison::sketch',
    async () => think(prompt, AGENT_ID, req.stack, req.requestId),
    req.stack,
    AGENT_ID,
  );

  audit.info(req.stack, AGENT_ID, 'agent', 'EDISON_PROTOTYPE_COMPLETE', { feature: req.feature });

  return {
    sketch: result.response,
    requiresHITL: !!req.targetPath,  // writing to file = needs HITL
    reason: req.targetPath ? `Writing to ${req.targetPath} requires operator review` : undefined,
  };
}

export async function generateTestPlan(
  stack: string,
  feature: string,
  context: string,
): Promise<string> {
  audit.info(stack, AGENT_ID, 'agent', 'EDISON_TEST_PLAN', { feature });
  const prompt = `Generate a Jest test plan for: ${feature}\nContext: ${context}\nInclude: happy path, edge cases, failure scenarios. TypeScript. No describe.skip.`;
  const result = await think(prompt, AGENT_ID, stack);
  return result.response;
}
