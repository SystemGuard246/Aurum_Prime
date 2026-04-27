// tests/tools/sam-tracker.test.ts
// Stub tests for SAM.gov Opportunity Tracker (TOOL-001).
// All tests pass as stubs; real assertions added during Phase 3 activation.

import { createProfile, listProfiles } from '../../src/tools/sam-tracker/profile-manager.js';
import { scoreOpportunities } from '../../src/tools/sam-tracker/opportunity-scorer.js';
import { buildDigest } from '../../src/tools/sam-tracker/digest-builder.js';
import { getDueReminders, watchOpportunity } from '../../src/tools/sam-tracker/deadline-tracker.js';

const STACK = 'prime';

jest.mock('../../src/security/audit-log.js', () => ({
  audit: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

jest.mock('../../src/db.js', () => ({
  getDb: jest.fn(() => ({
    prepare: jest.fn(() => ({ run: jest.fn(), get: jest.fn(), all: jest.fn(() => []) })),
  })),
}));

const PROFILE_BASE = {
  stack: STACK, naicsCodes: ['336411'], agencies: ['DOD'], setAsides: ['SBA'],
  minAwardUsd: 50_000, maxAwardUsd: 5_000_000, keywords: ['autonomous', 'UGV'], active: true,
};

describe('SAM Tracker — profile manager', () => {
  it('createProfile returns a non-empty id string', async () => {
    const id = await createProfile(STACK, PROFILE_BASE);
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('listProfiles returns an array', async () => {
    const profiles = await listProfiles(STACK);
    expect(Array.isArray(profiles)).toBe(true);
  });
});

describe('SAM Tracker — opportunity scorer', () => {
  it('scoreOpportunities returns an array', async () => {
    const results = await scoreOpportunities(STACK, { id: 'p1', ...PROFILE_BASE, createdAt: '' }, []);
    expect(Array.isArray(results)).toBe(true);
  });
});

describe('SAM Tracker — digest builder', () => {
  it('buildDigest returns a digest with required shape', async () => {
    const digest = await buildDigest(STACK, [], 0);
    expect(digest).toHaveProperty('weekLabel');
    expect(digest).toHaveProperty('topByAgency');
    expect(digest).toHaveProperty('imminentDeadlines');
    expect(Array.isArray(digest.imminentDeadlines)).toBe(true);
  });
});

describe('SAM Tracker — deadline tracker', () => {
  it('getDueReminders returns an array', async () => {
    const reminders = await getDueReminders(STACK);
    expect(Array.isArray(reminders)).toBe(true);
  });

  it('watchOpportunity resolves without throwing', async () => {
    await expect(watchOpportunity(STACK, 'notice-123', '2026-09-01')).resolves.toBeUndefined();
  });
});
