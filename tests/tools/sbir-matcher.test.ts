// tests/tools/sbir-matcher.test.ts
// Stub tests for SBIR/STTR Opportunity Matcher (TOOL-002).
// All tests pass as stubs; real assertions added during Phase 3 activation.

import { searchTopics } from '../../src/intel/sbir-client.js';
import { getOpenTopics, upsertTopics } from '../../src/tools/sbir-matcher/topic-database.js';
import { matchTopics } from '../../src/tools/sbir-matcher/match-engine.js';
import { generateScorecard } from '../../src/tools/sbir-matcher/scorecard-generator.js';
import { lookupPm } from '../../src/tools/sbir-matcher/pm-lookup.js';

const STACK = 'prime';

jest.mock('../../src/security/audit-log.js', () => ({
  audit: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

jest.mock('../../src/db.js', () => ({
  getDb: jest.fn(() => ({
    prepare: jest.fn(() => ({ run: jest.fn(), get: jest.fn(), all: jest.fn(() => []) })),
  })),
}));

const CAPABILITY_PROFILE = {
  keywords: ['autonomous', 'GPS-denied', 'UGV'],
  preferredAgencies: ['DARPA', 'Army'],
  targetPhase: 'I' as const,
  minAwardUsd: 100_000,
  teamReadinessLevel: 'prototype' as const,
};

describe('SBIR Client', () => {
  it('searchTopics returns an array (stub — no real HTTP)', async () => {
    const topics = await searchTopics(STACK, { keywords: ['autonomous'], openOnly: true });
    expect(Array.isArray(topics)).toBe(true);
  });
});

describe('SBIR Matcher — topic database', () => {
  it('upsertTopics returns a number', async () => {
    const count = await upsertTopics(STACK, []);
    expect(typeof count).toBe('number');
  });

  it('getOpenTopics returns an array', async () => {
    const topics = await getOpenTopics(STACK);
    expect(Array.isArray(topics)).toBe(true);
  });
});

describe('SBIR Matcher — match engine', () => {
  it('matchTopics returns an array', async () => {
    const matches = await matchTopics(STACK, CAPABILITY_PROFILE, []);
    expect(Array.isArray(matches)).toBe(true);
  });
});

describe('SBIR Matcher — scorecard generator', () => {
  it('generateScorecard returns a scorecard with required shape', async () => {
    const fakeMatch = {
      topic: {
        topicId: 't1', topicTitle: 'Test Topic', agency: 'DARPA', program: 'SBIR' as const,
        phase: 'I' as const, openDate: '2026-01-01', closeDate: '2026-06-01',
        awardAmountUsd: 275_000, abstract: 'Stub abstract', keywords: [], url: '',
      },
      score: 75,
      breakdown: { keywordOverlap: 30, agencyFit: 20, phaseAlignment: 15, timelineFit: 10, matchedKeywords: [] },
      recommendation: 'pursue' as const,
    };
    const card = await generateScorecard(STACK, fakeMatch);
    expect(card).toHaveProperty('topicId', 't1');
    expect(card).toHaveProperty('overallScore', 75);
    expect(Array.isArray(card.keyStrengths)).toBe(true);
  });
});

describe('SBIR Matcher — PM lookup', () => {
  it('lookupPm returns null (stub — no real HTTP)', async () => {
    const pm = await lookupPm(STACK, 'topic-fake-id');
    expect(pm).toBeNull();
  });
});
