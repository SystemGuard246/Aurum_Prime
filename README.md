# Aurum Stacks — Seven Complete, Redundant Business Brains

Seven full Aurum instances. Each can run the entire business solo. All seven run in parallel with shared event-log replication so any one can carry the load when another goes offline.

> **Building with Claude Max?** Open [`00-BUILD-ALL-STACKS.rtf`](00-BUILD-ALL-STACKS.rtf) in this directory first — it's the master orchestrator prompt that tells Claude Max how to use Prime's code at `~/Sync/Strategic Projects/Agentic Bots/Aurum Defense Build/` plus the per-stack docs in this directory to build all seven versions.
>
> To build an individual stack, open its `00-START-HERE.rtf` (inside `01-Aurum-Prime/`, `02-Aurum-Engineering/`, etc.) and paste the STEP 2 prompt into Claude Max.

---

## Design Principle — Redundant, Not Split

This is **not** a split-responsibility architecture. It is **complete-with-bias redundancy**.

- Every stack has the same 5 agents (Marcus, Iris, Victor, Archimedes, Solomon)
- Every stack has the same DB schema, same security modules, same LangGraph wiring
- Every stack is wired to every external source (SAM.gov, SBIR, grants, LinkedIn via approved tooling, arXiv, GitHub, Carta, Stripe-read-only)
- Every stack logs to a shared append-only event log
- Every stack replays events it hasn't seen to stay current

The differences between stacks are **biases**, not capability splits:

| Stack | Role Bias | Who Typically Operates It |
|---|---|---|
| **Aurum Defense Build** (`../Aurum Defense Build/`) | **Prime / Founder** — strategic orchestration | Founder |
| **02-Aurum-Engineering** | Technology + architecture + benchmarks | CTO / Head of Engineering |
| **03-Aurum-Commercial** | Pipeline + pilots + customer demos | Head of Sales / BD |
| **04-Aurum-Capital** | P&L + cap table + investors + compliance | CFO / Head of Finance |
| **05-Aurum-Executive** | Synthesis + board + M&A + external narrative | CEO (non-founder) / COO |

Bias means **prompting emphasis and default command output** — not restriction. The CTO's Marcus still runs government-proposal queries if asked. The CFO's Iris still surfaces tech findings if asked. You can move your daily work to any stack without loss of capability.

---

## Why Redundancy Matters Here

**Operational continuity.** A defense-tech company cannot afford its business intelligence layer to go offline while the founder is flying, in a SCIF, or asleep. If the Founder's Mac dies, the CTO's stack keeps receiving SAM.gov alerts, keeps logging audit events, and keeps the climb state advancing.

**Adversarial robustness.** One compromised stack should not collapse the company's knowledge. Shared event log is append-only with per-event signatures. Other stacks ignore unsigned or badly-signed events. A compromised stack can be quarantined without data loss.

**Operator mobility.** A founder traveling without their primary device can log into any operator's stack, see the same data, and work. Same is true for execs — the CFO and CEO can pick up each other's workflows when needed.

**Failover, not load balancing.** Each stack runs its own LLM queries against its own budget. The shared layer is data — not compute.

---

## Directory Layout

```
~/Sync/Strategic Projects/
├── Agentic Bots/
│   └── Aurum Defense Build/                    ← Stack 01 — Prime (active code)
└── Agentic Bots Documentation/
    └── 0 Final Aurum Business Vision/
        └── claude_max_package/                 ← this directory
            ├── 00-BUILD-ALL-STACKS.md/.rtf     ← Claude Max orchestrator prompt
            ├── README.md                       ← this file
            ├── 01-Aurum-Prime/                 ← Prime's docs package
            │   ├── 00-START-HERE.rtf
            │   ├── 01-Strategy/
            │   ├── 02-Build-Spec/
            │   └── 03-Execution/
            ├── 02-Aurum-Engineering/           ← Stack 02 docs + agents/
            ├── 03-Aurum-Commercial/            ← Stack 03 docs + agents/
            ├── 04-Aurum-Capital/               ← Stack 04 docs + agents/
            └── 05-Aurum-Executive/             ← Stack 05 docs + agents/
```

Prime's runtime code stays at `Agentic Bots/Aurum Defense Build/`. All 7 stacks. documentation packages live in `claude_max_package/`. Stacks 02–07 clone Prime's `src/` via rsync after Prime passes B7.

Each non-Prime stack is structurally a clone of the Prime stack. The bias lives in:
- `src/config/bias.ts` — default query emphasis, default brief contents
- `src/agents/*/SOUL.md` — tone and operator framing for this role
- `src/gateway/defaults.ts` — which commands show by default

Everything else is identical — including two **byte-identical cross-stack documents** that every build must embed:

- `01-Aurum-Prime/01-Strategy/07-Security-Baseline.md` — the SEC-### control register, Three Security Laws, and batch-gate validation requirements (derived from `Aurum_BRD_v1.0.docx`). Every stack halts if any Critical SEC-### control fails.
- `01-Aurum-Prime/01-Strategy/08-Role-Delegation.md` — which stack owns which business function by default (Sales/Marketing on Commercial; Finance/Compliance/Legal on Capital; HR/Board/M&A on Executive; Tech on Engineering; Strategy on Prime).

---

## Shared Event Log — How Redundancy Works

### The Ledger

A single append-only JSONL file at:

```
~/Sync/Aurum-Shared/ledger.jsonl
```

(Lives in iCloud/Dropbox/Syncthing folder so every machine running an Aurum stack sees the same file.)

Each line is a signed event:

```json
{
  "event_id": "01JXYZ...",
  "ts": "2026-04-23T14:00:00Z",
  "origin_stack": "founder",
  "kind": "opportunity.discovered",
  "payload_cipher": "base64-AES-256-GCM-ciphertext",
  "payload_hash": "sha256-hash-of-plaintext",
  "signature": "hmac-sha256 of event_id|ts|origin_stack|kind|payload_hash"
}
```

### Event Kinds (business events, not audit events)

- `opportunity.discovered` — Iris scan hit
- `opportunity.scored` — Iris scored
- `demo.scheduled` — Archimedes booked
- `demo.after_action` — Archimedes AAR ready
- `product.drafted` — Victor draft created
- `product.sent` — Victor external send (post-HITL)
- `handoff.emitted` — stack-to-stack handoff
- `handoff.resolved` — handoff complete
- `climb.signal_met` — climb signal satisfied
- `climb.phase_advanced` — Solomon phase advance (HITL-approved)
- `investor.contact_logged` — Solomon investor touch
- `oem.deal_stage_changed` — Solomon OEM pipeline
- `pl.monthly_closed` — Solomon monthly P&L
- `bench.run_logged` — Archimedes benchmark
- `adr.finalized` — Victor ADR (if eng-biased stack)

Defense-specific + flywheel families (authoritative list in `01-Aurum-Prime/01-Strategy/08-Role-Delegation.md`):

- `clearance.*` — FSO, FCL, personnel SECRET / TS, DD254 lifecycle (Capital-owned)
- `prime.*` — prime teaming inquiries, NDAs, LOIs, subcontract milestones, licensing (Executive + Prime)
- `intel.*` — legislative + procurement intelligence (NDAA, Congressional markups, think-tank commentary, competitor awards)
- `fms.*`, `itar.*`, `aukus.*`, `stanag.*` — foreign military sales + export-control lifecycle (Capital + Commercial + Executive)
- `telemetry.*`, `flywheel.*`, `contract.data_rights_*`, `narrative.moat_*` — the $1B flywheel (Engineering + Prime + Capital co-owners)

### Not In The Ledger

- `audit_log` entries (per-stack local — chains never merge)
- `security_events` (local — sensitive)
- `messages` / `memories` (per-operator privacy)
- HITL tokens, pending_actions (per-stack — single-use)
- Encryption keys, API keys, bot tokens

### Replay Loop

Each stack runs `runtime/ledger-consumer.ts` every 30 seconds:

1. Read new lines from `ledger.jsonl` since our last seen offset
2. For each event:
   - Skip if `origin_stack == my_stack` (own write)
   - Verify signature with the sender's public HMAC scope
   - Decrypt `payload_cipher` with local `ENCRYPTION_KEY` (same key deployed to all stacks at provisioning)
   - Upsert into local DB, tagged with `origin_stack` provenance
3. Persist our new offset locally

### Conflict Resolution

Append-only means no merge conflicts at file level. For semantic conflicts (two stacks scored the same opportunity differently in the same minute):
- Newer `ts` wins
- If `ts` equal: stack priority order — Prime > Executive > Capital > Commercial > Engineering
- Both events stay in the ledger; local DB reflects the winner; provenance trail intact

### Offline Tolerance

If a stack is offline for days, its writes queue locally in `data/ledger-outbox.jsonl`. When Sync reconnects, outbox flushes in order. Other stacks then replay them on their next consumer tick. Standard eventual consistency.

### Failover Example

- Founder closes laptop at 22:00 on a flight
- CTO stack continues. Iris scans SAM.gov at 02:00 — writes to ledger.
- 03:30, new SBIR matching Aurum's ICP. Marcus on CTO stack delivers morning brief to CTO — not founder (founder still offline).
- 08:00 founder lands, opens laptop. Ledger consumer replays. Founder Marcus's 9AM brief includes the SBIR.
- Founder hits `/confirm` on a Victor draft that CTO-stack Victor had authored at 04:00 (drafts propagate). Victor stack-agnostic — any stack with tokens can confirm.

No data loss. No gap. Continuous operations.

---

## Security Posture of the Shared Ledger

### Per-Stack Identity, Shared Secret

- Every stack has its own `AURUM_MASTER_KEY` for local audit chain (isolated).
- All stacks share one `LEDGER_SIGNING_KEY` + `ENCRYPTION_KEY` for the ledger (so they can read/write each other's events).
- Rotation: any rotation requires pausing all stacks, re-keying in lockstep, resuming.

### Compromise Model

- **One stack compromised, attacker learns keys** → attacker can forge ledger events. Mitigation: out-of-band signature of `ledger.jsonl` every hour to a separate append-only log owned by founder's YubiKey signing — tamper detection but not prevention.
- **Sync folder compromised, attacker reads file** → data is encrypted. Keys are on each stack's disk, not in Sync. Attacker without a stack's keys sees ciphertext.
- **Sync folder compromised, attacker deletes file** → each stack has a local full-ledger shadow updated on every consumer tick. Can rebuild.

### Redactions

Before writing an event, `secret-scanner.ts` runs on the plaintext. If any secret pattern matches, event kind becomes `redacted_by_scanner` and the event is logged locally only — not to the shared ledger.

---

## Activation Order

Bring up stacks in this sequence:

| Order | Stack | Activation Trigger |
|---|---|---|
| 1 | Aurum Defense Build (Prime) | Phase 0 day 1 — you are here |
| 2 | 05-Aurum-Executive | Phase 3 — first exec hire OR board forms |
| 3 | 04-Aurum-Capital | Phase 3 — CFO hired OR Series A prep |
| 4 | 03-Aurum-Commercial | Phase 3 — first BD hire |
| 5 | 02-Aurum-Engineering | Phase 2 — first eng hire |

But note: **any stack can be activated earlier as a redundancy server on a spare laptop or VPS, operated by the founder, with no additional human operator.** A spare stack that only exists to replay the ledger is a valid continuity strategy before you have the hires.

---

## Rules Every Stack Obeys

1. **Prime directive byte-identical** across all stacks — the 6 ethical rules never fork.
2. **MANDATE.json byte-identical** across stacks. All Marcus instances have identical mandate. All Iris instances identical. Same for Victor, Archimedes, Solomon.
3. **Never mutate another stack's local DB.** Only the shared ledger.
4. **Never bypass HITL** — tokens are local to the stack that issued the HITL challenge, not cross-stack shareable.
5. **Never sync audit_log / security_events** — those are sovereign per-stack.
6. **Never auto-submit, auto-send, auto-transact.**
7. **Never git push.**

---

## Operator Ergonomics

Each stack's default brief, default `/help`, and default welcome message reflect the operator's role bias:

- **Prime:** strategic orchestration — climb phase, open handoffs, today's key decisions
- **Engineering:** ADRs, benchmarks, eng burn, tech radar
- **Commercial:** pipeline, open demos, overdue follow-ups
- **Capital:** runway, cap table, investor pipeline, compliance dashboard
- **Executive:** cross-stack rollup, board signals, M&A, strategic narrative

But the **command surface is identical**. On any stack you can type `/pipeline commercial`, `/pl`, `/adr list`, `/board draft`, `/climb`, `/costs` and get the answer. The bias is in what surfaces by default — not what's available.

---

*Seven stacks. One company. One mission. One moat. Any one carries the load.*
