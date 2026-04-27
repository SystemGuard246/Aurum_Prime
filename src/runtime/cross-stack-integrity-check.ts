// src/runtime/cross-stack-integrity-check.ts
// Verifies that files which must be byte-identical across all stacks
// have not drifted from Prime. Called at cold start on all non-Prime stacks.
// On Prime itself this is a no-op (it IS the reference).
//
// Checked at cold start by entry.ts via runIntegrityCheck().
// Failure halts the stack — logs INTEGRITY_VIOLATION and throws.

import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { audit } from '../security/audit-log.js';
import { config } from '../config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const INTEGRITY_PATHS = [
  'agents/mythos/prime-directive.ts',
  'security/crypto-store.ts',
  'security/rate-limiter.ts',
  'security/input-validator.ts',
  'security/mandate-verifier.ts',
  'security/token-exchange.ts',
  'security/emergency-shutdown.ts',
  'security/injection-guard.ts',
  'security/api-resilience.ts',
  'security/secret-scanner.ts',
  'security/tool-validator.ts',
  'compliance/cmmc-tracker.ts',
  'compliance/itar-guard.ts',
  'core/decision-gate.ts',
  'core/outcome-logger.ts',
];

function sha256File(filePath: string): string {
  if (!existsSync(filePath)) return 'MISSING';
  const content = readFileSync(filePath);
  return createHash('sha256').update(content).digest('hex');
}

export interface IntegrityResult {
  passed: boolean;
  violations: Array<{ path: string; expected: string; actual: string }>;
  checkedAt: string;
}

export function runIntegrityCheck(
  primeRootHint?: string,
): IntegrityResult {
  if (config.stack === 'prime') {
    return { passed: true, violations: [], checkedAt: new Date().toISOString() };
  }

  const stackSrc = resolve(__dirname, '..');

  // Prime root: walk up from current stack src to the package root,
  // then into src/ (the Prime source tree).
  const primeRoot = primeRootHint
    ? resolve(primeRootHint)
    : resolve(__dirname, '..', '..', '..', 'src');

  const violations: IntegrityResult['violations'] = [];

  for (const relPath of INTEGRITY_PATHS) {
    const primePath  = resolve(primeRoot,  relPath);
    const stackPath  = resolve(stackSrc,   relPath);
    const primeHash  = sha256File(primePath);
    const stackHash  = sha256File(stackPath);

    if (primeHash !== stackHash) {
      violations.push({ path: relPath, expected: primeHash, actual: stackHash });
      audit.critical(
        config.stack, 'cross-stack-integrity', 'security',
        'INTEGRITY_VIOLATION',
        { path: relPath, primeHash, stackHash },
      );
    }
  }

  const passed = violations.length === 0;

  if (passed) {
    audit.info(
      config.stack, 'cross-stack-integrity', 'security',
      'INTEGRITY_CHECK_PASSED',
      { pathsChecked: INTEGRITY_PATHS.length },
    );
  }

  return { passed, violations, checkedAt: new Date().toISOString() };
}

export function assertIntegrity(primeRootHint?: string): void {
  const result = runIntegrityCheck(primeRootHint);
  if (!result.passed) {
    const summary = result.violations.map(v => `  ${v.path}: stack=${v.actual.slice(0, 8)}... prime=${v.expected.slice(0, 8)}...`).join('\n');
    throw new Error(
      `Cross-stack integrity check FAILED — ${result.violations.length} violation(s):\n${summary}\n` +
      `Re-run rsync from Prime and restart.`
    );
  }
}
