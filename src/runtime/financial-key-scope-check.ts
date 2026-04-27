// src/runtime/financial-key-scope-check.ts
// Capital-stack-specific guard. Halts boot if any write-scoped financial API
// key is present in the environment.
//
// Defense AV companies face real risk from automated financial actions.
// The Capital stack is advisory-only — it models but never transacts.
// If a write-scoped key is found at boot, the operator almost certainly
// wired it by mistake; halting is safer than proceeding.

import { audit } from '../security/audit-log.js';
import { config } from '../config.js';

const FINANCIAL_WRITE_KEY_PATTERNS = [
  'STRIPE_SECRET_KEY',
  'STRIPE_LIVE_SECRET_KEY',
  'PLAID_SECRET',
  'BREX_API_KEY',
  'MERCURY_API_KEY',
  'QUICKBOOKS_ACCESS_TOKEN',
  'XERO_ACCESS_TOKEN',
  'SAP_CLIENT_SECRET',
  'BILL_COM_SESSION_ID',
] as const;

export interface FinancialKeyScopeResult {
  passed: boolean;
  flaggedKeys: string[];
}

export function checkFinancialKeyScope(): FinancialKeyScopeResult {
  const flaggedKeys: string[] = [];

  for (const keyName of FINANCIAL_WRITE_KEY_PATTERNS) {
    if (process.env[keyName]) {
      flaggedKeys.push(keyName);
      audit.critical(
        config.stack, 'financial-key-scope-check', 'security',
        'FINANCIAL_WRITE_KEY_DETECTED',
        { keyName },
      );
    }
  }

  return { passed: flaggedKeys.length === 0, flaggedKeys };
}

export function assertNoFinancialWriteKeys(): void {
  if (config.stack !== 'capital') return;

  const result = checkFinancialKeyScope();
  if (!result.passed) {
    throw new Error(
      `Capital stack boot BLOCKED — write-scoped financial API keys detected:\n` +
      `  ${result.flaggedKeys.join(', ')}\n` +
      `Remove these keys. Capital stack is advisory-only and must not hold financial write access.`
    );
  }
}
