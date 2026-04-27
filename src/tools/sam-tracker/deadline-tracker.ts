// src/tools/sam-tracker/deadline-tracker.ts
// Tracks response deadlines for watched opportunities.
// Fires reminders at T-14d, T-7d, T-3d, T-1d via delivery channel.

import { audit } from '../../security/audit-log.js';

const AGENT_ID = 'marcus';

export interface DeadlineReminder {
  noticeId: string;
  title: string;
  deadline: string;
  daysRemaining: number;
  urgency: 'critical' | 'high' | 'medium' | 'low';
}

const REMINDER_WINDOWS = [1, 3, 7, 14];

export async function getDueReminders(stack: string): Promise<DeadlineReminder[]> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_DEADLINE_CHECK', { windows: REMINDER_WINDOWS });
  // TODO: implement — query watched_opportunities, compute daysRemaining,
  //   return rows whose daysRemaining is in REMINDER_WINDOWS and reminder not yet sent
  return [];
}

export async function markReminderSent(stack: string, noticeId: string, daysWindow: number): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_DEADLINE_REMINDER_SENT', { noticeId, daysWindow });
  // TODO: implement — upsert into deadline_reminders_sent table
}

export async function watchOpportunity(stack: string, noticeId: string, deadline: string): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_WATCH_ADD', { noticeId, deadline });
  // TODO: implement — insert into watched_opportunities table
}

export async function unwatchOpportunity(stack: string, noticeId: string): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'SAM_WATCH_REMOVE', { noticeId });
  // TODO: implement — soft-delete from watched_opportunities
}
