// src/security/input-validator.ts
// Validates inbound inputs: 8192-char hard cap, UTF-8 structure check.
// Auth failure tracking: 5 failures within 15 min → block for 30 min.

import { audit } from './audit-log.js';

const MAX_INPUT_BYTES = 8192;
const MAX_AUTH_FAILURES = 5;
const AUTH_WINDOW_MS = 15 * 60 * 1000;  // 15 min
const AUTH_BLOCK_MS  = 30 * 60 * 1000;  // 30 min

export class InputTooLargeError extends Error {
  constructor(readonly byteLength: number) {
    super(`INPUT_TOO_LARGE: ${byteLength} bytes (max ${MAX_INPUT_BYTES})`);
    this.name = 'InputTooLargeError';
  }
}

export class AuthBlockedError extends Error {
  constructor(readonly key: string, readonly unblockAt: number) {
    super(`AUTH_BLOCKED: ${key} until ${new Date(unblockAt).toISOString()}`);
    this.name = 'AuthBlockedError';
  }
}

interface AuthRecord {
  failures: number[];  // timestamps
  blockedUntil?: number;
}

const _authRecords = new Map<string, AuthRecord>();

export function validateInput(
  input: string,
  stack: string,
  agentId: string,
): void {
  const byteLen = Buffer.byteLength(input, 'utf8');
  if (byteLen > MAX_INPUT_BYTES) {
    audit.warn(stack, agentId, 'security', 'INPUT_TOO_LARGE', { byteLen, max: MAX_INPUT_BYTES });
    throw new InputTooLargeError(byteLen);
  }

  // Validate UTF-8 by round-tripping through Buffer
  const roundTripped = Buffer.from(input, 'utf8').toString('utf8');
  if (roundTripped !== input) {
    audit.warn(stack, agentId, 'security', 'INPUT_INVALID_UTF8', {});
    throw new Error('INPUT_INVALID_UTF8');
  }
}

export function recordAuthFailure(key: string, stack: string, agentId: string): void {
  const now = Date.now();
  const rec = _authRecords.get(key) ?? { failures: [] };

  rec.failures = rec.failures.filter(t => now - t <= AUTH_WINDOW_MS);
  rec.failures.push(now);

  if (rec.failures.length >= MAX_AUTH_FAILURES) {
    rec.blockedUntil = now + AUTH_BLOCK_MS;
    audit.warn(stack, agentId, 'security', 'AUTH_BLOCKED', {
      key, failures: rec.failures.length, blockedUntil: new Date(rec.blockedUntil).toISOString(),
    });
  }

  _authRecords.set(key, rec);
}

export function checkAuthBlock(key: string, stack: string, agentId: string): void {
  const rec = _authRecords.get(key);
  if (!rec?.blockedUntil) return;
  if (Date.now() < rec.blockedUntil) {
    throw new AuthBlockedError(key, rec.blockedUntil);
  }
  // Block expired — clear
  rec.blockedUntil = undefined;
  rec.failures = [];
  _authRecords.set(key, rec);
}

export function clearAuthRecords(): void {
  _authRecords.clear();
}
