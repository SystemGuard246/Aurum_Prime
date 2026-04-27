// src/tools/sbir-matcher/pm-lookup.ts
// Looks up the Program Manager contact for an SBIR topic.
// Sources: SBIR.gov topic detail page + DoD SBIR/STTR program office directory.
// PM contact enables direct outreach (operator-approved, PD-2 compliant).

import { audit } from '../../security/audit-log.js';

const AGENT_ID = 'iris';

export interface PmContact {
  topicId: string;
  name: string;
  email?: string;
  phone?: string;
  office: string;
  agency: string;
}

export async function lookupPm(stack: string, topicId: string): Promise<PmContact | null> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_PM_LOOKUP', { topicId });
  // TODO: implement — fetch topic detail from sbir-client.getTopicDetail(),
  //   extract PM fields from response JSON (pm_name, pm_email, pm_phone fields on SBIR.gov API)
  return null;
}

export async function cachePmContact(stack: string, contact: PmContact): Promise<void> {
  audit.info(stack, AGENT_ID, 'agent', 'SBIR_PM_CACHE', { topicId: contact.topicId });
  // TODO: implement — upsert into sbir_pm_contacts table (never export to audit-log — PII)
}
