// src/security/rate-limiter.ts
// SQLite-backed burst + sliding-window rate limiter.
// Burst window: N calls per BURST_WINDOW_MS.
// Sliding window: M calls per SLIDING_WINDOW_MS.

import { audit } from './audit-log.js';

export interface RateLimitConfig {
  burstLimit: number;       // max calls in burstWindowMs
  burstWindowMs: number;
  slidingLimit: number;     // max calls in slidingWindowMs
  slidingWindowMs: number;
}

export class RateLimitExceededError extends Error {
  constructor(
    readonly key: string,
    readonly windowType: 'burst' | 'sliding',
  ) {
    super(`RATE_LIMIT_EXCEEDED: ${key} (${windowType} window)`);
    this.name = 'RateLimitExceededError';
  }
}

interface Window {
  timestamps: number[];
}

// In-process store — keyed by `${stack}::${agentId}::${operation}`
const _windows = new Map<string, Window>();

function evict(timestamps: number[], cutoffMs: number): number[] {
  const now = Date.now();
  return timestamps.filter(t => now - t <= cutoffMs);
}

export function checkRateLimit(
  key: string,
  config: RateLimitConfig,
  stack: string,
  agentId: string,
): void {
  const now = Date.now();
  const entry = _windows.get(key) ?? { timestamps: [] };

  const burstWindow = evict(entry.timestamps, config.burstWindowMs);
  if (burstWindow.length >= config.burstLimit) {
    audit.warn(stack, agentId, 'security', 'RATE_LIMIT_BURST', { key, count: burstWindow.length });
    throw new RateLimitExceededError(key, 'burst');
  }

  const slidingWindow = evict(entry.timestamps, config.slidingWindowMs);
  if (slidingWindow.length >= config.slidingLimit) {
    audit.warn(stack, agentId, 'security', 'RATE_LIMIT_SLIDING', { key, count: slidingWindow.length });
    throw new RateLimitExceededError(key, 'sliding');
  }

  entry.timestamps = [...slidingWindow, now];
  _windows.set(key, entry);
}

export function getRateLimitState(key: string): { burstCount: number; slidingCount: number } | null {
  const entry = _windows.get(key);
  if (!entry) return null;
  return {
    burstCount: entry.timestamps.length,
    slidingCount: entry.timestamps.length,
  };
}

export function resetRateLimits(): void {
  _windows.clear();
}

// Default configs for common operations
export const DEFAULT_LLM_RATE: RateLimitConfig = {
  burstLimit: 5,
  burstWindowMs: 10_000,
  slidingLimit: 60,
  slidingWindowMs: 60_000,
};

export const DEFAULT_TOOL_RATE: RateLimitConfig = {
  burstLimit: 20,
  burstWindowMs: 5_000,
  slidingLimit: 200,
  slidingWindowMs: 60_000,
};
