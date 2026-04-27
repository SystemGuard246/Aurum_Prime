// src/tools/budget-signal-monitor/spike-alert.ts
// Detects anomalous spikes in defense budget signal volume or dollar magnitude.
// Compares rolling 7-day average vs prior 30-day baseline. Fires alert if delta > threshold.

import { audit } from '../../security/audit-log.js';

const AGENT_ID = 'iris';

export interface SpikeAlert {
  id: string;
  signalType: 'volume' | 'dollar' | 'keyword';
  program?: string;
  rollingAvg: number;
  currentValue: number;
  deltaPercent: number;
  severity: 'critical' | 'high' | 'medium';
  detectedAt: string;
}

const DEFAULT_THRESHOLD_PCT = 40;

export async function detectSpikes(stack: string, thresholdPct: number = DEFAULT_THRESHOLD_PCT): Promise<SpikeAlert[]> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_SPIKE_DETECT', { thresholdPct });
  // TODO: implement — query intel_signals grouped by signal_type and day,
  //   compute 7-day rolling avg vs 30-day baseline, surface rows above threshold
  return [];
}

export async function acknowledgeAlert(stack: string, alertId: string, operatorId: string): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_SPIKE_ACK', { alertId, operatorId });
  // TODO: implement — mark alert acknowledged in spike_alerts table (HITL audit trail)
}
