// src/brain.ts
// LLM call wrapper: XML injection protection, REMEMBER extraction,
// secret redaction, cost logging, context trimming at 8000 tokens.

import { _llm } from './agents/prime/llm-security-chain.js';
import { scanForSecrets } from './security/secret-scanner.js';
import { audit } from './security/audit-log.js';

const CONTEXT_TOKEN_CAP = 8000;
const AVG_CHARS_PER_TOKEN = 4;
const MAX_CHARS = CONTEXT_TOKEN_CAP * AVG_CHARS_PER_TOKEN;

// Rough cost estimate per 1k tokens (Claude Sonnet tier)
const COST_PER_1K_TOKENS_USD = 0.003;

const _costLog: Array<{ agentId: string; tokens: number; costUsd: number; ts: string }> = [];

function estimateTokens(text: string): number {
  return Math.ceil(text.length / AVG_CHARS_PER_TOKEN);
}

function trimContext(prompt: string): string {
  if (prompt.length <= MAX_CHARS) return prompt;
  // Keep first 20% (system context) + last 80% (recent history)
  const headEnd = Math.floor(MAX_CHARS * 0.2);
  const tailStart = prompt.length - Math.floor(MAX_CHARS * 0.8);
  return `${prompt.slice(0, headEnd)}\n[...context trimmed...]\n${prompt.slice(tailStart)}`;
}

function stripXmlInjection(prompt: string): string {
  // Block attempts to inject </system> or </human> override tags
  return prompt.replace(/<\/?(?:system|human|assistant|tool_use|tool_result)[^>]*>/gi, '[XML_BLOCKED]');
}

function extractRemember(response: string): { clean: string; memories: string[] } {
  const memories: string[] = [];
  const clean = response.replace(/\[REMEMBER:\s*([^\]]+)\]/g, (_, content: string) => {
    memories.push(content.trim());
    return '';
  }).trim();
  return { clean, memories };
}

export interface ThinkResult {
  response: string;
  memories: string[];
  tokensUsed: number;
  costUsd: number;
}

export async function think(
  prompt: string,
  agentId: string,
  stack: string,
  requestId?: string,
): Promise<ThinkResult> {
  // 1. Strip XML injection attempts
  const sanitized = stripXmlInjection(prompt);

  // 2. Trim context to cap
  const trimmed = trimContext(sanitized);

  // 3. Scan for secrets in outbound prompt
  scanForSecrets(trimmed, stack, agentId);

  // 4. Call LLM through security chain
  const raw = await _llm(trimmed, agentId);

  // 5. Scan response for accidentally leaked secrets
  const { redacted: response } = scanForSecrets(raw, stack, agentId);

  // 6. Extract REMEMBER directives
  const { clean, memories } = extractRemember(response);

  // 7. Log cost
  const tokensUsed = estimateTokens(trimmed) + estimateTokens(clean);
  const costUsd = (tokensUsed / 1000) * COST_PER_1K_TOKENS_USD;
  _costLog.push({ agentId, tokens: tokensUsed, costUsd, ts: new Date().toISOString() });

  audit.info(stack, agentId, 'llm', 'THINK_COMPLETE', {
    tokensUsed, costUsd, requestId, memoriesExtracted: memories.length,
  });

  return { response: clean, memories, tokensUsed, costUsd };
}

// Heartbeat variant — lightweight, no secret scan on prompt (system-generated)
export async function heartbeatThink(
  prompt: string,
  agentId: string,
  stack: string,
): Promise<string> {
  const raw = await _llm(trimContext(stripXmlInjection(prompt)), agentId);
  const { clean } = extractRemember(raw);
  return clean;
}

export function getCostLog() {
  return [..._costLog];
}

export function getTotalCostUsd(): number {
  return _costLog.reduce((sum, e) => sum + e.costUsd, 0);
}

export function clearCostLog(): void {
  _costLog.length = 0;
}
