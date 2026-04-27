// src/agents/iris/index.ts
// Iris: SAM.gov opportunity scanner. Scans every 6h, scores 0-100,
// stores hits in SQLite, alerts Marcus when score > 60.
// Read-only agent — no writes to external systems.

import { audit } from '../../security/audit-log.js';
import { scanForITAR } from '../../compliance/itar-guard.js';
import { getDb } from '../../db.js';
import { shouldActivateWarRoom, activateWarRoom, formatWarRoomBrief, type WarRoomTrigger } from '../../runtime/war-room.js';
import { predictWinRate } from '../../intel/win-rate-predictor.js';
import { searchOpportunities, type SamOpportunity } from '../../intel/sam-gov-client.js';

const AGENT_ID = 'iris';
const ALERT_THRESHOLD = 60;

export interface OpportunityRecord {
  id: string;
  title: string;
  agency: string;
  naicsCode?: string;
  dueDate?: string;
  score: number;
  rawJson: string;
  scannedAt: string;
}

export interface ScanResult {
  scanned: number;
  stored: number;
  alerts: OpportunityRecord[];
  warRoomBriefs: string[];
}

function scoreOpportunity(opp: Record<string, unknown>): number {
  let score = 0;

  // NAICS match for defense/AV tech (NAICS 336411, 336413, 541330, 541512)
  const targetNaics = ['336411', '336413', '541330', '541512', '517410'];
  const naics = String(opp['naicsCode'] ?? '');
  if (targetNaics.some(n => naics.startsWith(n))) score += 40;

  // Contract value estimate
  const value = Number(opp['estimatedValue'] ?? 0);
  if (value > 1_000_000) score += 20;
  if (value > 5_000_000) score += 10;

  // Set-aside preference (small business, 8a)
  const setAside = String(opp['setAside'] ?? '').toLowerCase();
  if (setAside.includes('small') || setAside.includes('8(a)')) score += 20;

  // Due date buffer (at least 14 days)
  const due = opp['responseDeadLine'] ? new Date(String(opp['responseDeadLine'])) : null;
  if (due && due.getTime() - Date.now() > 14 * 24 * 60 * 60 * 1000) score += 10;

  return Math.min(score, 100);
}

export async function scanSAMGov(stack: string): Promise<ScanResult> {
  audit.info(stack, AGENT_ID, 'agent', 'IRIS_SCAN_START', {});

  // Fetch from SAM.gov — target defense/AV NAICS codes, last 24h
  const rawOpportunities: SamOpportunity[] = await searchOpportunities(
    {
      naicsCodes: ['336411', '336413', '541330', '541512', '517410'],
      noticeTypes: ['Solicitation', 'Combined Synopsis/Solicitation', 'Presolicitation'],
      limit: 100,
    },
    stack,
    AGENT_ID,
  );
  const mockOpportunities: Record<string, unknown>[] = rawOpportunities as unknown as Record<string, unknown>[];

  const db = getDb();
  const insert = db.prepare(`
    INSERT OR IGNORE INTO agent_memory (id, stack, agent_id, key, value, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);

  const alerts: OpportunityRecord[] = [];
  const warRoomBriefs: string[] = [];
  let stored = 0;

  for (const raw of mockOpportunities) {
    const score = scoreOpportunity(raw);
    const id = String(raw['noticeId'] ?? `iris-${Date.now()}`);
    const valueUsd = Number(raw['estimatedValue'] ?? 0);
    const naicsCode = String(raw['naicsCode'] ?? '');
    const agency = String(raw['department'] ?? '');
    const title = String(raw['title'] ?? '');
    const setAside = String(raw['setAside'] ?? 'none');
    const dueDate = raw['responseDeadLine'] ? String(raw['responseDeadLine']) : undefined;

    // Augment score with learned win-rate prediction (once we have history)
    const prediction = predictWinRate({
      opportunityId: id,
      agency,
      naicsCode,
      setAside,
      valueUsd,
      daysToDue: dueDate
        ? Math.max(0, Math.round((new Date(dueDate).getTime() - Date.now()) / 86_400_000))
        : 30,
      competitionLevel: 'full_open',
    }, stack, AGENT_ID);

    // Blend static score with win-rate when we have medium/high confidence
    const blendedScore = prediction.confidence !== 'low'
      ? Math.round(score * 0.6 + prediction.predictedWinRate * 100 * 0.4)
      : score;

    const record: OpportunityRecord = {
      id,
      title,
      agency,
      naicsCode,
      dueDate,
      score: blendedScore,
      rawJson: JSON.stringify({ ...raw, _winRatePrediction: prediction }),
      scannedAt: new Date().toISOString(),
    };

    // ITAR scan on opportunity title
    const descScan = scanForITAR(title, stack, AGENT_ID);
    if (descScan.flagged) {
      audit.warn(stack, AGENT_ID, 'security', 'IRIS_ITAR_FLAG', { oppId: id });
    }

    insert.run(id, stack, AGENT_ID, `opportunity:${id}`, JSON.stringify(record));
    stored++;

    if (blendedScore >= ALERT_THRESHOLD) {
      alerts.push(record);
      audit.info(stack, AGENT_ID, 'agent', 'IRIS_ALERT', { oppId: id, score: blendedScore, title });
    }

    // War-room auto-trigger check
    const warRoomTrigger: Omit<WarRoomTrigger, 'stack'> = {
      opportunityId: id,
      title,
      agency,
      naicsCode,
      valueUsd,
      relevanceScore: blendedScore,
      dueDate,
    };

    if (shouldActivateWarRoom(warRoomTrigger)) {
      audit.warn(stack, AGENT_ID, 'agent', 'IRIS_WAR_ROOM_TRIGGER', { oppId: id, valueUsd, score: blendedScore });
      try {
        const brief = await activateWarRoom({ ...warRoomTrigger, stack });
        warRoomBriefs.push(formatWarRoomBrief(brief));
      } catch (err) {
        audit.error(stack, AGENT_ID, 'agent', 'IRIS_WAR_ROOM_ERROR', { oppId: id, error: (err as Error).message });
        warRoomBriefs.push(`War-room activation failed for ${id}: ${(err as Error).message}`);
      }
    }
  }

  audit.info(stack, AGENT_ID, 'agent', 'IRIS_SCAN_COMPLETE', {
    scanned: mockOpportunities.length, stored, alerts: alerts.length, warRooms: warRoomBriefs.length,
  });

  return { scanned: mockOpportunities.length, stored, alerts, warRoomBriefs };
}

export async function getStoredOpportunities(stack: string): Promise<OpportunityRecord[]> {
  const db = getDb();
  const rows = db.prepare(`
    SELECT value FROM agent_memory
    WHERE stack = ? AND agent_id = ? AND key LIKE 'opportunity:%'
    ORDER BY created_at DESC LIMIT 100
  `).all(stack, AGENT_ID) as Array<{ value: string }>;

  return rows.map(r => JSON.parse(r.value) as OpportunityRecord);
}
