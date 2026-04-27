// src/config/bias.ts
// Stack-specific brief ordering and output bias.
// This file is the ONLY thing that differs between stacks in the config layer.
// All other config is byte-identical across stacks.

export const BRIEF_BIAS = 'founder' as const;

export const BRIEF_SECTIONS_ORDER = [
  'climb_phase',
  'hitl_pending',
  'opportunities_scored',
  'pipeline_health',
  'burn_rate',
  'intel_signals',
  'tech_findings_new',
  'adrs_open',
] as const;

export type BriefBias = typeof BRIEF_BIAS;
export type BriefSection = typeof BRIEF_SECTIONS_ORDER[number];
