// src/runtime/delegate.ts
// Durable job state machine backed by an in-process store (swap for SQLite in production).
// States: QUEUED → RUNNING → SUCCEEDED | FAILED | CANCELLED
// Supports crash-resume via stable resumeId.

import { audit } from '../security/audit-log.js';

export type DelegateJobState = 'QUEUED' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED';

export interface DelegateJob<T = unknown, R = unknown> {
  id: string;
  resumeId: string;    // stable ID for idempotent re-submission after crash
  stack: string;
  callerAgentId: string;
  targetAgentId: string;
  task: T;
  state: DelegateJobState;
  result?: R;
  error?: string;
  createdAt: string;
  updatedAt: string;
  attempts: number;
}

// ── In-process store (replace with SQLite sink via registerDelegate Sink) ──────

const _jobs = new Map<string, DelegateJob>();

type DelegateSink = (job: DelegateJob) => void | Promise<void>;
const _sinks: DelegateSink[] = [];

export function registerDelegateSink(sink: DelegateSink): void {
  _sinks.push(sink);
}

function persist(job: DelegateJob): void {
  job.updatedAt = new Date().toISOString();
  _jobs.set(job.id, job);
  for (const sink of _sinks) void sink(job);
}

// ── Public API ────────────────────────────────────────────────────────────────

export function enqueue<T>(params: {
  id: string;
  resumeId: string;
  stack: string;
  callerAgentId: string;
  targetAgentId: string;
  task: T;
}): DelegateJob<T> {
  // Idempotent: if a job with this resumeId already exists and is not terminal, return it
  const existing = Array.from(_jobs.values()).find(j => j.resumeId === params.resumeId);
  if (existing && !['SUCCEEDED', 'FAILED', 'CANCELLED'].includes(existing.state)) {
    return existing as DelegateJob<T>;
  }

  const job: DelegateJob<T> = {
    ...params,
    state: 'QUEUED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    attempts: 0,
  };
  persist(job);
  audit.info(params.stack, params.callerAgentId, 'agent', 'DELEGATE_ENQUEUED', {
    jobId: job.id, resumeId: job.resumeId, targetAgentId: job.targetAgentId,
  });
  return job;
}

export function start(jobId: string): void {
  const job = _jobs.get(jobId);
  if (!job) throw new Error(`DELEGATE_JOB_NOT_FOUND: ${jobId}`);
  job.state = 'RUNNING';
  job.attempts++;
  persist(job);
}

export function succeed<R>(jobId: string, result: R): void {
  const job = _jobs.get(jobId);
  if (!job) throw new Error(`DELEGATE_JOB_NOT_FOUND: ${jobId}`);
  job.state = 'SUCCEEDED';
  (job as DelegateJob<unknown, R>).result = result;
  persist(job);
  audit.info(job.stack, job.targetAgentId, 'agent', 'DELEGATE_SUCCEEDED', { jobId });
}

export function fail(jobId: string, error: string): void {
  const job = _jobs.get(jobId);
  if (!job) throw new Error(`DELEGATE_JOB_NOT_FOUND: ${jobId}`);
  job.state = 'FAILED';
  job.error = error;
  persist(job);
  audit.error(job.stack, job.targetAgentId, 'agent', 'DELEGATE_FAILED', { jobId, error });
}

export function cancel(jobId: string): void {
  const job = _jobs.get(jobId);
  if (!job) throw new Error(`DELEGATE_JOB_NOT_FOUND: ${jobId}`);
  job.state = 'CANCELLED';
  persist(job);
}

export function getJob(jobId: string): DelegateJob | undefined {
  return _jobs.get(jobId);
}

export function getByResumeId(resumeId: string): DelegateJob | undefined {
  return Array.from(_jobs.values()).find(j => j.resumeId === resumeId);
}

export function clearJobs(): void {
  _jobs.clear();
}
