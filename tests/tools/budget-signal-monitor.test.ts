// tests/tools/budget-signal-monitor.test.ts
// Stub tests for Defense Budget Signal Monitor (TOOL-004).
// All tests will pass as stubs; real assertions added during Phase 3 activation.

import { addSubscriber, listSubscribers, removeSubscriber } from '../../src/tools/budget-signal-monitor/subscriber-manager.js';
import { composeBrief } from '../../src/tools/budget-signal-monitor/brief-composer.js';
import { detectSpikes } from '../../src/tools/budget-signal-monitor/spike-alert.js';

const STACK = 'prime';

jest.mock('../../src/security/audit-log.js', () => ({
  audit: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

jest.mock('../../src/db.js', () => ({
  getDb: jest.fn(() => ({
    prepare: jest.fn(() => ({ run: jest.fn(), get: jest.fn(), all: jest.fn(() => []) })),
  })),
}));

describe('Budget Signal Monitor — subscriber manager', () => {
  it('addSubscriber returns a non-empty id string', async () => {
    const id = await addSubscriber(STACK, {
      stack: STACK, tier: 'analyst', topicFilters: ['autonomy'], deliveryChannel: 'telegram', active: true,
    });
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('listSubscribers returns an array', async () => {
    const subs = await listSubscribers(STACK);
    expect(Array.isArray(subs)).toBe(true);
  });

  it('removeSubscriber resolves without throwing', async () => {
    await expect(removeSubscriber(STACK, 'sub-fake-id')).resolves.toBeUndefined();
  });
});

describe('Budget Signal Monitor — brief composer', () => {
  it('composeBrief returns a BudgetBrief with required shape', async () => {
    const brief = await composeBrief(STACK, 7);
    expect(brief).toHaveProperty('periodLabel');
    expect(brief).toHaveProperty('toplineNumbers');
    expect(brief).toHaveProperty('autonomyDelta');
    expect(Array.isArray(brief.toplineNumbers)).toBe(true);
  });
});

describe('Budget Signal Monitor — spike detection', () => {
  it('detectSpikes returns an array', async () => {
    const spikes = await detectSpikes(STACK, 40);
    expect(Array.isArray(spikes)).toBe(true);
  });
});
