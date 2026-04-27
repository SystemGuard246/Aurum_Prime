// src/security/mandate-verifier.ts
// HMAC-SHA256 verification of MANDATE.json files.
// Supports 90-day rotation: verifyMandate() returns whether re-signing is due.

import { createHmac } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import { audit } from './audit-log.js';

const ROTATION_DAYS = 90;
const ROTATION_MS   = ROTATION_DAYS * 24 * 60 * 60 * 1000;

export interface MandateVerification {
  slug: string;
  valid: boolean;
  rotationDue: boolean;
  rotationDueAt?: string;
  signedAt?: string;
}

export class MandateIntegrityError extends Error {
  constructor(readonly slug: string) {
    super(`MANDATE_INTEGRITY_FAILED: HMAC mismatch for agent ${slug}`);
    this.name = 'MandateIntegrityError';
  }
}

interface SignedMandate {
  signedAt: string;   // ISO string
  hmac: string;       // hex
}

// In-process registry of expected HMACs per agent slug
const _registry = new Map<string, SignedMandate>();

export function signMandate(slug: string, rawJson: string, masterKey: string): string {
  const hmac = createHmac('sha256', masterKey).update(rawJson).digest('hex');
  _registry.set(slug, { signedAt: new Date().toISOString(), hmac });
  return hmac;
}

export function verifyMandate(
  slug: string,
  rawJson: string,
  masterKey: string,
  stack: string,
  agentId: string,
): MandateVerification {
  const expected = _registry.get(slug);
  const actual = createHmac('sha256', masterKey).update(rawJson).digest('hex');

  if (!expected || expected.hmac !== actual) {
    audit.critical(stack, agentId, 'security', 'MANDATE_INTEGRITY_FAILED', { slug });
    throw new MandateIntegrityError(slug);
  }

  const signedAt = new Date(expected.signedAt);
  const age = Date.now() - signedAt.getTime();
  const rotationDue = age > ROTATION_MS;
  const rotationDueAt = rotationDue
    ? new Date(signedAt.getTime() + ROTATION_MS).toISOString()
    : undefined;

  if (rotationDue) {
    audit.warn(stack, agentId, 'security', 'MANDATE_ROTATION_DUE', { slug, rotationDueAt });
  }

  return { slug, valid: true, rotationDue, rotationDueAt, signedAt: expected.signedAt };
}

export function loadAndSignAllMandates(agentsBasePath: string, masterKey: string, slugs: string[]): void {
  for (const slug of slugs) {
    const raw = readFileSync(join(agentsBasePath, slug, 'MANDATE.json'), 'utf8');
    signMandate(slug, raw, masterKey);
  }
}

export function clearMandateRegistry(): void {
  _registry.clear();
}
