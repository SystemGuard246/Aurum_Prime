// src/agents/asimov/index.ts
// Archimedes-Local (asimov slot): scheduling, milestone tracking, after-action reports.
// Timeline commitments require HITL interrupt before external communication.

import { think } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import { logOutcome } from '../../core/outcome-logger.js';
import { createMission, startMission, hitMilestone, completeMission } from '../../runtime/mission-service.js';
import { constitutionLoader } from '../../constitutions/constitution-loader.js';

const AGENT_ID = 'asimov';

export interface DemoRequest {
  stack: string;
  demoTitle: string;
  proposedDate: string;
  requestId?: string;
}

export interface TestRunRequest {
  stack: string;
  systemId: string;
  testType: string;
  requestId?: string;
}

export async function scheduleDemo(req: DemoRequest): Promise<{ missionId: string; requiresHITL: boolean }> {
  constitutionLoader.getMandate('asimov');

  audit.info(req.stack, AGENT_ID, 'agent', 'ARCHIMEDES_SCHEDULE_DEMO', {
    demoTitle: req.demoTitle, proposedDate: req.proposedDate,
  });

  const missionId = `demo-${Date.now()}`;
  createMission({
    id: missionId,
    stack: req.stack,
    agentId: AGENT_ID,
    title: req.demoTitle,
    description: `Demo scheduled for ${req.proposedDate}`,
    budgetSeconds: 86400,
    milestones: [
      { id: 'prep', description: 'Demo environment prepared' },
      { id: 'rehearsal', description: 'Rehearsal complete' },
      { id: 'delivery', description: 'Demo delivered' },
    ],
  });

  // Timeline commitments to external parties require PD-2 HITL
  return { missionId, requiresHITL: true };
}

export async function logTestRun(req: TestRunRequest): Promise<void> {
  audit.info(req.stack, AGENT_ID, 'agent', 'ARCHIMEDES_TEST_RUN', {
    systemId: req.systemId, testType: req.testType,
  });

  const result = await think(
    `Generate a brief test run summary for ${req.systemId} (${req.testType}).`,
    AGENT_ID,
    req.stack,
    req.requestId,
  );

  logOutcome({
    taskId: `test-${req.systemId}-${Date.now()}`,
    agent: AGENT_ID,
    stack: req.stack,
    inputSummary: `Test: ${req.testType} on ${req.systemId}`,
    actionTaken: 'test_run',
    resultSummary: result.response,
    success: !result.response.toLowerCase().includes('fail'),
    ts: new Date().toISOString(),
    type: 'test_run',
  });
}

export async function afterActionReport(
  stack: string,
  missionId: string,
  summary: string,
): Promise<string> {
  audit.info(stack, AGENT_ID, 'agent', 'ARCHIMEDES_AAR', { missionId });

  const prompt = `Write a concise after-action report for mission ${missionId}. Summary: ${summary}. Include: what went well, what to improve, key learnings.`;
  const result = await think(prompt, AGENT_ID, stack);

  logOutcome({
    taskId: `aar-${missionId}`,
    agent: AGENT_ID,
    stack,
    inputSummary: summary,
    actionTaken: 'after_action_report',
    resultSummary: result.response.slice(0, 200),
    success: true,
    ts: new Date().toISOString(),
    type: 'aar',
  });

  return result.response;
}
