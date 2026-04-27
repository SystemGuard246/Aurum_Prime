// src/runtime/subagent-swarm.ts
// Parallel agent dispatch with concurrency cap, quorum join, and cycle detection.

import { audit } from '../security/audit-log.js';
import { enterCascade, clearDepth } from '../security/cascade-depth-guard.js';

export type JobStatus = 'PENDING' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'TIMEOUT' | 'CANCELLED';
export type FailureClass = 'timeout' | 'error' | 'cancelled' | 'cycle';

export interface SwarmJob<T = unknown> {
  id: string;
  agentId: string;
  task: () => Promise<T>;
  timeoutMs?: number;
}

export interface SwarmResult<T = unknown> {
  jobId: string;
  agentId: string;
  status: JobStatus;
  result?: T;
  error?: string;
  failureClass?: FailureClass;
  durationMs: number;
}

export interface SwarmOptions {
  maxConcurrency: number;
  quorum?: number;          // succeed once N of M jobs complete successfully (default: all)
  requestId: string;
  stack: string;
  callerAgentId: string;
}

// ── Cycle detection ───────────────────────────────────────────────────────────

const _inFlight = new Set<string>();  // "requestId:agentId"

function detectCycle(requestId: string, agentId: string): boolean {
  return _inFlight.has(`${requestId}:${agentId}`);
}

// ── Core dispatch ─────────────────────────────────────────────────────────────

export async function dispatchSwarm<T>(
  jobs: SwarmJob<T>[],
  opts: SwarmOptions,
): Promise<SwarmResult<T>[]> {
  const { maxConcurrency, quorum, requestId, stack, callerAgentId } = opts;
  const results: SwarmResult<T>[] = [];
  const needed = quorum ?? jobs.length;
  let succeeded = 0;

  // Check cascade depth before spawning any sub-agents
  enterCascade(requestId, stack, callerAgentId);

  audit.info(stack, callerAgentId, 'agent', 'SWARM_DISPATCH_START', {
    jobCount: jobs.length, maxConcurrency, quorum: needed, requestId,
  });

  const queue = [...jobs];
  const running = new Map<string, Promise<SwarmResult<T>>>();

  async function runJob(job: SwarmJob<T>): Promise<SwarmResult<T>> {
    const key = `${requestId}:${job.agentId}`;

    if (detectCycle(requestId, job.agentId)) {
      audit.error(stack, job.agentId, 'security', 'SWARM_CYCLE_DETECTED', { requestId, agentId: job.agentId });
      return { jobId: job.id, agentId: job.agentId, status: 'FAILED', failureClass: 'cycle', durationMs: 0 };
    }

    _inFlight.add(key);
    const start = Date.now();

    try {
      const timeoutMs = job.timeoutMs ?? 60_000;
      const result = await Promise.race([
        job.task(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('TIMEOUT')), timeoutMs)
        ),
      ]);
      return { jobId: job.id, agentId: job.agentId, status: 'SUCCEEDED', result, durationMs: Date.now() - start };
    } catch (err) {
      const msg = (err as Error).message;
      const failureClass: FailureClass = msg === 'TIMEOUT' ? 'timeout' : 'error';
      return { jobId: job.id, agentId: job.agentId, status: 'FAILED', error: msg, failureClass, durationMs: Date.now() - start };
    } finally {
      _inFlight.delete(key);
    }
  }

  while (queue.length > 0 || running.size > 0) {
    // Fill up to maxConcurrency
    while (queue.length > 0 && running.size < maxConcurrency) {
      const job = queue.shift()!;
      const p = runJob(job).then(r => { running.delete(job.id); return r; });
      running.set(job.id, p);
    }

    if (running.size === 0) break;

    // Wait for the first job to finish
    const result = await Promise.race(running.values());
    results.push(result);
    if (result.status === 'SUCCEEDED') {
      succeeded++;
      if (succeeded >= needed) break; // quorum met
    }
  }

  // Cancel remaining running jobs (mark as CANCELLED)
  for (const [id] of running) {
    results.push({ jobId: id, agentId: id, status: 'CANCELLED', durationMs: 0 });
  }

  clearDepth(requestId);

  audit.info(stack, callerAgentId, 'agent', 'SWARM_DISPATCH_COMPLETE', {
    total: jobs.length, succeeded, requestId,
  });

  return results;
}
