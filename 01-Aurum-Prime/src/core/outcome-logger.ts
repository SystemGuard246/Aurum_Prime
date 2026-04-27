// src/core/outcome-logger.ts
// Logs task outcomes and detects recurring failure patterns.
// PATTERN_DETECTED when 3+ failures of the same type occur in the rolling window.
// Emits FAILURE_POSTMORTEM_TRIGGER and PATTERN_DETECTED events via registered handlers.

import { audit } from '../security/audit-log.js';

export interface OutcomeRecord {
  taskId: string;
  agent: string;
  stack: string;
  inputSummary: string;
  actionTaken: string;
  resultSummary: string;
  success: boolean;
  ts: string;
  type?: string;   // action type for pattern detection
}

export type OutcomeEventType = 'FAILURE_POSTMORTEM_TRIGGER' | 'PATTERN_DETECTED';

export type OutcomeHandler = (event: OutcomeEventType, record: OutcomeRecord, extra?: unknown) => void;

const PATTERN_WINDOW = 50;           // scan last N outcomes
const PATTERN_FAILURE_THRESHOLD = 3; // failures of same type to trigger pattern

const _outcomes: OutcomeRecord[] = [];
const _handlers: OutcomeHandler[] = [];

export function registerOutcomeHandler(handler: OutcomeHandler): void {
  _handlers.push(handler);
}

function emit(event: OutcomeEventType, record: OutcomeRecord, extra?: unknown): void {
  for (const h of _handlers) {
    try { h(event, record, extra); } catch { /* handler errors must not break logging */ }
  }
}

export function logOutcome(record: OutcomeRecord): void {
  _outcomes.push(record);

  audit.info(record.stack, record.agent, 'agent', 'OUTCOME_LOGGED', {
    taskId: record.taskId, success: record.success, type: record.type,
  });

  if (!record.success) {
    emit('FAILURE_POSTMORTEM_TRIGGER', record);
    detectPattern(record);
  }
}

function detectPattern(latestFailure: OutcomeRecord): void {
  if (!latestFailure.type) return;

  const window = _outcomes.slice(-PATTERN_WINDOW);
  const matchingFailures = window.filter(
    o => !o.success && o.type === latestFailure.type && o.agent === latestFailure.agent
  );

  if (matchingFailures.length >= PATTERN_FAILURE_THRESHOLD) {
    audit.warn(latestFailure.stack, latestFailure.agent, 'agent', 'PATTERN_DETECTED', {
      type: latestFailure.type, count: matchingFailures.length,
    });
    emit('PATTERN_DETECTED', latestFailure, {
      type: latestFailure.type,
      failureCount: matchingFailures.length,
    });
  }
}

export function getOutcomes(stack?: string): OutcomeRecord[] {
  return stack ? _outcomes.filter(o => o.stack === stack) : [..._outcomes];
}

export function clearOutcomes(): void {
  _outcomes.length = 0;
  _handlers.length = 0;
}

export function outcomeCount(): number {
  return _outcomes.length;
}
