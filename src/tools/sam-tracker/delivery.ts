// src/tools/sam-tracker/delivery.ts
// Delivers SAM.gov digests and deadline reminders to operators via Telegram or ledger.

import { audit } from '../../security/audit-log.js';
import type { OpportunityDigest } from './digest-builder.js';
import type { DeadlineReminder } from './deadline-tracker.js';

const AGENT_ID = 'marcus';

export async function deliverDigest(stack: string, digest: OpportunityDigest, chatIds: string[]): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_DELIVER_DIGEST', { chatCount: chatIds.length, week: digest.weekLabel });
  // TODO: implement — format digest as Telegram markdown with inline links to SAM.gov notices
}

export async function deliverReminder(stack: string, reminder: DeadlineReminder, chatIds: string[]): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_DELIVER_REMINDER', { noticeId: reminder.noticeId, daysRemaining: reminder.daysRemaining });
  // TODO: implement — format as urgent Telegram message when daysRemaining <= 3
}
