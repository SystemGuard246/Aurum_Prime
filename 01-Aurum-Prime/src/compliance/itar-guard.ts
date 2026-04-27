// src/compliance/itar-guard.ts
// ITAR/EAR keyword screening for outbound agent content.
// Flagged content must never leave the system boundary without operator review.

import { audit } from '../security/audit-log.js';

export interface ITARMatch {
  keyword: string;
  index: number;
  context: string;  // 30-char window around the match
}

export interface ITARScanResult {
  flagged: boolean;
  matches: ITARMatch[];
  redacted: string;
}

export class ITARFlaggedError extends Error {
  constructor(readonly matches: ITARMatch[]) {
    super(`ITAR_FLAGGED: content contains controlled-technology keywords (${matches.map(m => m.keyword).join(', ')})`);
    this.name = 'ITARFlaggedError';
  }
}

// ITAR/EAR controlled-technology keyword list
export const ITAR_KEYWORDS: readonly string[] = Object.freeze([
  'ITAR',
  'EAR',
  'USML',
  'export control',
  'munitions',
  'dual-use',
  'controlled technology',
  'defense article',
  'defense service',
  'technical data',
  'military end-use',
  'CCL',                // Commerce Control List
  'ECCN',               // Export Control Classification Number
  'Part 121',
  'Part 123',
  'DDTC',               // Directorate of Defense Trade Controls
  'BIS',                // Bureau of Industry and Security
  'EAR99',
  'license required',
  're-export prohibited',
]);

export function scanForITAR(
  content: string,
  stack: string,
  agentId: string,
): ITARScanResult {
  const matches: ITARMatch[] = [];
  const lower = content.toLowerCase();

  for (const keyword of ITAR_KEYWORDS) {
    const kl = keyword.toLowerCase();
    let idx = 0;
    while ((idx = lower.indexOf(kl, idx)) !== -1) {
      const start = Math.max(0, idx - 15);
      const end   = Math.min(content.length, idx + keyword.length + 15);
      matches.push({
        keyword,
        index: idx,
        context: content.slice(start, end),
      });
      idx += keyword.length;
    }
  }

  let redacted = content;
  for (const keyword of ITAR_KEYWORDS) {
    const re = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    redacted = redacted.replace(re, '[ITAR-REDACTED]');
  }

  if (matches.length > 0) {
    audit.warn(stack, agentId, 'security', 'ITAR_CONTENT_FLAGGED', {
      count: matches.length,
      keywords: [...new Set(matches.map(m => m.keyword))],
    });
  }

  return { flagged: matches.length > 0, matches, redacted };
}

export function assertNoITAR(content: string, stack: string, agentId: string): void {
  const result = scanForITAR(content, stack, agentId);
  if (result.flagged) throw new ITARFlaggedError(result.matches);
}
