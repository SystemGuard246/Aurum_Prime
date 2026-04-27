// src/security/skill-firewall.ts
// Wraps skill execution with:
//   - 30s AbortController timeout
//   - 10000-char output cap
//   - Audit events for every invocation

import { audit } from './audit-log.js';

const TIMEOUT_MS = 30_000;
const MAX_OUTPUT_CHARS = 10_000;

export class SkillTimeoutError extends Error {
  constructor(readonly skillId: string) {
    super(`SKILL_TIMEOUT: ${skillId} exceeded ${TIMEOUT_MS}ms`);
    this.name = 'SkillTimeoutError';
  }
}

export class SkillOutputTooLargeError extends Error {
  constructor(readonly skillId: string, readonly length: number) {
    super(`SKILL_OUTPUT_TOO_LARGE: ${skillId} produced ${length} chars (max ${MAX_OUTPUT_CHARS})`);
    this.name = 'SkillOutputTooLargeError';
  }
}

export async function runSkillWithFirewall<T>(
  skillId: string,
  fn: (signal: AbortSignal) => Promise<T>,
  stack: string,
  agentId: string,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  audit.info(stack, agentId, 'agent', 'SKILL_INVOKE', { skillId });

  try {
    const result = await Promise.race([
      fn(controller.signal),
      new Promise<never>((_, reject) => {
        controller.signal.addEventListener('abort', () =>
          reject(new SkillTimeoutError(skillId))
        );
      }),
    ]);

    // Enforce output size if result is a string
    if (typeof result === 'string' && result.length > MAX_OUTPUT_CHARS) {
      audit.warn(stack, agentId, 'security', 'SKILL_OUTPUT_TOO_LARGE', {
        skillId, length: result.length,
      });
      throw new SkillOutputTooLargeError(skillId, result.length);
    }

    audit.info(stack, agentId, 'agent', 'SKILL_COMPLETE', { skillId });
    return result;
  } catch (err) {
    if (err instanceof SkillTimeoutError) {
      audit.warn(stack, agentId, 'security', 'SKILL_TIMEOUT', { skillId });
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
