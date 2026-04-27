// src/compliance/cmmc-tracker.ts
// Tracks CMMC Level 1 practices (15 practices per NIST SP 800-171 subset).
// Practice states: 'done' | 'pending' | 'na'

import { audit } from '../security/audit-log.js';

export type PracticeState = 'done' | 'pending' | 'na';

export interface CMMCPractice {
  id: string;          // e.g. "AC.1.001"
  domain: string;
  description: string;
  state: PracticeState;
  evidenceNote?: string;
  updatedAt: string;
}

export interface CMMCScore {
  implemented: number;
  pending: number;
  na: number;
  total: number;
  percentage: number;
}

// 15 CMMC Level 1 practices (AC, IA, MP, PE, SC, SI domains)
const PRACTICES: CMMCPractice[] = [
  { id: 'AC.1.001', domain: 'AC', description: 'Limit system access to authorized users', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'AC.1.002', domain: 'AC', description: 'Limit system access to transaction types authorized users permitted to execute', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'AC.1.003', domain: 'AC', description: 'Verify and control external system connections', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'AC.1.004', domain: 'AC', description: 'Control information posted on publicly accessible systems', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'IA.1.076', domain: 'IA', description: 'Identify information system users and authenticate identities before access', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'IA.1.077', domain: 'IA', description: 'Enforce minimum password complexity and change requirements', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'MP.1.118', domain: 'MP', description: 'Sanitize or destroy media before disposal or reuse', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'PE.1.131', domain: 'PE', description: 'Limit physical access to authorized individuals', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'PE.1.132', domain: 'PE', description: 'Escort visitors and monitor visitor activity', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'PE.1.133', domain: 'PE', description: 'Maintain audit logs of physical access', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'PE.1.134', domain: 'PE', description: 'Control and manage physical access devices', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'SC.1.175', domain: 'SC', description: 'Monitor, control, and protect communications at external boundaries', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'SC.1.176', domain: 'SC', description: 'Implement subnetworks for publicly accessible system components', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'SI.1.210', domain: 'SI', description: 'Identify, report, and correct information system flaws', state: 'pending', updatedAt: new Date().toISOString() },
  { id: 'SI.1.211', domain: 'SI', description: 'Provide protection from malicious code at appropriate locations', state: 'pending', updatedAt: new Date().toISOString() },
];

const _state = new Map<string, CMMCPractice>(PRACTICES.map(p => [p.id, { ...p }]));

export function setPracticeState(
  practiceId: string,
  state: PracticeState,
  evidenceNote: string,
  stack: string,
  agentId: string,
): void {
  const practice = _state.get(practiceId);
  if (!practice) throw new Error(`CMMC_PRACTICE_NOT_FOUND: ${practiceId}`);
  practice.state = state;
  practice.evidenceNote = evidenceNote;
  practice.updatedAt = new Date().toISOString();
  audit.info(stack, agentId, 'security', 'CMMC_PRACTICE_UPDATED', { practiceId, state });
}

export function getCMMCScore(): CMMCScore {
  const practices = Array.from(_state.values());
  const implemented = practices.filter(p => p.state === 'done').length;
  const pending = practices.filter(p => p.state === 'pending').length;
  const na = practices.filter(p => p.state === 'na').length;
  const scoreable = practices.length - na;
  return {
    implemented,
    pending,
    na,
    total: practices.length,
    percentage: scoreable > 0 ? Math.round((implemented / scoreable) * 100) : 0,
  };
}

export function getPractice(practiceId: string): CMMCPractice | undefined {
  return _state.get(practiceId);
}

export function listPractices(): CMMCPractice[] {
  return Array.from(_state.values());
}

export function resetCMMCState(): void {
  for (const practice of PRACTICES) {
    _state.set(practice.id, { ...practice, state: 'pending', updatedAt: new Date().toISOString() });
  }
}
