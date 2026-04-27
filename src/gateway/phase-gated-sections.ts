// src/gateway/phase-gated-sections.ts
// Maps gateway commands to the minimum deployment phase required to unlock them.
// Phase 1: basic ops | Phase 2: clearance/teaming | Phase 3: intel | Phase 4+: FMS

export type DeploymentPhase = 1 | 2 | 3 | 4;

export const PHASE_GATED_SECTIONS: Readonly<Record<string, DeploymentPhase>> = Object.freeze({
  // Phase 1 — always available after bootstrap
  '/status':           1,
  '/help':             1,
  '/doctor':           1,
  '/briefing':         1,
  '/scan':             1,
  '/opportunities':    1,

  // Phase 2 — clearance + teaming features
  '/clearance':        2,
  '/primeteam':        2,
  '/flywheel':         2,

  // Phase 3 — legislative intel
  '/intel':            3,
  '/improver':         3,

  // Phase 4 — FMS + advanced ops
  '/fms':              4,
  '/evolve':           4,
  '/shutdown':         4,
  '/clearshutdown':    4,
});

export class PhaseLockError extends Error {
  constructor(readonly command: string, readonly required: DeploymentPhase, readonly current: DeploymentPhase) {
    super(`PHASE_LOCKED: ${command} requires Phase ${required}, current phase is ${current}`);
    this.name = 'PhaseLockError';
  }
}

let _currentPhase: DeploymentPhase = 1;

export function setDeploymentPhase(phase: DeploymentPhase): void {
  _currentPhase = phase;
}

export function getCurrentPhase(): DeploymentPhase {
  return _currentPhase;
}

export function assertPhaseAccess(command: string): void {
  const required = PHASE_GATED_SECTIONS[command];
  if (required === undefined) return;  // not phase-gated
  if (_currentPhase < required) {
    throw new PhaseLockError(command, required, _currentPhase);
  }
}
