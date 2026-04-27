# Cross-Stack Integrity Repair — 2026-04-26

## What was fixed

### 1. Prime per-stack src/ populated with 15 integrity-checked files
`01-Aurum-Prime/src/` previously only had the agents/prime/ scaffolding configs. 
The 15 files referenced by `cross-stack-integrity-check.ts` (and the pre-flight
verification scripts of stacks 05–07) were missing.

**Fix:** Copied the 15 canonical files from root `src/` into `01-Aurum-Prime/src/`.

Pre-flight verification commands in Marketing, People, and Executive checklists now
resolve correctly:
```bash
diff -q ../01-Aurum-Prime/src/agents/mythos/prime-directive.ts ./src/...
```

### 2. injection-guard.ts drift repaired across 6 non-Prime stacks

`security/injection-guard.ts` had a 1-line API drift in all 6 non-Prime stacks:
- **Old (stacks 02–07):** `return sanitizePrompt(input, chatId);`
- **New (root src/):** `return sanitizePrompt(input, { stack, agentId, chatId });`

**Fix:** Synced root `src/security/injection-guard.ts` to all 6 non-Prime stacks.

## Verification results (post-repair)

- **Cross-stack integrity check:** 6/6 non-Prime stacks PASS (15/15 files each)
- **pnpm typecheck:** 0 errors
- **pnpm test:phase6a:** 196/196 tests passing, 21/21 suites passing

## 15 integrity-checked paths

```
agents/mythos/prime-directive.ts
security/crypto-store.ts
security/rate-limiter.ts
security/input-validator.ts
security/mandate-verifier.ts
security/token-exchange.ts
security/emergency-shutdown.ts
security/injection-guard.ts
security/api-resilience.ts
security/secret-scanner.ts
security/tool-validator.ts
compliance/cmmc-tracker.ts
compliance/itar-guard.ts
core/decision-gate.ts
core/outcome-logger.ts
```

## Maintenance note

Whenever any of the 15 integrity-checked files changes in root `src/`, run:
```bash
for f in <path>; do
  for stk in 02-Aurum-Engineering 03-Aurum-Commercial 04-Aurum-Capital \
             05-Aurum-Executive 06-Aurum-Marketing 07-Aurum-People; do
    cp src/$f $stk/src/$f
  done
done
# Also copy to 01-Aurum-Prime/src/ so pre-flight diffs resolve
```
