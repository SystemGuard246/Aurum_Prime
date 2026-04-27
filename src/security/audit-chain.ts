// src/security/audit-chain.ts
// HMAC chain over the audit log so entries cannot be silently deleted or reordered.
// Key = scrypt(AURUM_MASTER_KEY, 'aurum-audit-chain-v1', 32).
// Each entry's chainHash = HMAC-SHA256(prevHash || entry.id || entry.timestamp).

import { createHmac, scryptSync, randomBytes } from 'crypto';
import { AuditEntry, registerAuditSink } from './audit-log.js';

// ── Key derivation ────────────────────────────────────────────────────────────

let _chainKey: Buffer | null = null;

export function initAuditChain(masterKey: string): void {
  // Derive a 32-byte HMAC key from the master key using scrypt.
  // Salt is fixed so the key is deterministic across restarts.
  const salt = Buffer.from('aurum-audit-chain-v1', 'utf8');
  _chainKey = scryptSync(masterKey, salt, 32);
  _prevHash = Buffer.alloc(32, 0).toString('hex'); // genesis hash
}

function getChainKey(): Buffer {
  if (!_chainKey) throw new Error('Audit chain not initialised — call initAuditChain(masterKey)');
  return _chainKey;
}

// ── Chain state ───────────────────────────────────────────────────────────────

let _prevHash = '';

export function getPrevHash(): string {
  return _prevHash;
}

// ── Chain one entry ───────────────────────────────────────────────────────────

export function chainEntry(entry: AuditEntry): string {
  const key = getChainKey();
  const data = `${_prevHash}|${entry.id}|${entry.timestamp}|${entry.event}`;
  const hash = createHmac('sha256', key).update(data).digest('hex');
  _prevHash = hash;
  entry.chainHash = hash;
  return hash;
}

// ── Auto-wire into the global audit sink ──────────────────────────────────────

export function wireAuditChain(masterKey: string): void {
  initAuditChain(masterKey);
  registerAuditSink((entry) => { chainEntry(entry); });
}

// ── Verification — check a sequence of entries forms a valid chain ────────────

export function verifyChain(
  entries: AuditEntry[],
  masterKey: string,
): { valid: boolean; firstBrokenIndex: number | null } {
  const salt = Buffer.from('aurum-audit-chain-v1', 'utf8');
  const key = scryptSync(masterKey, salt, 32);

  let prev = Buffer.alloc(32, 0).toString('hex');
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const data = `${prev}|${entry.id}|${entry.timestamp}|${entry.event}`;
    const expected = createHmac('sha256', key).update(data).digest('hex');
    if (entry.chainHash !== expected) {
      return { valid: false, firstBrokenIndex: i };
    }
    prev = expected;
  }
  return { valid: true, firstBrokenIndex: null };
}
