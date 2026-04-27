// src/entry.ts — full stack bootstrap sequence.

import { wireAuditChain } from './security/audit-chain.js';
import { audit } from './security/audit-log.js';
import { config } from './config.js';
import { constitutionLoader } from './constitutions/constitution-loader.js';
import { initDb } from './db.js';
import { runDoctorReport, formatDoctorReport } from './health/doctor.js';
import { buildAurumGraph } from './graph/aurum-graph.js';
import { startHeartbeat } from './heartbeat/heartbeat.js';
import { getShutdownState } from './security/emergency-shutdown.js';
import { initScheduler } from './scheduler.js';
import { startBot } from './telegram.js';
import { registerExportSink } from './compliance/audit-export.js';
import { initAndVerifyPhase6A, assertPhase6ACleared } from './agents/prime/phase6a-startup-gate.js';
import { assertIntegrity } from './runtime/cross-stack-integrity-check.js';
import { assertNoFinancialWriteKeys } from './runtime/financial-key-scope-check.js';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function bootstrap(): Promise<void> {

  // 0. Emergency shutdown guard — must be IDLE to proceed
  const shutdownState = getShutdownState();
  if (shutdownState !== 'IDLE') {
    console.error(`BOOTSTRAP_BLOCKED: emergency shutdown state is ${shutdownState}`);
    process.exit(1);
  }

  // 1a. Cross-stack integrity check (no-op on Prime, halts on drift in other stacks)
  assertIntegrity();

  // 1b. Capital stack: halt if write-scoped financial keys present (advisory-only constraint)
  assertNoFinancialWriteKeys();

  // 1b. Wire audit HMAC chain — before any audit.* calls
  wireAuditChain(config.security.masterKey);

  audit.info(config.stack, 'entry', 'system', 'BOOTSTRAP_START', {
    stack: config.stack,
    nodeEnv: config.nodeEnv,
  });

  // 2. Load all agent mandates — throws MandateLoadError if any missing
  const agentsPath = join(__dirname, 'agents');
  constitutionLoader.init(agentsPath);

  // 3. Initialize SQLite database + schema
  initDb();
  audit.info(config.stack, 'entry', 'system', 'DB_INITIALIZED', {});

  // 4. Startup doctor report
  const doctorReport = await runDoctorReport(config.stack);
  console.log(formatDoctorReport(doctorReport));

  if (doctorReport.overall === 'critical') {
    audit.critical(config.stack, 'entry', 'system', 'BOOTSTRAP_CRITICAL', {
      failCount: doctorReport.failCount,
    });
    process.exit(1);
  }

  // 5. Phase 6A startup gate (gateway bridge + hook runner + LLM security chain)
  // initAndVerifyPhase6A() wires all three sub-systems before running the gate check.
  const phase6aResult = await initAndVerifyPhase6A();
  assertPhase6ACleared(phase6aResult);

  // 6. Build LangGraph StateGraph with SQLite checkpointer
  const _graph = buildAurumGraph();
  audit.info(config.stack, 'entry', 'system', 'GRAPH_INITIALIZED', {});

  // 7. Wire audit export sink (compliance window buffer)
  registerExportSink(config.stack);

  // 8. Start heartbeat
  startHeartbeat(config.stack);

  // 9. Wire cron scheduler (SAM scans, hooks, DB retention, flywheel audit)
  await initScheduler(config.stack);

  // 10. Start Telegram bot
  await startBot();

  audit.info(config.stack, 'entry', 'system', 'BOOTSTRAP_COMPLETE', {
    stack: config.stack,
    doctorOverall: doctorReport.overall,
  });

  console.log(`Aurum stack [${config.stack}] bootstrapped successfully.`);
}

bootstrap().catch(err => {
  console.error('BOOTSTRAP_FAILED:', err);
  process.exit(1);
});
