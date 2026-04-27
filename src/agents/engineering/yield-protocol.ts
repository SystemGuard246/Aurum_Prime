// Aurum Engineering Stack — Yield Protocol
// Triggered on budget exhaustion or preemption signal.
// Steps: (1) checkpoint to task-state-machine, (2) generate partial_result payload,
//         (3) return YIELDED status to Marcus-Local.
// Marcus-Local decides: requeue | reassign | block | escalate.

export interface PartialResult {
  attempted: string[];    // subtasks attempted
  completed: string[];    // subtasks fully completed
  remaining: string[];    // subtasks not yet started
  recommendedContinuation: string; // suggestion for next agent/session
}

export interface YieldPayload {
  taskId: string;
  agent: string;
  stack: string;
  status: 'YIELDED';
  reason: 'budget_exhausted' | 'preempted' | 'context_limit';
  checkpointRef: string;
  partialResult: PartialResult;
  yieldedAt: number;
}

// TODO: implement checkpoint(), buildPartialResult(), emitYield()
export async function executeYield(
  taskId: string,
  reason: YieldPayload['reason']
): Promise<YieldPayload> {
  throw new Error('Not implemented — scaffold stub only');
}
