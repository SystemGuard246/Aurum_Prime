// src/learning/knowledge-writer.ts
// Writes and queries encrypted knowledge facts.
// LLM extracts facts from messages tagged [REMEMBER: ...].

import { getDb } from '../db.js';
import { encryptExcerpt, decryptExcerpt } from '../security/crypto-store.js';
import { config } from '../config.js';
import { audit } from '../security/audit-log.js';

export interface KnowledgeFact {
  id: string;
  topic: string;
  fact: string;
  source: string;
  confidence: number;
  ts: string;
}

export function writeKnowledge(
  topic: string,
  fact: string,
  source: string,
  confidence: number,
  stack: string,
  agentId: string,
): string {
  const db = getDb();
  const encrypted = encryptExcerpt(fact, config.security.masterKey);
  const id = `know-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  db.prepare(`
    INSERT INTO knowledge (id, topic, fact_encrypted, source, confidence, ts)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
  `).run(id, topic, JSON.stringify(encrypted), source, confidence);

  audit.info(stack, agentId, 'agent', 'KNOWLEDGE_WRITTEN', { id, topic, confidence });
  return id;
}

export function queryKnowledge(topic: string, minConfidence = 0.5): KnowledgeFact[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT id, topic, fact_encrypted, source, confidence, ts
    FROM knowledge
    WHERE topic LIKE ? AND confidence >= ?
    ORDER BY confidence DESC, ts DESC
    LIMIT 20
  `).all(`%${topic}%`, minConfidence) as Array<{
    id: string; topic: string; fact_encrypted: string; source: string; confidence: number; ts: string;
  }>;

  return rows.map(r => {
    try {
      const blob = JSON.parse(r.fact_encrypted);
      const fact = decryptExcerpt(blob, config.security.masterKey);
      return { id: r.id, topic: r.topic, fact, source: r.source, confidence: r.confidence, ts: r.ts };
    } catch {
      return { id: r.id, topic: r.topic, fact: '[decrypt_failed]', source: r.source, confidence: 0, ts: r.ts };
    }
  });
}

export function extractAndWriteRememberTags(
  text: string,
  source: string,
  stack: string,
  agentId: string,
): string[] {
  const ids: string[] = [];
  const re = /\[REMEMBER:\s*([^\]]+)\]/g;
  let match;

  while ((match = re.exec(text)) !== null) {
    const raw = match[1].trim();
    const colonIdx = raw.indexOf(':');
    const topic = colonIdx > 0 ? raw.slice(0, colonIdx).trim() : 'general';
    const fact = colonIdx > 0 ? raw.slice(colonIdx + 1).trim() : raw;

    const id = writeKnowledge(topic, fact, source, 0.7, stack, agentId);
    ids.push(id);
  }

  return ids;
}
