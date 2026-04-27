// src/tools/budget-signal-monitor/delivery.ts
// Delivers budget briefs and spike alerts to subscribers via Telegram or ledger.

import { audit } from '../../security/audit-log.js';
import type { BudgetBrief } from './brief-composer.js';
import type { SpikeAlert } from './spike-alert.js';
import type { Subscriber } from './subscriber-manager.js';

const AGENT_ID = 'marcus';

export async function deliverBrief(stack: string, brief: BudgetBrief, subscribers: Subscriber[]): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_DELIVER_BRIEF', { subscriberCount: subscribers.length, period: brief.periodLabel });
  // TODO: implement — format brief as Telegram markdown, send via telegram-templates.ts,
  //   write summary row to ledger for non-Telegram subscribers
}

export async function deliverSpikeAlert(stack: string, alert: SpikeAlert, subscribers: Subscriber[]): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_DELIVER_SPIKE', { alertId: alert.id, severity: alert.severity, subscriberCount: subscribers.length });
  // TODO: implement — format spike as urgent Telegram message (🔴 critical / 🟡 high),
  //   HITL gate on critical severity before send
}
