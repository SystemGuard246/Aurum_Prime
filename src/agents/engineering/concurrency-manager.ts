// Aurum Engineering Stack — Global Concurrency Ceiling Enforcement
// Tracks active inference calls; blocks new calls when ceiling (12) is hit.
// P0 tasks preempt P3/P4 tasks to free a slot.
// Queue position for lower-priority tasks is reported to Marcus-Local.

import { concurrencyLimits } from './concurrency-config.js';

interface ActiveCall {
  taskId: string;
  agent: string;
  priority: 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
  startedAt: number;
}

interface QueuedCall {
  taskId: string;
  agent: string;
  priority: 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
  queuedAt: number;
  position: number;
}

// TODO: implement full concurrency tracking, preemption, queue management
export class ConcurrencyManager {
  private activeCalls: ActiveCall[] = [];
  private queue: QueuedCall[] = [];
  readonly ceiling = concurrencyLimits.stackCeiling;

  canAccept(priority: ActiveCall['priority']): boolean {
    throw new Error('Not implemented — scaffold stub only');
  }

  acquire(call: Omit<ActiveCall, 'startedAt'>): boolean {
    throw new Error('Not implemented — scaffold stub only');
  }

  release(taskId: string): void {
    throw new Error('Not implemented — scaffold stub only');
  }

  preemptForP0(incomingTask: Omit<ActiveCall, 'startedAt'>): boolean {
    throw new Error('Not implemented — scaffold stub only');
  }
}

export const concurrencyManager = new ConcurrencyManager();
