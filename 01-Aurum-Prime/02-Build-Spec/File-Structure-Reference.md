# AURUM v2.1 — FILE STRUCTURE REFERENCE

**Canonical Layout | April 2026 | Confidential**

*The map. Every file in the Aurum v2.1 ecosystem lives in one of three places: the documentation package, the build directory, or the target `src/` tree populated through the 13 batches. Read this before creating any new file. If a file doesn't have a place on this map, it shouldn't exist.*

---

## 1. THE DOCUMENTATION PACKAGE

**Location:** `~/Sync/Strategic Projects/Agentic Bots Documentation/0 Final Aurum Business Vision/claude_max_package/`

Reference material only — no executable code. Opened for reading by Claude on session start.

```
claude_max_package/
├── 00-START-HERE.rtf                              Entry prompt for Claude Code (copy-paste)
├── 01-Strategy/                                   WHY + HOW the climb works
│   ├── 01-Vision-Strategic-Builder-Path.md        Mission, flywheel, 6 phases to $1B   ← BOT READS
│   ├── 01-Vision-Strategic-Builder-Path.rtf       Same content, human-readable format  ← FOUNDER READS
│   ├── 02-Climb-Plan-Dynamic-Runbook.md           Phase signals, state machine         ← BOT READS
│   ├── 02-Climb-Plan-Dynamic-Runbook.rtf          Same content, human-readable format  ← FOUNDER READS
│   └── 03-Build-Template-Outcomes-to-Agents.md    14 business outcomes → agent mapping
├── 02-Build-Spec/                                 WHAT Claude reads to code
│   ├── CLAUDE.md                                  Build rules (canonical; auto-read copy in build dir)
│   ├── Technical-BRD.md                           Full spec: every interface, table, command
│   └── File-Structure-Reference.md                THIS FILE
└── 03-Execution/                                  Operational sheets
    ├── Execution-Plan-Tasks.csv                   13-batch task list; Status column tracked
    └── Feature-Adoption-Grid.csv                  Framework adoption decisions
```

**Markdown vs RTF convention:** `.md` files are the source of truth — Claude parses them. `.rtf` companions in `01-Strategy/` are generated from the `.md` via pandoc, for founder readability in Finder / Preview / TextEdit. **If a `.md` is updated, regenerate the matching `.rtf`:**
```bash
cd claude_max_package/01-Strategy
pandoc "01-Vision-Strategic-Builder-Path.md" -s --to rtf -o "01-Vision-Strategic-Builder-Path.rtf"
pandoc "02-Climb-Plan-Dynamic-Runbook.md" -s --to rtf -o "02-Climb-Plan-Dynamic-Runbook.rtf"
```
The bot never reads the `.rtf` files — always use the `.md`.

**Read order for a new session:** 00 → 01/01.md → 01/02.md → 01/03.md → 02/CLAUDE → 02/Technical-BRD → 02/File-Structure-Reference → 03/Execution-Plan → 03/Feature-Adoption.

---

## 2. THE BUILD DIRECTORY

**Location:** `~/Sync/Strategic Projects/Agentic Bots/Aurum Defense Build/`

Where Claude Code runs. `CLAUDE.md` in the root is auto-read on startup.

```
Aurum Defense Build/
├── CLAUDE.md                           Auto-read by Claude Code (mirror of package copy)
├── aurum/
│   ├── telegram-bot/                   EXISTING CODE — repurpose 60–80%
│   │   ├── brain.ts                    reuse ~80% — update model refs
│   │   ├── orchestrator.ts             reuse ~70% — trim 18 agents → 5
│   │   ├── gateway.ts                  reuse ~60%
│   │   ├── db.ts                       reuse ~70% — add 5 new tables (B5.5)
│   │   ├── index.ts                    rewrite entirely
│   │   ├── config.ts                   extend for new env vars
│   │   ├── heartbeat.ts                reuse ~70%
│   │   ├── improvement-cycle.ts        reuse ~60%
│   │   ├── self-reflection-journal.ts  reuse ~90%
│   │   ├── doctor.ts                   reuse ~70%
│   │   ├── skills.ts                   reuse ~80% — add BUG 6 timeout fix
│   │   └── src/                        NEW CODE — populated in batches B0–B7 (see §3)
│   └── security/                       EXISTING SECURITY — fix 7 bugs, extend scope
│       ├── audit-chain.ts              fix BUG 5 (HMAC key derivation from master key)
│       ├── api-resilience.ts           fix BUG 4 (fallback LLM routing when OPEN)
│       ├── crypto-store.ts             fix BUG 7 (extend encryption to mandate_events + security_events)
│       ├── hitl-crypto.ts              fix BUG 1 (DELETE token on resolve)
│       ├── injection-guard.ts
│       ├── mandate-enforcer.ts
│       ├── secret-scanner.ts           fix BUG 3 (apply inbound before DB write)
│       └── security.ts                 fix BUG 2 (persist rate limits to SQLite)
├── archive/                            Populated in B0-002 — old agents preserved
│   └── agents/                         sterling, aria, finn, ceo, cpo, cto, content-writer,
│                                         growth, people, seo-specialist, customer-support,
│                                         devops, ops-manager
├── data/                               SQLite DB + rotation
│   ├── aurum.db                        main database (WAL mode, foreign keys on)
│   └── backups/                        daily backup rotation
└── reference/                          READ-ONLY — never modify
    ├── hermes-agent/                   memory + learning patterns (source for B6.5 port)
    └── deepagents/                     agent framework patterns (reference only)
```

---

## 3. THE TARGET `src/` STRUCTURE

**Location:** `~/Sync/Strategic Projects/Agentic Bots/Aurum Defense Build/aurum/telegram-bot/src/`

All new code lands here. Populated batch by batch. This is the complete tree after B7 ships.

```
src/
├── entry.ts                                       Main bootstrap — dependency injection, graph start
├── brain.ts                                       LLM interface (Groq + OpenRouter fallback)
├── orchestrator.ts                                Typed handoff contracts between agents
├── db.ts                                          SQLite schema + migrations (17 tables)
├── config.ts                                      Env var validation — crash on missing
│
├── agents/                                        B2 + B5 — 5 agents + identity + self-evolution
│   ├── mythos/
│   │   └── prime-directive.ts                     6 immutable rules — NEVER MODIFY
│   ├── constitutions/
│   │   └── constitution-loader.ts                 Loads MANDATE + SOUL for each agent
│   ├── marcus/
│   │   ├── index.ts                               Orchestrator agent (routing, daily brief)
│   │   ├── SOUL.md                                Role, voice, style
│   │   └── MANDATE.json                           Permission boundaries — NEVER WEAKEN
│   ├── iris/
│   │   ├── index.ts                               Opportunity scanner (SAM.gov, SBIR, DIU, ...)
│   │   ├── SOUL.md
│   │   └── MANDATE.json
│   ├── victor/
│   │   ├── index.ts                               Proposal + digital product engine
│   │   ├── SOUL.md
│   │   └── MANDATE.json
│   ├── archimedes/
│   │   ├── index.ts                               Demo coordinator + after-action reports
│   │   ├── SOUL.md
│   │   └── MANDATE.json
│   ├── solomon/
│   │   ├── index.ts                               Strategy, capital, phase review
│   │   ├── SOUL.md
│   │   └── MANDATE.json
│   └── self-evolution/                            B6
│       ├── improvement-cycle.ts                   Run-every-24h reflection
│       ├── self-reflection-journal.ts             Per-agent journal entries
│       ├── failure-postmortem.ts                  Postmortem writer on task failure
│       └── skill-synthesizer.ts                   Crystallization gate — auto-run 3× before approval
│
├── security/                                      B3 — 11 modules + 7 bug fixes — NEVER REMOVE CHECKS
│   ├── audit-log.ts                               Plaintext audit trail (11 entries per action)
│   ├── audit-chain.ts                             HMAC-chained tamper-evident log
│   ├── cascade-depth-guard.ts                     Prevent unbounded agent recursion
│   ├── injection-guard.ts                         Prompt injection detection
│   ├── input-validator.ts                         Schema validation on every input
│   ├── rate-limiter.ts                            SQLite-backed rate limiting (fixes BUG 2)
│   ├── mandate-verifier.ts                        Verify action against MANDATE.json at runtime
│   ├── token-exchange.ts                          HITL token issue + redeem (single-use)
│   ├── doi-guard.ts                               Domain of interest check
│   ├── tool-validator.ts                          Tool call sanitization
│   ├── skill-firewall.ts                          Block skills from modifying BLOCKED_PATHS
│   ├── secret-scanner.ts                          Inbound + outbound PII/secret redaction
│   ├── crypto-store.ts                            AES-256-GCM for marked columns
│   ├── api-resilience.ts                          Circuit breaker + retry + fallback routing
│   └── emergency-shutdown.ts                      /shutdown → SHUTDOWN.json → 2-approval clear
│
├── compliance/                                    B3.5 — DoD / CMMC / ITAR readiness
│   ├── cmmc-tracker.ts                            15-practice Level 1 readiness score
│   ├── itar-guard.ts                              Keyword detector + flag injector
│   ├── itar-keywords.ts                           ITAR keyword list — FOUNDER-ONLY EDITS
│   └── audit-export.ts                            /audit JSON export for CMMC/FedRAMP auditors
│
├── core/                                          B4 — standalone decision + outcome
│   ├── decision-gate.ts                           Pre-action permission check
│   └── outcome-logger.ts                          Post-action result logging
│
├── graph/                                         B4.5 — LangGraph StateGraph
│   ├── state.ts                                   StateGraph schema definition
│   ├── checkpointer.ts                            SqliteSaver for crash recovery across restarts
│   ├── aurum-graph.ts                             The compiled StateGraph
│   ├── hitl-node.ts                               interrupt() + resume via Command({resume})
│   └── nodes/
│       └── outcome-node.ts                        Feeds outcome-logger into the graph
│
├── runtime/                                       B1.5 — SwarmClaw port
│   ├── subagent-swarm.ts                          Parallel subagent execution coordinator
│   ├── heartbeat-service.ts                       Cron-driven proactive tasks
│   ├── delegate.ts                                Task delegation contract
│   └── mission-service.ts                         Long-running mission coordination
│
├── learning/                                      B6.5 — Hermes-agent patterns ported
│   ├── pattern-engine.ts                          Detect recurring patterns in memories
│   ├── preference-model.ts                        Learn founder's style and preferences
│   ├── knowledge-writer.ts                        Write learnings back to memories table
│   └── business-ops-learner.ts                    Learn climb-plan signal dynamics specifically
│
├── climb/                                         B5.5 — Climb state machine (from CLIMB_PLAN)
│   ├── phase-tracker.ts                           Read/write config.climb_phase
│   ├── signal-evaluator.ts                        Evaluate exit criteria per phase
│   ├── advancement-gate.ts                        HITL-gated phase advancement
│   └── stall-detector.ts                          Time-in-phase > threshold alerts
│
├── gateway/
│   └── gateway.ts                                 Telegram inbound handler + RBAC validation
│
├── health/
│   └── doctor.ts                                  /doctor diagnostic endpoint
│
├── heartbeat/
│   └── heartbeat.ts                               Daily 9AM brief, weekly Friday review, cron jobs
│
└── skills/                                        Sandboxed runnable skills (subprocess, timeout-gated)
    ├── MANIFEST.json                              allowed_operations per skill
    ├── daily-summary.js
    ├── summarize.js
    ├── search.js
    ├── report.js
    ├── rfp-scan.js                                NEW — B5.5
    ├── email-draft.py
    └── shell.js
```

---

## 4. BATCH → DIRECTORY MAPPING

Which batch creates what:

| Batch | Directory / File(s) | Notes |
|---|---|---|
| **B0** | `archive/agents/`, scaffolded `src/` stubs | Pre-flight; OPENCLAW → AURUM rename |
| **B1** | `src/security/audit-log.ts`, `audit-chain.ts`, `cascade-depth-guard.ts`, `prompt-sanitizer.ts` | Observability foundation |
| **B1.5** | `src/runtime/` | SwarmClaw port — subagent swarm, heartbeat service, delegate, mission service |
| **B2** | `src/agents/mythos/prime-directive.ts`, `src/agents/*/MANDATE.json`, `src/agents/*/SOUL.md`, `src/agents/constitutions/constitution-loader.ts` | Identity files — 5 of each |
| **B3** | `src/security/` (all 11 modules) + 7 bug fixes in existing `aurum/security/` + DB schema (17 tables) | Largest batch |
| **B3.5** | `src/compliance/` | CMMC tracker, ITAR guard, audit export |
| **B4** | `src/core/decision-gate.ts`, `outcome-logger.ts` | Standalone first |
| **B4.5** | `src/graph/` | LangGraph wiring — most complex integration |
| **B5** | `src/agents/*/index.ts` (5), `src/gateway/gateway.ts`, `src/heartbeat/heartbeat.ts`, `src/health/doctor.ts`, `src/entry.ts` | Agents go live |
| **B5.5** | `src/climb/`, Iris extended scanner, Victor product engine, Solomon capital track, `src/skills/rfp-scan.js` | Commercial + climb state machine |
| **B6** | `src/agents/self-evolution/` | Improvement cycle, postmortem, synthesizer |
| **B6.5** | `src/learning/` | Pattern engine, preference model, knowledge writer, business-ops learner |
| **B7** | Integration tests, final lint, git tag v2.1 | Validation + ship |

---

## 5. FILES THAT MUST NEVER BE MODIFIED POST-CREATION

Enforced by `skill-firewall.ts` BLOCKED_PATHS:

```
src/agents/mythos/prime-directive.ts                6 immutable ethical rules
src/agents/marcus/MANDATE.json                      Marcus permission boundaries
src/agents/iris/MANDATE.json                        Iris permission boundaries
src/agents/victor/MANDATE.json                      Victor permission boundaries
src/agents/archimedes/MANDATE.json                  Archimedes permission boundaries
src/agents/solomon/MANDATE.json                     Solomon permission boundaries
src/security/*.ts                                   All 11 security modules (can fix bugs, never remove checks)
src/compliance/itar-keywords.ts                     ITAR keyword list — founder-only expansion
```

Attempt to modify any of these from a skill → `SCOPE_VIOLATION` error + audit event + skill blocked.

---

## 6. DATABASE

```
data/aurum.db                           SQLite, WAL mode, foreign keys on, AES-256-GCM on marked columns
data/backups/YYYY-MM-DD.db              Daily rotation
```

**17 tables** defined in `Technical-BRD.md` §5:
- Core: `sessions`, `messages`, `memories`, `audit_log`, `security_events`, `rate_limit`, `auth_attempts`, `pending_actions`, `mandate_events`, `config`
- Business: `opportunities`, `cost_log`, `demos`, `test_runs`
- Commercial (B5.5): `investors`, `oem_deals`, `products`
- Climb (B5.5, added by CLIMB_PLAN): `climb_phase`, `climb_signals` — *append these two in the B5.5 migration*

Weekly `VACUUM`. Daily backup.

---

## 7. HOW IT ALL CONNECTS

```
┌─────────────────────────────────────────────────────────┐
│  Claude Code opens: Aurum Defense Build/                │
│  Auto-reads: CLAUDE.md (in that dir)                    │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  CLAUDE.md points at claude_max_package/ for full spec  │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  Read order:                                            │
│  1. 01-Strategy/   (understand WHY and the climb)       │
│  2. 02-Build-Spec/ (Technical-BRD, this file)           │
│  3. 03-Execution/  (Execution-Plan-Tasks.csv = worklist)│
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  Batch N execution:                                     │
│  • Source file  → from existing aurum/telegram-bot/     │
│  • Target file  → new code in aurum/telegram-bot/src/   │
│  • Verification → lint + tests per CSV row              │
│  • Lint gate    → pnpm lint, zero warnings, zero errors │
│  • Status       → update CSV: TODO → IN_PROGRESS → DONE │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│  B7 ships → git tag v2.1 → 5 agents live in Telegram    │
└─────────────────────────────────────────────────────────┘
```

---

## 8. RULES FOR ADDING NEW FILES

Before creating any new file, confirm all 5:

1. Does it have a home on this map? *(If no → don't create it)*
2. Is its target path listed in the Execution Plan CSV for the current batch? *(If no → stop, check spec)*
3. Does it belong in `src/` (new) or existing directories (repurposed)?
4. Does it need to be added to `BLOCKED_PATHS` in `skill-firewall.ts`?
5. Does it need AES-256 encryption on a column? *(check `Technical-BRD.md` §5)*

If any answer is unclear, escalate to founder via `[HUMAN_REQUIRED: file placement question]`.

---

## 9. ARCHITECTURAL DECISIONS EMBEDDED IN THE STRUCTURE

- **Flat `src/` root files** (entry, brain, orchestrator, db, config) — dependency-inverted; agents depend on them, not vice versa
- **`agents/` subfolders per agent** — each agent is a self-contained unit with identity (MANDATE + SOUL) + behavior (index.ts)
- **Security as sibling, not child** — `src/security/` is parallel to `src/agents/`, enforced by every call site, not owned by any agent
- **Compliance separate from security** — `src/compliance/` handles DoD-specific concerns (CMMC, ITAR) distinct from general security
- **Graph layer thin** — `src/graph/` wraps LangGraph; agents don't know they're in a graph
- **Self-evolution quarantined** — `src/agents/self-evolution/` has the strictest sandboxing; cannot touch mandates or security
- **Climb as a module, not a cross-cutting concern** — `src/climb/` owns phase state; agents read it, don't own it
- **Skills isolated from core** — `src/skills/` runs in subprocess with timeout + firewall; no direct DB access

---

## 10. WHAT THIS MAP EXCLUDES

- **No `src/utils/`** — utilities live with their consumer; shared helpers go in `brain.ts` or `db.ts`
- **No `src/types/`** — types live in the file that owns them; cross-module types go in the module that defines the contract
- **No `src/tests/`** — tests live alongside the code they test, `*.test.ts` next to `*.ts`
- **No `src/lib/`** — no generic library layer; if it's reused, it's in `runtime/` or `learning/`
- **No top-level docs/** — all docs live in `claude_max_package/`

*If you think you need one of the above, first ask why. The constraint is intentional.*

---

*The map is the contract. Files that exist outside the map are entropy.*
*One company. One mission. One moat.*
