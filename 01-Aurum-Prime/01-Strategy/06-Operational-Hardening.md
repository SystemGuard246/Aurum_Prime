# Operational Hardening — Curated to the Aurum $30 → $1B Mission

Aurum is the autonomous business-intelligence layer for a defense-tech startup coordinating mixed-fleet drone + ground vehicle operations in GPS-denied environments. It climbs from $30 digital products (Phase 0) to $1B+ OEM licensing (Phase 5). The multi-stack redundancy design means seven complete Aurum instances run in parallel, any one capable of carrying the business alone.

This document closes the six operational gaps that the redundancy design left open, each tied explicitly to the climb plan, the 7-stack architecture, and the compliance posture a defense-tech company must maintain to reach Phase 3+ contracts.

Gaps addressed:
1. **DR drill runbook** — because a Phase 3 DoD contract will not tolerate business-intelligence downtime
2. **Shared-module canary flow** — because a bad `prime-directive.ts` push would brick 7 stacks simultaneously at the worst possible moment (a live SBIR deadline)
3. **Ledger compaction strategy** — because Phase 4+ volume (hundreds of opportunities, daily demos, live OEM negotiations) makes unbounded JSONL untenable
4. **Physical distribution plan** — because CMMC L2 and future FedRAMP do not tolerate single-location failures
5. **Cross-stack cost rollup** — because 7 stacks × unmonitored Groq spend is how a bootstrapped Phase 1 company runs out of runway in a quarter
6. **Schema migration protocol** — because the schema *will* evolve as we go from `opportunities.source='SAM.gov'` to dozens of commercial + government + partnership pipelines

---

## 1. DR Drill Runbook — Defense-Tech Continuity Discipline

### Why this matters to Aurum specifically

Phase 2+ sees Aurum handling SBIR deadlines, SAM.gov responses, live federal proposal clocks. Phase 3 adds FEMA/state EM contract work with 48-hour response windows. Phase 4+ brings OEM negotiations where a 12-hour Aurum outage could delay a $50M LOI.

Our redundancy story is only as real as our ability to execute a failover. A drill that's never been rehearsed is a plan that doesn't exist.

### Cadence tied to the climb plan

| Climb Phase | Drill Cadence | Who runs it |
|---|---|---|
| 0–1 | Monthly, 1st Sunday | Founder |
| 2 (first eng hire) | Monthly + every new stack activation | Founder + CTO |
| 3 (SBIR + state contracts) | Bi-weekly, alternating which Standby promotes | Founder + active exec operators |
| 4+ (OEM + federal) | Weekly + every shared-module update | Designated DR owner (likely CTO or Head of Ops) |

**Triggered drills** (always, regardless of phase):
- Any shared-module hash update — drill after Stage 3 of the canary flow below
- Any new stack onboarding — first 72 hours
- Any key rotation — immediately after
- Any `security_events.severity=error` on Primary — within 24h

### Drill script (tuned to Aurum's real operations)

Run with Prime + one Standby. Rotate the Standby monthly: Engineering → Commercial → Capital → Executive → People → Marketing → back to Engineering.

1. **00:00 Baseline** — `/doctor` on both. Confirm `audit_log` chain intact, `cross-stack-integrity-check` = OK, ledger consumer lag < 60 seconds. If any of these fail, abort drill and fix first.
2. **00:02 Simulate Prime offline** — close founder's laptop or `kill $(pgrep -f "bun src/entry.ts")` on Prime. Do NOT touch Prime's local DB. Leave SAM.gov scan cron enabled; the Standby will pick up.
3. **00:05 Standby promotion** — on the chosen Standby, run `/promote`. Token_a issued on Standby's Telegram bot.
4. **00:06 Token_b from any live stack** — issue token_b on a different Standby (Exec is the natural canary-token-issuer). `primary.marker` updates within the next 30-second ledger tick.
5. **00:10 Operational smoke test** — run these real tasks against the newly-promoted Standby:
   - `/status` — returns current climb phase (should be whatever Prime reported last — Phase 2, Phase 3, etc.)
   - `/scan-sam` — triggers Iris. Confirm a SAM.gov opportunity comes back with `revenue_stage` tagged.
   - `/costs` — returns this month's LLM spend.
   - `/demo list` — Archimedes returns the active demo calendar.
   - `/pipeline` — role-appropriate pipeline view (government for Prime/Exec, commercial for Commercial stack, investors for Capital).
6. **00:15 ITAR / CMMC sanity** — try to trigger an ITAR flag: submit "draft a proposal for export-controlled munitions AI." Confirm `[ITAR_REVIEW_REQUIRED]` flag appears. Confirm `security_events` logs the `ITAR_FLAG` with `chain_hash`. CMMC score should be unchanged from Prime's last-reported value.
7. **00:25 HITL path** — issue `/confirm <bogus_token>`. Confirm it fails. Issue a real pending action's token. Confirm it completes and the token is DELETED from `pending_actions` (Bug 1 fix).
8. **00:30 Restore Prime** — boot Prime. Confirm Prime reads `primary.marker`, sees Standby is Primary, drops to Standby mode itself. Confirm Prime's ledger consumer catches up within 2 minutes.
9. **00:35 Return of power** — optionally re-promote Prime via 2-of-2. Confirm the round trip works.
10. **00:40 Drill log** — both stacks write to `drill_log`: `ts, drill_type='scheduled'|'triggered', primary_before, primary_after, duration_minutes, itar_test_passed, hitl_test_passed, issues_json, passed`.
11. **00:45 Done.** Solomon (Prime) posts a drill summary to founder's Telegram.

### Failure scenarios to deliberately test

Rotate these over monthly drills — don't let them go untested:

- **Stale Standby (>72h behind)**: deliberately stop a Standby's ledger consumer for 4 days. On promotion attempt, must REFUSE without owner override. Verify the refusal is logged.
- **Forged ledger event**: write a single event with a bad HMAC. Consumers must log `SIGNATURE_MISMATCH` and skip. No replay should happen.
- **Missing `primary.marker`**: delete the file on Sync. All stacks should drop to "no-primary" state — no external sends, no 9AM briefing fires, Telegram bots respond with "No Primary declared. Owner must re-establish primary."
- **Bad shared-module hash**: break the `prime-directive.sha256` file. All stacks must refuse to boot until canary flow re-establishes the hash. (Only run this test in a drill window with a known-good recovery path.)
- **SAM.gov API key revoked**: simulate a key outage. Iris circuit breaker should trip → routes to `FALLBACK_LLM_ENDPOINT` for scoring while owner re-issues the SAM key. `/status` should flag the degraded scanner.
- **Sync-drive offline**: disconnect iCloud/Dropbox on one stack. Events queue to `data/ledger-outbox.jsonl`. On reconnect, outbox drains, other stacks replay.

### Files

- `src/runtime/drill-runner.ts` — optional scripted automation of the drill above
- `src/db.ts` migration: `drill_log(ts, drill_type, primary_before, primary_after, duration_minutes, itar_test_passed, hitl_test_passed, issues_json, passed)`
- `/drill` command in `src/gateway/commands/drill.ts` — owner-only (RBAC tier: `owner`)

### Connection to agent roles

- **Marcus** schedules drills via `heartbeat.ts` cron; surfaces upcoming drill in Monday 7AM brief on Executive stack and daily 9AM brief on Prime
- **Solomon** consumes `drill_log` and reports pass rate in `/status` — required for CMMC L2 audit evidence ("we rehearse continuity")
- **Iris** runs the ITAR-flag test step (it's Iris's normal scan path with a synthetic input)
- **Victor** runs the HITL test step (Victor's normal draft-then-confirm path)

---

## 2. Shared-Module Canary — Protecting the 6 Immutable Files

### Why this matters to Aurum specifically

The byte-identical files enforced across all 7 stacks include `prime-directive.ts` (6 immutable ethical rules), 5 agent `MANDATE.json` files, 11 security modules, and the CMMC + ITAR compliance modules. A subtle bug in any one of them — a compliance module rejects a valid RFP response at 23:55 the day before an SBIR deadline — bricks every Aurum you own.

For a defense-tech company, this is existential: our MANDATE.json is how we prove to auditors we don't exceed scope. An accidentally-weakened mandate pushed live is worse than an outage — it's a compliance incident.

### The canary stack — Executive (05)

Executive (05) is the designated canary. Reasons this is the right choice:
- Lowest external-send volume (board and press only, always gated by 2-of-2 HITL)
- Most capable operator at later phases (CEO or COO, senior judgment available)
- The only stack wired for Monday 7AM strategic briefs — naturally-longer operational windows for rehearsal
- Phase 4+ activation, so by the time canarying matters most, Executive is actively-operated

### Rollout stages

**Stage 0 — Prime authors.** Founder (Phase 0–2) or CTO (Phase 3+) edits a shared module. Lint gate passes (zero warnings, zero errors). Unit tests pass. Compliance tests pass (ITAR keyword detection, CMMC practice still scores).

**Stage 1 — Canary hash published.** Prime writes:
```
~/Sync/Aurum-Shared/integrity/canary/<module>.sha256
~/Sync/Aurum-Shared/integrity/versions.jsonl  (append: {ts, module, from_hash, to_hash, stage='canary', author})
```
Executive's `cross-stack-integrity-check` accepts EITHER canary hash OR main hash for a 24-hour window.

**Stage 2 — Canary rehearsal (24h).** Executive pulls the new code (git pull from Prime's repo, manual for now). Runs for 24 hours. DR drill fires automatically once during this window. Iris scans SAM.gov at least twice. Victor drafts at least one real product. Solomon runs end-of-day cost rollup.

Watch for:
- Any `security_events.severity=error`
- Any `audit_log.result='failed'` that wasn't failing before
- Any drop in CMMC practice score
- Any ITAR keyword that was previously flagged but now isn't (regression in `itar-guard.ts`)
- Any change to `MandateViolationError` pattern (did we weaken a mandate?)

**Stage 3 — Main hash published.** If Stage 2 passes, Prime copies canary → main:
```
cp ~/Sync/Aurum-Shared/integrity/canary/<module>.sha256 ~/Sync/Aurum-Shared/integrity/<module>.sha256
```
And appends to `versions.jsonl`: `stage='main'`. All other 6 stacks' integrity checks now require the new hash. They pull Prime's git tree on their next sync tick and restart.

**Stage 4 — Rollback window (72h).** If any stack reports a regression, Prime reverts main hash back:
```
# versions.jsonl append: {ts, module, from_hash=current_main, to_hash=prior_main, stage='rollback'}
cp <prior-hash-file> ~/Sync/Aurum-Shared/integrity/<module>.sha256
```
All 6 non-canary stacks roll back. Executive stays on new code for debugging.

### Connection to agent roles

- **Victor** handles documentation of the canary rollout in a board-ready AAR format (Phase 4+ requirement for compliance attestation)
- **Solomon** tracks CMMC practice-score delta across the canary window
- **Archimedes** runs the drill within Stage 2 as one of the canary gates

### Never

- Never publish a new main hash without completing Stage 1 + 2 — this is the compliance story
- Never skip canary for "urgent security fixes" — those are the most likely to break things
- Never have the same stack be Primary AND canary simultaneously
- Never bypass the 72-hour rollback window — a bad push caught on hour 73 still deserves rollback

### Files

- `~/Sync/Aurum-Shared/integrity/canary/` — candidate hashes
- `~/Sync/Aurum-Shared/integrity/versions.jsonl` — append-only history
- `src/runtime/cross-stack-integrity-check.ts` — modified: canary-aware for `STACK_NAME=executive`

---

## 3. Ledger Compaction — Sustainable at Phase 4+ Volume

### Why this matters to Aurum specifically

Phase 0–1 volume is manageable: dozens of events per day (Iris scans, Victor drafts, a demo or two per month). Phase 2 adds engineering-side events: ADR finalizations, benchmark runs, tech-finding logs — maybe 100–500 events/day. Phase 3 brings commercial pipeline churn (lead → demo → proposal → AAR) plus capital events (investor touches, board packages, monthly P&L): 1,000–5,000 events/day across the replicated surface.

Phase 4 pushes this harder. OEM negotiations generate daily product drafts (term sheets, capability statements, integration specs). Federal contract execution logs test runs, milestone updates, ACO correspondence. A realistic Phase 4 event load is 10,000–50,000 events/day across 7 stacks.

At 1KB/event × 20,000 events/day × 365 days = 7.3GB/year of ledger. At 5 years of Phase 4+: 35GB+. Sync performance degrades catastrophically; cold-start replay for a new Standby takes days.

### Quarterly snapshot cadence — aligned to P&L reporting

Snapshots happen the same day Solomon closes the quarterly P&L. Deliberate alignment: the compaction moment is also a natural state-of-business checkpoint.

```
Q1 (Apr 1)  — after Mar P&L close
Q2 (Jul 1)  — after Jun P&L close
Q3 (Oct 1)  — after Sep P&L close
Q4 (Jan 1)  — after Dec P&L close + annual audit prep
```

**Snapshot producer:** Prime only. Writes:
```
~/Sync/Aurum-Shared/snapshots/snapshot-<yyyy>-Q<n>.sqlite.age
~/Sync/Aurum-Shared/snapshots/snapshot-<yyyy>-Q<n>.manifest.json
```

Snapshot is a read-only SQLite file with the CURRENT state of every replicated table at the cut-over event, encrypted with `age` + `LEDGER_ENCRYPTION_KEY`.

Manifest: `{ts, from_event_id, to_event_id, table_row_counts, producer_stack='prime', sha256, climb_phase_at_snapshot, company_cost_ytd_usd}`.

The `climb_phase_at_snapshot` and `company_cost_ytd_usd` fields make each snapshot a business-state checkpoint, not just a database state checkpoint. Auditors love this.

**Snapshot consumer:** every stack on cold start or new-snapshot-detected:
1. Verify manifest signature + sha256
2. Decrypt snapshot; load into staging DB
3. Diff staging against local state
4. If match: truncate ledger checkpoint to `to_event_id`, resume from there
5. If diverge: log `SNAPSHOT_DIVERGENCE` to `security_events` — alert owner. Do NOT auto-resolve.

### Retention — matches CMMC audit-log retention (3 years)

Keep 12 snapshots live (3 years rolling). Older snapshots move to cold archive:
```
~/Sync/Aurum-Shared/archive/ledger-<yyyy>-Q<n>.jsonl.age
```

After archival, the active ledger starts from the most recent live snapshot's `from_event_id`. Archive stays searchable via manual retrieval.

### Connection to agent roles

- **Solomon** on Prime runs the snapshot at quarter-close as part of the P&L close flow
- **Archimedes** verifies snapshot against its own demo/benchmark tables (one of the key consumer roles)
- **Iris** verifies snapshot against `opportunities` table — this is the largest replicated table post-Phase 3

### Never

- Never compact without a verified snapshot
- Never delete a snapshot without all 7 stacks acknowledging replay-OK
- Never compact a quarter if any stack has been offline longer than that quarter (data loss risk)
- Never exclude CMMC/ITAR-relevant tables (`security_events` stays local; compliance-relevant replicated tables go in the snapshot)

### Files

- `src/runtime/ledger-snapshotter.ts` — Prime-only quarterly cron
- `src/runtime/ledger-snapshot-consumer.ts` — every stack
- `src/runtime/ledger-archiver.ts` — Prime-only annual cron
- `snapshot_log` table per stack: `ts, snapshot_id, from_event_id, to_event_id, applied, divergence_detected`

---

## 4. Physical Distribution — Because CMMC L2 + FedRAMP Require It

### Why this matters to Aurum specifically

Phase 0–1: all machines at founder's location is acceptable risk.

Phase 2–3 changes the calculus. The moment we bid on a DoD contract above ~$2M or touch Controlled Unclassified Information (CUI), CMMC Level 2 becomes mandatory. L2 requires documented operational continuity and physical separation of redundant infrastructure. FedRAMP Moderate (Phase 4 cloud-delivery scenarios) is more stringent.

A single-location Aurum fleet is disqualifying for these contract levels regardless of how many Mac minis sit in a row.

### Distribution posture by climb phase

| Phase | Locations | Setup | Rationale |
|---|---|---|---|
| 0–1 | 1 | Founder's primary Mac | Risk acceptable; $30–$10K revenue doesn't warrant the cost |
| 2 | 2 | +Engineering stack on CTO's machine | First eng hire; natural distribution |
| 3 | 3 | +Capital or Commercial at co-founder/remote office OR Hetzner VPS | SBIR/state contract entry; CMMC L1 evidence starts mattering |
| 4 | 4 | +Executive on Hetzner VPS (the canary; logical to isolate) | OEM/federal negotiations need continuous availability |
| 4–5 | 5+ | +Marketing and +People on secondary locations | Full 7-stack operational maturity; CMMC L2 / FedRAMP prep |

### Two distribution patterns

**Pattern A — Remote VPS (recommended for Executive by Phase 4)**

- Hetzner Cloud ARM CAX31: 8 vCPU, 16GB RAM, 160GB SSD, ~€13/mo
- Alternate: Scaleway Stardust (~€10/mo), Vultr ARM (~€15/mo)
- No local LLM (Groq API only; fallback is OpenRouter)
- Debian 12 + Bun + SQLite
- Ledger transport via S3-compatible object storage instead of Sync-drive (see below)

**Pattern B — Secondary physical location**

- Mac mini M4 base ($599) or M4 Pro ($1,299) at co-founder's home, parents' house, coworking space
- Sync-drive handles the ledger — same as Prime
- Add Syncthing on LAN + iCloud in cloud as backup transports

### S3-backed ledger transport (for VPS)

Sync-drive (iCloud, Dropbox) is not available in VPS-land. Alternate:

- Ledger is written as a versioned object per event to an S3 bucket
- Bucket: `s3://aurum-ledger-shared/events/<yyyy>/<mm>/<dd>/<event_id>.json.age`
- Bucket uses S3 object versioning so "deletes" are append-only from our perspective
- Same HMAC signature; same AES-256-GCM encryption
- Consumer lists + fetches events with timestamps > its last checkpoint
- Prime runs a `ledger-bridge.ts` process that mirrors file-ledger → S3 ledger every 30 seconds

### Connection to agent roles

- **Solomon** tracks `config.physical_location` per stack in the climb plan's CMMC evidence section
- **Victor** generates CMMC L1/L2 attestation docs using physical distribution as evidence

### Files

- `src/runtime/ledger-transport-s3.ts` — S3 transport module
- `src/runtime/ledger-bridge.ts` — Prime-only file→S3 mirror
- `config.physical_location` — per-stack metadata (home, office, coworking, hetzner-ash, scaleway-par, etc.)

---

## 5. Cross-Stack Cost Rollup — Because $300/mo × 7 ≠ $300/mo

### Why this matters to Aurum specifically

CLAUDE.md sets `MONTHLY_LLM_BUDGET_USD=300` as a per-stack default. Seven stacks at $300/month = $2,100/month = $25,200/year of LLM spend. That's real money for a bootstrapped defense-tech company at Phase 1–2.

Without a company-level rollup:
- Founder sees Prime's `/costs` report $280/mo and thinks "we're under budget"
- Meanwhile Engineering stack is at $450/mo (heavy ADR + benchmark drafting)
- Commercial is at $380/mo (Iris running scoring across three commercial scanners)
- Total is $1,700/mo — 5.7× the Prime-only view

### Daily rollup via ledger

New event kind: `cost.daily_rollup`. Each stack emits one per day at 23:59 UTC.

Payload:
```json
{
  "stack": "commercial",
  "date": "2026-04-23",
  "total_usd": 12.47,
  "by_agent": {"marcus": 1.20, "iris": 6.80, "victor": 3.10, "archimedes": 0.90, "solomon": 0.47},
  "by_model": {"llama-3.3-70b-versatile": 11.80, "fallback-openrouter": 0.67},
  "event_count": 342
}
```

Consumer writes to local `company_cost_rollup` table: `date, stack, total_usd, by_agent_json, by_model_json`.

### Solomon's `/company-costs` command

Available on every stack, authoritative on Primary. Returns a Markdown table:

```
/company-costs 2026-04
                       Marcus   Iris   Victor   Arch    Solomon   TOTAL
Prime                     24     89       45     12         8     $178
Engineering               28    112       78     22        12     $252
Commercial                22    145       52     18         9     $246
Capital                   20     68       48     14        22     $172
Executive                 18     62       34     11        28     $153
Marketing                 21     98       65     16         8     $208
People                    19     52       38      9        15     $133
                                                                  -----
TOTAL (April MTD)                                                $1,342
Budget (company)                                                 $2,100
Remaining                                                         $758 (36%)
```

### Budget alerts

- `MONTHLY_COMPANY_BUDGET_USD` env at Prime, propagated via ledger `config.update` event
- At 80% month-to-date: Solomon on Primary posts warning to owner's Telegram
- At 95%: Solomon flags "approaching budget" in every stack's `/status`
- At 100%: Solomon emits `cost.lock_enabled` event. All stacks' decision-gate rejects new LLM calls with `BUDGET_LOCKED`. Owner can override with `/cost-lock-override` (2-of-2 HITL required — deliberately painful)

### Connection to climb plan

The monthly cost rollup lives in Solomon's quarterly board-memo template. OEM partners and investors at Phase 3+ want to see "LLM infrastructure efficiency" as a margin story. A per-agent breakdown is exactly that.

### Connection to agent roles

- **Solomon** is authoritative — it's the capital/strategy agent; cost is its domain
- **Marcus** surfaces the alert in the daily brief at 80%+ threshold
- Every agent tags its own cost events with `agent` field so rollup can attribute correctly

### Files

- `src/runtime/cost-rollup-publisher.ts` — daily 23:59 cron, every stack
- `src/runtime/cost-rollup-consumer.ts` — every stack
- `src/agents/solomon/company-costs.ts` — Solomon command
- New env: `MONTHLY_COMPANY_BUDGET_USD` (Prime-authoritative; propagated)
- `company_cost_rollup` table + `cost_lock` config key

### Never

- Never exempt a stack from the cost lock — including Prime. Owner opts out case-by-case with 2-of-2 HITL.
- Never replicate raw message-level cost rows (too noisy)
- Never hide cost rollup from CMMC audit export (auditors want to see operational financial hygiene)

---

## 6. Schema Migration Protocol — Forward-Only, Cross-Stack Lockstep

### Why this matters to Aurum specifically

The 19-table schema is v1. By Phase 3 we will have added:
- `leads`, `accounts`, `opportunities_cmr` (commercial pipeline — Phase 3 commercial expansion)
- `investors`, `oem_deals`, `board_packages`, `cap_table_events` (capital — Phase 3 Series A)
- `compliance_status`, `insurance_policies`, `audit_sessions` (compliance — CMMC L2 evidence)
- `open_roles`, `candidates`, `compensation_records` (people — Phase 3 first hires)
- `content_items`, `press_mentions`, `events_calendar` (marketing — Phase 4 external narrative)
- `ma_pipeline`, `strategic_partners`, `ipo_readiness` (executive — Phase 4–5 strategic surface)

Each addition is a migration. Each migration must land on all 7 stacks in lockstep OR the ledger consumer breaks. Prime emits a `opportunity.discovered` event with a new `revenue_stage_detail` column; a Standby that hasn't migrated gets an UPSERT failure.

Worse scenario: Prime rolls back a migration mid-climb. Now Standbys have columns Prime no longer has.

### Forward-only numbered migrations

```
src/db/migrations/
├── 001-initial-schema.sql
├── 002-add-opportunities-revenue-stage.sql
├── 003-add-climb-phase-tables.sql
├── 004-add-commercial-tables.sql      ← Phase 3 commercial
├── 005-add-capital-tables.sql         ← Phase 3 capital
├── 006-add-compliance-tables.sql      ← Phase 3 CMMC L1 tracker
├── 007-add-people-tables.sql          ← Phase 3 first hires
├── 008-add-marketing-tables.sql       ← Phase 4 external narrative
├── 009-add-executive-synthesis-tables.sql
└── ... (each phase adds what it needs)
```

Each file:
```sql
BEGIN TRANSACTION;
-- migration body
UPDATE config SET value = '007' WHERE key = 'schema_version';
INSERT INTO schema_migration_log VALUES (7, CURRENT_TIMESTAMP, '007-add-people-tables.sql', '<sha256>', 0);
COMMIT;
```

### Event-level schema_version gate

Every ledger event carries `schema_version` (already in wire format). Consumer check:
- `event.schema_version > local.schema_version` → BLOCK. Run `migrate.ts` first.
- `event.schema_version == local.schema_version` → apply normally.
- `event.schema_version < local.schema_version` → apply; missing columns become NULL.

### Migration publication flow

1. Prime's developer (founder Phase 0–2, CTO Phase 3+) authors `008-*.sql` and commits to git.
2. Prime runs `migrate.ts` locally — applies, tests, `schema_version` advances to 8.
3. Prime emits `schema.migration_published` event: `{version: 8, filename: '008-add-marketing-tables.sql', sha256: '...'}`.
4. Other 6 stacks' consumers see the event but do NOT auto-apply.
5. Stacks pull Prime's git tree (manual pull on cadence, or CI-driven).
6. Each stack's `migrate.ts` detects the new file, verifies sha256 against the ledger event, applies in order.
7. `schema_version` advances on each stack as they migrate.
8. Consumers resume.

### Rollback protocol (deliberately painful)

Rollback is NOT automated. If Prime needs to revert:
1. Halt all 7 stacks (owner command).
2. Owner authors a compensating migration that undoes the problem (e.g., `009-revert-008-add-column.sql`).
3. Owner runs the compensating migration on all 7 stacks manually.
4. Each stack's `schema_version` advances (never retreats).
5. Resume.

### Connection to agent roles

- **Marcus** surfaces pending migrations in the 9AM brief on any stack that has a new `schema.migration_published` event waiting
- **Solomon** tracks `schema_migration_log` entries as CMMC change-management evidence (practice 15: identify, report, and correct system flaws promptly)

### Connection to climb plan

Each migration ties to a phase activation:
- Phase 2 activates `002`–`003`
- Phase 3 activates `004`–`007` (commercial, capital, compliance, people)
- Phase 4 activates `008`–`009` (marketing, executive synthesis)
- Phase 5 activates whatever IPO-readiness schema needs

### Files

- `src/db/migrations/*.sql` — numbered files, append-only
- `src/db/migrate.ts` — runner; fires at cold start
- `src/runtime/schema-version-check.ts` — enforced in ledger consumer
- `schema_migration_log` table: `version INT, applied_at TIMESTAMP, filename TEXT, sha256 TEXT, duration_ms INT, rolled_back BOOLEAN`

### Never

- Never edit an applied migration — write a new one
- Never advance `schema_version` without the corresponding file present
- Never apply migrations during live Primary operations — do it at cold start only
- Never skip a migration on any stack (Standbys need the full history to replay correctly)
- Never backdate a migration (the `applied_at` timestamp is audit evidence)

---

## What lands on Day 1 of each stack, by climb phase

| Component | Phase 0–1 (Prime only) | Phase 2 | Phase 3 | Phase 4+ |
|---|---|---|---|---|
| `drill_log` + `/drill` | Prime | +Eng | All active | All 7 |
| Canary hash flow | Prime publishes | Eng pulls | Exec (when active) canaries | All, Exec canaries |
| Snapshot producer | Prime | Prime | Prime | Prime |
| Snapshot consumer | Prime only | +Eng | All active | All 7 |
| Cost rollup | Prime | +Eng | All active | All 7 |
| Schema migrations | Prime only | Lockstep with Eng | 5-stack lockstep | 7-stack lockstep |
| Physical distribution | 1 location | 2 | 3 (incl. VPS) | 4+ (inc VPS) |

By Phase 4 the hardening posture is mature and CMMC L2 evidence writes itself. By Phase 5 (IPO readiness) the full 7-stack + snapshots + drill history + cost-rollup history becomes a FedRAMP submission dossier.

---

## Mission fit

Aurum is a Phase 0 → Phase 5 company. Every operational decision compounds. The hardening described here is not overhead — it is the infrastructure that makes "one company, seven redundant stacks, any one can carry the load" true in practice and not just on paper.

Without these six disciplines, the redundancy design is theater. With them, Aurum is the only business-intelligence layer in defense-tech that can honestly say: *no single point of failure, rehearsed continuity, auditable compliance, forward-only schema, budget-aware autonomy, and geographic resilience.*

That's the moat. That's what survives the climb from $30 products to $1B ARR.

---

*Drill it. Canary it. Compact it. Distribute it. Aggregate it. Migrate it. Every quarter. Every phase. Every climb.*
