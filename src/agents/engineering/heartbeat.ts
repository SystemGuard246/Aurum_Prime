// Aurum Engineering Stack — Heartbeat Infrastructure
// Agents with budget > 60s emit a progress heartbeat every 30 seconds to Marcus-Local.
// Heartbeat payload: task_id, elapsed_pct, status.
// Marcus-Local monitors for missed heartbeats.
// 2 consecutive missed heartbeats → force-kill + ZOMBIE_AGENT audit entry + checkpoint recovery.

export interface HeartbeatPayload {
  taskId: string;
  agent: string;
  stack: string;
  elapsedPct: number;      // 0–100
  status: 'running' | 'waiting' | 'blocked';
  timestamp: number;
}

export interface HeartbeatMonitorConfig {
  intervalMs: number;         // 30_000
  missedThreshold: number;    // 2 consecutive misses → force kill
  budgetThresholdSeconds: number; // only monitor tasks with budget > this
}

export const heartbeatConfig: HeartbeatMonitorConfig = {
  intervalMs: 30_000,
  missedThreshold: 2,
  budgetThresholdSeconds: 60,
};

// TODO: implement startHeartbeat(), stopHeartbeat(), detectMissedHeartbeat(), forceKill()
export function startHeartbeat(taskId: string): void {
  throw new Error('Not implemented — scaffold stub only');
}

export function stopHeartbeat(taskId: string): void {
  throw new Error('Not implemented — scaffold stub only');
}
