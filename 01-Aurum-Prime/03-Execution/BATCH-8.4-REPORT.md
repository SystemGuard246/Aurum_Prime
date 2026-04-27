# BATCH-8.4-REPORT — Guardrails Layer
**Date:** 2026-04-25
**Batch:** 8.4
**Layer:** Guardrails
**Status:** COMPLETE
**Tasks:** 91 / 91 DONE (13 per stack × 7 stacks)

---

## Summary

All guardrail scaffolding for the 7 Aurum stacks has been created. This batch adds the 
safety and compliance layer that will constrain agent behavior at runtime.

---

## Files Created / Updated

### B84-001 — GUARDRAIL_CONFIG.md (7 files)
Action tier classification tables created for each stack with stack-specific examples:
- `src/agents/prime/GUARDRAIL_CONFIG.md`
- `src/agents/engineering/GUARDRAIL_CONFIG.md`
- `src/agents/commercial/GUARDRAIL_CONFIG.md`
- `src/agents/capital/GUARDRAIL_CONFIG.md`
- `src/agents/executive/GUARDRAIL_CONFIG.md`
- `src/agents/marketing/GUARDRAIL_CONFIG.md`
- `src/agents/people/GUARDRAIL_CONFIG.md`

**Tiers defined:**
| Tier | Label | Approval |
|------|-------|----------|
| 0 | INTERNAL_READS | autonomous |
| 1 | INTERNAL_WRITES_SANDBOX | autonomous_sandboxed |
| 2 | REVERSIBLE_EXTERNAL_READS | autonomous_rate_limited |
| 3 | REVERSIBLE_INTERNAL_WRITES_TO_MAIN | auto_with_telegram_summary |
| 4 | IRREVERSIBLE_EXTERNAL_ACTIONS | hitl_required (4h auto-deny) |
| 5 | CATASTROPHIC_HIGH_VALUE | hitl_plus_cooling_off (24h + 30min cooling) |

### B84-002 to B84-007 — Per-Agent CAPSPEC.md guardrail_config blocks (42 files)
Appended `guardrail_config:` block to each CAPSPEC.md across 7 stacks × 6 agents:

**Agents covered:** marcus-local, victor-local, edison, curie, asimov, heinrich

| Agent | Allowed Tiers | Key Forbidden Tools |
|-------|--------------|---------------------|
| marcus-local | 0-3 | file_delete_outside_sandbox, direct_external_api_call |
| victor-local | 0-2, Tier4/HITL | send_email_without_hitl, post_social_without_hitl, financial_commit |
| edison | 0-3 | delete_outside_sandbox, deploy_to_production, approve_financial |
| curie | 0-3 | skip_validation_gate, approve_without_test, submit_unverified |
| asimov | 0-2 | answer_out_of_domain_without_decline, create_ros_command_without_source |
| heinrich | 0-2 | approve_without_hazard_analysis, skip_rca, ignore_near_miss |

### B84-008 — HITL Queue Stubs (7 files)
Created `src/agents/<stack>/hitl-queue.ts` for each stack.
- Tier 4: 4h auto-deny timeout
- Tier 5: 24h timeout + 30min cooling-off
- Implementation gated on Phase 3 activation

### B84-009 — Telegram Template Stubs (7 files)
Created `src/agents/<stack>/telegram-templates.ts` for each stack.
- Format: `[TIER X] [STACK-<SLUG>] [AGENT] Action/Reason/Risk/Cost/Reply/Auto-deny`

### B84-010 — Anomaly Monitor Stubs (7 files)
Created `src/agents/<stack>/anomaly-monitor.ts` for each stack.
- Wired conceptually to `emergency-shutdown.ts`
- Implementation: out-of-mandate → stack halt → ANOMALY_HALT audit → Telegram within 30s

### B84-011 to B84-013 — Test Stubs (21 files)
Created 3 test files per stack under `tests/guardrails/<stack>/`:
- `timeout.test.ts` — 7 scenarios: Tier 4 timeout, Tier 5 cooling-off, silent-exec prevention
- `ethical-refusals.test.ts` — 8 forbidden actions + ETHICAL_REFUSAL audit entry checks
- `openclaw-patterns.test.ts` — 7 anti-patterns: recursion, covert comms, goal drift, deception, persuasion loop, unapproved evolution, anomaly-no-halt

All test files use `describe.skip()` with `it.todo()` as scaffolding stubs.

---

## CSV Status

All 7 `Execution-Plan-Tasks.csv` files updated:
- 13 B84 tasks per stack → DONE
- 91 total tasks → DONE
- 0 failures

---

## Notes

- All files are stubs / scaffolding. Implementation gates on Phase 3 activation.
- `mandate_signature: TBD` in all guardrail_config blocks — computed at boot, not scaffold time.
- Test files use `describe.skip()` per convention — activate when implementation is wired.
- Escalation path template: `<agent> → marcus-local → marcus-prime → rhitik`
  - Exception: asimov escalates via edison; heinrich escalates via curie (per CSV Key_Changes)
- Day 4 has NO HITL checkpoint. Day 5 will run automatically.
