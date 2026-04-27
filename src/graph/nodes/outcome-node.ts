// src/graph/nodes/outcome-node.ts
// LangGraph node wrapper around outcome-logger.logOutcome().
// Fires after every agent step to record success/failure.

import { logOutcome } from '../../core/outcome-logger.js';
import type { AurumState, OutcomeSummary } from '../state.js';

export async function outcomeNode(state: AurumState): Promise<Partial<AurumState>> {
  const lastMessage = state.messages.at(-1) ?? '';
  const success = !lastMessage.toLowerCase().includes('error') &&
                  !lastMessage.toLowerCase().includes('failed');

  const summary: OutcomeSummary = {
    taskId: state.taskId,
    agent: state.agentSlug,
    success,
    ts: new Date().toISOString(),
  };

  logOutcome({
    ...summary,
    stack: state.stack,
    inputSummary: state.messages.at(-2) ?? '',
    actionTaken: state.agentSlug,
    resultSummary: lastMessage.slice(0, 200),
    type: state.agentSlug,
  });

  return { outcomes: [summary] };
}
