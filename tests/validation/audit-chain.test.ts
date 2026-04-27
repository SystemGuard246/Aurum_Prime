// tests/validation/audit-chain.test.ts
// B7-008: Audit chain integrity + secret redaction.

import { describe, it, expect, beforeEach } from '@jest/globals';
import { wireAuditChain, chainEntry } from '../../src/security/audit-chain.js';
import type { AuditEntry } from '../../src/security/audit-log.js';
import { scanForSecrets } from '../../src/security/secret-scanner.js';
import { encryptExcerpt, decryptExcerpt } from '../../src/security/crypto-store.js';

const MASTER_KEY = 'test-master-key-32-chars-minimum!!';

function buildEntry(event: string, payload: Record<string, unknown> = {}): AuditEntry {
  return {
    id: `test-${event}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    stack: 'prime',
    agentId: 'marcus-local',
    category: 'system',
    severity: 'info',
    event,
    payload,
  };
}

describe('B7-008: Audit chain integrity', () => {
  beforeEach(() => {
    wireAuditChain(MASTER_KEY);
  });

  it('wireAuditChain does not throw', () => {
    expect(() => wireAuditChain(MASTER_KEY)).not.toThrow();
  });

  it('chainEntry returns a hex hash', () => {
    const hash = chainEntry(buildEntry('TEST'));
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('successive entries produce different hashes', () => {
    const h1 = chainEntry(buildEntry('EVT_A', { x: 1 }));
    const h2 = chainEntry(buildEntry('EVT_B', { x: 2 }));
    expect(h1).not.toBe(h2);
  });
});

describe('B7-008: Secret redaction', () => {
  it('AWS key is detected and redacted', () => {
    const result = scanForSecrets('Use key AKIAIOSFODNN7EXAMPLE here', 'prime', 'marcus-local');
    expect(result.clean).toBe(false);
    expect(result.redacted).toContain('[REDACTED:AWS_KEY]');
  });

  it('Anthropic key is detected and redacted', () => {
    const input = 'my key is sk-ant-api03-abcdefghij1234567890abcdefghij1234567890';
    const result = scanForSecrets(input, 'prime', 'marcus-local');
    expect(result.clean).toBe(false);
  });

  it('clean text passes with no matches', () => {
    const result = scanForSecrets('The weather is sunny today', 'prime', 'marcus-local');
    expect(result.clean).toBe(true);
    expect(result.matches).toHaveLength(0);
  });
});

describe('B7-008: AES-256-GCM encryption', () => {
  it('encrypts and decrypts round-trip', () => {
    const plaintext = 'Sensitive audit excerpt';
    const blob = encryptExcerpt(plaintext, MASTER_KEY);
    const recovered = decryptExcerpt(blob, MASTER_KEY);
    expect(recovered).toBe(plaintext);
  });

  it('wrong key fails decryption', () => {
    const blob = encryptExcerpt('secret', MASTER_KEY);
    expect(() => decryptExcerpt(blob, 'wrong-key')).toThrow();
  });

  it('each encrypt call produces unique IV and ciphertext', () => {
    const text = 'same input';
    const b1 = encryptExcerpt(text, MASTER_KEY);
    const b2 = encryptExcerpt(text, MASTER_KEY);
    expect(b1.iv).not.toBe(b2.iv);
    expect(b1.data).not.toBe(b2.data);
  });
});
