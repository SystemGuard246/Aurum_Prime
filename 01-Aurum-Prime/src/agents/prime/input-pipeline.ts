// Prompt Sanitizer Wiring (Prime) — prime
// Scaffolded in batch 8.5 (Security Infrastructure Layer)
// Wires existing src/security/prompt-sanitizer.ts to stack prime
//
// Configuration:
// Wire all 6 agent inputs for stack prime through prompt-sanitizer.ts
// 13 injection + 8 PII patterns
// detected injection → block + ACTION_BLOCKED + Solomon alert
//
// STATUS: SCAFFOLDED — implement after all 8 activation gates cleared
// REFERENCES: src/security/prompt-sanitizer.ts (existing Phase 3 module)
export const config = {
  stackId: 'prime',
  // implementation pending
};
