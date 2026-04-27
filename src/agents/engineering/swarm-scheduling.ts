// Aurum Engineering Stack — Swarm Scheduling Rules
// Defines how Marcus-Prime slots this stack in the global round-robin scheduler.
// Stack yields its turn to the next stack after 2× its declared time budget.
// Fairness token is passed from Marcus-Prime on each scheduling cycle.
// Stack must report completion or yield decision back to the scheduler.

export interface SchedulingConfig {
  stack: string;
  fairness_token: string | null; // assigned by Marcus-Prime each cycle
  yield_turn_after_multiplier: number; // yield when elapsed > budget * this value
  max_queue_depth: number;
  priority_lanes: ('P0' | 'P1' | 'P2' | 'P3' | 'P4')[];
}

export const swarmSchedulingConfig: SchedulingConfig = {
  stack: 'engineering',
  fairness_token: null, // populated at runtime by Marcus-Prime
  yield_turn_after_multiplier: 2,
  max_queue_depth: 50,
  priority_lanes: ['P0', 'P1', 'P2', 'P3', 'P4'],
};

// TODO: implement scheduleNext(), reportCompletion(), reportYield()
export function scheduleNext(): void {
  throw new Error('Not implemented — scaffold stub only');
}
