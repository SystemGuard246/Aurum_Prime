// src/security/emergency-shutdown.ts
// 5-step nuclear shutdown sequence for the Aurum stack.
// Dual-control: requires both operator token + HITL confirmation to clear.
// Steps: SIGNAL → DRAIN → FREEZE → ARCHIVE → HALT

import { audit } from './audit-log.js';

export type ShutdownStep = 'SIGNAL' | 'DRAIN' | 'FREEZE' | 'ARCHIVE' | 'HALT';
export type ShutdownState = 'IDLE' | ShutdownStep | 'COMPLETED' | 'ABORTED';

const STEP_ORDER: ShutdownStep[] = ['SIGNAL', 'DRAIN', 'FREEZE', 'ARCHIVE', 'HALT'];

export class ShutdownNotArmedError extends Error {
  constructor() {
    super('EMERGENCY_SHUTDOWN_NOT_ARMED: dual-control not cleared');
    this.name = 'ShutdownNotArmedError';
  }
}

export class ShutdownAlreadyActiveError extends Error {
  constructor() {
    super('EMERGENCY_SHUTDOWN_ALREADY_ACTIVE: sequence already in progress');
    this.name = 'ShutdownAlreadyActiveError';
  }
}

interface ShutdownRecord {
  state: ShutdownState;
  stack: string;
  operatorToken?: string;
  hitlConfirmed: boolean;
  startedAt?: string;
  completedAt?: string;
  log: string[];
}

const _shutdown: ShutdownRecord = {
  state: 'IDLE',
  stack: '',
  hitlConfirmed: false,
  log: [],
};

// ── Dual-control arming ──────────────────────────────────────────────────────

export function armWithOperatorToken(token: string, stack: string): void {
  _shutdown.operatorToken = token;
  _shutdown.stack = stack;
  audit.critical(stack, 'system', 'security', 'EMERGENCY_SHUTDOWN_ARMED', { step: 'operator_token' });
}

export function confirmHITL(stack: string): void {
  _shutdown.hitlConfirmed = true;
  audit.critical(stack, 'system', 'security', 'EMERGENCY_SHUTDOWN_ARMED', { step: 'hitl_confirm' });
}

function assertArmed(): void {
  if (!_shutdown.operatorToken || !_shutdown.hitlConfirmed) {
    throw new ShutdownNotArmedError();
  }
}

// ── Sequence execution ───────────────────────────────────────────────────────

async function executeStep(step: ShutdownStep, handlers: Partial<Record<ShutdownStep, () => Promise<void>>>): Promise<void> {
  _shutdown.state = step;
  _shutdown.log.push(`${new Date().toISOString()} → ${step}`);
  audit.critical(_shutdown.stack, 'system', 'security', 'EMERGENCY_SHUTDOWN_STEP', { step });

  const handler = handlers[step];
  if (handler) await handler();
}

export async function runNuclearShutdown(
  stack: string,
  handlers: Partial<Record<ShutdownStep, () => Promise<void>>> = {},
): Promise<void> {
  assertArmed();

  if (_shutdown.state !== 'IDLE') throw new ShutdownAlreadyActiveError();

  _shutdown.startedAt = new Date().toISOString();
  audit.critical(stack, 'system', 'security', 'EMERGENCY_SHUTDOWN_START', { stack });

  for (const step of STEP_ORDER) {
    await executeStep(step, handlers);
  }

  _shutdown.state = 'COMPLETED';
  _shutdown.completedAt = new Date().toISOString();
  audit.critical(stack, 'system', 'security', 'EMERGENCY_SHUTDOWN_COMPLETE', {
    stack, log: _shutdown.log,
  });
}

export function abortShutdown(stack: string): void {
  if (_shutdown.state === 'HALT' || _shutdown.state === 'COMPLETED') {
    throw new Error('SHUTDOWN_TOO_LATE: cannot abort after HALT step');
  }
  _shutdown.state = 'ABORTED';
  audit.critical(stack, 'system', 'security', 'EMERGENCY_SHUTDOWN_ABORTED', { stack });
}

// ── Dual-control clear (resets for testing) ──────────────────────────────────

export function clearShutdownState(): void {
  _shutdown.state = 'IDLE';
  _shutdown.stack = '';
  _shutdown.operatorToken = undefined;
  _shutdown.hitlConfirmed = false;
  _shutdown.startedAt = undefined;
  _shutdown.completedAt = undefined;
  _shutdown.log = [];
}

export function getShutdownState(): ShutdownState {
  return _shutdown.state;
}

export function getShutdownLog(): string[] {
  return [..._shutdown.log];
}
