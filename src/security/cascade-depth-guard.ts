// src/security/cascade-depth-guard.ts
// Prevents unbounded agent cascade chains.
// Each cross-agent call increments the depth for that requestId.
// At depth >= 5, CascadeDepthExceededError is thrown and logged.

import { audit } from './audit-log.js';

export const MAX_CASCADE_DEPTH = 5;

export class CascadeDepthExceededError extends Error {
  constructor(readonly requestId: string, readonly depth: number) {
    super(`CASCADE_DEPTH_EXCEEDED: requestId=${requestId} depth=${depth} max=${MAX_CASCADE_DEPTH}`);
    this.name = 'CascadeDepthExceededError';
  }
}

// Map<requestId, currentDepth>
const _depths = new Map<string, number>();

export function checkDepth(requestId: string, stack: string, agentId: string): void {
  const current = _depths.get(requestId) ?? 0;
  if (current >= MAX_CASCADE_DEPTH) {
    audit.critical(stack, agentId, 'security', 'CASCADE_DEPTH_EXCEEDED', {
      requestId, depth: current, max: MAX_CASCADE_DEPTH,
    });
    throw new CascadeDepthExceededError(requestId, current);
  }
}

export function incrementDepth(requestId: string): void {
  _depths.set(requestId, (_depths.get(requestId) ?? 0) + 1);
}

export function getDepth(requestId: string): number {
  return _depths.get(requestId) ?? 0;
}

export function clearDepth(requestId: string): void {
  _depths.delete(requestId);
}

export function clearAllDepths(): void {
  _depths.clear();
}

// Convenience: check then increment in one call
export function enterCascade(requestId: string, stack: string, agentId: string): void {
  checkDepth(requestId, stack, agentId);
  incrementDepth(requestId);
}
