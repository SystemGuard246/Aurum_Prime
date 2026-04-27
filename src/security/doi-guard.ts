// src/security/doi-guard.ts
// Duplicate Operation Idempotency guard.
// A nonce submitted within TTL_MS triggers DuplicateActionError.
// After TTL expires, the same nonce may be reused (action re-submitted).

import { audit } from './audit-log.js';

const NONCE_TTL_MS = 60 * 1000;  // 60 s

export class DuplicateActionError extends Error {
  constructor(readonly nonce: string) {
    super(`DUPLICATE_ACTION: nonce ${nonce} already seen within TTL`);
    this.name = 'DuplicateActionError';
  }
}

interface NonceEntry {
  seenAt: number;
  stack: string;
  agentId: string;
}

const _nonces = new Map<string, NonceEntry>();

function evictExpired(): void {
  const now = Date.now();
  for (const [nonce, entry] of _nonces) {
    if (now - entry.seenAt > NONCE_TTL_MS) _nonces.delete(nonce);
  }
}

export function guardNonce(nonce: string, stack: string, agentId: string): void {
  evictExpired();

  const existing = _nonces.get(nonce);
  if (existing) {
    audit.warn(stack, agentId, 'security', 'DUPLICATE_ACTION', {
      nonce, originalStack: existing.stack, originalAgent: existing.agentId,
    });
    throw new DuplicateActionError(nonce);
  }

  _nonces.set(nonce, { seenAt: Date.now(), stack, agentId });
}

export function nonceCount(): number {
  evictExpired();
  return _nonces.size;
}

export function clearNonces(): void {
  _nonces.clear();
}
