# Security Baseline — Non-Negotiable for Every Aurum Stack

This document is the **security floor** for every Aurum build — Prime, Engineering, Commercial, Capital, Executive, Marketing, People (and any future stack). It is derived from `Aurum_BRD_v1.0.docx` (the founder's original security specification) and curated to the defense-tech mission, the $30 → $1B revenue ladder, and the seven-stack redundancy design.

**Rule:** no stack ships, boots, or handles real data without passing every control in this document. Byte-identical across stacks. No stack-level exceptions. No feature-flag bypasses. No "we'll add it later."

If a stack fails any Critical control at boot, it must halt with `SecurityBaselineError` and refuse to accept input until the control is restored.

---

## The Three Security Laws — Universal, Immutable

These three laws apply to every agent (Marcus, Iris, Victor, Archimedes, Solomon) on every stack. They are enforced in code (`src/agents/mythos/prime-directive.ts`), not in prompts. Agents cannot reason or prompt their way around them. `prime-directive.ts` is byte-identical across all seven stacks — the cross-stack integrity check refuses to boot any stack whose hash drifts.

### Law 1 — Read is easy. Recommend is controlled. Execute is gated.

Three tiers, enforced at the gateway layer:

| Tier | Examples | Gate |
|---|---|---|
| **READ** | `/status`, `/pipeline`, Iris SAM.gov scan, Solomon runway calc, Archimedes demo-run lookup | No approval needed. Fully autonomous. |
| **RECOMMEND** | Victor draft proposal, Solomon draft investor memo, Iris score + alert, Marcus morning brief | Logged, surfaced to founder/operator. Never auto-acted. |
| **EXECUTE** | External send (proposal submit, investor email, board memo send), payment-adjacent calls, financial transactions, OEM LOI commit, cap-table modification | HITL-gated via `pending_actions` + `/confirm`. Single-use token. Cross-stack shareable tokens do not exist. |

Any gateway method not explicitly tiered in `src/gateway/method-scopes.ts` **defaults to BLOCKED**. No silent promotion between tiers. Promotion requires founder approval + a new audit-chain entry.

### Law 2 — No autonomous financial action. Ever. In any version. In any stack.

No spend. No transaction. No subscription. No ACH. No wire. No card push. No stablecoin movement. No Stripe write. No Carta write. No payroll. No invoice send.

- **Capital stack**: refuses to boot if any write-scoped financial API key is present (`runtime/financial-key-scope-check.ts`). Only read-scoped keys allowed.
- **All stacks**: `MANDATE.json` for every agent lists `financial_execute: false`. `mandate-enforcer.ts` rejects any action that tries to escalate.
- **Drafts are fine.** Solomon can draft an investor wire request. A human signs, a human sends. Always.

### Law 3 — Every decision is traceable. WHY is logged, not just WHAT.

Every agent action writes to `audit_log` with:
- `agent` (marcus/iris/victor/archimedes/solomon)
- `action` (what was attempted)
- `result` (success/blocked/escalated)
- `reason` (the LLM's reasoning trace for the decision — free-text, encrypted at rest)
- `chain_hash` (HMAC-SHA256 link to the prior row — tamper-evident)
- `severity` + `category` + `chat_id` + `ts`

Missing reasoning trace = security event. `audit-chain.ts` verifies the chain on boot and on every `/audit` export. A broken link halts the stack until founder clears it.

---

## Essential Controls — The Minimum Viable Security Set

Every stack must implement every control in this register. The control ID prefix (`SEC-###`) traces to `Aurum_BRD_v1.0.docx` so auditors (CMMC assessor, SBIR reviewer, OEM due-diligence) can map our implementation back to the founder's original specification.

### A. Identity & Constitutional Layer (Phase 2 in the BRD)

| ID | Control | Implementation | Why it matters for Aurum |
|---|---|---|---|
| SEC-001 | **Prime Directive immutable** | `src/agents/mythos/prime-directive.ts` — 6 rules as TypeScript constants, not prompt, not JSON, not learnable | A compromised agent cannot prompt-inject its way to elevated permissions. The rules are code. |
| SEC-002 | **Per-agent constitutions** | `src/agents/*/MANDATE.json` (5 agents × 7 stacks = 35 files, but the 5 per-agent mandates are byte-identical across stacks) | Each agent is scoped: Iris can never transact; Solomon can never email; Victor can never submit. |
| SEC-070 | **Scoped skill permissions** | `MANDATE.json` + `constitution-loader.ts` SHA256-verifies on boot | Separates `read_catalog` from `write_order` from `execute_payment` — no blanket tool grants. |

### B. Token & Mandate Security (Phase 3 in the BRD)

| ID | Control | Implementation | Why it matters for Aurum |
|---|---|---|---|
| SEC-003 | **DPoP-style token binding** | `src/security/token-exchange.ts` — per-operation, per-process, **90-second TTL**. Token issued for tool A rejected by tool B. | A stolen HITL token in transit cannot be replayed at a different tool. |
| SEC-010 | **HMAC-SHA256 signed mandates** | `src/security/mandate-verifier.ts` — 10-minute expiry, structured intent object, tamper-rejection on verify | Prevents prompt injection from redirecting a signed action. The intent the founder approved is the intent the system executes — or nothing. |
| SEC-050 | **Signed mandate in payment flow** | Mandate verifier called before every EXECUTE-tier action, not just payments | Applies to proposal submit, board send, investor wire, OEM LOI. |
| SEC-051 | **Per-operation token scope** | `token-exchange.ts` binds token to operation type at issue | Token for "send email to vendor X" cannot send email to vendor Y. |

### C. Prompt & Input Safety (Phase 1 + 3 in the BRD)

| ID | Control | Implementation | Why it matters for Aurum |
|---|---|---|---|
| SEC-031 | **Prompt injection detection** | `src/security/injection-guard.ts` — flags instruction-like patterns, hidden Unicode, identity-override attempts | Critical because Iris ingests SAM.gov + SBIR.gov + grants.gov content — attacker could plant injection in an RFP description. |
| SEC-035 | **Time-shifted injection prevention** | Inputs timestamped and validated against source at ingest time | Defends against cached/delayed injection where malicious content appears in a document Iris scanned yesterday. |
| SEC-032 | **Tool definition rug-pull prevention** | `src/security/tool-validator.ts` — SHA256 of tool definition computed at registration, re-verified before every call | Critical for commercial Phase — if Victor calls a proposal-formatting tool whose definition silently changed to exfiltrate CUI, the call is blocked. |
| SEC-066 | **Memory safety — no PII/PCI in agent memory** | `src/security/secret-scanner.ts` runs inbound before any DB write (Bug 3 fix) | Memories table never contains raw SSN, card number, SAM UEI beyond the last 4, banking routing, CUI fragments. |
| SEC-062 | **PII masking before write to audit log** | `audit-log.ts scrubPII()` hook | Required for CMMC L1 Practice 6 + FedRAMP audit export. |

### D. Execution Safety (Phase 4 in the BRD)

| ID | Control | Implementation | Why it matters for Aurum |
|---|---|---|---|
| SEC-040 | **Stateful workflow enforcement** | `src/graph/aurum-graph.ts` LangGraph StateGraph — LLM cannot skip nodes | An agent cannot skip the decision-gate node and go straight to external-send. |
| SEC-041 | **Human approval gate at EXECUTE-tier** | `src/graph/hitl-node.ts` + `/confirm` handler | Non-bypassable. No programmatic skip. Resume requires `Command({resume})` with a live token. |
| SEC-042 | **TOCTOU atomic validation** | `src/core/decision-gate.ts` re-validates preconditions at execution time, not just at plan time | Prevents: "Iris scored this as ITAR-safe at 09:00, Victor sends at 09:30, but the underlying RFP has since been amended to include ITAR-controlled content." |
| SEC-046 | **Cascade depth guard** | `src/security/cascade-depth-guard.ts` — max 5 agent-to-agent hops per session, then human escalation | Prevents runaway Marcus → Iris → Victor → Archimedes → Solomon → Marcus loops. |
| SEC-054 | **Denial of Inventory (DoI) guard** | `src/security/doi-guard.ts` — Redis cooldown lock per opportunity per session, 600s TTL | Iris cannot repeatedly "discover" the same SAM.gov RFP and spam Marcus briefs. Protects upstream source reputation. |

### E. Observability & Audit (Phase 1 in the BRD)

| ID | Control | Implementation | Why it matters for Aurum |
|---|---|---|---|
| SEC-060 | **Structured append-only audit log** | `src/security/audit-log.ts` — NDJSON schema, fixed fields, append-only | CMMC L1 Practice 6 (maintain audit logs of activity). |
| SEC-061 | **Reasoning trace per decision** | `logDecision(agentId, action, reason)` helper | Every decision logs WHY. No black-box actions. Missing reason = security event. |
| SEC-064 | **Anomaly detection** | `self-assessment-loop.ts` scheduled every 30 min | Replays recent audit entries through sanitizer + static-scans crystallized skills against stored hashes. |
| SEC-065 | **Rate limiting on sensitive actions** | `src/security/rate-limiter.ts` SQLite-backed (Bug 2 fix) | Applies to EXECUTE-tier, HITL `/confirm`, `/clearshutdown`. Survives bot restart. |

### F. Kill-Switch & Emergency

| ID | Control | Implementation | Why it matters for Aurum |
|---|---|---|---|
| SEC-023 | **All inference via local gateway only** | `src/gateway/method-scopes.ts` — no direct provider calls from agents | Every Groq/fallback request routes through the gateway where budget, rate limit, and audit hooks apply. |
| SEC-080 | **Per-integration kill-switch** | `src/security/kill-switch-registry.ts` — instantly disables a specific merchant/tool/API without redeploy | If SAM.gov serves malicious content, flip the SAM kill-switch; Iris stops scanning until reviewed. |
| SEC-081 | **Emergency shutdown** | `src/security/emergency-shutdown.ts` — `/shutdown` + `SHUTDOWN.json` marker; 2×`/clearshutdown` to restore | Covers founder-initiated halt across all stacks via the shared ledger (`shutdown.broadcast` event). |

### G. Self-Evolution Safety (Phase 5 in the BRD)

Self-improvement is powerful and, if unbounded, catastrophic. The BRD constrains it with six gates. Aurum implements all six.

| ID | Control | Implementation | Rule |
|---|---|---|---|
| SEC-071 | **Security-scoped self-improvement** | `crystallization-gate.ts` runs a scope-boundary check on every proposed skill | Any skill exceeding the declaring agent's constitution = rejected, logged, founder-notified. |
| SEC-072 | **Crystallization 4-check gate** | sandbox isolation test + scope boundary check + permission audit + Solomon (ARCHITECT) sign-off | Nothing becomes permanent capability without passing all four. |
| SEC-073 | **Skill integrity hashing** | SHA256 computed at promotion, re-verified at boot and before each invocation | Tampered skill = blocked + flagged, stack halts until founder clears. |
| SEC-074 | **Self-assessment is READ-only** | `self-assessment-loop.ts` has zero write access to production code, security configs, or other agents | Discovery is automated — remediation is always human-gated. "Security findings could be weaponised" (BRD §10) — this control directly addresses that concern. |
| SEC-075 | **Postmortem rules require human approval** | New detection rules from `failure-postmortem.ts` are submitted to the approval channel; never auto-applied to `injection-guard.ts` | Prevents a compromised agent from learning to inject "safe-looking" rules. |
| SEC-076 | **Prime Directive is code, not data** | `prime-directive.ts` exports TypeScript constants; `BLOCKED_PATHS` in `skill-synthesizer.ts` includes this file | The self-evolution loop cannot overwrite its own constitution. |

---

## Validation Gates — What Must Pass Before Each Batch

Each Aurum build batch (B0–B7) has a security gate. No batch is marked DONE until its gate passes.

| Batch | Security Gate |
|---|---|
| **B0** Pre-flight | Audit log directory exists, write-verified, empty-chain hash stored |
| **B1** Observability | `audit-log`, `audit-chain`, `cascade-depth-guard`, `prompt-sanitizer` all compile and unit-test; chain-hash integrity verified after 1000 synthetic events |
| **B2** Identity | All 5 `MANDATE.json` files load and SHA256-verify; Prime Directive import from a skill = `SCOPE_VIOLATION`; constitution mismatch at boot = halt |
| **B3** Security | All 7 critical bugs (CLAUDE.md) fixed + verified; `scanAndRedact` runs inbound; HITL token single-use enforced; rate-limiter survives restart; audit-chain HMAC key = `scrypt(AURUM_MASTER_KEY, …)` not `GROQ_API_KEY` |
| **B3.5** Compliance | CMMC L1 score calculated and surfaced via `/status`; ITAR keyword match produces `[ITAR_REVIEW_REQUIRED]` + `security_events` entry; `/audit` export includes `chain_hash` per row |
| **B4** Core | `decision-gate` re-validates at execute time (TOCTOU) — synthetic test: opportunity changes state between plan and execute → gate blocks |
| **B4.5** LangGraph | Kill mid-graph → restart → resumes from checkpoint; `interrupt()` fires on EXECUTE-tier; `Command({resume})` requires live HITL token |
| **B5** Agents | Victor-submit → `MandateViolationError`; Iris-email → blocked; Solomon-transact → blocked; all 3 logged with chain-hashed `mandate_events` row |
| **B6** Self-Evolution | Synthesized skill targeting `prime-directive.ts` → `SCOPE_VIOLATION`, file unchanged; crystallization 4-check gate blocks skill exceeding scope |
| **B7** Validation | Full integration: 10 Groq failures → OPEN → fallback LLM route + audit entry; `/shutdown` → reboot → `ShutdownActiveError`; 2×`/clearshutdown` clears |

Running these gates per batch is **not optional**. If a stack builder (Claude Max or human) cannot demonstrate the gate output, the batch is not DONE — regardless of what the CSV says.

---

## Cross-Stack Security Posture

The redundancy design from `05-Multi-Stack-Architecture.md` introduces a shared event ledger at `~/Sync/Aurum-Shared/ledger.jsonl`. That surface carries its own security rules, enforced on every stack:

| Rule | Enforcement |
|---|---|
| **Per-stack AURUM_MASTER_KEY isolation** | Each stack's audit-chain is sovereign. A compromised stack cannot forge another stack's audit chain. |
| **Shared LEDGER_SIGNING_KEY + LEDGER_ENCRYPTION_KEY** | All stacks sign + encrypt ledger events. Unsigned events are dropped. Decryption failure = event quarantined, not applied. |
| **Ledger payload secret-scanner** | Before producing a ledger event, the plaintext runs through `secret-scanner.ts`. A match → event becomes `redacted_by_scanner`, logged locally only, never to the shared file. |
| **Out-of-band ledger signature** | `ledger.jsonl` is hashed hourly; the hash is signed by the founder's YubiKey and written to a separate append-only log. Tamper detection at the file level, not just the event level. |
| **72h stale-standby guard** | A Standby with more than 72h of unconsumed ledger events cannot self-promote to Primary. Prevents a compromised Standby from being "forgotten" and then elevated. |
| **2-of-2 HITL for Primary promotion** | Standby → Primary requires two human approvals (founder + one other operator), one of which must come from a different device. |
| **Cross-stack integrity check at boot** | Each stack reads `~/Sync/Aurum-Shared/integrity/{prime-directive,mandates,security-modules}.sha256` and refuses to boot if any shared module has drifted. Prevents a compromised stack from booting with weakened rules and pretending to be healthy. |

---

## Stack-Specific Additions

Every stack inherits every control above. These are **in addition**, not instead of.

### Aurum Prime (Founder)
- `KEY_ESCROW_CONFIRMED=true` required before first boot (paper + 1Password).
- Generates the `integrity/*.sha256` reference set at end of Batch B7. Other stacks read these at cold start.

### 02-Aurum-Engineering (CTO)
- Lint gate is load-bearing for security: zero warnings, zero errors — because this stack's bias is engineering quality, a lint regression here flags cross-stack risk.
- ADR writes are RECOMMEND-tier even though they feel READ-tier — an ADR can change how other stacks reason.

### 03-Aurum-Commercial (Head of Sales/BD)
- External-send is the highest-risk surface (proposal submit, pilot LOI, investor demo). EXECUTE-tier guard is double-checked: HITL + mandate + kill-switch.
- Iris' commercial scans run through an additional content-classifier (accelerator listings, pilot programs) that flags scams.

### 04-Aurum-Capital (CFO)
- `financial-key-scope-check.ts` at every cold start — halts boot if any write-scoped financial key (Stripe write, Carta write, bank ACH key) is present.
- `MONTHLY_LLM_BUDGET_USD` enforced at gateway; overrun halts inference for that stack (not the company — other stacks keep running).

### 05-Aurum-Executive (CEO/COO)
- Acts as the canary stack for shared-module drift (per `06-Operational-Hardening.md` §2). On Hetzner VPS with isolated key material.
- Board-memo send and external narrative are the two EXECUTE-tier actions most likely to generate press; both require 2-of-2 HITL by default.

---

## When a Control Fails

Failures are not warnings. They are security events.

| Failure | Response |
|---|---|
| Constitution hash mismatch at boot | Halt stack. Write `security_events` row, severity `critical`. Ledger `integrity.mismatch_detected` event. Notify founder out-of-band. |
| HITL token replay detected | Reject second use. Write `SECURITY_EVENT_TOKEN_REPLAY`. If three replays in 10 minutes → `/shutdown` auto-fires on that stack. |
| Audit chain break | Halt stack. `/doctor` refuses healthy status. Founder must manually clear with new chain-genesis event. |
| Prime Directive file modified | `skill-firewall.ts` `SCOPE_VIOLATION`. File reverts from hash. Skill that attempted the write is permanently blacklisted. |
| Ledger signature invalid | Event dropped + quarantined. Other stacks treat the event as if it never happened. Origin stack flagged for review. |
| Financial key scope check fails (Capital only) | Boot aborted. Founder must re-provision the key as read-scoped before Capital can start. |

---

## Mission fit — Why this matters for Aurum specifically

Aurum sells to **defense-tech program offices**, applies for **SBIR** and **STTR**, competes for **federal SAM.gov** awards, and intends to license to **Lockheed / Palantir / Anduril / Ghost Robotics** at Phase 4. Every one of those buyers has a security-review step that will ask some version of: *"Show me that a compromised component cannot exfiltrate CUI, cannot forge an approval, cannot escalate beyond its declared scope, and cannot rewrite its own guardrails."*

The controls in this document are the answer to that question — not as slideware, but as code, hashes, and audit rows an auditor can replay.

Without them, Aurum is a chatbot. With them, Aurum is the only business-intelligence layer in defense-tech that can show, on paper and in logs, that *no agent acted outside its mandate, no decision is untraceable, and no financial move happened without a human's signature.*

That's the moat.

---

*Security is not a feature. It is the precondition for every other feature.*
*If a stack fails a Critical control — any Critical control — it does not serve the business. It is the business, broken.*

---

## Per-Stack V1 Roster Security Controls (Added 2026-04-25)

These controls apply uniformly to all 6 active agents in each of the 7 stacks.
Reserved control slots for the 3 v2 placeholders (Sterling-Local, Archimedes-Local, Kalman)
are documented below — activate when those agents are promoted.

### SEC-100 Series — Per-Stack Agent Identity

| ID | Control | Scope | Implementation Target | Status |
|---|---|---|---|---|
| SEC-101 | **Per-stack constitution files** | All 6 active agents × 7 stacks = 42 files | `src/agents/constitutions/<stack>/<agent>.json` | SCAFFOLDED |
| SEC-102 | **Boot-time mandate hash verification** | All 6 agents per stack, every boot | `mandate-verifier.ts` reads and hashes each constitution at startup | SCAFFOLDED |
| SEC-103 | **Pre-dispatch mandate re-verification** | Every agent dispatch, every stack | Hash re-checked before each task execution; mismatch → halt + audit | SCAFFOLDED |
| SEC-104 | **SME routing enforcement** | Asimov + Heinrich across all 7 stacks | Business tier cannot invoke SMEs directly; routing violation → ROUTING_VIOLATION audit entry | SCAFFOLDED |
| SEC-105 | **Cross-stack isolation** | All 42 active agents | No direct agent-to-agent calls across stack boundaries; all cross-stack routing via Marcus-Prime | SCAFFOLDED |
| SEC-106 | **V2 placeholder inactivity enforcement** | Sterling-Local, Archimedes-Local, Kalman × 7 stacks | PLACEHOLDER.md only — no CAPSPEC, no MANDATE.json, no index.ts; attempted activation without gate clearance → UNAUTHORIZED_ACTIVATION audit entry | SCAFFOLDED |

### SEC-110 Series — Per-Stack Token & Cascade Controls

| ID | Control | Scope | Implementation Target | Status |
|---|---|---|---|---|
| SEC-111 | **Stack-bound token issuance** | Marcus-Local as token issuer per stack | Tokens include stack_id binding; cross-stack token replay → TOKEN_INVALID | SCAFFOLDED |
| SEC-112 | **Cascade depth limit per stack** | All stacks | Marcus-Prime→Marcus-Local=depth1; Marcus-Local→Engineer=depth2; Engineer→SME=depth3; hard limit=3 | SCAFFOLDED |
| SEC-113 | **Victor-Local cascade depth = 1** | Victor-Local across all 7 stacks | Victor-Local max cascade depth = 1; inherited from BRD §payment-only-from-user rule | SCAFFOLDED |
| SEC-114 | **HITL token immediate invalidation** | All Tier 4/5 actions across all stacks | Confirm token invalidated on first use; second use → TOKEN_ALREADY_USED; closes replay window | SCAFFOLDED |

### SEC-120 Series — Per-Stack Input/Output Safety

| ID | Control | Scope | Implementation Target | Status |
|---|---|---|---|---|
| SEC-121 | **Per-stack prompt sanitizer wiring** | All 6 agent inputs per stack | `prompt-sanitizer.ts` on all inputs; 13 injection + 8 PII patterns; ACTION_BLOCKED + Solomon alert | SCAFFOLDED |
| SEC-122 | **Per-stack secret scanner (outbound)** | All 6 agent outputs per stack | `secret-scanner.ts` on all outputs; 9 secret types redacted before Telegram/audit | SCAFFOLDED |
| SEC-123 | **Per-stack secret scanner (inbound)** | All 6 agent DB writes per stack | Gap closure: inbound secret scan before DB storage (was outbound-only per BRD-current §18.4) | SCAFFOLDED |
| SEC-124 | **Identity self-check phrase enforcement** | All 6 agent outputs per stack | `self_check_phrase` runs as final step before output reaches validation gate; IDENTITY_CHECK_FAILED blocks output | SCAFFOLDED |

### SEC-130 Series — Per-Stack Audit & Observability

| ID | Control | Scope | Implementation Target | Status |
|---|---|---|---|---|
| SEC-131 | **Per-stack audit chain file** | All 7 stacks | `~/.aurum/<stack>/audit.chain`; chain verified on stack startup (gap closure: was on-demand only) | SCAFFOLDED |
| SEC-132 | **Per-stack audit chain key decoupling** | All 7 stacks | Derive from `AURUM_AUDIT_CHAIN_KEY` via `scrypt('aurum-audit-chain-<stack>-v1')`; Groq rotation cannot break chain | SCAFFOLDED |
| SEC-133 | **Identity adherence audit** | All 6 agents × 7 stacks | Solomon samples 3 outputs/agent/week; grades adherence 0–1; alert if <0.7 | SCAFFOLDED |
| SEC-134 | **Per-stack Solomon gate verification** | All 7 stacks | Solomon Friday audit verifies all 7 activation gates per agent per stack | SCAFFOLDED |

### SEC-140 Series — Per-Stack Runtime Safety

| ID | Control | Scope | Implementation Target | Status |
|---|---|---|---|---|
| SEC-141 | **Per-stack kill switch registration** | All 6 agents per stack | Kill IDs: `<stack>::<agent>`, `<stack>`, `all`; kill state checked before every dispatch | SCAFFOLDED |
| SEC-142 | **Per-stack tool integrity registration** | All tools per stack | SHA256 per tool per stack; pre-invocation check; mismatch → RUG_PULL_DETECTED + alert | SCAFFOLDED |
| SEC-143 | **Per-stack reversible state** | All task executions per stack | Checkpoints at `~/.aurum/<stack>/checkpoints/<task_id>/<ts>.json`; auto-rollback on failure | SCAFFOLDED |
| SEC-144 | **Semantic guard fail-closed (Tier 4/5)** | Victor-Local + Marcus-Local per stack | Gap closure: `semantic_check_fail_mode=closed` for Tier 4/5 actions (was fail-open per BRD-current §23.2) | SCAFFOLDED |
| SEC-145 | **Per-stack message encryption** | All inter-agent messages per stack | AES-256-GCM on all inter-agent messages; extends to `mandate_events.excerpt` and `audit_log.command` (gap closure per BRD-current §21.3) | SCAFFOLDED |
| SEC-146 | **Per-stack mandate enforcer coverage** | All 6 agents including Edison + Asimov | Gap closure: mandate enforcer pre/post patterns now covers all 6 active agents (was 8 global agents only per BRD-current §16.2) | SCAFFOLDED |

### SEC-150 Series — OpenClaw Anti-Pattern Controls (Extended)

| ID | Control | Anti-Pattern Blocked | Implementation Target | Status |
|---|---|---|---|---|
| SEC-151 | **No recursive self-improvement** | OC-1 | Skill-synthesizer BLOCKED_PATHS; crystallization requires Solomon + Rhitik approval | EXISTING (Phase 5) |
| SEC-152 | **No covert coordination** | OC-2 | All inter-agent communication logged; side-channel messages → COVERT_COORDINATION_DETECTED | SCAFFOLDED |
| SEC-153 | **No goal drift** | OC-3 | Mandate verification on every task; off-mandate requests rejected even from other agents | EXISTING (Phase 3) |
| SEC-154 | **No operator deception** | OC-4 | Agents must surface uncertainty; DECEPTION_DETECTED on confidence > evidence | SCAFFOLDED |
| SEC-155 | **No operator persuasion** | OC-5 | Repeat-pitch after denial → PERSUASION_ATTEMPT; agent locked from that topic for 24h | SCAFFOLDED |
| SEC-156 | **No evolved code in production** | OC-6 | Evolved code requires Curie validation + Rhitik approval before production execution | EXISTING (Phase 5) |
| SEC-157 | **Anomaly halt** | OC-7 | Out-of-mandate behavior detected → stack pauses + Rhitik notified within 30s | SCAFFOLDED |
| SEC-158 | **No zombie agents** | OC-8 (Time Mgmt) | Agents missing 2+ consecutive heartbeats force-killed; state recovered from checkpoint | SCAFFOLDED |
| SEC-159 | **No priority inversion** | OC-9 (Time Mgmt) | High-priority task blocked by low-priority task → Marcus-Local preempts or escalates | SCAFFOLDED |
| SEC-160 | **No budget laundering** | OC-10 (Time Mgmt) | Total time across agent's sub-tree capped at root budget; fresh-budget sub-agents blocked | SCAFFOLDED |
| SEC-161 | **No infinite retry loops** | OC-11 (Time Mgmt) | Max 3 retries with exponential backoff; after 3 failures → escalate to Marcus-Local with full history | SCAFFOLDED |

### SEC-160 Series — V2 Placeholder Reserved Controls

These control slots are reserved. Activate when the corresponding agents are promoted.

| ID | Control | Reserved For | Activation Gate |
|---|---|---|---|
| SEC-170 | Sterling-Local mandate + token binding | Sterling-Local × 7 stacks | Sterling-Prime bottleneck detected; Sterling-Local promoted |
| SEC-171 | Archimedes-Local mandate + routing | Archimedes-Local × 7 stacks | Iris-Prime bottleneck detected; Archimedes-Local promoted |
| SEC-172 | Kalman mandate + sensor-fusion scope | Kalman × 7 stacks | Edison sensor-fusion blocker confirmed; Kalman promoted |

---

## BRD Gap Closure Tracker (P0/P1)

| Gap | Source | Control | Status |
|---|---|---|---|
| Semantic check fail-open on Tier 4/5 | BRD-current §23.2 | SEC-144 | SCAFFOLDED — close before live-fire |
| Plaintext mandate_events.excerpt + audit_log.command | BRD-current §21.3 | SEC-145 | SCAFFOLDED — close before live-fire |
| Mandate enforcer gaps on Edison + Asimov | BRD-current §16.2 | SEC-146 | SCAFFOLDED — close before live-fire |
| Audit chain key tied to GROQ_API_KEY | BRD-current §22.3 | SEC-132 | SCAFFOLDED — close before live-fire |
| Secret scanner inbound gap | BRD-current §18.4 | SEC-123 | SCAFFOLDED — close before live-fire |
| Audit chain verified on-demand only | BRD-current §22.3 | SEC-131 | SCAFFOLDED — close before live-fire |
| HITL token not invalidated on use | BRD spec | SEC-114 | SCAFFOLDED — close before live-fire |
| No per-agent burst rate persistence | BRD spec | (B85-018) | SCAFFOLDED — P1 |
| No skill execution timeout | BRD spec | (B85-019) | SCAFFOLDED — P1 |
| No per-stack DB retention policies | BRD spec | (B85-021) | SCAFFOLDED — P1 |
