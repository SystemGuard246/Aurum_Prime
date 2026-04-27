// Token Exchange Wiring (Prime) — prime
// Scaffolded in batch 8.5 (Security Infrastructure Layer)
// Wires existing src/security/token-exchange.ts to stack prime
//
// Configuration:
// Wire Marcus-Local as token issuer for stack prime
// per-operation tokens bound to tool+agent+stack tuple
// 90s TTL
// cross-stack token replay blocked (token contains stack_id=prime assertion)
//
// STATUS: SCAFFOLDED — implement after all 8 activation gates cleared
// REFERENCES: src/security/token-exchange.ts (existing Phase 3 module)
export const config = {
  stackId: 'prime',
  // implementation pending
};
