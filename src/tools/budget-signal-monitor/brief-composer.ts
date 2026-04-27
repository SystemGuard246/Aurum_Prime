// src/tools/budget-signal-monitor/brief-composer.ts
// Composes a defense budget signal brief from raw intel_signals rows.
// Sections: top line numbers, program moves, autonomy budget delta, watch items.

import { audit } from '../../security/audit-log.js';

const AGENT_ID = 'solomon';

export interface BudgetBrief {
  periodLabel: string;           // e.g. "FY2026 Q3 Week 17"
  toplineNumbers: ToplineItem[];
  programMoves: ProgramMove[];
  autonomyDelta: AutonomyDelta;
  watchItems: WatchItem[];
  composedAt: string;
}

export interface ToplineItem {
  program: string;
  budgetUsd: number;
  deltaVsPriorYear: number;
  source: string;
}

export interface ProgramMove {
  program: string;
  action: 'increased' | 'decreased' | 'cancelled' | 'new' | 'reprogram';
  amountUsd: number;
  note: string;
}

export interface AutonomyDelta {
  totalAutonomyBudgetUsd: number;
  groundVehicleLineUsd: number;
  trendDirection: 'up' | 'flat' | 'down';
}

export interface WatchItem {
  title: string;
  urgency: 'high' | 'medium' | 'low';
  deadline?: string;
  action: string;
}

export async function composeBrief(stack: string, windowDays: number = 7): Promise<BudgetBrief> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_BRIEF_COMPOSE', { windowDays });
  // TODO: implement — query intel_signals for budget-type rows in window,
  //   run through LLM chain to extract structured sections, return BudgetBrief
  return {
    periodLabel: `STUB-${new Date().toISOString().slice(0, 10)}`,
    toplineNumbers: [],
    programMoves: [],
    autonomyDelta: { totalAutonomyBudgetUsd: 0, groundVehicleLineUsd: 0, trendDirection: 'flat' },
    watchItems: [],
    composedAt: new Date().toISOString(),
  };
}
