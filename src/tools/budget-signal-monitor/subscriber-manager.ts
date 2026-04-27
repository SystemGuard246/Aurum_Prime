// src/tools/budget-signal-monitor/subscriber-manager.ts
// Manages operator subscriptions to defense budget signal alerts.
// CRUD for subscriber profiles: stack, tier, topic filters, delivery channel.

import { audit } from '../../security/audit-log.js';
import { getDb } from '../../db.js';

const AGENT_ID = 'solomon';

export interface Subscriber {
  id: string;
  stack: string;
  tier: 'executive' | 'analyst' | 'watcher';
  topicFilters: string[];
  deliveryChannel: 'telegram' | 'ledger' | 'both';
  active: boolean;
  createdAt: string;
}

export async function addSubscriber(stack: string, sub: Omit<Subscriber, 'id' | 'createdAt'>): Promise<string> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_SUBSCRIBER_ADD', { stack: sub.stack, tier: sub.tier });
  // TODO: implement — insert into subscribers table, return generated id
  const id = `sub-${Date.now()}`;
  return id;
}

export async function removeSubscriber(stack: string, subscriberId: string): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_SUBSCRIBER_REMOVE', { subscriberId });
  // TODO: implement — soft-delete (set active = false) in subscribers table
}

export async function listSubscribers(stack: string): Promise<Subscriber[]> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_SUBSCRIBER_LIST', {});
  // TODO: implement — query subscribers table where stack = ? and active = true
  return [];
}

export async function updateFilters(stack: string, subscriberId: string, topicFilters: string[]): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'BSM_SUBSCRIBER_UPDATE_FILTERS', { subscriberId, filterCount: topicFilters.length });
  // TODO: implement — update topic_filters column for this subscriber
}
