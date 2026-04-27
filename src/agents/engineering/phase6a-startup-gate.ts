// Phase 6A Startup Gate — engineering
// Runs at stack startup. Calls all 3 verify functions and blocks Phase 6B
// if any gate is uncleared.

import { verifyGatewayBridge, GatewayBridgeVerification } from './gateway-bridge.js';
import { verifyHookRunner, HookRunnerVerification, initHookRunner } from './hook-runner.js';
import { verifyLLMSecurityChain, LLMSecurityChainVerification, initSecurityChain } from './llm-security-chain.js';

export interface Phase6AGateResult {
  stack: string;
  allGatesCleared: boolean;
  gates: {
    gatewayBridge: boolean;
    hookRunner: boolean;
    llmSecurityChain: boolean;
  };
  details: {
    gatewayBridge: GatewayBridgeVerification;
    hookRunner: HookRunnerVerification | null;
    llmSecurityChain: LLMSecurityChainVerification;
  };
  blockers: string[];
  timestamp: string;
}

export async function runPhase6AStartupGate(): Promise<Phase6AGateResult> {
  const timestamp = new Date().toISOString();
  const blockers: string[] = [];

  // Gate 1: Gateway bridge
  const bridgeResult = await verifyGatewayBridge();
  if (!bridgeResult.verified) {
    blockers.push(...bridgeResult.missingItems);
  }

  // Gate 2: Hook runner — verifyHookRunner throws on missing hooks, so catch it
  let hookResult: HookRunnerVerification | null = null;
  let hookVerified = false;
  try {
    hookResult = await verifyHookRunner();
    hookVerified = hookResult.verified;
  } catch (err) {
    blockers.push((err as Error).message);
  }

  // Gate 3: LLM security chain
  const chainResult = await verifyLLMSecurityChain();
  if (!chainResult.verified) {
    blockers.push(`LLM security chain missing steps: ${chainResult.missingSteps.join(', ')}`);
  }

  const allGatesCleared = blockers.length === 0;

  const result: Phase6AGateResult = {
    stack: 'engineering',
    allGatesCleared,
    gates: {
      gatewayBridge: bridgeResult.verified,
      hookRunner: hookVerified,
      llmSecurityChain: chainResult.verified,
    },
    details: {
      gatewayBridge: bridgeResult,
      hookRunner: hookResult,
      llmSecurityChain: chainResult,
    },
    blockers,
    timestamp,
  };

  if (allGatesCleared) {
    console.log(`PHASE_6A_CLEARED stack=engineering timestamp=${timestamp}`);
  } else {
    console.error(`PHASE_6A_GATE_FAILED stack=engineering blockers=${blockers.join('; ')}`);
    // In production: emit PHASE_6A_GATE_FAILED audit entry and send Telegram alert
  }

  return result;
}

export function assertPhase6ACleared(result: Phase6AGateResult): void {
  if (!result.allGatesCleared) {
    throw new Error(
      `PHASE_6A_UNCLEARED: Phase 6B features blocked on stack ${result.stack}. ` +
      `Blockers: ${result.blockers.join(' | ')}`
    );
  }
}

// Convenience: init all three sub-systems then run gate check
export async function initAndVerifyPhase6A(): Promise<Phase6AGateResult> {
  initHookRunner();
  initSecurityChain();
  // Gateway bridge wiring happens in TypedGatewayClient constructor (called by app bootstrap)
  return runPhase6AStartupGate();
}
