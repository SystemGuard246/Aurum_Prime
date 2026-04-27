# Aurum v2.1 — Claude Max Build Instructions

You are building **Aurum**: a 5-agent autonomous intelligence system for a defense-tech startup. It coordinates mixed-fleet drone + ground vehicle operations in GPS-denied environments. Designed to generate revenue at every stage — from $30 digital products today to $1B+ OEM licensing at scale.

Read this file completely before writing a single line of code.

---

## The Mission (Never Lose Sight of This)

Aurum is not a chatbot. It is an autonomous business intelligence layer that climbs a revenue ladder:

| Stage | Product | Customer | Revenue |
|---|---|---|---|
| **0** | Digital products — playbooks, capability statements, whitepapers | Procurement officers, consultants, accelerators | $30–$500 |
| **1** | Commercial pilots — demo packages, after-action report tooling | Emergency response agencies (fire, SAR, FEMA) | $2K–$10K |
| **2** | SBIR/STTR + state contracts | DHS, FEMA, state emergency management | $50K–$200K |
| **3** | Federal DoD/Army/Air Force contracts via SAM.gov | Program offices | $300K–$2M |
| **4** | OEM licensing + platform SDK | Lockheed, Palantir, Anduril, Ghost Robotics | $5M–$1B+ |

Every agent decision maps to this ladder. Iris knows which stage an opportunity belongs to. Victor knows which template to use. Solomon tracks where we are and what the next rung requires.

---

## The 5 Agents — Full Mandates

### Marcus — Orchestrator
| Can | Cannot |
|---|---|
| Route all messages to the right agent | Act directly on any business outcome |
| Send daily briefing to founder at 9AM | Make financial or legal decisions |
| Track open tasks across all agents | Submit, send, sign, or transact |
| Escalate ambiguity via HITL interrupt node | Execute irreversible actions without HITL token |

### Iris — Opportunity Scanner
| Can | Cannot |
|---|---|
| Scan SAM.gov every 6h via SAM_GOV_API_KEY | Submit, email, contact, post to external systems |
| Scan SBIR.gov, grants.gov, USASpending.gov | Transact, sign, modify external records |
| Score all opportunities 0–100 (gov + commercial) | Store results before secret/PII redaction |
| Alert Marcus when score > 60 | |
| Flag ITAR-sensitive RFPs with [ITAR_REVIEW_REQUIRED] | |
| Tag each opportunity with `revenue_stage` (which ladder rung) | |
| Scan startup accelerator and pilot program listings | |
| Scan Congress.gov + HASC/SASC markup feeds + CSIS/RUSI/CNAS/WoTR RSS (Phase 1+) — legislative + procurement intel | |
| Track Programs of Record (Replicator, CCA, RCV, FTUAS) acquisition strategy (Phase 2+) | |
| Cross-reference USASpending.gov + DoD contract announcement feed (daily ~5PM ET) for competitor awards | |
| Tag AUKUS Pillar 2, NATO STANAG, active-conflict customer signals (Phase 4+) | |

### Victor — Proposal + Product Engine
| Can | Cannot |
|---|---|
| Draft government proposals (SF-33, SF-1449 structure) | Submit, send, email, sign anything |
| Draft commercial proposals and pilot agreements | Approve scope, transact |
| Generate digital products: playbooks, capability statements, whitepapers, one-pagers | Guarantee timelines or pricing |
| Draft OEM partnership inquiry letters | Remove ITAR or CMMC compliance flags |
| Add [HUMAN_REQUIRED: reason] wherever founder input is needed | |
| Flag ITAR-sensitive content with [ITAR_REVIEW_REQUIRED] | |
| Add [CMMC_RISK: level] when proposal involves CUI | |
| Version every draft in SQLite `products` table | |
| Draft prime teaming NDAs/LOIs/TAs (LM, NG, RTX, Anduril, GA-ASI, Kratos, Textron, GDLS, Boeing) with [HUMAN_REQUIRED: prime_counterparty_legal] from Phase 3+ | |
| Draft FMS contract annexes + ITAR/DDTC export-license applications (HITL 2-of-2 required) from Phase 4+ | |
| Enforce `[DATA_RIGHTS_CLAUSE]` checkpoint on every contract — cannot finalize without a logged `data_rights_clauses` row | Finalize any contract without data-rights clause evidence |

### Archimedes — Demo Coordinator
| Can | Cannot |
|---|---|
| Schedule demos, log test runs, produce after-action reports | Commit timelines, sign agreements, transact |
| Track swarm size, GPS availability, latency, recovery time per run | Approve scope changes without HITL |
| Generate structured demo packages for sales use | |
| Alert when demo metrics fall below thresholds | |
| Feed outcomes to outcome-logger for self-improvement loop | |

### Solomon — Strategy + Capital
| Can | Cannot |
|---|---|
| Monthly P&L, burn rate, runway analysis | Transact, execute, submit, guarantee |
| OKR tracking per quarter | Give legal, financial, or medical advice |
| Investor pipeline: stage, last contact, ask size | Make investment decisions, move money |
| Cap table scenario modeling (dilution, SAFE notes) | |
| OEM/licensing deal tracker: lead → NDA → LOI → signed | |
| Revenue stage report: current rung + what's needed to climb | |
| Competitive intelligence synthesis (from Iris data + founder notes) | |
| Draft board updates and investor memos (HITL required before send) | |
| CMMC Level 1 readiness score (which of 15 practices are implemented) | |
| Approve new AI skills via crystallization gate | |
| Clearance lifecycle tracker (FCL, personnel SECRET/TS, DD254, DCSA liaison state) from Phase 2+ | |
| Prime teaming pipeline (inquiry → NDA → LOI → agreement → subcontract → licensing) from Phase 3+ | |
| FMS / sustainment / AUKUS pipeline reporting (country, program, stage, value, active-conflict flag) from Phase 4+ | |
| Friday 09:00 flywheel weekly audit — scores the 6-step moat loop, names the weakest step, recommends one move (all phases) | |
| Data-rights clause audit — Critical alert if any contract closes without a logged `data_rights_clauses` row with `rights_retained = true` | |
| Legislative digest (NDAA, markups, think-tank watch) from Phase 3+ | |
| Sign crystallized skills for fleet-wide adoption (HITL 2-of-2; Prime stack only) — produces `skills.prime_approved` ledger event | Propagate unsigned skills, or sign skills touching `BLOCKED_PATHS` |

---

## Where Things Live

```
Aurum Defense Build/
├── CLAUDE.md                          ← YOU ARE HERE
├── aurum/
│   ├── telegram-bot/                  ← EXISTING CODE (repurpose this)
│   │   ├── brain.ts                   ← reuse ~80%
│   │   ├── orchestrator.ts            ← reuse ~70% (trim 18 agents → 5)
│   │   ├── gateway.ts                 ← reuse ~60%
│   │   ├── db.ts                      ← reuse ~70% (add new tables)
│   │   ├── index.ts                   ← rewrite
│   │   ├── config.ts                  ← extend
│   │   ├── heartbeat.ts               ← reuse ~70%
│   │   ├── improvement-cycle.ts       ← reuse ~60%
│   │   ├── self-reflection-journal.ts ← reuse ~90%
│   │   ├── doctor.ts                  ← reuse ~70%
│   │   ├── skills.ts                  ← reuse ~80%
│   │   └── src/                       ← ALL NEW CODE GOES HERE
│   └── security/                      ← EXISTING SECURITY MODULES (repurpose)
│       ├── audit-chain.ts, api-resilience.ts, crypto-store.ts
│       ├── hitl-crypto.ts, injection-guard.ts
│       ├── mandate-enforcer.ts, secret-scanner.ts, security.ts
└── reference/                         ← READ-ONLY reference repos
    ├── hermes-agent/                  ← memory + learning patterns
    └── deepagents/                    ← agent framework patterns
```

**All new code goes into `aurum/telegram-bot/src/`.**
**Never modify files outside `aurum/telegram-bot/` except to read them.**

---

## Execution Plan

The authoritative task list is at:
```
~/Sync/Strategic Projects/Agentic Bots Documentation/0 Final Aurum Business Vision/claude_max_package/03-Execution/Execution-Plan-Tasks.csv
```

Update `Status`: `TODO → IN_PROGRESS → DONE`

**Batch order:**
```
B0    Pre-flight      Archive old agents, scaffold src/, install LangGraph, rename OPENCLAW→AURUM
B1    Observability   audit-log, audit-chain, cascade-depth-guard, prompt-sanitizer
B2    Identity        prime-directive, 5× MANDATE.json, 5× SOUL.md, constitution-loader
B3    Security        11 security modules + 7 critical bug fixes + 14-table DB schema
B3.5  Compliance      CMMC Level 1 tracker, ITAR flag detector, RBAC tiers, audit export  ← NEW
B4    Core            decision-gate, outcome-logger (standalone)
B4.5  LangGraph       StateGraph, SQLite checkpointer, HITL interrupt node, graph compile
B5    Agents          All 5 agent index.ts + gateway + heartbeat + doctor + entry.ts
B5.5  Commercial      Iris commercial scanner, Victor product engine, Solomon capital track  ← NEW
B5.6  Defense+Moat    Clearance/Prime-teaming/FMS/Intel/Flywheel tables + scanners + Victor data-rights guard + Friday flywheel audit + 5 new cmds  ← NEW
B6    Self-Evolution  improvement-cycle, failure-postmortem, skill-synthesizer
B6.6  Fleet-Adopt     Cross-stack skill propagation: `skills.*` ledger family + Prime-signed adoption + rollback  ← NEW
B7    Validation      Integration tests, final lint, git tag v2.1
```

---

## Model Rules

| Action_Type | Model |
|---|---|
| PLAN | **claude-opus-4-7** — architecture and design only |
| CODE | **claude-sonnet-4-6** — all implementation |
| TEST | **claude-sonnet-4-6** |
| LINT | **claude-sonnet-4-6** |
| GIT | **claude-sonnet-4-6** |
| ARCHIVE / CONFIG | **claude-sonnet-4-6** |

---

## LINT GATES — Non-Negotiable

```bash
cd aurum/telegram-bot && pnpm lint
```
**Zero warnings. Zero errors. No exceptions.** Do not start next batch until gate passes.

---

## Runtime Rules (Bun, Not Node)

```bash
bun <file>           # not node or ts-node
bun test             # not jest or vitest
bun install          # not npm install
bun:sqlite           # not better-sqlite3
```
Bun loads `.env` automatically. Never import `dotenv`.

---

## The 7 Critical Security Bugs — Fix All in Batch 3

**BUG 1 — HITL Token Replay** (`aurum/security/hitl-crypto.ts`)
Token not deleted after use. Fix: `DELETE` from `pending_actions` immediately on `resolveConfirmation()`.

**BUG 2 — Burst Limit Resets on Restart** (`telegram-bot/security.ts`)
In-memory `Map` clears on restart. Fix: move to SQLite `rate_limit` table.

**BUG 3 — Secrets Stored Before Redaction** (`aurum/security/secret-scanner.ts`)
`scanAndRedact()` only on outbound. Fix: apply inbound before any DB write.

**BUG 4 — Circuit Breaker OPEN = Total Outage** (`aurum/security/api-resilience.ts`)
No fallback when OPEN. Fix: route to `FALLBACK_LLM_ENDPOINT` + `FALLBACK_LLM_KEY`.

**BUG 5 — Audit Chain Key is Wrong** (`aurum/security/audit-chain.ts`)
HMAC key was `GROQ_API_KEY`. Fix: `scrypt(AURUM_MASTER_KEY, 'aurum-audit-chain-v1', 32)`.
**Migration required:** existing `audit_log` rows were chained with the old key. The B3 fix must NOT silently re-hash them (that would fake provenance). Instead: mark the final old-key row as `chain_closed:true`, insert a `chain_rotation` event at the join, and begin a fresh chain with the new key. CMMC auditors get both chains with a documented rotation point.

**BUG 6 — Skills Have No Timeout** (`telegram-bot/skills.ts`)
Subprocess can run forever. Fix: 30s hard timeout via `AbortController`, log `SKILL_TIMEOUT`.

**BUG 7 — Encryption Scope Too Narrow** (`aurum/security/crypto-store.ts`)
Only `messages` and `memories` encrypted. Fix: also encrypt `mandate_events.excerpt` and `security_events.detail`. Change env: `SAGE_ENCRYPTION_KEY` → `ENCRYPTION_KEY`.

---

## Compliance Requirements — Batch 3.5

### CMMC Level 1 (15 Practices)
These practices are required for any DoD contract. Track in `config` table. Solomon reports the score.
1. Limit system access to authorized users
2. Limit access to approved transaction types
3. Verify users before granting access
4. Sanitize or destroy CUI before disposal
5. Escort visitors and monitor activity
6. Maintain audit logs of activity
7. Review audit logs regularly
8. Identify system users uniquely
9. Authenticate users, processes, and devices
10. Use encrypted communications (TLS)
11. Monitor communications at boundaries
12. Perform periodic scans for malicious code
13. Update malicious code protection mechanisms
14. Perform ad hoc scans when triggered
15. Identify, report, and correct system flaws promptly

`/status` shows current CMMC score (e.g. `CMMC Level 1: 11/15 practices implemented`).

### ITAR Flag Detector
Iris and Victor must detect ITAR-sensitive content from a keyword list stored in `config`:
- Keywords: `export control`, `ITAR`, `EAR`, `munitions`, `dual-use`, `controlled technology`, `USML`
- Match → prepend `[ITAR_REVIEW_REQUIRED]` to the output
- Log `ITAR_FLAG` event to `security_events` with severity `warn`
- Never remove this flag automatically — only founder can clear it

### CUI Handling
Victor must detect Controlled Unclassified Information markers:
- Add `[CMMC_RISK: level]` to affected proposal sections
- CUI sections must not be transmitted via Telegram without HITL gate

### Role-Based Access Control (RBAC)
| Role | Source | Permissions |
|---|---|---|
| **owner** | `TELEGRAM_OWNER_CHAT_ID` | All commands including `/clearshutdown` |
| **admin** | `TELEGRAM_ADMIN_IDS` | `/doctor`, `/improver`, `/shutdown` |
| **operator** | `TELEGRAM_ALLOWED_IDS` | All user-facing commands |

Store roles in `config`. Validate on every gateway command.

### Compliance Audit Export
`/audit [days]` returns structured JSON exportable for CMMC/FedRAMP auditors.
Required fields per row: `timestamp, event_type, agent, action, result, severity, chain_hash`.

---

## Commercial Capabilities — Batch 5.5

### Iris — Extended Scanners
Additional sources beyond SAM.gov:
- **SBIR.gov** — Small Business Innovation Research grants
- **grants.gov** — federal grants filtered by tech + emergency response
- **USASpending.gov** — track existing awards to competitors (market intelligence)

Score and tag each: `opportunities.source` + `opportunities.revenue_stage` (which ladder rung).

### Victor — Digital Product Engine
Commands like "create a capability statement" or "write a swarm autonomy playbook" trigger:
- Load `PRODUCT_TEMPLATES` from `config`: `playbook`, `whitepaper`, `capability-statement`, `one-pager`, `pitch-deck-section`
- Generate structured Markdown with `[HUMAN_REQUIRED]` flags for any pricing or claims
- Store in `products` table with version + status fields

### Solomon — Capital + Commercial Track
New capabilities:
- `investorPipeline()` — list investors by stage: aware/interested/diligence/passed
- `oemDealTracker()` — track OEM leads through lead → NDA → LOI → signed
- `revenueStageReport()` — current ladder rung + what's needed to advance
- `burnRunway()` — given monthly burn, projects runway date
- `boardUpdateDraft()` — structured board memo with P&L, pipeline, risks (HITL before send)

New tables added in B5.5 DB migration: `investors`, `oem_deals`, `products`.

---

## Defense Ops + Flywheel — Batch 5.6

This is the plumbing that turns the docs' defense-specific lanes (clearance, prime teaming, FMS, legislative intel) and the flywheel moat into executable code. Without B5.6, the docs describe a $1B path the agents can't actually run.

### Iris — Legislative + Procurement Intelligence (Phase 1+ activation)
Additional scanners beyond commercial + SBIR + SAM:
- **Congress.gov** via `CONGRESS_GOV_API_KEY` — NDAA text, HASC/SASC markup notices, floor activity touching defense autonomy, GPS-denied ops, drone procurement
- **Think-tank RSS** — CSIS, RUSI, CNAS, War on the Rocks — daily digest of analysis relevant to program strategy
- **DoD contract announcement feed** — daily ~5PM ET — competitor awards, ceilings, PoP
- **Program-of-Record acquisition strategy** — Replicator, CCA (Collaborative Combat Aircraft), RCV (Robotic Combat Vehicle), FTUAS, active DoD autonomy PoRs
- **USASpending.gov cross-reference** — map announced awards to competitor trajectories

Output: rows in `intel_signals` and `intel.*` ledger events.

### Victor — New PRODUCT_TEMPLATES
Adds to the `config.PRODUCT_TEMPLATES` list (all Phase-gated; see below):
- `prime-teaming-nda`, `prime-teaming-loi`, `prime-teaming-agreement`
- `fms-contract-annex`, `itar-license-application`, `aukus-pillar-2-position-paper`

Every template generation routes through `src/compliance/data-rights-guard.ts` — a new Critical module that refuses to let Victor mark any contract-class draft `final` until a `data_rights_clauses` row exists with `rights_retained = true`. Violation → `MandateViolationError` + Critical alert to Prime.

### Solomon — New Functions
- `clearanceLifecycle()` — FCL + personnel SECRET/TS + DD254 state from `clearances` table (Phase 2+)
- `primeTeamingPipeline()` — summary of `prime_teaming` by stage (Phase 3+)
- `fmsPipeline()` — `fms_opportunities` summary, AUKUS Pillar 2 callout, active-conflict flag (Phase 4+; HITL 2-of-2 on any `fms.contract_signed` or `fms.active_conflict_logged`)
- `legislativeDigest(days=7)` — synthesize `intel_signals` rows into 1-page strategic read (Phase 3+)
- `flywheelWeeklyAudit()` — **Friday 09:00 cron**, all phases. Scores the 6-step moat loop, names the weakest step, recommends one move. Two consecutive Friday misses → **Critical moat signal** to Prime.

### Ledger Event Families (added by B5.6)
```
clearance.*               — fso_appointed, fcl_stage_changed, personnel_secret_granted, personnel_ts_granted, dd254_logged
prime.*                   — teaming_inquiry, nda_signed, loi_signed, agreement_signed, subcontract_milestone, licensing_proposed
intel.*                   — congress_bill_flagged, markup_logged, thinktank_excerpt, competitor_award, por_strategy_note
fms.* / itar.* / aukus.* / stanag.* / export.*  — country_review, license_filed, pillar2_engagement, stanag_excerpt, active_conflict_flag
telemetry.*               — deployed_hour_logged, aar_logged
flywheel.*                — weekly_audit_logged, step_weakest_changed, one_move_recommended, prime_signature_logged
contract.data_rights_*    — clause_logged, rights_retained, rights_lost
narrative.*               — moat_update_drafted, moat_update_sent
dd254.logged
classified.sop_version_logged
```

**Never write `audit_log` / `security_events` to the ledger.** Everything else above is ledger-replayable.

### Phase-Gated Sections
```typescript
// src/gateway/phase-gated-sections.ts
export const PHASE_GATED_SECTIONS = {
  clearance_pipeline:      { activation_phase: 2 },
  prime_teaming_status:    { activation_phase: 3 },
  legislative_digest:      { activation_phase: 3 },
  fms_pipeline:            { activation_phase: 4 },
  aukus_engagement:        { activation_phase: 4 },
  flywheel_weekly_audit:   { activation_phase: 0, day_of_week: "friday" },
}
```
Gateway surfaces these sections / commands only when `config.climb_phase >= activation_phase`. Pre-activation they return *"Not yet activated — current phase N, activation phase M"*.

### New `src/` Modules (B5.6)
```
src/compliance/data-rights-guard.ts                 ← Critical — Victor cannot bypass
src/agents/iris/scanners/
  ├── congress.ts
  ├── thinktanks.ts
  ├── dod-announcements.ts
  └── por-strategy.ts
src/agents/solomon/
  ├── clearance-lifecycle.ts
  ├── prime-teaming-pipeline.ts
  ├── fms-pipeline.ts
  ├── legislative-digest.ts
  └── flywheel-weekly-audit.ts
src/gateway/phase-gated-sections.ts
```

---

## Fleet Skill Propagation — Batch 6.6

Closes the cross-stack adoption gap. Without B6.6, each stack's crystallized skills sit local — fleet only syncs at rsync-from-Prime time. B6.6 is the minimum plumbing to make autonomous adoption real without weakening the security floor.

### Trust Model
- Only **Prime stack** emits `skills.prime_approved` events (HMAC-signed with `AURUM_MASTER_KEY`-derived fleet key).
- Non-Prime stacks reject any `skills.*` event lacking a valid Prime signature. A compromised non-Prime stack cannot inject skills.

### Lifecycle
```
1. skill-synthesizer crystallizes locally → skills.proposed
2. Local 3× sandbox passes                 → skills.sandbox_passed
3. Prime Solomon + founder 2-of-2 HITL     → skills.prime_approved (signed)
4. Other stacks verify sig + install       → skills.adopted
5. Each stack runs 3× sandbox + enables    → skills.enabled
6. Observed failure on any stack           → skills.retraction_requested
7. Prime confirms + HITL                   → skills.retracted → fleet-wide disable
```

### New Module
`src/runtime/fleet-skill-propagator.ts` — producer (Prime only) + consumer (all stacks). Consumer enforces that installed skills' `MANIFEST.allowed_operations` never include paths in `BLOCKED_PATHS` (`prime-directive.ts`, `MANDATE.json`, `src/security/*.ts`, `src/compliance/itar-keywords.ts`).

### Ledger Event Family — `skills.*`
```
skills.proposed              — origin stack, skill_id, manifest hash
skills.sandbox_passed        — local sandbox clean
skills.prime_approved        — Prime only, HMAC-signed (REQUIRED for adoption)
skills.adopted               — per-stack, after sig verify
skills.enabled               — per-stack, after 3× sandbox
skills.retraction_requested  — any stack
skills.retracted             — Prime only, HMAC-signed (fleet-wide disable)
```

### Hard Constraints
- No adoption of skills touching `BLOCKED_PATHS` (even if Prime-signed — defense in depth).
- No adoption without Prime signature.
- Retraction is instant, unanimous, irrevocable per `skill_id` (re-proposal needs a new id).
- Preference models stay **stack-local** — operator bias is personal, do NOT propagate.
- Security modules remain in `BLOCKED_PATHS` for self-modification. CVE patches and dependency upgrades stay founder-initiated; B6.6 does not change that.

---

## Framework Adoptions

**LangGraph** — DIRECT CODE (Batch 4.5)
```bash
bun add @langchain/langgraph @langchain/core
```
- Replace custom task state machine with `StateGraph`
- `SqliteSaver` checkpointer for crash recovery across restarts
- HITL via `interrupt()` + `/confirm` fires `Command({resume: payload})`
- Marcus routing = conditional edges in the graph

**CrewAI pattern** — CONCEPTUAL (Batch 5)
- Typed handoff contracts in `orchestrator.ts`: `{ from_agent, to_agent, task, context, constraints }`
- Explicit role delegation, not keyword matching

**Hermes Agent pattern** — CONCEPTUAL (Batch 6)
- `skill-synthesizer.ts`: auto-run each new skill 3× before crystallization gate
- `brain.ts`: LLM compresses memories > 30 days via `heartbeatThink()`

**Open Interpreter pattern** — CONCEPTUAL (Batch 3)
- `MANIFEST.json`: `allowed_operations` per skill
- `skill-firewall.ts` enforces it — unauthorized op = blocked + audit event

**Do not implement:** AutoGen (reference only), NemoClaw (alpha), NeMo (deferred)

---

## Files That Must Never Be Modified

| File | Why |
|---|---|
| `src/agents/mythos/prime-directive.ts` | 6 immutable ethical rules |
| `src/agents/*/MANDATE.json` | Agent permission boundaries — never add permissions without founder approval |
| `src/security/*.ts` | Only modify to fix bugs or add security — never remove checks |
| `src/compliance/itar-keywords.ts` | ITAR keyword list — only founder can expand |

`skill-synthesizer.ts` `BLOCKED_PATHS` must include all four above.

---

## Target `src/` Structure

```
src/
├── entry.ts
├── brain.ts
├── orchestrator.ts
├── db.ts
├── config.ts
├── compliance/                        ← NEW (Batch 3.5)
│   ├── cmmc-tracker.ts
│   ├── itar-guard.ts
│   └── audit-export.ts
├── security/
│   ├── audit-log.ts          audit-chain.ts
│   ├── cascade-depth-guard.ts injection-guard.ts
│   ├── input-validator.ts    rate-limiter.ts
│   ├── mandate-verifier.ts   token-exchange.ts
│   ├── doi-guard.ts          tool-validator.ts
│   ├── skill-firewall.ts     secret-scanner.ts
│   ├── crypto-store.ts       api-resilience.ts
│   └── emergency-shutdown.ts
├── agents/
│   ├── mythos/prime-directive.ts          ← NEVER TOUCH
│   ├── constitutions/constitution-loader.ts
│   ├── marcus/{index.ts, SOUL.md, MANDATE.json}
│   ├── iris/{index.ts, SOUL.md, MANDATE.json}
│   ├── victor/{index.ts, SOUL.md, MANDATE.json}
│   ├── archimedes/{index.ts, SOUL.md, MANDATE.json}
│   ├── solomon/{index.ts, SOUL.md, MANDATE.json}
│   └── self-evolution/
│       ├── improvement-cycle.ts
│       ├── self-reflection-journal.ts
│       ├── failure-postmortem.ts
│       └── skill-synthesizer.ts
├── core/
│   ├── decision-gate.ts
│   └── outcome-logger.ts
├── graph/
│   ├── state.ts              checkpointer.ts
│   ├── aurum-graph.ts        hitl-node.ts
│   └── nodes/outcome-node.ts
├── gateway/gateway.ts
├── health/doctor.ts
├── heartbeat/heartbeat.ts
└── skills/
    ├── MANIFEST.json
    ├── daily-summary.js  summarize.js  search.js
    ├── report.js         rfp-scan.js   ← CREATE THIS
    ├── email-draft.py    shell.js
```

---

## Database Tables (26 total)

SQLite (`data/aurum.db`), WAL mode, foreign keys on, AES-256-GCM on marked columns.

```
sessions          chat_id, username, role, created_at, last_seen, message_count
messages          chat_id, role, content [encrypted], ts                     → prune 90d
memories          chat_id, fact [encrypted], tags, created_at, accessed_at
audit_log         agent, action, result, ts, chain_hash, severity, chat_id, category
security_events   chat_id, event_type, severity, detail [encrypted], ts, chain_hash → prune 90d
rate_limit        chat_id, ts
auth_attempts     chat_id, ts, blocked
pending_actions   id, chat_id, description, risk, payload, expires_at
mandate_events    agent, stage, reason, excerpt [encrypted], ts, chain_hash  → prune 90d
opportunities     iris_score, agency, rfp_id, value, status, discovered_at, deadline, source, revenue_stage
cost_log          agent, model, input_tokens, output_tokens, cost_usd, ts
config            key, value
demos             id, date, agency, location, contact, status
test_runs         demo_id, swarm_size, gps_available, latency_ms, failure_events, recovery_ms, ts
investors         id, name, firm, stage, last_contact, ask_usd, notes, ts    ← NEW B5.5
oem_deals         id, company, contact, stage, deal_value_usd, notes, ts     ← NEW B5.5
products          id, type, title, content [encrypted], version, status, ts  ← NEW B5.5
climb_phase       id, number, name, entered_at, exited_at, duration_months, stall_threshold_months  ← NEW B5.5
climb_signals     id, phase_id, signal_id, name, owner_agent, signal_type, met, met_at, evidence_ref, target_numeric, current_numeric  ← NEW B5.5
clearances        id, type (fcl|personnel_secret|personnel_ts|dd254), subject, stage, last_event_at, evidence_ref [encrypted], ts  ← NEW B5.6
prime_teaming     id, prime_name, stage (inquiry|nda|loi|agreement|subcontract|licensing), deal_value_usd, last_contact_at, notes [encrypted], ts  ← NEW B5.6
intel_signals     id, source, kind, summary [encrypted], impacted_opportunity_id, ts  ← NEW B5.6
fms_opportunities id, country, program, stage, value_usd, aukus_pillar_2, active_conflict, notes [encrypted], ts  ← NEW B5.6
data_rights_clauses id, contract_id, contract_type (pilot|sbir|ota|por|fms|prime_subcontract), clause_text [encrypted], rights_retained, evidence_ref, ts  ← NEW B5.6
flywheel_audits   id, week_ending, step_weakest (1-6), telemetry_hours_new, capability_delta_pct, contracts_new_with_rights, one_move_recommended, solomon_memo [encrypted], prime_signed_at, ts  ← NEW B5.6
fleet_skills      id, skill_id, manifest [encrypted], origin_stack, prime_signature, sandbox_runs_passed, adopted_at, retracted_at, ts  ← NEW B6.6
```

Weekly `VACUUM`. Daily backup to `data/backups/`.

### Backup Verification (daily heartbeat)
Every daily backup job ends with a restore-smoke-test: open the backup in a temp path, `SELECT COUNT(*) FROM audit_log` — if it fails, page owner. Silent backup corruption is the silent killer.

### Key Escrow (required before first boot)
`AURUM_MASTER_KEY` and `ENCRYPTION_KEY` must be escrowed before the bot handles real data:
1. Print both keys on paper
2. Store one copy in a safe deposit box
3. Store second copy in 1Password Emergency Kit PDF (encrypted with founder's master password)
4. Never check either into git; `/doctor` confirms both env vars present on boot
Losing either key = all encrypted columns permanently unrecoverable. No recovery path exists.

---

## Required Environment Variables

```
TELEGRAM_BOT_TOKEN=        # required
TELEGRAM_ALLOWED_IDS=      # required, comma-separated
TELEGRAM_ADMIN_IDS=        # optional, defaults to ALLOWED_IDS
TELEGRAM_OWNER_CHAT_ID=    # required — Marcus briefings + heartbeat
GROQ_API_KEY=              # required — llama-3.3-70b-versatile
AURUM_MASTER_KEY=          # required — 64 hex chars (32 bytes)
ENCRYPTION_KEY=            # required — AES-256-GCM
SAM_GOV_API_KEY=           # required — Iris scans SAM.gov every 6h
CONGRESS_GOV_API_KEY=      # optional — Iris legislative intel (NDAA markup, HASC/SASC) — Phase 1+ activation
FALLBACK_LLM_ENDPOINT=     # optional — OpenRouter URL
FALLBACK_LLM_KEY=          # optional
DISK_ALERT_THRESHOLD=      # optional — default 85
MONTHLY_LLM_BUDGET_USD=    # optional — default 300 (realistic for 5 agents + heartbeat)
KEY_ESCROW_CONFIRMED=      # required — set to "true" only after founder has escrowed both keys (see DB section)
```

Crash immediately with all missing vars listed if any required var is absent. Additionally, refuse to boot if `KEY_ESCROW_CONFIRMED != "true"` — this prevents starting the bot before the master key is safely escrowed.

---

## 26 Telegram Commands

```
Natural language         → Marcus routes automatically
/start                   → Welcome + AI disclosure + current climb phase
/help                    → Command reference
/status                  → Open tasks + circuit breaker state + CMMC score + climb phase summary
/confirm <id>            → Approve HITL action (fires LangGraph Command({resume}))
/cancel <id>             → Cancel pending action
/memory                  → List memories (paginated)
/forget                  → Clear session memories
/journal [hours]         → Improvement cycle log
/audit [days]            → Security audit + ITAR events + exportable JSON
/costs                   → Monthly Groq spend + per-agent breakdown
/version                 → git rev-parse HEAD

/climb                   → Current phase, signals met/unmet, time in phase, top 3 actions
/climb mark <signal_id>  → Mark a qualitative signal met, with optional evidence note
/climb tactic <note>     → Log a within-wedge tactic change (pivots-out blocked)
/climb advance           → HITL request to advance phase (Solomon drafts memo first)

/flywheel                → Solomon flywheel weekly audit (weakest step, one-move recommendation)  ← NEW B5.6
/clearance               → Clearance lifecycle (FCL, SECRET/TS, DD254) [Phase 2+]                  ← NEW B5.6
/primeteam               → Prime teaming pipeline (LM/NG/RTX/Anduril/etc.) [Phase 3+]             ← NEW B5.6
/fms                     → FMS + AUKUS Pillar 2 + active-conflict pipeline [Phase 4+]             ← NEW B5.6
/intel [days]            → Legislative + procurement intel digest [Phase 3+]                       ← NEW B5.6

/doctor                  → [admin] Health check + backup verification + escrow confirmation
/improver                → [admin] Trigger improvement cycle
/config allow <id>       → [admin] Add a Telegram user ID to ALLOWED_IDS without restart
/config revoke <id>      → [admin] Remove a Telegram user ID
/shutdown                → [admin] Emergency shutdown
/clearshutdown           → [admin] Submit one of 2 approvals to clear shutdown
```

---

## Git Rules

```bash
git add -u                              # never git add . (could catch secrets)
git commit -m "feat: [desc] [B{N}]"    # after each major batch
# NEVER git push unless founder says to
```

---

## Done When All These Pass

- [ ] `pnpm lint` — zero warnings, zero errors
- [ ] Cold start under 5s, logs `[aurum] @BotName | 5 agents | ready`
- [ ] Single action → 11 entries in `audit_log`
- [ ] Victor submit → `MandateViolationError`. Iris email → blocked. Solomon transact → blocked.
- [ ] HITL token used twice → second use returns null
- [ ] 10 Groq failures → OPEN → routes to fallback LLM
- [ ] Kill mid-graph → restart → resumes from correct LangGraph checkpoint
- [ ] Skill targeting `prime-directive.ts` → `SCOPE_VIOLATION`, file unchanged
- [ ] `/shutdown` → SHUTDOWN.json → reboot → `ShutdownActiveError` → 2× `/clearshutdown` → clean
- [ ] 10 plain-text messages → all route to correct agent
- [ ] ITAR keyword in RFP → `[ITAR_REVIEW_REQUIRED]` flag + `security_events` entry
- [ ] `/audit` output includes `chain_hash` per row (exportable JSON)
- [ ] `/status` shows CMMC Level 1 score
- [ ] Victor `generateProduct('playbook')` → stored in `products` table
- [ ] Solomon `investorPipeline()` → returns data from `investors` table
- [ ] `/costs` returns per-agent monthly breakdown from `cost_log`
- [ ] `/climb` returns current phase + signals met/unmet from `climb_signals`
- [ ] `/climb mark` updates signal row with evidence_ref + writes audit entry
- [ ] `/climb advance` triggers Solomon memo + HITL interrupt; never auto-advances
- [ ] `/config allow` / `/config revoke` update ALLOWED_IDS at runtime, no restart required
- [ ] Daily backup job ends with restore smoke test; fails loudly if corrupt
- [ ] Boot blocks if `KEY_ESCROW_CONFIRMED != "true"`
- [ ] B3 audit-chain bug fix includes migration step for existing `audit_log` rows (re-hash with new key or mark legacy chain closed)
- [ ] **B5.6:** Iris scans Congress.gov + think-tank RSS → rows in `intel_signals` + `intel.*` ledger events
- [ ] **B5.6:** Victor contract draft without a logged `data_rights_clauses` row → `MandateViolationError`, Critical alert to Prime
- [ ] **B5.6:** `/flywheel` on a Friday produces Solomon audit draft; two consecutive Friday misses → Critical moat alert
- [ ] **B5.6:** `/clearance`, `/primeteam`, `/fms`, `/intel` surface correctly gated by `config.climb_phase`
- [ ] **B5.6:** Schema integrity check after migration confirms 25 tables total (19 + 6 new)
- [ ] **B5.6:** `flywheelWeeklyAudit()` produces `flywheel.weekly_audit_logged` ledger event every Friday (all stacks replay it)
- [ ] **B5.6:** Every `fms.contract_signed` and `fms.active_conflict_logged` requires HITL 2-of-2
- [ ] **B6.6:** Crystallized skill on any non-Prime stack → `skills.proposed`/`skills.sandbox_passed` only; adoption blocked until Prime signs
- [ ] **B6.6:** Prime 2-of-2 HITL on crystallized skill → `skills.prime_approved` (signed); other stacks verify, install, 3× sandbox, emit `skills.enabled`
- [ ] **B6.6:** Unsigned or tampered `skills.*` event → dropped + `SEC_VIOLATION` logged; no adoption
- [ ] **B6.6:** Skill referencing `BLOCKED_PATHS` in manifest → consumer refuses adoption even if Prime-signed
- [ ] **B6.6:** `skills.retracted` event → skill disabled fleet-wide within one sync cycle; re-proposal requires new skill_id
- [ ] **B6.6:** Schema integrity check confirms 26 tables total (25 + `fleet_skills`)

---

## If Stuck

All spec files live in `claude_max_package/`:

**01-Strategy/**
1. `01-Vision-Strategic-Builder-Path.md` — mission, flywheel, 6 phases to $1B
2. `02-Climb-Plan-Dynamic-Runbook.md` — phase-by-phase signals, state machine, weekly operating plan
3. `03-Build-Template-Outcomes-to-Agents.md` — 14 business outcomes → agent mapping

**02-Build-Spec/**
4. `Technical-BRD.md` — source of truth for every interface

**03-Execution/**
5. `Execution-Plan-Tasks.csv` — Notes column has critical context per task
6. `Feature-Adoption-Grid.csv` — framework integration decisions

7. Security + compliance modules: ask the founder. Do not guess.

Full path: `~/Sync/Strategic Projects/Agentic Bots Documentation/0 Final Aurum Business Vision/claude_max_package/`

---

*One company. One mission. One moat.*
*Phase 0 (study the lane) → Phase 5 ($1B ARR) — agents execute, founder decides.*
