// Audit Chain Wiring (Prime) — prime
// Scaffolded in batch 8.5 (Security Infrastructure Layer)
// Wires existing src/security/audit-chain.ts to stack prime
//
// Configuration:
// Create per-stack audit chain state file ~/.aurum/prime/audit.chain
// every agent action emits entry with stack_id=prime
// chain verified on stack startup (closes on-demand-only gap)
//
// STATUS: SCAFFOLDED — implement after all 8 activation gates cleared
// REFERENCES: src/security/audit-chain.ts (existing Phase 3 module)
export const config = {
  stackId: 'prime',
  // implementation pending
};
