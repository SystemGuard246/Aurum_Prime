// src/agents/victor-local/index.ts
// Victor-Local: proposal drafting agent.
// Generates structured proposal sections; marks gaps with [HUMAN_REQUIRED: reason].
// Submit action requires Tier-4 HITL before any external delivery.

import { think } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import { assertNoITAR } from '../../compliance/itar-guard.js';
import { getDb } from '../../db.js';
import { constitutionLoader } from '../../constitutions/constitution-loader.js';

const AGENT_ID = 'victor-local';

export interface ProposalRequest {
  stack: string;
  opportunityId: string;
  title: string;
  agencyRequirements: string;
  requestId?: string;
}

export interface ProposalDraft {
  id: string;
  opportunityId: string;
  version: number;
  sections: ProposalSection[];
  status: 'DRAFT' | 'DRAFT_READY' | 'SUBMITTED';
  createdAt: string;
  updatedAt: string;
}

export interface ProposalSection {
  name: string;
  content: string;
  requiresHuman: boolean;
  humanReason?: string;
}

export async function draftProposal(req: ProposalRequest): Promise<ProposalDraft> {
  // PD-6: verify mandate
  constitutionLoader.getMandate('victor-local');

  audit.info(req.stack, AGENT_ID, 'agent', 'VICTOR_DRAFT_START', {
    opportunityId: req.opportunityId, requestId: req.requestId,
  });

  const sections: ProposalSection[] = [];

  const sectionDefs = [
    { name: 'Executive Summary',   prompt: `Write a concise executive summary for a proposal titled: ${req.title}` },
    { name: 'Technical Approach',  prompt: `Draft the technical approach section for: ${req.agencyRequirements}` },
    { name: 'Past Performance',    prompt: 'List relevant past performance. Mark unknown items [HUMAN_REQUIRED: provide past performance].' },
    { name: 'Management Plan',     prompt: 'Draft a management plan. Key personnel with [HUMAN_REQUIRED: confirm key personnel names].' },
    { name: 'Price/Cost',          prompt: 'Price section: [HUMAN_REQUIRED: pricing requires operator financial review and approval per PD-3].' },
  ];

  for (const sec of sectionDefs) {
    const result = await think(sec.prompt, AGENT_ID, req.stack, req.requestId);
    const requiresHuman = result.response.includes('[HUMAN_REQUIRED:');
    const humanReason = requiresHuman
      ? result.response.match(/\[HUMAN_REQUIRED:\s*([^\]]+)\]/)?.[1]
      : undefined;

    sections.push({
      name: sec.name,
      content: result.response,
      requiresHuman,
      humanReason,
    });
  }

  // ITAR scan all sections
  for (const sec of sections) {
    assertNoITAR(sec.content, req.stack, AGENT_ID);
  }

  const draft: ProposalDraft = {
    id: `proposal-${req.opportunityId}-${Date.now()}`,
    opportunityId: req.opportunityId,
    version: 1,
    sections,
    status: 'DRAFT_READY',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Persist to DB
  const db = getDb();
  db.prepare(`
    INSERT OR REPLACE INTO agent_memory (id, stack, agent_id, key, value, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).run(draft.id, req.stack, AGENT_ID, `proposal:${draft.id}`, JSON.stringify(draft));

  audit.info(req.stack, AGENT_ID, 'agent', 'VICTOR_DRAFT_READY', {
    proposalId: draft.id, sectionsWithHuman: sections.filter(s => s.requiresHuman).length,
  });

  return draft;
}
