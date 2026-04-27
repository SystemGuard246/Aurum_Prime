# AURUM — CLAUDE MAX BUILD ORCHESTRATOR

This directory (`claude_max_package/`) holds the canonical docs + per-stack packages for all seven Aurum versions. The actual Prime code lives in a sibling directory (`~/Sync/Strategic Projects/Agentic Bots/Aurum Defense Build/`). Use this file as your master prompt when you want Claude Max to build or continue building any of the seven stacks.

---

## Layout you're looking at

```
~/Sync/Strategic Projects/
├── Agentic Bots/
│   └── Aurum Defense Build/                    ← STACK 01 — Prime (active code)
└── Agentic Bots Documentation/
    └── 0 Final Aurum Business Vision/
        └── claude_max_package/                 ← YOU ARE HERE
            ├── 00-BUILD-ALL-STACKS.md          (this file — master orchestrator)
            ├── README.md                       (architecture reference)
            ├── 01-Aurum-Prime/                 (Prime's docs: 01-Strategy, 02-Build-Spec, 03-Execution, 00-START-HERE.rtf)
            ├── 02-Aurum-Engineering/           (Engineering stack docs + agents/)
            ├── 03-Aurum-Commercial/            (Commercial stack docs + agents/)
            ├── 04-Aurum-Capital/               (Capital stack docs + agents/)
            └── 05-Aurum-Executive/             (Executive stack docs + agents/)
```

**Key rule:** Prime's runtime code is at `~/Sync/Strategic Projects/Agentic Bots/Aurum Defense Build/`. Stacks 02–07 are doc-only until Prime completes Batches B0–B7, then they clone Prime's code via rsync.

---

## What each Aurum version is

All 7 stacks are **complete redundant copies** of the same 5-agent system (Marcus, Iris, Victor, Archimedes, Solomon). Byte-identical prime-directive, byte-identical MANDATE.json, byte-identical security modules, byte-identical compliance modules, byte-identical LangGraph wiring, byte-identical 19-table core DB.

Only three things differ between stacks:
- `src/config/bias.ts` — default brief ordering
- `src/agents/<agent>/SOUL.md` — tone/altitude of voice
- `src/gateway/defaults.ts` — `/help` surface ordering

| # | Stack | Bias | Operator | Priority |
|---|---|---|---|---|
| 01 | Prime (`Aurum Defense Build/`) | founder | Founder | 1 |
| 02 | Engineering (`02-Aurum-Engineering/`) | engineering | CTO | 5 |
| 03 | Commercial (`03-Aurum-Commercial/`) | commercial | Head of Sales | 4 |
| 04 | Capital (`04-Aurum-Capital/`) | capital | CFO | 3 |
| 05 | Executive (`05-Aurum-Executive/`) | executive | CEO / COO | 2 |

Any one stack can carry the entire business if the others are offline. Redundancy is the strategy.

---

## How Claude Max should build these

### Step 1 — Build Prime first

Open Claude Max in the Prime directory:

```
~/Sync/Strategic Projects/Agentic Bots/Aurum Defense Build
```

Prime is the origin. Its `CLAUDE.md` at the root of that directory is authoritative for Batches B0–B7. Do not scaffold Stacks 02–07 until Prime has passed the B7 lint gate (zero warnings, zero errors).

### Step 2 — When Prime completes B0–B7, build each other stack

Open Claude Max in the stack directory you want to build next, e.g.:

```
~/Sync/Strategic Projects/Agentic Bots Documentation/0 Final Aurum Business Vision/claude_max_package/02-Aurum-Engineering
```

Then open `00-START-HERE.rtf` in that directory. It contains the exact first-message prompt to paste into Claude Max for that stack. The stack's `02-Build-Spec/CLAUDE.md` is the authoritative build spec for that stack.

Each non-Prime stack:
1. Clones Prime's `src/` tree via rsync (command in the stack's `02-Build-Spec/CLAUDE.md`)
2. Swaps `src/config/bias.ts`, `src/agents/*/SOUL.md`, `src/gateway/defaults.ts` for the role-biased versions
3. Leaves MANDATE.json, prime-directive, security modules, compliance modules, LangGraph wiring byte-identical
4. Passes the cross-stack integrity check at cold start
5. Wires `runtime/ledger-producer.ts` + `runtime/ledger-consumer.ts` with env `LEDGER_PATH=~/Sync/Aurum-Shared/ledger.jsonl`
6. On Capital only: wires `runtime/financial-key-scope-check.ts` — halts boot if any write-scoped financial key is present
7. Passes the lint gate — zero warnings, zero errors

### Step 3 — Wire up the shared event ledger

Shared across all stacks:

```
~/Sync/Aurum-Shared/
├── ledger.jsonl                         (append-only, HMAC-signed, AES-256-GCM payloads)
├── ledger.checkpoints/<stack>.last_offset
├── integrity/{prime-directive,mandates,security-modules}.sha256
└── primary.marker                       ({primary_stack, since, 2-of-2 promotion tokens})
```

Prime generates this directory's integrity hashes at the end of B7. Each other stack reads those hashes at cold start and refuses to boot if any shared module has drifted.

### Step 4 — Run all 5 in parallel; any one is promotable to Primary

At any moment, exactly one stack is Primary (sends external comms, runs briefs). The others are Standby (consume ledger, stay current, process internally). Promotion Standby → Primary is 2-of-2 HITL.

---

## What to paste into Claude Max — by stack

### Prime (Stack 01)

Open Claude Max in `~/Sync/Strategic Projects/Agentic Bots/Aurum Defense Build/`. Open `01-Aurum-Prime/00-START-HERE.rtf` in this directory for the orchestration prompt, or use Prime's own root `CLAUDE.md` as the build spec.

### Stacks 02–07

For each of 02-Aurum-Engineering, 03-Aurum-Commercial, 04-Aurum-Capital, 05-Aurum-Executive:

1. Open Claude Max in that stack's directory (inside `claude_max_package/`)
2. Open `00-START-HERE.rtf` in that stack
3. Copy the first-message prompt (STEP 2 section of that file)
4. Paste into Claude Max as your first message

Each stack's `00-START-HERE.rtf` is specifically tuned to that stack's bias and activation rules.

---

## Do / Don't

**Do:**
- Build Prime first, fully, through Batch B7 lint gate
- Activate each additional stack only when its trigger is met (first eng hire → 02, first BD hire → 03, etc.) OR when you want redundancy servers
- Rsync-clone from Prime; never hand-duplicate code
- Keep `AURUM_MASTER_KEY` and `ENCRYPTION_KEY` per-stack isolated
- Keep `LEDGER_SIGNING_KEY` and `LEDGER_ENCRYPTION_KEY` shared across stacks
- Run the cross-stack integrity check at every cold start
- Run the financial-key scope check at every Capital cold start
- Run the security-baseline batch gate (per `01-Strategy/07-Security-Baseline.md`) at the end of every batch B1–B7 — demonstrate gate output before marking DONE
- Honor the role delegation (per `01-Strategy/08-Role-Delegation.md`) — emit ledger handoff events when a task clearly belongs to another stack's lane

**Don't:**
- Modify `prime-directive.ts` on any stack (byte-identical rule enforced)
- Weaken MANDATE.json on any stack
- Diverge security or compliance modules
- Bypass 2-of-2 HITL for primary promotion or external board/investor/press sends
- Use write-scoped financial API keys on the Capital stack
- Skip a SEC-### Critical control because "we'll add it later" — Critical controls are boot-blocking
- Accept lane-duplication between stacks; if two stacks claim the same task, escalate to Prime via `handoff.emitted`
- Git push without explicit owner instruction
- Let a Standby with > 72h of unconsumed ledger self-promote

---

## Reference — read these in order

1. `README.md` in this directory — architecture overview
2. `01-Aurum-Prime/01-Strategy/05-Multi-Stack-Architecture.md` — the redundancy design in full
3. `01-Aurum-Prime/01-Strategy/06-Operational-Hardening.md` — DR drills, canary, compaction, physical distribution, cost rollup, schema migration
4. `01-Aurum-Prime/01-Strategy/07-Security-Baseline.md` — **non-negotiable** security floor for every stack (Three Security Laws, SEC-### control register, validation gates per batch)
5. `01-Aurum-Prime/01-Strategy/08-Role-Delegation.md` — which stack owns which business function (Sales, Marketing, HR, Engineering, Finance, Compliance, Legal, Board, M&A)
6. `01-Aurum-Prime/02-Build-Spec/Technical-BRD.md` — canonical BRD
7. `01-Aurum-Prime/03-Execution/Execution-Plan-Tasks.csv` — B0–B7 worklist
8. `01-Aurum-Prime/01-Strategy/01-Vision-Strategic-Builder-Path.md` — business vision
9. `01-Aurum-Prime/01-Strategy/02-Climb-Plan-Dynamic-Runbook.md` — climb phases

> **Critical:** `07-Security-Baseline.md` is byte-identical across all seven stacks. No stack ships or boots with real data unless every Critical SEC-### control passes. Security baseline is enforced at batch-gate time (B1 through B7) — Claude Max must demonstrate gate output before marking a batch DONE.

---

*Seven stacks. One company. One mission. One moat. Any stack can carry the load.*
