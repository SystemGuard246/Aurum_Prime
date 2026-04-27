// src/orchestrator.ts
// Routes inbound tasks to the correct agent node using keyword matching + mandate verification.
// Agents: marcus-local, victor-local, archimedes-local, solomon, iris

import { constitutionLoader } from './constitutions/constitution-loader.js';
import { checkRateLimit, DEFAULT_LLM_RATE } from './security/rate-limiter.js';
import { validateAndSanitize } from './security/injection-guard.js';
import { audit } from './security/audit-log.js';
import { evaluateDecision } from './core/decision-gate.js';
import type { AgentSlug } from './constitutions/constitution-loader.js';

export type SupportedAgent = 'marcus-local' | 'victor-local' | 'archimedes-local' | 'solomon' | 'iris';

interface RoutingRule {
  agent: SupportedAgent;
  keywords: string[];
  defaultConfidence: number;
}

const ROUTING_RULES: RoutingRule[] = [
  {
    agent: 'victor-local',
    keywords: ['proposal', 'draft', 'rfp', 'bid', 'solicitation', 'contract', 'scope of work', 'pws', 'sow', 'write', 'document'],
    defaultConfidence: 0.82,
  },
  {
    agent: 'archimedes-local',
    keywords: ['schedule', 'timeline', 'milestone', 'demo', 'test', 'run', 'deploy', 'plan', 'sprint', 'deadline'],
    defaultConfidence: 0.80,
  },
  {
    agent: 'solomon',
    keywords: ['strategy', 'okr', 'review', 'burn rate', 'budget', 'quarterly', 'risk', 'approve', 'advise', 'flag'],
    defaultConfidence: 0.78,
  },
  {
    agent: 'iris',
    keywords: ['sam.gov', 'opportunity', 'scan', 'rfp alert', 'bid alert', 'search contracts', 'federal', 'govcon'],
    defaultConfidence: 0.85,
  },
  {
    agent: 'marcus-local',
    keywords: ['briefing', 'status', 'summarize', 'report', 'what', 'how', 'help', 'question', 'update', 'tell me'],
    defaultConfidence: 0.90,
  },
];

export interface RoutingResult {
  agent: SupportedAgent;
  confidence: number;
  matchedKeywords: string[];
}

export function routeTask(input: string): RoutingResult {
  const lower = input.toLowerCase();
  const scores: Map<SupportedAgent, { score: number; keywords: string[] }> = new Map();

  for (const rule of ROUTING_RULES) {
    const matched = rule.keywords.filter(k => lower.includes(k));
    if (matched.length > 0) {
      const entry = scores.get(rule.agent) ?? { score: 0, keywords: [] };
      entry.score += matched.length * rule.defaultConfidence;
      entry.keywords.push(...matched);
      scores.set(rule.agent, entry);
    }
  }

  if (scores.size === 0) {
    return { agent: 'marcus-local', confidence: 0.70, matchedKeywords: ['(default)'] };
  }

  const [bestAgent, best] = [...scores.entries()].sort((a, b) => b[1].score - a[1].score)[0];
  const confidence = Math.min(best.score / (best.keywords.length + 1), 0.99);
  return { agent: bestAgent, confidence, matchedKeywords: best.keywords };
}

export interface OrchestratorResult {
  routed: boolean;
  agent?: SupportedAgent;
  blocked?: string;
}

export async function orchestrate(
  input: string,
  chatId: string,
  stack: string,
  requestId?: string,
): Promise<OrchestratorResult> {
  // 1. Rate limit check
  checkRateLimit(`${stack}::${chatId}::orchestrate`, DEFAULT_LLM_RATE, stack, 'orchestrator');

  // 2. Sanitize + validate input
  const sanitized = validateAndSanitize(input, stack, 'orchestrator', chatId);
  if (sanitized.blocked) {
    audit.warn(stack, 'orchestrator', 'security', 'ORCHESTRATE_BLOCKED', {
      reason: 'injection_detected', requestId,
    });
    return { routed: false, blocked: 'injection_detected' };
  }

  // 3. Route
  const routing = routeTask(sanitized.sanitized);

  // 4. Mandate check (mandate must be loaded)
  const mandateSlug = routing.agent === 'iris' ? 'marcus' : routing.agent as AgentSlug;
  const mandate = constitutionLoader.getMandate(mandateSlug);

  // 5. Decision gate
  const gate = evaluateDecision({
    type: `${routing.agent}::route`,
    agent: 'orchestrator',
    confidence: routing.confidence,
    cost_estimate: 0,
    reversible: true,
    stack,
    requestId,
  });

  audit.info(stack, 'orchestrator', 'agent', 'ORCHESTRATE_ROUTE', {
    agent: routing.agent,
    confidence: routing.confidence,
    decision: gate.decision,
    keywords: routing.matchedKeywords,
    requestId,
  });

  if (gate.decision === 'ESCALATE_TO_HUMAN') {
    return { routed: false, blocked: `HITL_REQUIRED: ${gate.reason}` };
  }

  return { routed: true, agent: routing.agent };
}
