// src/security/token-exchange.ts
// One-time token exchange with replay protection.
// Tokens are consumed (deleted) on first resolution — second use throws ReplayError.

import { randomBytes, createHmac, timingSafeEqual } from 'crypto';
import { audit } from './audit-log.js';

const TOKEN_TTL_MS = 5 * 60 * 1000;  // 5 min expiry

export class ReplayError extends Error {
  constructor(readonly tokenId: string) {
    super(`TOKEN_REPLAY: token ${tokenId} has already been consumed or does not exist`);
    this.name = 'ReplayError';
  }
}

export class TokenExpiredError extends Error {
  constructor(readonly tokenId: string) {
    super(`TOKEN_EXPIRED: token ${tokenId} passed TTL`);
    this.name = 'TokenExpiredError';
  }
}

interface TokenEntry {
  hmac: string;
  expiresAt: number;
  stack: string;
  agentId: string;
}

const _tokens = new Map<string, TokenEntry>();

export function issueToken(
  payload: string,
  secret: string,
  stack: string,
  agentId: string,
): string {
  const tokenId = randomBytes(16).toString('hex');
  const hmac = createHmac('sha256', secret).update(`${tokenId}:${payload}`).digest('hex');
  _tokens.set(tokenId, {
    hmac,
    expiresAt: Date.now() + TOKEN_TTL_MS,
    stack,
    agentId,
  });
  audit.info(stack, agentId, 'security', 'TOKEN_ISSUED', { tokenId });
  return tokenId;
}

export function resolveToken(tokenId: string, payload: string, secret: string): void {
  const entry = _tokens.get(tokenId);

  if (!entry) {
    throw new ReplayError(tokenId);
  }

  if (Date.now() > entry.expiresAt) {
    _tokens.delete(tokenId);
    throw new TokenExpiredError(tokenId);
  }

  const expected = createHmac('sha256', secret).update(`${tokenId}:${payload}`).digest('hex');
  const expectedBuf = Buffer.from(expected, 'hex');
  const actualBuf   = Buffer.from(entry.hmac, 'hex');

  if (expectedBuf.length !== actualBuf.length || !timingSafeEqual(expectedBuf, actualBuf)) {
    audit.warn(entry.stack, entry.agentId, 'security', 'TOKEN_HMAC_MISMATCH', { tokenId });
    _tokens.delete(tokenId);
    throw new ReplayError(tokenId);
  }

  // Consume — DELETE on resolve prevents replay
  _tokens.delete(tokenId);
  audit.info(entry.stack, entry.agentId, 'security', 'TOKEN_RESOLVED', { tokenId });
}

export function clearTokens(): void {
  _tokens.clear();
}

export function pendingTokenCount(): number {
  return _tokens.size;
}
