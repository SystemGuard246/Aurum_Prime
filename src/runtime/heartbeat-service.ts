// src/runtime/heartbeat-service.ts
// Autonomous wake ticks with exponential backoff and auto-disable.
// 60s base interval → doubles after 3 consecutive failures → auto-disables at 10.

import { audit } from '../security/audit-log.js';

export interface HeartbeatConfig {
  stack: string;
  agentId: string;
  intervalMs?: number;          // base interval, default 60_000
  maxConsecutiveFailures?: number; // auto-disable threshold, default 10
}

type HeartbeatHandler = () => Promise<void>;

export class HeartbeatService {
  private readonly stack: string;
  private readonly agentId: string;
  private readonly baseIntervalMs: number;
  private readonly maxFailures: number;

  private handler: HeartbeatHandler | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private consecutiveFailures = 0;
  private currentIntervalMs: number;
  private _enabled = false;
  private _tickCount = 0;

  constructor(config: HeartbeatConfig) {
    this.stack = config.stack;
    this.agentId = config.agentId;
    this.baseIntervalMs = config.intervalMs ?? 60_000;
    this.maxFailures = config.maxConsecutiveFailures ?? 10;
    this.currentIntervalMs = this.baseIntervalMs;
  }

  get enabled(): boolean { return this._enabled; }
  get tickCount(): number { return this._tickCount; }

  register(handler: HeartbeatHandler): void {
    this.handler = handler;
  }

  start(): void {
    if (!this.handler) throw new Error('HeartbeatService: no handler registered');
    this._enabled = true;
    this.consecutiveFailures = 0;
    this.currentIntervalMs = this.baseIntervalMs;
    audit.info(this.stack, this.agentId, 'heartbeat', 'HEARTBEAT_STARTED', {
      intervalMs: this.currentIntervalMs,
    });
    this.scheduleNext();
  }

  stop(): void {
    this._enabled = false;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    audit.info(this.stack, this.agentId, 'heartbeat', 'HEARTBEAT_STOPPED', {});
  }

  private scheduleNext(): void {
    if (!this._enabled) return;
    this.timer = setTimeout(() => void this.tick(), this.currentIntervalMs);
  }

  private async tick(): Promise<void> {
    if (!this._enabled || !this.handler) return;
    this._tickCount++;
    try {
      await this.handler();
      this.consecutiveFailures = 0;
      this.currentIntervalMs = this.baseIntervalMs; // reset backoff on success
    } catch (err) {
      this.consecutiveFailures++;
      // Exponential backoff: double interval after every 3 consecutive failures
      if (this.consecutiveFailures % 3 === 0) {
        this.currentIntervalMs = Math.min(this.currentIntervalMs * 2, 480_000); // cap at 8 min
        audit.warn(this.stack, this.agentId, 'heartbeat', 'HEARTBEAT_BACKOFF', {
          consecutiveFailures: this.consecutiveFailures,
          newIntervalMs: this.currentIntervalMs,
          error: (err as Error).message,
        });
      }
      // Auto-disable at threshold
      if (this.consecutiveFailures >= this.maxFailures) {
        this._enabled = false;
        audit.critical(this.stack, this.agentId, 'heartbeat', 'HEARTBEAT_AUTO_DISABLED', {
          consecutiveFailures: this.consecutiveFailures,
          maxFailures: this.maxFailures,
        });
        return;
      }
    }
    this.scheduleNext();
  }
}
