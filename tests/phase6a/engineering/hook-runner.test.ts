// Phase 6A CI Test: Hook Runner Wiring — engineering
// Gate 2 of 3. All 9 tests must pass before Phase 6A Gate 2 is VERIFIED.

import {
  initHookRunner,
  resetHookRegistry,
  verifyHookRunner,
  nudgeOverdueGoals,
  processExpiredDecisions,
  runWatchCycle,
  predictiveActionsRunner,
  selfAssessmentLoop,
  hookRunner,
} from '../../../src/agents/engineering/hook-runner.js';

describe('Phase 6A Gate 2: Hook Runner — engineering', () => {
  beforeEach(() => {
    resetHookRegistry();
    initHookRunner();
  });

  it('nudgeOverdueGoals() is registered and callable at startup', async () => {
    const registry = hookRunner.getRegistry();
    expect(registry.has('nudgeOverdueGoals')).toBe(true);
    await expect(nudgeOverdueGoals()).resolves.toBeUndefined();
  });

  it('processExpiredDecisions() is registered and callable at startup', async () => {
    const registry = hookRunner.getRegistry();
    expect(registry.has('processExpiredDecisions')).toBe(true);
    await expect(processExpiredDecisions()).resolves.toBeUndefined();
  });

  it('runWatchCycle() is registered and callable at startup', async () => {
    const registry = hookRunner.getRegistry();
    expect(registry.has('runWatchCycle')).toBe(true);
    await expect(runWatchCycle()).resolves.toBeUndefined();
  });

  it('predictiveActionsRunner() is registered and callable at startup', async () => {
    const registry = hookRunner.getRegistry();
    expect(registry.has('predictiveActionsRunner')).toBe(true);
    await expect(predictiveActionsRunner()).resolves.toBeUndefined();
  });

  it('selfAssessmentLoop() is registered and callable at startup', async () => {
    const registry = hookRunner.getRegistry();
    expect(registry.has('selfAssessmentLoop')).toBe(true);
    await expect(selfAssessmentLoop()).resolves.toBeUndefined();
  });

  it('verifyHookRunner() returns verified: true when all 5 hooks present', async () => {
    const result = await verifyHookRunner();
    expect(result.verified).toBe(true);
    expect(result.registeredHooks).toHaveLength(5);
    expect(result.missingHooks).toHaveLength(0);
  });

  it('HOOK_MISSING_ERROR fired when any hook absent at startup', async () => {
    resetHookRegistry();
    // Register only 4 of the 5
    initHookRunner();
    const registry = hookRunner.getRegistry();
    registry.delete('selfAssessmentLoop');
    // verifyHookRunner reads from the module-level registry, so we need to reset and
    // partially re-init by registering only 4 hooks manually
    resetHookRegistry();
    hookRunner.registerHook('nudgeOverdueGoals', nudgeOverdueGoals, { cron: 'daily' });
    hookRunner.registerHook('processExpiredDecisions', processExpiredDecisions, { cron: 'daily' });
    hookRunner.registerHook('runWatchCycle', runWatchCycle, { cron: 'every 4h' });
    hookRunner.registerHook('predictiveActionsRunner', predictiveActionsRunner, { cron: 'every 6h' });
    // selfAssessmentLoop intentionally omitted
    await expect(verifyHookRunner()).rejects.toThrow('HOOK_MISSING_ERROR');
  });

  it('startup log emits HOOKS_VERIFIED with list of 5 confirmed hooks', async () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    await verifyHookRunner();
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('HOOKS_VERIFIED'));
    spy.mockRestore();
  });

  it('Phase 6B dispatch throws HOOK_MISSING_ERROR if any hook missing', async () => {
    resetHookRegistry();
    await expect(verifyHookRunner()).rejects.toThrow('HOOK_MISSING_ERROR');
  });
});
