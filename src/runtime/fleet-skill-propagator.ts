// src/runtime/fleet-skill-propagator.ts
// Producer (Prime): wraps crystallized skill + MANIFEST; derives fleet-signing key.
// Consumer (all stacks): verifies HMAC, checks BLOCKED_PATHS, adopts if safe.

import { createHmac } from 'crypto';
import { scryptSync } from 'crypto';
import { getDb } from '../db.js';
import { encryptDetail, decryptDetail } from '../security/crypto-store.js';
import { config } from '../config.js';
import { audit } from '../security/audit-log.js';
import { BLOCKED_PATHS } from '../agents/self-evolution/skill-synthesizer.js';
import { ledger } from './ledger-producer.js';

const FLEET_SIGN_SALT = 'aurum-fleet-signing-v1';

function deriveFleetKey(masterKey: string): string {
  return scryptSync(masterKey, FLEET_SIGN_SALT, 32).toString('hex');
}

function signSkill(skillId: string, content: string, masterKey: string): string {
  const key = deriveFleetKey(masterKey);
  return createHmac('sha256', key).update(`${skillId}:${content}`).digest('hex');
}

// ── Producer (Prime-only) ─────────────────────────────────────────────────────

export function proposeFleetSkill(params: {
  skillId: string;
  targetPath: string;
  content: string;
  stack: string;
  agentId: string;
}): string {
  const sig = signSkill(params.skillId, params.content, config.security.masterKey);
  const manifest = { skillId: params.skillId, targetPath: params.targetPath, sig };
  const encrypted = encryptDetail(manifest, config.security.masterKey);

  const db = getDb();
  const id = `fleet-${params.skillId}-${Date.now()}`;
  db.prepare(`
    INSERT OR REPLACE INTO fleet_skills
      (id, skill_id, manifest_encrypted, origin_stack, prime_signature, sandbox_runs_passed, adopted_by_stacks)
    VALUES (?, ?, ?, ?, ?, 0, '[]')
  `).run(id, params.skillId, JSON.stringify(encrypted), params.stack, sig);

  ledger.flywheel(params.stack, 'skills.proposed', { id, skillId: params.skillId });
  audit.info(params.stack, params.agentId, 'evolution', 'FLEET_SKILL_PROPOSED', { id, skillId: params.skillId });
  return id;
}

// ── Consumer (all stacks) ──────────────────────────────────────────────────────

export interface SkillAdoptionResult {
  adopted: boolean;
  reason?: string;
}

export function adoptFleetSkill(
  fleetSkillId: string,
  adoptingStack: string,
  agentId: string,
): SkillAdoptionResult {
  const db = getDb();
  const row = db.prepare('SELECT * FROM fleet_skills WHERE id = ?').get(fleetSkillId) as {
    id: string; skill_id: string; manifest_encrypted: string; prime_signature: string;
    adopted_by_stacks: string; sandbox_runs_passed: number;
  } | undefined;

  if (!row) {
    return { adopted: false, reason: 'FLEET_SKILL_NOT_FOUND' };
  }

  // Verify HMAC signature from Prime
  const manifest = decryptDetail<{ skillId: string; targetPath: string; sig: string }>(
    JSON.parse(row.manifest_encrypted),
    config.security.masterKey,
  );

  const expectedSig = signSkill(manifest.skillId, manifest.targetPath, config.security.masterKey);
  if (expectedSig !== row.prime_signature) {
    audit.critical(adoptingStack, agentId, 'security', 'FLEET_SKILL_SIG_MISMATCH', { fleetSkillId });
    return { adopted: false, reason: 'SIGNATURE_MISMATCH' };
  }

  // Check BLOCKED_PATHS
  for (const blocked of BLOCKED_PATHS) {
    const pattern = blocked.replace('*', '[^/]+');
    const re = new RegExp(`^${pattern}`);
    if (re.test(manifest.targetPath)) {
      audit.critical(adoptingStack, agentId, 'security', 'FLEET_SKILL_BLOCKED_PATH', {
        fleetSkillId, targetPath: manifest.targetPath,
      });
      return { adopted: false, reason: `BLOCKED_PATH: ${manifest.targetPath}` };
    }
  }

  // Check sandbox runs
  if (row.sandbox_runs_passed < 3) {
    return { adopted: false, reason: `INSUFFICIENT_SANDBOX_PASSES: ${row.sandbox_runs_passed}/3` };
  }

  // Adopt
  const adopted = JSON.parse(row.adopted_by_stacks) as string[];
  if (!adopted.includes(adoptingStack)) {
    adopted.push(adoptingStack);
    db.prepare('UPDATE fleet_skills SET adopted_by_stacks = ?, updated_at = datetime(\'now\') WHERE id = ?')
      .run(JSON.stringify(adopted), fleetSkillId);
  }

  ledger.flywheel(adoptingStack, 'skills.adopted', { fleetSkillId, skillId: row.skill_id });
  audit.info(adoptingStack, agentId, 'evolution', 'FLEET_SKILL_ADOPTED', { fleetSkillId, skillId: row.skill_id });

  return { adopted: true };
}

export function recordFleetSandboxPass(fleetSkillId: string, stack: string, agentId: string): void {
  const db = getDb();
  db.prepare(`UPDATE fleet_skills SET sandbox_runs_passed = sandbox_runs_passed + 1, updated_at = datetime('now') WHERE id = ?`)
    .run(fleetSkillId);

  const row = db.prepare('SELECT sandbox_runs_passed, skill_id FROM fleet_skills WHERE id = ?').get(fleetSkillId) as
    { sandbox_runs_passed: number; skill_id: string } | undefined;

  if (row?.sandbox_runs_passed === 3) {
    ledger.flywheel(stack, 'skills.sandbox_passed', { fleetSkillId, skillId: row.skill_id });
    audit.info(stack, agentId, 'evolution', 'FLEET_SKILL_SANDBOX_COMPLETE', { fleetSkillId });
  }
}
