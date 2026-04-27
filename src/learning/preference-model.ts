// src/learning/preference-model.ts
// Infers founder preferences from approval/rejection history.
// Keys: risk_tolerance, communication_style, review_cadence, tool_trust, detail_level.

import { getDb } from '../db.js';
import { encryptDetail, decryptDetail } from '../security/crypto-store.js';
import { config } from '../config.js';
import { audit } from '../security/audit-log.js';

export interface LearnedPreference {
  key: string;
  value: unknown;
  confidence: number;
}

const KNOWN_KEYS = ['risk_tolerance', 'communication_style', 'review_cadence', 'tool_trust', 'detail_level'] as const;
export type PreferenceKey = typeof KNOWN_KEYS[number];

export function learnedPreference(key: string, value: unknown, confidence: number, stack: string, agentId: string): void {
  const db = getDb();
  const blob = encryptDetail({ key, value, confidence }, config.security.masterKey);
  const existing = db.prepare('SELECT key FROM preferences WHERE key = ?').get(key);

  if (existing) {
    db.prepare(`UPDATE preferences SET value_encrypted = ?, confidence = ?, updated_at = datetime('now') WHERE key = ?`)
      .run(JSON.stringify(blob), confidence, key);
  } else {
    db.prepare(`INSERT INTO preferences (key, value_encrypted, confidence) VALUES (?, ?, ?)`)
      .run(key, JSON.stringify(blob), confidence);
  }

  audit.info(stack, agentId, 'agent', 'PREFERENCE_LEARNED', { key, confidence });
}

export function getPreference(key: string): LearnedPreference | null {
  const db = getDb();
  const row = db.prepare('SELECT key, value_encrypted, confidence FROM preferences WHERE key = ?').get(key) as
    { key: string; value_encrypted: string; confidence: number } | undefined;

  if (!row) return null;

  const blob = JSON.parse(row.value_encrypted);
  const decrypted = decryptDetail<{ key: string; value: unknown }>(blob, config.security.masterKey);

  return { key: row.key, value: decrypted.value, confidence: row.confidence };
}

export function getAllPreferences(): LearnedPreference[] {
  const db = getDb();
  const rows = db.prepare('SELECT key, value_encrypted, confidence FROM preferences').all() as
    Array<{ key: string; value_encrypted: string; confidence: number }>;

  return rows.map(row => {
    try {
      const blob = JSON.parse(row.value_encrypted);
      const decrypted = decryptDetail<{ value: unknown }>(blob, config.security.masterKey);
      return { key: row.key, value: decrypted.value, confidence: row.confidence };
    } catch {
      return { key: row.key, value: null, confidence: 0 };
    }
  });
}
