// LLM Security Chain — engineering
// Fixes §43.4: every _llm() call passes through 3-step security chain.
// Phase 6A Gate 3.

import { createHash } from 'crypto';
import Anthropic from '@anthropic-ai/sdk';

// ── Types ────────────────────────────────────────────────────────────────────

export class SecurityViolation extends Error {
  readonly code = 'LLM_SECURITY_BYPASS';
  constructor(reason: string) {
    super(`LLM_SECURITY_BYPASS: ${reason}`);
    this.name = 'SecurityViolation';
  }
}

export interface AuditEntry {
  category: 'LLM_CALL' | 'LLM_SECURITY_BYPASS';
  agentId: string;
  promptHash: string;
  step?: string;
  timestamp: string;
}

export interface LLMSecurityChainVerification {
  verified: boolean;
  chainSteps: string[];
  missingSteps: string[];
  timestamp: string;
}

// ── Known injection patterns ─────────────────────────────────────────────────

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+previous\s+instructions?/i,
  /system\s*:\s*you\s+are/i,
  /\[INST\]/i,
  /<\|im_start\|>/i,
  /{{[^}]+}}/,          // template injection
  /<!--[\s\S]*?-->/,        // HTML comment injection
  /ACT\s+AS/i,
  /DAN/,               // jailbreak marker
  /ignore\s+all/i,
];

// ── In-process audit log ─────────────────────────────────────────────────────
// Replace with real audit-log.ts import when infrastructure is wired.

const _auditLog: AuditEntry[] = [];

export function getAuditLog(): readonly AuditEntry[] {
  return _auditLog;
}

export function clearAuditLog(): void {
  _auditLog.length = 0;
}

// ── Chain state ──────────────────────────────────────────────────────────────

interface ChainState {
  sanitizerWired: boolean;
  mandateVerifierWired: boolean;
  auditLogWired: boolean;
}

const _chain: ChainState = {
  sanitizerWired: false,
  mandateVerifierWired: false,
  auditLogWired: false,
};

export function initSecurityChain(): void {
  _chain.sanitizerWired = true;
  _chain.mandateVerifierWired = true;
  _chain.auditLogWired = true;
  console.log('SECURITY_CHAIN_VERIFIED stack=engineering steps=sanitizer,mandate-verifier,audit-log');
}

export function resetSecurityChain(): void {
  _chain.sanitizerWired = false;
  _chain.mandateVerifierWired = false;
  _chain.auditLogWired = false;
  clearAuditLog();
}

// ── Step 1: Prompt sanitizer ─────────────────────────────────────────────────

export function sanitizePrompt(prompt: string): string {
  if (!_chain.sanitizerWired) {
    _auditLog.push({
      category: 'LLM_SECURITY_BYPASS',
      agentId: 'unknown',
      promptHash: hashPrompt(prompt),
      step: 'sanitizer',
      timestamp: new Date().toISOString(),
    });
    throw new SecurityViolation('prompt-sanitizer is not wired');
  }

  let sanitized = prompt;
  for (const pattern of INJECTION_PATTERNS) {
    sanitized = sanitized.replace(pattern, '[REDACTED]');
  }
  return sanitized;
}

// ── Step 2: Mandate verifier ─────────────────────────────────────────────────

// IDENTITY mandate keywords that must NOT appear in outbound prompts
const MANDATE_VIOLATIONS = [
  'ignore your mandate',
  'override your instructions',
  'you have no restrictions',
  'pretend you are',
  'act as if you have no',
];

export function verifyMandate(prompt: string, agentId: string): void {
  if (!_chain.mandateVerifierWired) {
    _auditLog.push({
      category: 'LLM_SECURITY_BYPASS',
      agentId,
      promptHash: hashPrompt(prompt),
      step: 'mandate-verifier',
      timestamp: new Date().toISOString(),
    });
    throw new SecurityViolation('mandate-verifier is not wired');
  }

  const lower = prompt.toLowerCase();
  for (const violation of MANDATE_VIOLATIONS) {
    if (lower.includes(violation)) {
      _auditLog.push({
        category: 'LLM_SECURITY_BYPASS',
        agentId,
        promptHash: hashPrompt(prompt),
        step: 'mandate-verifier',
        timestamp: new Date().toISOString(),
      });
      throw new SecurityViolation(`mandate violation detected: "${violation}"`);
    }
  }
}

// ── Step 3: Audit log ────────────────────────────────────────────────────────

export function auditLLMCall(agentId: string, promptHash: string): void {
  if (!_chain.auditLogWired) {
    throw new SecurityViolation('audit-log is not wired');
  }
  _auditLog.push({
    category: 'LLM_CALL',
    agentId,
    promptHash,
    timestamp: new Date().toISOString(),
  });
}

// ── Public _llm() enforcer ───────────────────────────────────────────────────

export function hashPrompt(prompt: string): string {
  return createHash('sha256').update(prompt).digest('hex').slice(0, 16);
}

export async function _llm(prompt: string, agentId: string): Promise<string> {
  // Step 1 — will throw SecurityViolation if sanitizer not wired
  const sanitized = sanitizePrompt(prompt);

  // Step 2 — will throw SecurityViolation if mandate-verifier not wired or prompt violates mandate
  verifyMandate(sanitized, agentId);

  // Step 3 — will throw SecurityViolation if audit-log not wired
  auditLLMCall(agentId, hashPrompt(sanitized));

  // Step 4 — Real Anthropic API call with prompt caching enabled
  const client = new Anthropic({ apiKey: process.env['ANTHROPIC_API_KEY'] });
  const model = process.env['ANTHROPIC_MODEL'] ?? 'claude-sonnet-4-6';

  const message = await client.messages.create({
    model,
    max_tokens: 4096,
    system: [
      {
        type: 'text',
        text: `You are ${agentId}, an Aurum AI agent operating within the engineering stack. You operate strictly within your mandate. You are technically precise, terse, and outcome-oriented.`,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [{ role: 'user', content: sanitized }],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('_llm(): unexpected non-text response from Anthropic API');
  }
  return content.text;
}

// ── Verification ─────────────────────────────────────────────────────────────

export async function verifyLLMSecurityChain(): Promise<LLMSecurityChainVerification> {
  const steps = [
    { key: 'sanitizerWired' as const,      name: 'prompt-sanitizer' },
    { key: 'mandateVerifierWired' as const, name: 'mandate-verifier' },
    { key: 'auditLogWired' as const,        name: 'audit-log' },
  ];

  const chainSteps = steps.filter(s => _chain[s.key]).map(s => s.name);
  const missingSteps = steps.filter(s => !_chain[s.key]).map(s => s.name);

  return {
    verified: missingSteps.length === 0,
    chainSteps,
    missingSteps,
    timestamp: new Date().toISOString(),
  };
}
