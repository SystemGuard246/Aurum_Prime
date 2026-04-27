// Aurum Engineering Stack — Per-Agent Concurrency Limits Config
// Defines max concurrent inference calls per agent and the total stack ceiling.
// Enforced at runtime by concurrency-manager.ts.
// DO NOT exceed the stack ceiling without Marcus-Prime approval.

export const concurrencyLimits = {
  stack: 'engineering',
  agents: {
    'marcus-local': 1,
    'victor-local': 5,
    'edison': 2,
    'curie': 3,
    'asimov': 4,
    'heinrich': 2,
  },
  stackCeiling: 12, // total active inference calls allowed across this stack
  overflowPolicy: 'queue', // queue | reject | preempt
};

export type ConcurrencyConfig = typeof concurrencyLimits;
