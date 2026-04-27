// Mandate Verification Wiring (Prime) — prime
// Scaffolded in batch 8.5 (Security Infrastructure Layer)
// Wires existing src/security/mandate-verifier.ts to stack prime
//
// Configuration:
// Create constitution files for all 6 agents: src/agents/constitutions/prime/<agent>.json
// wire mandate-verifier.ts to hash each at boot
// verify before every dispatch
// mismatch triggers halt + audit entry
//
// STATUS: SCAFFOLDED — implement after all 8 activation gates cleared
// REFERENCES: src/security/mandate-verifier.ts (existing Phase 3 module)
export const config = {
  stackId: 'prime',
  // implementation pending
};
