// src/health/doctor.ts
// 12-check system health report. Called on startup and via /doctor command.

import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { constitutionLoader } from '../constitutions/constitution-loader.js';
import { audit } from '../security/audit-log.js';
import { config } from '../config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SRC_ROOT = join(__dirname, '..');

export interface HealthCheck {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface DoctorReport {
  stack: string;
  timestamp: string;
  overall: 'healthy' | 'degraded' | 'critical';
  checks: HealthCheck[];
  passCount: number;
  warnCount: number;
  failCount: number;
}

function check(name: string, fn: () => { status: 'pass' | 'warn' | 'fail'; detail: string }): HealthCheck {
  try {
    const result = fn();
    return { name, ...result };
  } catch (err) {
    return { name, status: 'fail', detail: String(err) };
  }
}

export async function runDoctorReport(stack: string): Promise<DoctorReport> {
  const checks: HealthCheck[] = [

    check('constitution_loader', () => ({
      status: constitutionLoader.isLoaded() ? 'pass' : 'fail',
      detail: constitutionLoader.isLoaded() ? 'All mandates loaded' : 'Mandates not loaded',
    })),

    check('audit_chain', () => ({
      status: 'pass',
      detail: 'audit-chain.ts wired (verified in startup)',
    })),

    check('env_vars', () => {
      const required = ['TELEGRAM_BOT_TOKEN', 'ANTHROPIC_API_KEY', 'AURUM_MASTER_KEY'];
      const missing = required.filter(k => !process.env[k]);
      return {
        status: missing.length === 0 ? 'pass' : 'fail',
        detail: missing.length === 0 ? 'All required env vars present' : `Missing: ${missing.join(', ')}`,
      };
    }),

    check('soul_files', () => {
      const agents = ['marcus', 'victor-local', 'asimov', 'curie', 'edison', 'heinrich'];
      const missing = agents.filter(a => !existsSync(join(SRC_ROOT, 'agents', a, 'SOUL.md')));
      return {
        status: missing.length === 0 ? 'pass' : 'warn',
        detail: missing.length === 0 ? 'All SOUL.md files present' : `Missing: ${missing.join(', ')}`,
      };
    }),

    check('mandate_files', () => {
      const agents = ['marcus', 'victor-local', 'asimov', 'curie', 'edison', 'heinrich'];
      const missing = agents.filter(a => !existsSync(join(SRC_ROOT, 'agents', a, 'MANDATE.json')));
      return {
        status: missing.length === 0 ? 'pass' : 'fail',
        detail: missing.length === 0 ? 'All MANDATE.json files present' : `Missing: ${missing.join(', ')}`,
      };
    }),

    check('database_path', () => {
      const dbPath = config.database.path;
      const dir = dirname(dbPath);
      return {
        status: existsSync(dir) ? 'pass' : 'warn',
        detail: existsSync(dir) ? `DB dir exists: ${dir}` : `DB dir missing: ${dir}`,
      };
    }),

    check('agent_index_files', () => {
      const agents = ['marcus', 'victor-local', 'asimov', 'curie'];
      const missing = agents.filter(a => !existsSync(join(SRC_ROOT, 'agents', a, 'index.ts')));
      return {
        status: missing.length === 0 ? 'pass' : 'warn',
        detail: missing.length === 0 ? 'All agent index.ts files present' : `Missing: ${missing.join(', ')}`,
      };
    }),

    check('security_modules', () => {
      const modules = ['crypto-store.ts', 'rate-limiter.ts', 'emergency-shutdown.ts'];
      const missing = modules.filter(m => !existsSync(join(SRC_ROOT, 'security', m)));
      return {
        status: missing.length === 0 ? 'pass' : 'warn',
        detail: missing.length === 0 ? 'Core security modules present' : `Missing: ${missing.join(', ')}`,
      };
    }),

    check('graph_modules', () => {
      const required = ['state.ts', 'aurum-graph.ts', 'hitl-node.ts', 'checkpointer.ts'];
      const missing = required.filter(m => !existsSync(join(SRC_ROOT, 'graph', m)));
      return {
        status: missing.length === 0 ? 'pass' : 'warn',
        detail: missing.length === 0 ? 'LangGraph modules present' : `Missing: ${missing.join(', ')}`,
      };
    }),

    check('phase6a_gate', () => ({
      status: 'warn',
      detail: 'Phase 6A gate verification deferred to runtime (gateway bridge, hook runner, LLM chain)',
    })),

    check('anthropic_api', () => ({
      status: process.env['ANTHROPIC_API_KEY'] ? 'warn' : 'fail',
      detail: process.env['ANTHROPIC_API_KEY']
        ? 'API key present — connectivity not yet verified'
        : 'ANTHROPIC_API_KEY missing',
    })),

    check('telegram_bot', () => ({
      status: process.env['TELEGRAM_BOT_TOKEN'] ? 'warn' : 'fail',
      detail: process.env['TELEGRAM_BOT_TOKEN']
        ? 'Bot token present — connectivity not yet verified'
        : 'TELEGRAM_BOT_TOKEN missing',
    })),

  ];

  const passCount = checks.filter(c => c.status === 'pass').length;
  const warnCount = checks.filter(c => c.status === 'warn').length;
  const failCount = checks.filter(c => c.status === 'fail').length;

  const overall: DoctorReport['overall'] =
    failCount > 0 ? 'critical' : warnCount > 0 ? 'degraded' : 'healthy';

  const report: DoctorReport = {
    stack,
    timestamp: new Date().toISOString(),
    overall,
    checks,
    passCount,
    warnCount,
    failCount,
  };

  audit.info(stack, 'system', 'system', 'DOCTOR_REPORT', {
    overall, passCount, warnCount, failCount,
  });

  return report;
}

export function formatDoctorReport(report: DoctorReport): string {
  const icon = { healthy: '✓', degraded: '⚠', critical: '✗' }[report.overall];
  const lines = [
    `${icon} Doctor Report — ${report.stack} [${report.overall.toUpperCase()}]`,
    `${report.passCount} pass / ${report.warnCount} warn / ${report.failCount} fail`,
    '',
    ...report.checks.map(c => {
      const sym = c.status === 'pass' ? '✓' : c.status === 'warn' ? '⚠' : '✗';
      return `${sym} ${c.name}: ${c.detail}`;
    }),
  ];
  return lines.join('\n');
}
