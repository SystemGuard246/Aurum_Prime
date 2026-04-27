// Method Scope Classification (Prime) — prime
// Scaffolded in batch 8.5 (Security Infrastructure Layer)
// Wires existing src/security/method-scopes.ts to stack prime
//
// Configuration:
// Classify all agent actions for stack prime into READ/RECOMMEND/EXECUTE
// EXECUTE requires 7-step chain (kill-switch + DoI + mandate + token + tool-integrity + prompt-sanitizer + secret-scanner)
// unclassified = BLOCKED default
//
// STATUS: SCAFFOLDED — implement after all 8 activation gates cleared
// REFERENCES: src/security/method-scopes.ts (existing Phase 3 module)
export const config = {
  stackId: 'prime',
  // implementation pending
};
