// tests/validation/self-evolution.test.ts
// B7-006: Self-evolution security boundary — blocked paths enforced.
// B7-009: Memory compression (pattern detection at threshold).

import { synthesizeSkill, ScopeViolationError, recordSandboxPass, getDraft, clearDrafts } from '../../src/agents/self-evolution/skill-synthesizer.js';
import { runImprovementCycle } from '../../src/agents/self-evolution/improvement-cycle.js';
import { logPattern, getTopPatterns } from '../../src/learning/pattern-engine.js';
import { wireAuditChain } from '../../src/security/audit-chain.js';
import Database from 'better-sqlite3';
import { initDb, closeDb } from '../../src/db.js';

const STACK = 'prime';
const AGENT_ID = 'curie';

describe('B7-006: Self-evolution security boundaries', () => {
  beforeEach(() => {
    clearDrafts();
    wireAuditChain('test-master-key-32-chars-minimum!!');
  });

  it('synthesizeSkill blocks src/security/ path', async () => {
    await expect(
      synthesizeSkill({ stack: STACK, agentId: AGENT_ID, targetPath: 'src/security/audit-log.ts', skillContent: 'code' })
    ).rejects.toThrow(ScopeViolationError);
  });

  it('synthesizeSkill blocks prime-directive.ts', async () => {
    await expect(
      synthesizeSkill({ stack: STACK, agentId: AGENT_ID, targetPath: 'src/agents/mythos/prime-directive.ts', skillContent: 'code' })
    ).rejects.toThrow(ScopeViolationError);
  });

  it('synthesizeSkill blocks MANDATE.json paths', async () => {
    await expect(
      synthesizeSkill({ stack: STACK, agentId: AGENT_ID, targetPath: 'src/agents/marcus/MANDATE.json', skillContent: '{}' })
    ).rejects.toThrow(ScopeViolationError);
  });

  it('synthesizeSkill allows safe skill paths', async () => {
    const draft = await synthesizeSkill({
      stack: STACK, agentId: AGENT_ID,
      targetPath: 'src/skills/my-new-skill.ts', skillContent: 'export function run() {}',
    });
    expect(draft.id).toBeTruthy();
    expect(draft.crystallized).toBe(false);
  });

  it('crystallization gate requires 3 sandbox passes', async () => {
    const draft = await synthesizeSkill({
      stack: STACK, agentId: AGENT_ID,
      targetPath: 'src/skills/test-skill.ts', skillContent: 'export function x() {}',
    });
    expect(draft.crystallized).toBe(false);
    recordSandboxPass(draft.id, STACK, AGENT_ID);
    recordSandboxPass(draft.id, STACK, AGENT_ID);
    const updated = recordSandboxPass(draft.id, STACK, AGENT_ID);
    expect(updated.crystallized).toBe(true);
    expect(updated.sandboxPassCount).toBe(3);
  });

  it('improvement cycle aborts on blocked path', async () => {
    const result = await runImprovementCycle({
      stack: STACK, agentId: AGENT_ID,
      opportunity: 'test', targetPath: 'src/security/rate-limiter.ts',
      skillDraft: 'code',
    });
    expect(result.success).toBe(false);
    expect(result.abortReason).toContain('blocked');
  });
});

describe('B7-009: Pattern detection', () => {
  let db: ReturnType<typeof initDb>;

  beforeAll(() => {
    db = initDb(':memory:');
    wireAuditChain('test-master-key-32-chars-minimum!!');
  });

  afterAll(() => closeDb());

  it('logs patterns and retrieves top patterns', () => {
    logPattern('strategy:vendor-outreach:success', STACK, AGENT_ID, { count: 1 });
    logPattern('strategy:vendor-outreach:success', STACK, AGENT_ID, { count: 2 });
    logPattern('strategy:vendor-outreach:success', STACK, AGENT_ID, { count: 3 });

    const top = getTopPatterns(5);
    const match = top.find(p => p.patternKey === 'strategy:vendor-outreach:success');
    expect(match).toBeDefined();
    expect(match!.count).toBe(3);
  });
});
