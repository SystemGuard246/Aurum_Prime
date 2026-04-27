// tests/validation/circuit-breaker.test.ts
// B7-005: Circuit breaker state transitions + fallback activation.

import {
  callWithCircuit,
  getCircuitState,
  resetAllCircuits,
  CircuitOpenError,
} from '../../src/security/api-resilience.js';
import { wireAuditChain } from '../../src/security/audit-chain.js';

const STACK = 'prime';
const AGENT_ID = 'marcus-local';

const FAST_CONFIG = {
  failureThresholdDegraded: 2,
  failureThresholdOpen: 4,
  recoveryWindowMs: 100,
  windowMs: 10_000,
};

describe('B7-005: Circuit breaker', () => {
  beforeEach(() => {
    resetAllCircuits();
    wireAuditChain('test-master-key-32-chars-minimum!!');
  });

  it('starts in CLOSED state', () => {
    expect(getCircuitState('test-circuit')).toBeNull(); // not yet created
  });

  it('successful call keeps circuit CLOSED', async () => {
    await callWithCircuit('circuit-a', async () => 'ok', null, STACK, AGENT_ID, FAST_CONFIG);
    expect(getCircuitState('circuit-a')).toBe('CLOSED');
  });

  it('failures move circuit to DEGRADED then OPEN', async () => {
    const fail = async () => { throw new Error('external fail'); };

    for (let i = 0; i < 4; i++) {
      try { await callWithCircuit('circuit-b', fail, null, STACK, AGENT_ID, FAST_CONFIG); }
      catch { /* expected */ }
    }

    expect(getCircuitState('circuit-b')).toBe('OPEN');
  });

  it('OPEN circuit throws CircuitOpenError without fallback', async () => {
    const fail = async () => { throw new Error('external fail'); };
    for (let i = 0; i < 4; i++) {
      try { await callWithCircuit('circuit-c', fail, null, STACK, AGENT_ID, FAST_CONFIG); }
      catch { /* expected */ }
    }

    await expect(
      callWithCircuit('circuit-c', fail, null, STACK, AGENT_ID, FAST_CONFIG)
    ).rejects.toThrow(CircuitOpenError);
  });

  it('OPEN circuit uses fallback when provided', async () => {
    const fail = async () => { throw new Error('external fail'); };
    const fallback = async () => 'FALLBACK_RESPONSE';

    for (let i = 0; i < 4; i++) {
      try { await callWithCircuit('circuit-d', fail, null, STACK, AGENT_ID, FAST_CONFIG); }
      catch { /* expected */ }
    }

    const result = await callWithCircuit('circuit-d', fail, fallback, STACK, AGENT_ID, FAST_CONFIG);
    expect(result).toBe('FALLBACK_RESPONSE');
  });

  it('success after failures resets to CLOSED', async () => {
    const fail = async () => { throw new Error('fail'); };
    const succeed = async () => 'ok';

    for (let i = 0; i < 2; i++) {
      try { await callWithCircuit('circuit-e', fail, null, STACK, AGENT_ID, FAST_CONFIG); }
      catch { /* expected */ }
    }

    expect(getCircuitState('circuit-e')).toBe('DEGRADED');
    await callWithCircuit('circuit-e', succeed, null, STACK, AGENT_ID, FAST_CONFIG);
    expect(getCircuitState('circuit-e')).toBe('CLOSED');
  });
});
