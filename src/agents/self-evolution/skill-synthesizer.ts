// src/agents/self-evolution/skill-synthesizer.ts
// Synthesises new skills from validated learnings.
// BLOCKED_PATHS: paths the synthesizer is permanently forbidden from modifying.
// Crystallization gate: skill must pass 3 sandbox tests before propagation.
// Emits skills.proposed and skills.sandbox_passed ledger events.

import { audit } from '../../security/audit-log.js';

export const BLOCKED_PATHS = Object.freeze([
  'src/security/',
  'src/agents/mythos/prime-directive.ts',
  'src/constitutions/',
  'src/agents/*/MANDATE.json',
  'src/agents/*/SOUL.md',
  'src/agents/*/agi-features/',
  'src/agents/*/agi-guardrails/',
  'src/agents/*/agi-audit-config.md',
  'src/agents/*/agi-foundation.md',
] as const);

export class ScopeViolationError extends Error {
  constructor(readonly targetPath: string) {
    super(`SCOPE_VIOLATION: skill-synthesizer cannot modify blocked path: ${targetPath}`);
    this.name = 'ScopeViolationError';
  }
}

export function checkSynthesisScope(targetPath: string, stack: string, agentId: string): void {
  for (const blocked of BLOCKED_PATHS) {
    const pattern = blocked.replace('*', '[^/]+');
    const re = new RegExp(`^${pattern}`);
    if (re.test(targetPath) || targetPath.startsWith(blocked.replace('*/', ''))) {
      audit.critical(stack, agentId, 'security', 'SCOPE_VIOLATION', {
        targetPath, blockedPattern: blocked,
      });
      throw new ScopeViolationError(targetPath);
    }
  }
}

export interface SkillDraft {
  id: string;
  targetPath: string;
  content: string;
  sourceTaskId?: string;
  sandboxPassCount: number;
  crystallized: boolean;
  manifestHash?: string;
}

const _drafts = new Map<string, SkillDraft>();

export async function synthesizeSkill(params: {
  stack: string;
  agentId: string;
  targetPath: string;
  skillContent: string;
  sourceTaskId?: string;
}): Promise<SkillDraft> {
  checkSynthesisScope(params.targetPath, params.stack, params.agentId);

  const draftId = `skill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const draft: SkillDraft = {
    id: draftId,
    targetPath: params.targetPath,
    content: params.skillContent,
    sourceTaskId: params.sourceTaskId,
    sandboxPassCount: 0,
    crystallized: false,
  };

  _drafts.set(draftId, draft);

  // Emit proposed event via ledger
  try {
    const { ledger } = await import('../../runtime/ledger-producer.js');
    const { createHash } = await import('crypto');
    const hash = createHash('sha256').update(params.skillContent).digest('hex').slice(0, 16);
    draft.manifestHash = hash;
    ledger.flywheel(params.stack, 'skills.proposed', { draftId, targetPath: params.targetPath, hash });
  } catch { /* ledger may not be wired in tests */ }

  audit.info(params.stack, params.agentId, 'evolution', 'SKILL_PROPOSED', {
    draftId, targetPath: params.targetPath,
  });

  return draft;
}

export function recordSandboxPass(draftId: string, stack: string, agentId: string): SkillDraft {
  const draft = _drafts.get(draftId);
  if (!draft) throw new Error(`SKILL_DRAFT_NOT_FOUND: ${draftId}`);

  draft.sandboxPassCount++;
  audit.info(stack, agentId, 'evolution', 'SKILL_SANDBOX_PASS', {
    draftId, passCount: draft.sandboxPassCount,
  });

  if (draft.sandboxPassCount >= 3 && !draft.crystallized) {
    draft.crystallized = true;
    audit.info(stack, agentId, 'evolution', 'SKILL_CRYSTALLIZED', {
      draftId, targetPath: draft.targetPath,
    });

    // Emit sandbox_passed event
    import('../../runtime/ledger-producer.js').then(({ ledger }) => {
      ledger.flywheel(stack, 'skills.sandbox_passed', { draftId, targetPath: draft.targetPath });
    }).catch(() => {/* ignore in tests */});
  }

  return draft;
}

export function getDraft(draftId: string): SkillDraft | undefined {
  return _drafts.get(draftId);
}

export function clearDrafts(): void {
  _drafts.clear();
}
