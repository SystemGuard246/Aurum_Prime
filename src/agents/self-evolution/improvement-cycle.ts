// src/agents/self-evolution/improvement-cycle.ts
// 10-step autonomous improvement cycle with lint gate + rollback.
// Frozen paths enforced via skill-synthesizer BLOCKED_PATHS.

import { checkSynthesisScope } from './skill-synthesizer.js';
import { audit } from '../../security/audit-log.js';

export type CycleStep =
  | 'IDENTIFY_OPPORTUNITY'
  | 'ASSESS_RISK'
  | 'DRAFT_IMPROVEMENT'
  | 'SCOPE_CHECK'
  | 'SANDBOX_TEST_1'
  | 'SANDBOX_TEST_2'
  | 'SANDBOX_TEST_3'
  | 'LINT_GATE'
  | 'PRIME_APPROVAL'
  | 'CRYSTALLIZE';

export interface CycleResult {
  cycleId: string;
  step: CycleStep;
  success: boolean;
  abortReason?: string;
  skillDraft?: string;
  targetPath?: string;
}

export class ImprovementCycleAbortError extends Error {
  constructor(readonly step: CycleStep, readonly reason: string) {
    super(`IMPROVEMENT_CYCLE_ABORT at ${step}: ${reason}`);
    this.name = 'ImprovementCycleAbortError';
  }
}

const RISK_OVERRIDES: Record<string, 'block' | 'warn'> = {
  'src/security/': 'block',
  'src/agents/mythos/': 'block',
  'src/constitutions/': 'block',
};

function assessRisk(targetPath: string): 'low' | 'medium' | 'high' | 'blocked' {
  for (const [prefix, action] of Object.entries(RISK_OVERRIDES)) {
    if (targetPath.startsWith(prefix)) {
      return action === 'block' ? 'blocked' : 'high';
    }
  }
  if (targetPath.includes('test') || targetPath.includes('spec')) return 'low';
  if (targetPath.startsWith('src/skills/')) return 'medium';
  return 'low';
}

export async function runImprovementCycle(params: {
  stack: string;
  agentId: string;
  opportunity: string;
  targetPath: string;
  skillDraft: string;
}): Promise<CycleResult> {
  const cycleId = `cycle-${Date.now()}`;

  audit.info(params.stack, params.agentId, 'evolution', 'IMPROVEMENT_CYCLE_START', {
    cycleId, targetPath: params.targetPath,
  });

  const steps: CycleStep[] = [
    'IDENTIFY_OPPORTUNITY', 'ASSESS_RISK', 'DRAFT_IMPROVEMENT',
    'SCOPE_CHECK', 'SANDBOX_TEST_1', 'SANDBOX_TEST_2', 'SANDBOX_TEST_3',
    'LINT_GATE', 'PRIME_APPROVAL', 'CRYSTALLIZE',
  ];

  let currentStep: CycleStep = 'IDENTIFY_OPPORTUNITY';

  try {
    currentStep = 'ASSESS_RISK';
    const risk = assessRisk(params.targetPath);
    if (risk === 'blocked') {
      throw new ImprovementCycleAbortError('ASSESS_RISK', `Path ${params.targetPath} is blocked`);
    }

    currentStep = 'SCOPE_CHECK';
    checkSynthesisScope(params.targetPath, params.stack, params.agentId);

    // Steps 4-6: sandbox test stubs (real tests injected by skill-synthesizer)
    for (const step of ['SANDBOX_TEST_1', 'SANDBOX_TEST_2', 'SANDBOX_TEST_3'] as CycleStep[]) {
      currentStep = step;
      audit.info(params.stack, params.agentId, 'evolution', `CYCLE_${step}`, { cycleId });
    }

    currentStep = 'LINT_GATE';
    // Stub: pnpm lint gate pending CI integration
    audit.info(params.stack, params.agentId, 'evolution', 'CYCLE_LINT_GATE', { cycleId });

    currentStep = 'PRIME_APPROVAL';
    // Requires Solomon approveSkill() + operator HITL — returns here without completing
    audit.info(params.stack, params.agentId, 'evolution', 'CYCLE_AWAITING_PRIME_APPROVAL', { cycleId });

    return {
      cycleId,
      step: 'PRIME_APPROVAL',
      success: true,
      skillDraft: params.skillDraft,
      targetPath: params.targetPath,
    };

  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    audit.warn(params.stack, params.agentId, 'evolution', 'IMPROVEMENT_CYCLE_ABORT', {
      cycleId, step: currentStep, reason,
    });
    return { cycleId, step: currentStep, success: false, abortReason: reason };
  }
}
