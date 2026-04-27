// Reversible State Checkpoint Directory (Prime) — prime
// Scaffolded in batch 8.5 (Security Infrastructure Layer)
// Wires existing src/security/task-state-machine.ts to stack prime
//
// Configuration:
// Configure task-state-machine for stack prime: checkpoint dir ~/.aurum/prime/checkpoints/<task_id>/<ts>.json
// failed actions auto-rollback
// rewind history available per-task
//
// STATUS: SCAFFOLDED — implement after all 8 activation gates cleared
// REFERENCES: src/security/task-state-machine.ts (existing Phase 3 module)
export const config = {
  stackId: 'prime',
  // implementation pending
};
