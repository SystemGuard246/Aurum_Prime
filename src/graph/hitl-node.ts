// src/graph/hitl-node.ts
// LangGraph HITL interrupt node.
// When the graph reaches this node it suspends via interrupt() until
// /confirm or /cancel is issued by an authorized operator.

import { interrupt, Command } from '@langchain/langgraph';
import { issueToken, resolveToken } from '../security/token-exchange.js';
import { audit } from '../security/audit-log.js';
import { config } from '../config.js';
import type { AurumState } from './state.js';

export async function hitlNode(state: AurumState): Promise<Partial<AurumState>> {
  const tokenId = issueToken(
    state.taskId,
    config.security.tokenSecret,
    state.stack,
    state.agentSlug,
  );

  audit.warn(state.stack, state.agentSlug, 'hitl', 'HITL_SUSPEND', {
    taskId: state.taskId, tokenId, chatId: state.chatId,
  });

  // Suspend graph execution — operator must send /confirm or /cancel
  const confirmation = interrupt({
    type: 'HITL_REQUIRED',
    taskId: state.taskId,
    tokenId,
    message: `Task ${state.taskId} requires confirmation. Reply /confirm ${tokenId} or /cancel`,
  });

  // If resumed with /cancel
  if ((confirmation as { action?: string }).action === 'cancel') {
    audit.warn(state.stack, state.agentSlug, 'hitl', 'HITL_CANCELLED', { taskId: state.taskId });
    return { awaitingHITL: false, hitlTokenId: null };
  }

  // Validate token on /confirm
  const payload = (confirmation as { payload?: string }).payload ?? state.taskId;
  resolveToken(tokenId, payload, config.security.tokenSecret);

  audit.info(state.stack, state.agentSlug, 'hitl', 'HITL_CONFIRMED', { taskId: state.taskId });
  return { awaitingHITL: false, hitlTokenId: null };
}

// Resume helper called from Telegram /confirm handler
export function buildConfirmCommand(tokenId: string, payload: string): typeof Command {
  return new Command({ resume: { action: 'confirm', payload } }) as unknown as typeof Command;
}

export function buildCancelCommand(): typeof Command {
  return new Command({ resume: { action: 'cancel' } }) as unknown as typeof Command;
}
