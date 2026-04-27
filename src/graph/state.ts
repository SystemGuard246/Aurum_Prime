// src/graph/state.ts
// AurumState — the shared state shape flowing through the LangGraph StateGraph.

import { Annotation } from '@langchain/langgraph';
import type { GateDecision } from '../core/decision-gate.js';

export interface OutcomeSummary {
  taskId: string;
  agent: string;
  success: boolean;
  ts: string;
}

// Last-write-wins reducer (replaces value)
const replace = <T>(_a: T, b: T): T => b;

export const AurumStateAnnotation = Annotation.Root({
  // Conversation history (messages accumulate)
  messages: Annotation<string[]>({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),

  // Telegram context
  chatId: Annotation<string>({ reducer: replace, default: () => '' }),

  // Active agent slug handling this turn
  agentSlug: Annotation<string>({ reducer: replace, default: () => '' }),

  // Current task identifier
  taskId: Annotation<string>({ reducer: replace, default: () => '' }),

  // Cascade hop counter (guarded by cascade-depth-guard)
  hopDepth: Annotation<number>({ reducer: replace, default: () => 0 }),

  // Planning agent output (serialized plan)
  plan: Annotation<string>({ reducer: replace, default: () => '' }),

  // Last decision-gate result
  gateDecision: Annotation<GateDecision | null>({ reducer: replace, default: () => null }),

  // Whether graph is paused awaiting HITL confirmation
  awaitingHITL: Annotation<boolean>({ reducer: replace, default: () => false }),

  // One-time token for HITL confirmation
  hitlTokenId: Annotation<string | null>({ reducer: replace, default: () => null }),

  // Accumulated outcomes for this thread
  outcomes: Annotation<OutcomeSummary[]>({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),

  // Stack identifier
  stack: Annotation<string>({ reducer: replace, default: () => '' }),
});

export type AurumState = typeof AurumStateAnnotation.State;
