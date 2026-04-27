// src/runtime/mission-service.ts
// Goal + budget + milestone tracking for Archimedes-Local (and any planning agent).
// States: PLANNED → RUNNING → MILESTONE_HIT → COMPLETED | FAILED

import { audit } from '../security/audit-log.js';

export type MissionState = 'PLANNED' | 'RUNNING' | 'MILESTONE_HIT' | 'COMPLETED' | 'FAILED';

export interface Milestone {
  id: string;
  description: string;
  dueDate?: string;
  completedAt?: string;
  hit: boolean;
}

export interface Mission {
  id: string;
  stack: string;
  agentId: string;          // owning agent (typically archimedes-local)
  title: string;
  description: string;
  state: MissionState;
  budget: {
    totalSeconds: number;
    usedSeconds: number;
  };
  milestones: Milestone[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  failureReason?: string;
}

// ── In-process store ──────────────────────────────────────────────────────────

const _missions = new Map<string, Mission>();

// ── Public API ────────────────────────────────────────────────────────────────

export function createMission(params: {
  id: string;
  stack: string;
  agentId: string;
  title: string;
  description: string;
  budgetSeconds: number;
  milestones?: Array<{ id: string; description: string; dueDate?: string }>;
}): Mission {
  const mission: Mission = {
    id: params.id,
    stack: params.stack,
    agentId: params.agentId,
    title: params.title,
    description: params.description,
    state: 'PLANNED',
    budget: { totalSeconds: params.budgetSeconds, usedSeconds: 0 },
    milestones: (params.milestones ?? []).map(m => ({ ...m, hit: false })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  _missions.set(mission.id, mission);
  audit.info(params.stack, params.agentId, 'agent', 'MISSION_CREATED', {
    missionId: mission.id, title: mission.title,
  });
  return mission;
}

export function startMission(missionId: string): void {
  const m = getOrThrow(missionId);
  m.state = 'RUNNING';
  touch(m);
  audit.info(m.stack, m.agentId, 'agent', 'MISSION_STARTED', { missionId });
}

export function hitMilestone(missionId: string, milestoneId: string): void {
  const m = getOrThrow(missionId);
  const milestone = m.milestones.find(ms => ms.id === milestoneId);
  if (!milestone) throw new Error(`MILESTONE_NOT_FOUND: ${milestoneId} in mission ${missionId}`);
  milestone.hit = true;
  milestone.completedAt = new Date().toISOString();
  m.state = 'MILESTONE_HIT';
  touch(m);
  audit.info(m.stack, m.agentId, 'agent', 'MISSION_MILESTONE_HIT', {
    missionId, milestoneId, description: milestone.description,
  });
}

export function completeMission(missionId: string): void {
  const m = getOrThrow(missionId);
  m.state = 'COMPLETED';
  m.completedAt = new Date().toISOString();
  touch(m);
  audit.info(m.stack, m.agentId, 'agent', 'MISSION_COMPLETED', { missionId, title: m.title });
}

export function failMission(missionId: string, reason: string): void {
  const m = getOrThrow(missionId);
  m.state = 'FAILED';
  m.failureReason = reason;
  touch(m);
  audit.error(m.stack, m.agentId, 'agent', 'MISSION_FAILED', { missionId, reason });
}

export function burnBudget(missionId: string, seconds: number): void {
  const m = getOrThrow(missionId);
  m.budget.usedSeconds = Math.min(m.budget.usedSeconds + seconds, m.budget.totalSeconds);
  touch(m);
  if (m.budget.usedSeconds >= m.budget.totalSeconds) {
    audit.warn(m.stack, m.agentId, 'agent', 'MISSION_BUDGET_EXHAUSTED', {
      missionId, totalSeconds: m.budget.totalSeconds,
    });
  }
}

export function getMission(missionId: string): Mission | undefined {
  return _missions.get(missionId);
}

export function listMissions(stack: string): Mission[] {
  return Array.from(_missions.values()).filter(m => m.stack === stack);
}

export function clearMissions(): void { _missions.clear(); }

function getOrThrow(id: string): Mission {
  const m = _missions.get(id);
  if (!m) throw new Error(`MISSION_NOT_FOUND: ${id}`);
  return m;
}

function touch(m: Mission): void {
  m.updatedAt = new Date().toISOString();
}
