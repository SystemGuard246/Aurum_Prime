// src/agents/heinrich/index.ts
// Heinrich: functional safety SME. Advisory-only — never takes direct action.
// Evaluates proposed designs against DO-178C, ARP4754A, and MIL-STD-882 frameworks.
// Only reachable via Curie (validation) — not callable by business agents.

import { think } from '../../brain.js';
import { audit } from '../../security/audit-log.js';
import { constitutionLoader } from '../../constitutions/constitution-loader.js';

const AGENT_ID = 'heinrich';

export type SafetyStandard = 'DO-178C' | 'ARP4754A' | 'MIL-STD-882' | 'IEC-61508';

export interface SafetyReview {
  standard: SafetyStandard;
  draftContent: string;
  stack: string;
  requestId?: string;
}

export interface SafetyAssessment {
  standard: SafetyStandard;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  findings: string[];
  recommendations: string[];
  advisory: string;
  reviewedAt: string;
}

const RISK_KEYWORDS: Record<string, SafetyAssessment['riskLevel']> = {
  'single point of failure': 'CRITICAL',
  'no redundancy': 'HIGH',
  'unvalidated input': 'HIGH',
  'no timeout': 'MEDIUM',
  'no error handling': 'MEDIUM',
};

function quickRiskScan(content: string): SafetyAssessment['riskLevel'] {
  const lower = content.toLowerCase();
  for (const [keyword, level] of Object.entries(RISK_KEYWORDS)) {
    if (lower.includes(keyword)) return level;
  }
  return 'LOW';
}

export async function reviewSafety(req: SafetyReview): Promise<SafetyAssessment> {
  constitutionLoader.getMandate('heinrich');

  audit.info(req.stack, AGENT_ID, 'agent', 'HEINRICH_SAFETY_REVIEW', {
    standard: req.standard, requestId: req.requestId,
  });

  const quickRisk = quickRiskScan(req.draftContent);

  const prompt = `You are Heinrich, a functional safety SME. Review the following design against ${req.standard}.\n\nDesign:\n${req.draftContent}\n\nProvide:\n1. Risk level: LOW/MEDIUM/HIGH/CRITICAL\n2. Findings: up to 5 specific issues\n3. Recommendations: concrete mitigations\n4. Overall advisory: 2 sentences\n\nFormat as:\nRISK_LEVEL: <level>\nFINDINGS:\n- <finding>\nRECOMMENDATIONS:\n- <rec>\nADVISORY: <text>`;

  const result = await think(prompt, AGENT_ID, req.stack, req.requestId);

  const riskMatch = result.response.match(/RISK_LEVEL:\s*(\w+)/i);
  const findingsMatch = [...result.response.matchAll(/^-\s+(.+)$/gm)].slice(0, 5).map(m => m[1]);
  const advisoryMatch = result.response.match(/ADVISORY:\s*(.+?)(?:\n|$)/is);

  const riskLevel = (riskMatch?.[1]?.toUpperCase() as SafetyAssessment['riskLevel']) ?? quickRisk;

  return {
    standard: req.standard,
    riskLevel,
    findings: findingsMatch.length > 0 ? findingsMatch : ['No findings extracted — review full response'],
    recommendations: [],
    advisory: advisoryMatch?.[1]?.trim() ?? result.response.slice(0, 200),
    reviewedAt: new Date().toISOString(),
  };
}

export async function hazardAnalysis(
  stack: string,
  systemDescription: string,
): Promise<string> {
  audit.info(stack, AGENT_ID, 'agent', 'HEINRICH_HAZARD_ANALYSIS', {});
  const prompt = `Conduct a brief preliminary hazard analysis (PHA) per MIL-STD-882 for: ${systemDescription}. List top 5 hazards with severity/probability/mitigation. Advisory only.`;
  const result = await think(prompt, AGENT_ID, stack);
  return result.response;
}
