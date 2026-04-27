# Multi-Stack Architecture — One Company, Seven Redundant Aurum Instances

This document defines how Aurum runs as seven **redundant complete copies** instead of seven role-specialized subsystems. Every stack can carry the entire business alone. Specialization lives in brief format and command ordering, not in agent identity or permission scope.

---

## Why Redundancy, Not Specialization

Earlier drafts of this document proposed role-specialized stacks (CTO stack, Sales stack, Finance stack, Exec read-only aggregator). That design is abandoned. It created three failure modes:

1. **Single-point-of-failure roles** — if the "Finance stack" went down, no other stack could approximate its work. A one-person company cannot afford that.
2. **Read-only aggregator illusion** — the Exec stack as a snapshot-reader could not independently operate in a crisis. It was a dashboard pretending to be a system.
3. **Drift** — seven different mandate boundaries would mean seven audit surfaces, seven security postures, seven places for CMMC compliance to crack.

The new design: **seven complete Aurums, same agents, same mandates, same security, same compliance modules.** Each stack has a *bias* — default brief ordering, tone, `/help` surface — but every stack can answer every question, draft every document, scan every source.

If any one stack fails (corruption, compromise, hardware loss, Sync conflict), any other stack can be promoted to Primary and continue the business. Mean time to recovery approaches zero.

---

## The Seven Stacks

| # | Stack | Dir | Bias | Priority (tie-break) |
|---|---|---|---|---|
| 01 | Prime (Founder) | `Aurum Defense Build/` | founder | 1 |
| 02 | Engineering | `claude_max_package/02-Aurum-Engineering/` | engineering | 5 |
| 03 | Commercial | `claude_max_package/03-Aurum-Commercial/` | commercial | 4 |
| 04 | Capital | `claude_max_package/04-Aurum-Capital/` | capital | 3 |
| 05 | Executive | `claude_max_package/05-Aurum-Executive/` | executive | 2 |
| 06 | Marketing | `claude_max_package/06-Aurum-Marketing/` | marketing | 6 |
| 07 | People | `claude_max_package/07-Aurum-People/` | people | 7 |

Every stack contains all 5 agents: Marcus, Iris, Victor, Archimedes, Solomon. Every stack has byte-identical MANDATE.json per agent. Every stack has byte-identical prime-directive, security modules, compliance modules, LangGraph wiring.

The only things that differ:

- `src/config/bias.ts` — `BRIEF_BIAS` + `BRIEF_SECTIONS_ORDER`
- `src/agents/<agent>/SOUL.md` — tone / altitude of voice
- `src/gateway/defaults.ts` — `/help` surfaces role-flavored commands first
- Role-specific local tables (additive, never subtracting): `tech_findings` on Eng, `investor_pipeline` on Capital, `state_of_company` on Exec, etc.

Stack priority order on tie-break: **Prime > Exec > Capital > Commercial > Eng > Marketing > People**.

---

## Activation Order

Do not scaffold all seven stacks on day one. Prime goes first. The rest clone from Prime after Prime finishes Batches B0–B7.

| Stack | Activation trigger |
|---|---|
| Prime | Immediate — this is the origin |
| Engineering | Prime passes B7 lint gate AND second machine available |
| Commercial | Prime passes B7 AND founder needs a second machine for field / travel use |
| Capital | Prime passes B7 AND capital-side keys are provisioned read-only |
| Executive | Prime passes B7 AND founder wants a board/CEO-altitude view OR investor/partner laptop handoff is imminent |
| Marketing | Prime passes B7 AND first marketing hire OR marketing-ops graduates from Commercial OR founder wants a narrative/demand-gen redundancy node |
| People | Prime passes B7 AND first people-ops hire OR headcount crosses ~15 FTE OR founder wants a hiring/culture redundancy node |

All additional stacks clone from Prime via `rsync`. Clone command lives in each stack's `02-Build-Spec/CLAUDE.md`.

---

## Shared Event Ledger — How Redundancy Actually Works

Every stack keeps a full local SQLite DB. Every stack writes and reads independently. Synchronization happens through an append-only event ledger on the Sync drive.

### Location

```
~/Sync/Aurum-Shared/
├── ledger.jsonl                    (append-only, HMAC-signed, encrypted payload)
├── ledger.checkpoints/
│   ├── prime.last_offset
│   ├── engineering.last_offset
│   ├── commercial.last_offset
│   ├── capital.last_offset
│   ├── executive.last_offset
│   ├── marketing.last_offset
│   └── people.last_offset
├── integrity/
│   ├── prime-directive.sha256       (expected hash of immutable file)
│   ├── mandates.sha256              (expected hashes of 5 MANDATE.json files)
│   └── security-modules.sha256      (expected hashes of all 11 security modules)
└── primary.marker                   (JSON: {primary_stack, since, token_hash_a, token_hash_b})
```

### Wire format

Each line of `ledger.jsonl` is a single event:

```json
{
  "event_id": "uuid-v7",
  "ts_utc": "2026-04-23T14:03:00.000Z",
  "source_stack": "prime",
  "table": "opportunities",
  "op": "insert|update|delete",
  "pk": "opp-9137",
  "payload_enc": "base64(aes-256-gcm(...)",
  "payload_hmac": "hex(hmac-sha256(...))",
  "schema_version": 1
}
```

### Producer

`src/runtime/ledger-producer.ts` — every write that lands in a replicated table also writes an event to `ledger.jsonl`. If Sync is unavailable, the event goes to `data/ledger-outbox.jsonl` locally and drains when Sync is restored.

### Consumer

`src/runtime/ledger-consumer.ts` — polls `ledger.jsonl` every 30s starting from `ledger.checkpoints/<stack>.last_offset`. For each event whose `source_stack != self`, validates HMAC, decrypts payload, and applies op to local DB. Advances checkpoint.

### Conflict resolution

Per-row `last_writer_ts_utc + stack_priority`. Later UTC wins; ties broken by priority order above.

### What is NOT replicated

- `audit_log` — each stack has its own chain. Chains never merge.
- `security_events` — local only. Too sensitive to put on Sync.
- `pending_actions` — HITL tokens stay local.
- `sessions` — Telegram chat bindings are per-stack.

Everything else (opportunities, leads, investors, demos, products, cost_log, climb state, stack-specific tables) replicates.

### Keys

- `LEDGER_SIGNING_KEY` — shared across stacks, used for HMAC
- `LEDGER_ENCRYPTION_KEY` — shared across stacks, used for AES-256-GCM payload
- `AURUM_MASTER_KEY` — **per-stack isolated**, never shared
- `ENCRYPTION_KEY` — **per-stack isolated**, never shared

If one stack's `AURUM_MASTER_KEY` is compromised, only that stack's local encrypted columns (`messages`, `memories`, etc.) are at risk. Ledger payloads remain sealed because they use the separate `LEDGER_ENCRYPTION_KEY`.

---

## Cross-Stack Integrity Check

Every stack runs `src/runtime/cross-stack-integrity-check.ts` at cold start. It:

1. Reads the stack's current `src/agents/mythos/prime-directive.ts` → SHA-256 → compares to `~/Sync/Aurum-Shared/integrity/prime-directive.sha256`. Mismatch = refuse to boot.
2. Reads each of the 5 `MANDATE.json` files → compares to `integrity/mandates.sha256`. Mismatch = refuse to boot.
3. Reads each of the 11 security modules → compares to `integrity/security-modules.sha256`. Mismatch = refuse to boot.
4. Logs `INTEGRITY_OK` to local `audit_log` with chain hash.
5. On mismatch: refuses to boot, emits `INTEGRITY_VIOLATION` to all stacks via ledger, alerts owner.

This is how byte-identical shared layers are enforced. A compromised or drifted stack cannot boot.

---

## Primary / Standby Mode

At any moment, exactly one stack is **Primary** and the other six are **Standby**. Primary is the only stack that:

- Sends external communications (when HITL approved)
- Runs the 9 AM / Monday 7 AM briefings to the owner
- Holds the active Telegram long-poll session

### How Primary is Declared

`~/Sync/Aurum-Shared/primary.marker`:
```json
{
  "primary_stack": "prime",
  "since_utc": "2026-04-23T00:00:00Z",
  "promotion_token_a_hash": "sha256-hex",
  "promotion_token_b_hash": "sha256-hex"
}
```

### Standby Behavior

Standby stacks consume the ledger, keep their local DB current, and run all internal processing (scoring, drafting, scans) but do not externally transmit. If the owner chats with a Standby's Telegram bot, it responds with a "Standby — current Primary is X" notice.

### Promotion (2-of-2 HITL Required)

To promote a Standby to Primary:

1. Owner runs `/promote` on the candidate stack
2. Stack emits a pending promotion request + sends Telegram message to owner
3. Owner must issue `/confirm <token_a>` on the candidate AND `/confirm <token_b>` on the current Primary (or on any other stack if Primary is offline)
4. Only when both tokens are submitted does the candidate write a new `primary.marker` to Sync
5. All stacks re-read the marker within 30s and flip Standby/Primary accordingly

If the current Primary is catastrophically offline (cannot issue token_b), any other stack can issue token_b. This requires owner to be on two machines to confirm — designed to slow down accidental promotion.

---

## Role Bias — Where It Lives

| Dimension | File | Byte-identical across stacks? |
|---|---|---|
| Prime directive | `src/agents/mythos/prime-directive.ts` | YES |
| Agent code | `src/agents/<agent>/index.ts` | YES |
| Agent permissions | `src/agents/<agent>/MANDATE.json` | YES |
| Security modules | `src/security/*.ts` (11 files) | YES |
| Compliance modules | `src/compliance/*.ts` | YES |
| LangGraph wiring | `src/graph/*.ts` | YES |
| Core DB tables (19) | `src/db.ts` | YES |
| Agent voice | `src/agents/<agent>/SOUL.md` | NO — per-stack tone |
| Brief ordering | `src/config/bias.ts` | NO — per-stack bias |
| `/help` surface | `src/gateway/defaults.ts` | NO — per-stack ordering |
| Role-specific tables | `src/db.ts` (additive migration) | Additive — each stack has ALL, populates per use |

Role-specific tables are present in every stack's schema; they are merely populated more heavily on the stack where that role runs daily. Engineering stack populates `tech_findings` heavily; Capital stack populates `investor_pipeline` heavily. Either stack can serve a query against either table because the ledger replicates both.

---

## Compliance Posture Across Stacks

### CMMC Level 1 (15 practices)

Every stack tracks its own CMMC score. Overall company score = **minimum** across active stacks. Solomon on Primary consumes each stack's snapshot via the ledger and reports the rollup.

### ITAR Flags

Iris on every stack flags `[ITAR_REVIEW_REQUIRED]`. Flag is carried in the replicated `opportunities.flags` column. Any stack that sees the flag refuses to auto-progress that opportunity — only owner can clear.

### Audit Chain

Each stack has its own chain hash scoped by `STACK_NAME` in the HMAC key derivation. Chains never merge. For audit export, any stack can request a read-only snapshot of another stack's `audit_log` via an out-of-band file copy — not via the ledger.

### Key Management

- `AURUM_MASTER_KEY` — per-stack isolated. Lose one, lose only that stack.
- `ENCRYPTION_KEY` — per-stack isolated.
- `LEDGER_SIGNING_KEY` — shared. Rotating requires all 7 stacks to update simultaneously.
- `LEDGER_ENCRYPTION_KEY` — shared. Same rotation protocol.

Key escrow paper envelopes track all keys per stack. Losing any `AURUM_MASTER_KEY` or `ENCRYPTION_KEY` = that stack's encrypted columns permanently unrecoverable.

---

## Failure Modes

### Stack-of-Babel: Seven stacks drift apart in code

**Symptom:** Engineering stack's security module differs from Prime's.

**Fix:** Cross-stack integrity check refuses to boot drifted stack. Hash file in `~/Sync/Aurum-Shared/integrity/` is the truth. Updates to shared modules must land on Prime first, push new hashes, then other stacks pull and verify.

### Ledger Storm: Two stacks write the same row with different values at nearly the same second

**Symptom:** Both stacks insert `opportunities.pk='opp-9137'` within 2 seconds.

**Fix:** Conflict resolution rule above — later UTC timestamp wins; stack priority breaks exact ties. Both events stay in `ledger.jsonl` for forensic replay; only the winning state is applied to local DBs.

### Sync Corruption: `~/Sync/Aurum-Shared/ledger.jsonl` file is truncated

**Symptom:** Checkpoints point past end of file.

**Fix:** Each stack snapshots its own view of the ledger to `data/ledger-mirror.jsonl` nightly. Owner can copy mirror from healthiest stack back to Sync. Ledger is append-only plain JSONL — trivially repairable.

### Split-Brain: Two stacks both claim Primary

**Symptom:** `primary.marker` disagrees across devices due to Sync conflict.

**Fix:** Each stack verifies the marker's `promotion_token_a_hash` and `promotion_token_b_hash` against its local `pending_actions` history. The marker with two verifiable tokens wins. If both are verifiable, the one with later `since_utc` wins. If still tied, Prime priority wins.

### Compromise Cascade: One stack breached, adversary reads others' data via ledger

**Symptom:** Adversary gains shell on Commercial stack and reads replicated investor_pipeline data.

**Fix:** Ledger payloads are encrypted with `LEDGER_ENCRYPTION_KEY`, but once applied to local DB they decrypt into that stack's `ENCRYPTION_KEY` columns. Compromise of any stack exposes all replicated data that stack has received. Mitigation: role-based field masking at replicate time — Commercial stack receives `investor_pipeline.ask_usd` as `NULL` unless `config.share_sensitive_finance=true`. Tune per stack.

### Standby Drift: A Standby stack falls 3 days behind

**Symptom:** Engineering stack's ledger consumer stopped for a weekend.

**Fix:** On resume, consumer replays from last checkpoint. If the gap exceeds `MAX_STANDBY_GAP_HOURS=72`, stack refuses to self-promote to Primary without owner override. Prevents a stale stack from getting promoted.

### Financial-Key Compromise on Capital Stack

**Symptom:** Adversary obtains a write-scoped Stripe or bank-feed key on Capital stack.

**Fix:** `runtime/financial-key-scope-check.ts` runs at cold start on Capital. Any write-scoped financial key refuses the stack to boot. Keys must be read-only / restricted. Owner pages on refusal.

### HRIS-Key Compromise on People Stack

**Symptom:** Adversary obtains a write-scoped ATS / payroll / HRIS key on People stack.

**Fix:** `runtime/hris-key-scope-check.ts` runs at cold start on People. Any write-scoped HRIS/ATS/payroll/reviews key refuses the stack to boot. Keys must be read-only. `PEOPLE_WRITE_MODE=read-only` is mandatory — Aurum never writes back to HRIS; offers, terminations, and comp changes go through the official HRIS UI with founder or Head-of-People authorization.

### Social-Channel Compromise on Marketing Stack

**Symptom:** Adversary obtains a write-scoped social-channel key (LinkedIn, Twitter/X, Mailchimp) on Marketing stack.

**Fix:** `SOCIAL_AUTO_POST_MODE=read-only` is mandatory. All outbound publish paths require HITL 2-of-2. Marketing never contacts a lead directly — MQL handoff goes through `marketing.lead_handed_off` → Commercial. A compromised Marketing stack cannot spray the audience or leak to prospects without two human approvals.

---

## Rules Every Stack Obeys

1. Never modify `prime-directive.ts` — inherited byte-for-byte. Integrity check enforces.
2. Never weaken MANDATE.json. Integrity check enforces.
3. Never diverge security modules from Prime. Integrity check enforces.
4. Never auto-submit, auto-send, auto-transact.
5. Never git push without explicit owner instruction.
6. Never skip a lint gate.
7. Never remove ITAR or CMMC flags automatically.
8. Never bypass 2-of-2 HITL for primary promotion or external board/investor/press sends.
9. Never write to another stack's local DB directly — everything goes through the ledger.
10. Never share `AURUM_MASTER_KEY` or `ENCRYPTION_KEY` across stacks.
11. Never remove the ability to `/shutdown` independently.
12. Never allow a stack with stale ledger consumption > 72h to self-promote.
13. Capital stack specifically: never use write-scoped financial API keys.
14. People stack specifically: never use write-scoped HRIS/ATS/payroll keys; `PEOPLE_WRITE_MODE=read-only` always.
15. Marketing stack specifically: `SOCIAL_AUTO_POST_MODE=read-only`; every outbound publish or prospect touch requires HITL 2-of-2 or handoff to Commercial.

---

## Activation Worklist

When scaffolding any non-Prime stack:

1. Confirm Prime has passed Batches B0–B7 lint gate
2. Run the rsync clone from Prime (command in each stack's `02-Build-Spec/CLAUDE.md`)
3. Swap `src/agents/<agent>/SOUL.md` for role-biased voices
4. Swap `src/config/bias.ts` for role-specific `BRIEF_BIAS` + section ordering
5. Swap `src/gateway/defaults.ts` for role-flavored `/help` ordering
6. Add role-specific DB tables via additive migration
7. Wire `src/runtime/ledger-producer.ts` and `src/runtime/ledger-consumer.ts` with env `LEDGER_PATH`
8. Wire `src/runtime/cross-stack-integrity-check.ts` as first call in cold-start
9. On Capital only: wire `src/runtime/financial-key-scope-check.ts`
9a. On People only: wire `src/runtime/hris-key-scope-check.ts` and enforce `PEOPLE_WRITE_MODE=read-only`
9b. On Marketing only: enforce `SOCIAL_AUTO_POST_MODE=read-only` and verify lead-handoff routes through `marketing.lead_handed_off` → Commercial
10. Provision per-stack `AURUM_MASTER_KEY`, `ENCRYPTION_KEY`, `TELEGRAM_BOT_TOKEN`
11. Escrow those keys per the Prime Build's key-escrow procedure
12. Boot; confirm integrity check passes; confirm ledger consumer catches up; confirm stack sits in Standby
13. Run lint gate — zero warnings, zero errors
14. Tag stack with git tag `v2.1-<stack-name>`

---

*Seven stacks. One company. One mission. One moat.*
*Any stack can carry the load. Redundancy is the strategy.*
