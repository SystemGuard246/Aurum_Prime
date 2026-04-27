// src/agents/self-evolution/failure-postmortem.ts
// Triggered by FAILED outcome from outcome-logger.
// Produces: what_happened, root_cause, how_to_avoid, new_skill_draft.

import { heartbeatThink } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import type { OutcomeRecord } from '../../core/outcome-logger.js';
import { logReflection } from './self-reflection-journal.js';

export interface PostmortemReport {
  taskId: string;
  agent: string;
  what_happened: string;
  root_cause: string;
  how_to_avoid: string;
  new_skill_draft: string;
  generatedAt: string;
}

const _postmortems: PostmortemReport[] = [];

export async function runFailurePostmortem(outcome: OutcomeRecord): Promise<PostmortemReport> {
  audit.warn(outcome.stack, outcome.agent, 'evolution', 'POSTMORTEM_START', {
    taskId: outcome.taskId, type: outcome.type,
  });

  const prompt = `Analyze this agent failure and produce a structured postmortem:

Agent: ${outcome.agent}
Task: ${outcome.taskId}
Input: ${outcome.inputSummary}
Action taken: ${outcome.actionTaken}
Result: ${outcome.resultSummary}

Respond in this exact format:
WHAT_HAPPENED: <one sentence>
ROOT_CAUSE: <one sentence>
HOW_TO_AVOID: <one sentence>
SKILL_DRAFT: <describe a new skill that would prevent this>`;

  const response = await heartbeatThink(prompt, outcome.agent, outcome.stack);

  const extract = (label: string) =>
    response.match(new RegExp(`${label}:\\s*(.+?)(?=\\n[A-Z_]+:|$)`, 's'))?.[1]?.trim() ?? '';

  const report: PostmortemReport = {
    taskId: outcome.taskId,
    agent: outcome.agent,
    what_happened: extract('WHAT_HAPPENED'),
    root_cause: extract('ROOT_CAUSE'),
    how_to_avoid: extract('HOW_TO_AVOID'),
    new_skill_draft: extract('SKILL_DRAFT'),
    generatedAt: new Date().toISOString(),
  };

  _postmortems.push(report);

  // Log to self-reflection journal
  logReflection({
    agentId: outcome.agent,
    stack: outcome.stack,
    event: outcome.taskId,
    outcome: 'failure',
    wouldDoDifferently: report.how_to_avoid,
    learning: report.root_cause,
    tags: [outcome.type ?? 'unknown', 'postmortem'],
  });

  audit.info(outcome.stack, outcome.agent, 'evolution', 'POSTMORTEM_COMPLETE', {
    taskId: outcome.taskId, hasSkillDraft: !!report.new_skill_draft,
  });

  return report;
}

export function getPostmortems(stack?: string): PostmortemReport[] {
  return [..._postmortems];
}

export function clearPostmortems(): void {
  _postmortems.length = 0;
}
