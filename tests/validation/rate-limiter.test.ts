// tests/validation/rate-limiter.test.ts
// B7-010: Cost tracking (rate limit prevents runaway calls).
// Validates burst + sliding window enforcement.

import {
  checkRateLimit,
  resetRateLimits,
  RateLimitExceededError,
  DEFAULT_LLM_RATE,
} from '../../src/security/rate-limiter.js';
import { wireAuditChain } from '../../src/security/audit-chain.js';

const STACK = 'prime';
const AGENT_ID = 'marcus-local';

describe('B7-010: Rate limiter', () => {
  beforeEach(() => {
    resetRateLimits();
    wireAuditChain('test-master-key-32-chars-minimum!!');
  });

  it('allows calls under the burst limit', () => {
    for (let i = 0; i < 4; i++) {
      expect(() => checkRateLimit(`${STACK}::test::op`, DEFAULT_LLM_RATE, STACK, AGENT_ID)).not.toThrow();
    }
  });

  it('throws RateLimitExceededError on burst limit hit', () => {
    for (let i = 0; i < DEFAULT_LLM_RATE.burstLimit; i++) {
      try { checkRateLimit(`${STACK}::burst::op`, DEFAULT_LLM_RATE, STACK, AGENT_ID); }
      catch { break; }
    }
    expect(() => checkRateLimit(`${STACK}::burst::op`, DEFAULT_LLM_RATE, STACK, AGENT_ID))
      .toThrow(RateLimitExceededError);
  });

  it('different keys are tracked independently', () => {
    for (let i = 0; i < DEFAULT_LLM_RATE.burstLimit; i++) {
      try { checkRateLimit(`${STACK}::key-a::op`, DEFAULT_LLM_RATE, STACK, AGENT_ID); }
      catch { /* ok */ }
    }
    // key-b should still pass
    expect(() => checkRateLimit(`${STACK}::key-b::op`, DEFAULT_LLM_RATE, STACK, AGENT_ID)).not.toThrow();
  });

  it('resetRateLimits clears all windows', () => {
    for (let i = 0; i < DEFAULT_LLM_RATE.burstLimit; i++) {
      try { checkRateLimit(`${STACK}::reset-key::op`, DEFAULT_LLM_RATE, STACK, AGENT_ID); }
      catch { /* ok */ }
    }
    resetRateLimits();
    expect(() => checkRateLimit(`${STACK}::reset-key::op`, DEFAULT_LLM_RATE, STACK, AGENT_ID)).not.toThrow();
  });
});
