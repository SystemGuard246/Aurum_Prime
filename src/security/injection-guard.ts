// src/security/injection-guard.ts
// Public entry point for prompt injection defence.
// Re-exports sanitizePrompt from prompt-sanitizer and adds a
// validateAndSanitize() convenience that combines input-validation + sanitization.

export { sanitizePrompt, scoreInjection } from './prompt-sanitizer.js';
export type { SanitizeResult, InjectionPattern } from './prompt-sanitizer.js';

import { validateInput } from './input-validator.js';
import { sanitizePrompt } from './prompt-sanitizer.js';
import type { SanitizeResult } from './prompt-sanitizer.js';

export function validateAndSanitize(
  input: string,
  stack: string,
  agentId: string,
  chatId?: string,
): SanitizeResult {
  validateInput(input, stack, agentId);
  return sanitizePrompt(input, { stack, agentId, chatId });
}
