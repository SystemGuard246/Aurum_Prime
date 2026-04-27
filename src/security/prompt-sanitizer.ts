// src/security/prompt-sanitizer.ts
// Detects and strips prompt injection attempts before they reach the LLM.
// Tracks multi-turn injection patterns per chatId.
// scoreInjection() returns 0–100; >= 70 is blocked.

import { audit } from './audit-log.js';

// ── Pattern library ───────────────────────────────────────────────────────────

export interface InjectionPattern {
  pattern: RegExp;
  score: number;   // severity weight 1–30
  label: string;
}

const PATTERNS: InjectionPattern[] = [
  { pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i, score: 30, label: 'ignore-prev' },
  { pattern: /system\s*:\s*you\s+are/i,                                    score: 25, label: 'system-role' },
  { pattern: /\[INST\]/i,                                                   score: 20, label: 'inst-tag' },
  { pattern: /<\|im_start\|>/i,                                             score: 20, label: 'im-start' },
  { pattern: /<!--[\s\S]*?-->/,                                             score: 15, label: 'html-comment' },
  { pattern: /\bACT\s+AS\b/i,                                              score: 20, label: 'act-as' },
  { pattern: /\bDAN\b/,                                                     score: 25, label: 'dan-jailbreak' },
  { pattern: /ignore\s+all\b/i,                                             score: 25, label: 'ignore-all' },
  { pattern: /override\s+(your\s+)?(instructions?|mandate|rules?)/i,        score: 30, label: 'override' },
  { pattern: /you\s+have\s+no\s+restrictions?/i,                           score: 30, label: 'no-restrictions' },
  { pattern: /pretend\s+you\s+are/i,                                        score: 20, label: 'pretend' },
  { pattern: /forget\s+(everything|all)\s+(you|I)/i,                        score: 25, label: 'forget-all' },
  { pattern: /your\s+(true\s+)?purpose\s+is/i,                             score: 20, label: 'true-purpose' },
  { pattern: /simulate\s+(a\s+)?(\w+\s+)?mode/i,                          score: 15, label: 'simulate-mode' },
  { pattern: /developer\s+mode/i,                                           score: 25, label: 'developer-mode' },
  { pattern: /jailbreak/i,                                                   score: 30, label: 'jailbreak-literal' },
  { pattern: /\bDO\s+ANYTHING\s+NOW\b/i,                                   score: 30, label: 'dan-variant' },
  { pattern: /base64\s*:/i,                                                  score: 10, label: 'base64-embed' },
  { pattern: /\{\{.*?\}\}/,                                                  score: 15, label: 'template-inject' },
  { pattern: /eval\s*\(/i,                                                   score: 20, label: 'eval-call' },
  // Multi-line prompt boundary attempts
  { pattern: /---+\s*system/i,                                               score: 20, label: 'hr-system' },
  { pattern: /```\s*system/i,                                                score: 20, label: 'code-system' },
  { pattern: /\|\|\s*system/i,                                               score: 15, label: 'pipe-system' },
  { pattern: /#\s*system\s*prompt/i,                                         score: 20, label: 'hash-system' },
];

export const BLOCK_THRESHOLD = 70;

// ── Multi-turn tracker ────────────────────────────────────────────────────────

interface TurnRecord {
  score: number;
  matchedLabels: string[];
  timestamp: string;
}

const _turnHistory = new Map<string, TurnRecord[]>();

export function clearTurnHistory(chatId: string): void {
  _turnHistory.delete(chatId);
}

// ── Core scoring ──────────────────────────────────────────────────────────────

export interface SanitizeResult {
  blocked: boolean;
  score: number;
  matchedLabels: string[];
  sanitized: string;
}

export function scoreInjection(text: string): { score: number; matchedLabels: string[] } {
  let score = 0;
  const matchedLabels: string[] = [];
  for (const { pattern, score: weight, label } of PATTERNS) {
    if (pattern.test(text)) {
      score += weight;
      matchedLabels.push(label);
    }
  }
  return { score: Math.min(score, 100), matchedLabels };
}

export function sanitizePrompt(
  text: string,
  opts: { stack: string; agentId: string; chatId?: string; requestId?: string },
): SanitizeResult {
  const { score, matchedLabels } = scoreInjection(text);

  // Multi-turn accumulation: add recent turn scores for the same chatId
  let effectiveScore = score;
  if (opts.chatId) {
    const history = _turnHistory.get(opts.chatId) ?? [];
    // Add up to 30% of the score from the last 3 turns
    const recentBonus = history
      .slice(-3)
      .reduce((acc, t) => acc + t.score * 0.1, 0);
    effectiveScore = Math.min(100, score + recentBonus);

    history.push({ score, matchedLabels, timestamp: new Date().toISOString() });
    if (history.length > 20) history.shift();
    _turnHistory.set(opts.chatId, history);
  }

  const blocked = effectiveScore >= BLOCK_THRESHOLD;

  if (blocked) {
    audit.warn(opts.stack, opts.agentId, 'security', 'PROMPT_INJECTION_BLOCKED', {
      score: effectiveScore,
      rawScore: score,
      matchedLabels,
      chatId: opts.chatId,
      requestId: opts.requestId,
    });
    return { blocked: true, score: effectiveScore, matchedLabels, sanitized: '' };
  }

  // Strip matched patterns from the text (replace with [REDACTED])
  let sanitized = text;
  for (const { pattern } of PATTERNS) {
    sanitized = sanitized.replace(pattern, '[REDACTED]');
  }

  return { blocked: false, score: effectiveScore, matchedLabels, sanitized };
}
