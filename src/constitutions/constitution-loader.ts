// src/constitutions/constitution-loader.ts
// Loads all agent MANDATE.json files at startup, hashes them, and holds them
// in a Map. If any mandate is missing, startup is aborted with MandateLoadError.

import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import { audit } from '../security/audit-log.js';

export interface AgentMandate {
  agent: string;
  archetype: string;
  stack: string;
  allowed_actions: string[];
  forbidden_actions: string[];
  pre_execution_blocks: string[];
  post_execution_blocks: string[];
  semantic_check: boolean;
  semantic_check_model?: string;
  self_check_phrase: string;
  callable_by?: string[];
  not_callable_by?: string[];
  [key: string]: unknown;
}

export class MandateLoadError extends Error {
  constructor(readonly missing: string[]) {
    super(`MandateLoadError: missing mandate files for agents: ${missing.join(', ')}`);
    this.name = 'MandateLoadError';
  }
}

const AGENT_SLUGS = [
  'marcus',
  'victor-local',
  'edison',
  'curie',
  'asimov',
  'heinrich',
] as const;

export type AgentSlug = typeof AGENT_SLUGS[number];

interface MandateEntry {
  mandate: AgentMandate;
  hash: string;      // SHA-256 of the raw JSON
  loadedAt: string;
}

const _mandates = new Map<AgentSlug, MandateEntry>();

export const constitutionLoader = {
  init(agentsBasePath: string): void {
    const missing: string[] = [];

    for (const slug of AGENT_SLUGS) {
      const filePath = join(agentsBasePath, slug, 'MANDATE.json');
      try {
        const raw = readFileSync(filePath, 'utf8');
        const hash = createHash('sha256').update(raw).digest('hex');
        const mandate = JSON.parse(raw) as AgentMandate;
        _mandates.set(slug, { mandate, hash, loadedAt: new Date().toISOString() });
      } catch {
        missing.push(slug);
      }
    }

    if (missing.length > 0) {
      throw new MandateLoadError(missing);
    }

    audit.info('system', 'constitution-loader', 'system', 'CONSTITUTIONS_LOADED', {
      agents: AGENT_SLUGS,
      hashes: Object.fromEntries(
        Array.from(_mandates.entries()).map(([slug, e]) => [slug, e.hash.slice(0, 8)])
      ),
    });
  },

  getMandate(slug: AgentSlug): AgentMandate {
    const entry = _mandates.get(slug);
    if (!entry) throw new Error(`MANDATE_NOT_LOADED: ${slug} — call constitutionLoader.init() first`);
    return entry.mandate;
  },

  verifyMandate(slug: AgentSlug, expectedHash: string): boolean {
    const entry = _mandates.get(slug);
    if (!entry) return false;
    return entry.hash === expectedHash;
  },

  getMandateHash(slug: AgentSlug): string {
    const entry = _mandates.get(slug);
    if (!entry) throw new Error(`MANDATE_NOT_LOADED: ${slug}`);
    return entry.hash;
  },

  isLoaded(): boolean {
    return _mandates.size === AGENT_SLUGS.length;
  },

  clear(): void {
    _mandates.clear();
  },
};
