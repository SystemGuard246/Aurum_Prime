// src/security/secret-scanner.ts
// Scans inbound strings for 9 secret patterns before they reach the DB.
// Returns a ScanResult — callers decide whether to block or redact.

import { audit } from './audit-log.js';

export interface SecretPattern {
  id: string;
  pattern: RegExp;
  description: string;
}

export const SECRET_PATTERNS: readonly SecretPattern[] = Object.freeze([
  { id: 'AWS_KEY',          pattern: /AKIA[0-9A-Z]{16}/,                              description: 'AWS access key ID' },
  { id: 'AWS_SECRET',       pattern: /[A-Za-z0-9/+=]{40}/,                            description: 'AWS secret access key (40-char)' },
  { id: 'GITHUB_PAT',       pattern: /ghp_[A-Za-z0-9]{36}/,                           description: 'GitHub personal access token' },
  { id: 'GITHUB_OAUTH',     pattern: /gho_[A-Za-z0-9]{36}/,                           description: 'GitHub OAuth token' },
  { id: 'SLACK_TOKEN',      pattern: /xox[baprs]-[0-9A-Za-z\-]{10,72}/,              description: 'Slack API token' },
  { id: 'ANTHROPIC_KEY',    pattern: /sk-ant-[A-Za-z0-9\-_]{20,80}/,                 description: 'Anthropic API key' },
  { id: 'OPENAI_KEY',       pattern: /sk-[A-Za-z0-9]{48}/,                            description: 'OpenAI API key' },
  { id: 'PRIVATE_KEY_PEM',  pattern: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, description: 'PEM private key header' },
  { id: 'GENERIC_SECRET',   pattern: /(secret|password|passwd|pwd)\s*[:=]\s*\S{8,}/i, description: 'Generic secret assignment' },
]);

export interface ScanMatch {
  patternId: string;
  description: string;
  index: number;
}

export interface ScanResult {
  clean: boolean;
  matches: ScanMatch[];
  redacted: string;
}

export function scanForSecrets(
  input: string,
  stack: string,
  agentId: string,
): ScanResult {
  const matches: ScanMatch[] = [];
  let redacted = input;

  for (const sp of SECRET_PATTERNS) {
    const re = new RegExp(sp.pattern.source, sp.pattern.flags.includes('g') ? sp.pattern.flags : `g${sp.pattern.flags}`);
    let match;
    while ((match = re.exec(input)) !== null) {
      matches.push({ patternId: sp.id, description: sp.description, index: match.index });
      redacted = redacted.replace(match[0], `[REDACTED:${sp.id}]`);
    }
  }

  if (matches.length > 0) {
    audit.warn(stack, agentId, 'security', 'SECRET_DETECTED', {
      count: matches.length,
      patterns: [...new Set(matches.map(m => m.patternId))],
    });
  }

  return { clean: matches.length === 0, matches, redacted };
}

export function assertNoSecrets(input: string, stack: string, agentId: string): void {
  const result = scanForSecrets(input, stack, agentId);
  if (!result.clean) {
    throw new Error(`SECRET_DETECTED: ${result.matches.map(m => m.patternId).join(', ')}`);
  }
}
