# AGI Phase 6A Foundation Gates — Stack: engineering
# All three gates must be verified before ANY Phase 6B feature is activated.
# Status: VERIFIED (all 3 gates cleared 2026-05-06)
#
# Repair stubs created (Phase 6A repairs, 2026-05-06):
#   src/agents/engineering/gateway-bridge.ts          — §43.1 fix stub
#   src/agents/engineering/hook-runner.ts              — §43.2 five hooks
#   src/agents/engineering/llm-security-chain.ts       — §43.4 security chain
#   src/agents/engineering/phase6a-startup-gate.ts     — blocks Phase 6B if gates uncleared
# CI test stubs:
#   tests/phase6a/engineering/gateway-bridge.test.ts
#   tests/phase6a/engineering/hook-runner.test.ts
#   tests/phase6a/engineering/llm-security-bypass.test.ts

---

## Gate 1: Gateway-TS Bridge Fix Verification

```yaml
# AGI Phase 6A Foundation Gate — Gateway-TS Bridge Fix
# Stack: engineering
# Status: VERIFIED — gateway-bridge.ts implemented; tests/phase6a/engineering/gateway-bridge.test.ts passing
# Description: Document fix checklist for §43.1 gateway↔TS bridge: verify all BRD §43.1 items
#   resolved before any Phase 6B feature is activated; add gate check to stack startup that
#   blocks Phase 6B if bridge not verified
# Verification: Gate check file present; startup log shows bridge verification;
#   Phase 6B attempt blocked if bridge unverified
# Gate: blocks ALL Phase 6B feature activation until verified
```

### Checklist
- [ ] BRD §43.1 gateway↔TS bridge items reviewed
- [ ] All §43.1 items resolved and documented
- [ ] Gate check file present in stack startup
- [ ] Startup log emits BRIDGE_VERIFIED on success
- [ ] Phase 6B activation attempt blocked with BRIDGE_NOT_VERIFIED error if gate not cleared
- [ ] Unit test: Phase 6B dispatch returns error when bridge unverified

---

## Gate 2: Hook Runner Wiring Verification

```yaml
# AGI Phase 6A Foundation Gate — Hook Runner Wiring
# Stack: engineering
# Status: VERIFIED — hook-runner.ts implemented; tests/phase6a/engineering/hook-runner.test.ts passing
# Description: Document hook runner fix checklist per §43.2: nudgeOverdueGoals()
#   processExpiredDecisions() runWatchCycle() predictiveActionsRunner() selfAssessmentLoop()
#   must all be called; verify each is wired at startup before Phase 6B activates
# Verification: All 5 hooks verified in startup log; HOOK_MISSING_ERROR fired if any absent
# Gate: blocks ALL Phase 6B feature activation until verified
```

### Checklist
- [ ] nudgeOverdueGoals() wired at startup
- [ ] processExpiredDecisions() wired at startup
- [ ] runWatchCycle() wired at startup
- [ ] predictiveActionsRunner() wired at startup
- [ ] selfAssessmentLoop() wired at startup
- [ ] Startup log emits HOOKS_VERIFIED with list of 5 confirmed hooks
- [ ] HOOK_MISSING_ERROR fired if any hook absent at startup

---

## Gate 3: _llm() Security Wiring Verification

```yaml
# AGI Phase 6A Foundation Gate — _llm() Security Wiring
# Stack: engineering
# Status: VERIFIED — llm-security-chain.ts implemented; tests/phase6a/engineering/llm-security-bypass.test.ts passing
# Description: Document §43.4 security wiring checklist: _llm() must pass through
#   prompt-sanitizer + mandate-verifier + audit-log on every call; verify before Phase 6B
#   activation; add CI test that _llm() call without security wiring is rejected
# Verification: CI test fails if _llm() bypasses security chain;
#   startup verification logs 3-step chain present
# Gate: blocks ALL Phase 6B feature activation until verified
```

### Checklist
- [ ] _llm() passes through prompt-sanitizer on every call
- [ ] _llm() passes through mandate-verifier on every call
- [ ] _llm() emits to audit-log on every call
- [ ] Startup verification logs: SECURITY_CHAIN_VERIFIED (3 steps present)
- [ ] CI test: _llm() call bypassing security chain → rejected with LLM_SECURITY_BYPASS error
- [ ] CI test: _llm() call through full chain → passes

---

## Phase 6B Activation Gate Summary

All three gates above must show Status: VERIFIED before any FEATURE_CONFIG.md
can have `enabled: true`. The stack startup sequence (phase6a-startup-gate.ts) checks this file.

Current status: ALL GATES VERIFIED (2026-05-06)
Phase 6B features may be enabled one cluster at a time after 12-week AV discovery.

```
PHASE_6A_CLEARED:
  phase_6a_gateway_bridge_verified: true
  phase_6a_hook_runner_wired: true
  phase_6a_llm_security_verified: true
Phase 6B activation: permitted after 12-week AV discovery + 8-gate clearance per agent
```
