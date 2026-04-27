// src/compliance/audit-export.ts
// Exports structured audit log snapshot for compliance reporting.
// Reads from the in-process audit log buffer.
// Must call registerExportSink() at startup to begin capturing entries.

import { registerAuditSink, type AuditEntry } from '../security/audit-log.js';
import { audit } from '../security/audit-log.js';

export interface AuditExportEntry {
  timestamp: string;
  event_type: string;
  agent_id: string;
  stack: string;
  category: string;
  severity: string;
  payload: unknown;
  request_id?: string;
}

export interface AuditExportReport {
  generated_at: string;
  window_days: number;
  stack: string;
  total_entries: number;
  entries: AuditExportEntry[];
  summary: {
    by_severity: Record<string, number>;
    by_category: Record<string, number>;
    by_agent: Record<string, number>;
  };
}

const _exportBuffer: AuditExportEntry[] = [];
let _bufferStack = '';
let _sinkRegistered = false;

export function registerExportSink(stack: string): void {
  if (_sinkRegistered) return;
  _bufferStack = stack;
  _sinkRegistered = true;

  registerAuditSink((entry: AuditEntry) => {
    if (!_bufferStack || entry.stack === _bufferStack) {
      _exportBuffer.push({
        timestamp: entry.timestamp,
        event_type: entry.event,
        agent_id: entry.agentId,
        stack: entry.stack,
        category: entry.category,
        severity: entry.severity,
        payload: entry.payload,
        request_id: entry.requestId,
      });
    }
  });
}

export function exportAuditLog(days: number, stack: string): AuditExportReport {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const entries = _exportBuffer.filter(e =>
    e.timestamp >= cutoff && (!stack || e.stack === stack)
  );

  const summary = {
    by_severity: {} as Record<string, number>,
    by_category: {} as Record<string, number>,
    by_agent: {} as Record<string, number>,
  };

  for (const e of entries) {
    summary.by_severity[e.severity] = (summary.by_severity[e.severity] ?? 0) + 1;
    summary.by_category[e.category] = (summary.by_category[e.category] ?? 0) + 1;
    summary.by_agent[e.agent_id] = (summary.by_agent[e.agent_id] ?? 0) + 1;
  }

  const report: AuditExportReport = {
    generated_at: new Date().toISOString(),
    window_days: days,
    stack,
    total_entries: entries.length,
    entries,
    summary,
  };

  audit.info(stack, 'system', 'security', 'AUDIT_EXPORT_GENERATED', {
    days, total: entries.length,
  });

  return report;
}

export function clearExportBuffer(): void {
  _exportBuffer.length = 0;
  _sinkRegistered = false;
}

export function exportBufferSize(): number {
  return _exportBuffer.length;
}
