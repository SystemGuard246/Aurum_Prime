// src/security/api-resilience.ts
// Circuit breaker for external API calls: CLOSED → DEGRADED → OPEN.
// SQLite-like in-process persistence of state; fallback LLM when OPEN.

import { audit } from './audit-log.js';

export type CircuitState = 'CLOSED' | 'DEGRADED' | 'OPEN';

export interface CircuitConfig {
  failureThresholdDegraded: number;   // failures before DEGRADED
  failureThresholdOpen: number;       // failures before OPEN
  recoveryWindowMs: number;           // time before attempting HALF_OPEN probe
  windowMs: number;                   // sliding window for counting failures
}

const DEFAULT_CONFIG: CircuitConfig = {
  failureThresholdDegraded: 3,
  failureThresholdOpen: 7,
  recoveryWindowMs: 60_000,
  windowMs: 120_000,
};

export class CircuitOpenError extends Error {
  constructor(readonly circuitId: string) {
    super(`CIRCUIT_OPEN: ${circuitId} — call rejected`);
    this.name = 'CircuitOpenError';
  }
}

interface CircuitRecord {
  state: CircuitState;
  failures: number[];       // timestamps in current window
  lastOpenedAt?: number;
  config: CircuitConfig;
  stack: string;
  agentId: string;
}

const _circuits = new Map<string, CircuitRecord>();

function getOrCreate(id: string, stack: string, agentId: string, config = DEFAULT_CONFIG): CircuitRecord {
  if (!_circuits.has(id)) {
    _circuits.set(id, { state: 'CLOSED', failures: [], config, stack, agentId });
  }
  return _circuits.get(id)!;
}

function evictOldFailures(rec: CircuitRecord): void {
  const cutoff = Date.now() - rec.config.windowMs;
  rec.failures = rec.failures.filter(t => t > cutoff);
}

function updateState(id: string, rec: CircuitRecord): void {
  const count = rec.failures.length;
  const prev = rec.state;

  if (count >= rec.config.failureThresholdOpen) {
    rec.state = 'OPEN';
    if (prev !== 'OPEN') rec.lastOpenedAt = Date.now();
  } else if (count >= rec.config.failureThresholdDegraded) {
    rec.state = 'DEGRADED';
  } else {
    rec.state = 'CLOSED';
  }

  if (rec.state !== prev) {
    audit.warn(rec.stack, rec.agentId, 'gateway', 'CIRCUIT_STATE_CHANGE', {
      circuitId: id, from: prev, to: rec.state, failureCount: count,
    });
  }
}

export async function callWithCircuit<T>(
  circuitId: string,
  fn: () => Promise<T>,
  fallbackFn: (() => Promise<T>) | null,
  stack: string,
  agentId: string,
  config?: CircuitConfig,
): Promise<T> {
  const rec = getOrCreate(circuitId, stack, agentId, config);
  evictOldFailures(rec);

  if (rec.state === 'OPEN') {
    const recoveryDue = rec.lastOpenedAt && Date.now() - rec.lastOpenedAt > rec.config.recoveryWindowMs;
    if (!recoveryDue) {
      if (fallbackFn) {
        audit.info(stack, agentId, 'gateway', 'CIRCUIT_FALLBACK', { circuitId });
        return fallbackFn();
      }
      throw new CircuitOpenError(circuitId);
    }
    // Probe: attempt half-open
    rec.state = 'DEGRADED';
  }

  try {
    const result = await fn();
    // Success — reset failures
    rec.failures = [];
    updateState(circuitId, rec);
    return result;
  } catch (err) {
    rec.failures.push(Date.now());
    updateState(circuitId, rec);
    throw err;
  }
}

export function getCircuitState(circuitId: string): CircuitState | null {
  return _circuits.get(circuitId)?.state ?? null;
}

export function resetCircuit(circuitId: string): void {
  _circuits.delete(circuitId);
}

export function resetAllCircuits(): void {
  _circuits.clear();
}
