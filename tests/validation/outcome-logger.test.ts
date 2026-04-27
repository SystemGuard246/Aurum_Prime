// tests/validation/outcome-logger.test.ts
// B7-010: Full outcome-logger flow — pattern detection triggers at 3 failures.

import {
  logOutcome,
  registerOutcomeHandler,
  clearOutcomes,
  outcomeCount,
} from '../../src/core/outcome-logger.js';
import { wireAuditChain } from '../../src/security/audit-chain.js';

const STACK = 'prime';
const AGENT_ID = 'curie';

describe('B7-010: Outcome logger + pattern detection', () => {
  beforeEach(() => {
    clearOutcomes();
    wireAuditChain('test-master-key-32-chars-minimum!!');
  });

  it('logs outcomes and increments count', () => {
    logOutcome({ taskId: 't1', agent: AGENT_ID, stack: STACK, inputSummary: 'x', actionTaken: 'test', resultSummary: 'ok', success: true, ts: new Date().toISOString(), type: 'test' });
    expect(outcomeCount()).toBe(1);
  });

  it('emits FAILURE_POSTMORTEM_TRIGGER on failure', () => {
    let triggered = false;
    registerOutcomeHandler((event) => { if (event === 'FAILURE_POSTMORTEM_TRIGGER') triggered = true; });

    logOutcome({ taskId: 't2', agent: AGENT_ID, stack: STACK, inputSummary: 'x', actionTaken: 'test', resultSummary: 'err', success: false, ts: new Date().toISOString(), type: 'rfp-scan' });
    expect(triggered).toBe(true);
  });

  it('emits PATTERN_DETECTED after 3 failures of same type+agent', () => {
    let patternDetected = false;
    registerOutcomeHandler((event) => { if (event === 'PATTERN_DETECTED') patternDetected = true; });

    for (let i = 0; i < 3; i++) {
      logOutcome({ taskId: `t${i+10}`, agent: AGENT_ID, stack: STACK, inputSummary: 'x', actionTaken: 'test', resultSummary: 'fail', success: false, ts: new Date().toISOString(), type: 'proposal-draft' });
    }
    expect(patternDetected).toBe(true);
  });

  it('does not trigger pattern for different agents', () => {
    let patternDetected = false;
    registerOutcomeHandler((event) => { if (event === 'PATTERN_DETECTED') patternDetected = true; });

    for (const agent of ['agent-a', 'agent-b', 'agent-c']) {
      logOutcome({ taskId: `t-${agent}`, agent, stack: STACK, inputSummary: 'x', actionTaken: 'test', resultSummary: 'fail', success: false, ts: new Date().toISOString(), type: 'rfp-scan' });
    }
    expect(patternDetected).toBe(false);
  });
});
