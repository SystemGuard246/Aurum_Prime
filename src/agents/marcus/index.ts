// src/agents/marcus/index.ts
// Marcus-Local: commander agent. Routes to sub-agents, delivers daily briefings,
// escalates all HITL decisions to operator via Telegram.

import { think } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import { routeTask } from '../../orchestrator.js';
import { constitutionLoader } from '../../constitutions/constitution-loader.js';

const AGENT_ID = 'marcus-local';

export interface MarcusRequest {
  stack: string;
  chatId: string;
  input: string;
  requestId?: string;
}

export interface MarcusResponse {
  reply: string;
  routed?: string;
  requiresHITL?: boolean;
}

export async function handleRequest(req: MarcusRequest): Promise<MarcusResponse> {
  // PD-6: verify mandate loaded
  constitutionLoader.getMandate('marcus');

  const mandate = constitutionLoader.getMandate('marcus');

  audit.info(req.stack, AGENT_ID, 'agent', 'MARCUS_REQUEST', {
    chatId: req.chatId, requestId: req.requestId,
  });

  // Self-check phrase from mandate
  const selfCheck = mandate.self_check_phrase;
  if (!selfCheck) {
    audit.warn(req.stack, AGENT_ID, 'security', 'SELF_CHECK_MISSING', {});
  }

  // Route determination
  const routing = routeTask(req.input);

  if (routing.agent !== 'marcus-local') {
    audit.info(req.stack, AGENT_ID, 'agent', 'MARCUS_HANDOFF', {
      to: routing.agent, confidence: routing.confidence,
    });
    return {
      reply: `Routing to ${routing.agent} (confidence ${Math.round(routing.confidence * 100)}%)`,
      routed: routing.agent,
    };
  }

  // Marcus handles directly
  const prompt = buildMarcusPrompt(req.input, mandate.self_check_phrase);
  const result = await think(prompt, AGENT_ID, req.stack, req.requestId);

  if (result.memories.length > 0) {
    audit.info(req.stack, AGENT_ID, 'agent', 'MARCUS_MEMORIES', { memories: result.memories });
  }

  return { reply: result.response };
}

export async function dailyBriefing(stack: string): Promise<string> {
  audit.info(stack, AGENT_ID, 'agent', 'MARCUS_DAILY_BRIEFING', {});
  const prompt = 'Generate a concise daily operational briefing for the Aurum Prime stack. Cover: open missions, pending HITLs, recent anomalies, system health.';
  const result = await think(prompt, AGENT_ID, stack);
  return result.response;
}

function buildMarcusPrompt(input: string, selfCheckPhrase: string): string {
  return `${selfCheckPhrase}\n\nOperator request: ${input}\n\nRespond concisely. Flag any actions requiring HITL with [HITL_REQUIRED: reason].`;
}
