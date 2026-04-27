// Aurum Engineering Stack — Context Compression Hooks
// Monitors context window usage per agent.
// At 70%: trigger summarize-older-context compression.
// At 85%: yield with partial output + request fresh instance.
// At 95%: emergency dump to disk + return error to caller.
// All threshold events logged as CONTEXT_EVENT audit entries to Marcus-Local.

export interface ContextEvent {
  type: 'CONTEXT_EVENT';
  taskId: string;
  agent: string;
  stack: string;
  threshold: 70 | 85 | 95;
  action: 'compress' | 'yield' | 'emergency_dump';
  usagePct: number;
  timestamp: number;
}

export const contextThresholds = {
  compress: 70,
  yieldPartial: 85,
  emergencyDump: 95,
} as const;

// TODO: implement monitorContext(), triggerCompression(), emergencyDump()
export function monitorContext(taskId: string, agent: string): void {
  throw new Error('Not implemented — scaffold stub only');
}

export function getContextUsagePct(taskId: string): number {
  throw new Error('Not implemented — scaffold stub only');
}
