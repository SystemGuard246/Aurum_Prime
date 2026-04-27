# 01 Aurum Prime — Stack Manifest (V1)

**Stack ID:** prime
**Stack Number:** 01
**Focus:** Cross-Domain Orchestration
**Manifest Version:** 1.0
**Date Scaffolded:** 2026-04-25
**Architecture:** v2-ready (6 active agents, 3 placeholder slots)

---

## Identity

This stack is a **complete miniature company** that can operate solo or contribute a slice
to a Marcus-Prime-coordinated swarm. It is structurally identical to every other Aurum stack.
What differs is what it focuses on — not how it is organized, named, or wired.

**Solo Mode:** The stack can scout an opportunity, build a technical product, validate it,
and sell it — using only its 6 active agents, with no dependency on any other stack.

**Swarm Mode:** Marcus-Prime can decompose a large goal across multiple stacks.
This stack contributes its assigned slice and reports outcomes upstream.

---

## Stack Roster — V1 (6 Active Agents)

| Agent | Role | Named After | Reports To | Default Invoker |
|-------|------|-------------|------------|-----------------|
| **Marcus-Local** | Stack Orchestrator | Marcus Aurelius (121–180 CE) | Marcus-Prime | — |
| **Victor-Local** | Sales / Customer | Victor — conqueror archetype | Marcus-Local | Marcus-Local |
| **Edison** | Prototype Engineer | Thomas Edison (1847–1931) | Marcus-Local | Marcus-Local |
| **Curie** | Validation Scientist | Marie Curie (1867–1934) | Marcus-Local | Marcus-Local |
| **Asimov** | Robotics SME | Isaac Asimov (1920–1992) | Edison | Edison only |
| **Heinrich** | Functional Safety SME | Herbert Heinrich (1886–1962) | Curie | Curie only |

---

## Stack Roster — V2 Placeholders (Do Not Implement)

| Agent | Role | Status | Promotion Trigger |
|-------|------|--------|-------------------|
| **Sterling-Local** | Capital tracking + unit economics | PLACEHOLDER | Sterling-Prime bottlenecked on 3+ products |
| **Archimedes-Local** | Research Scientist | PLACEHOLDER | Iris-Prime bottlenecked on stack research |
| **Kalman** | Sensor fusion + state estimation | PLACEHOLDER | Edison stuck on sensor fusion repeatedly |

---

## Reporting Lines

```
Marcus-Prime
  └── Marcus-Local
        ├── Victor-Local
        ├── Edison
        │     └── Asimov
        └── Curie
              └── Heinrich
```

**Rule:** No agent in this stack may directly invoke an agent in another stack.
All cross-stack communication routes through Marcus-Prime.
SMEs cannot be invoked by Business Tier — must route through the owning Senior Engineer.

---

## Capability Focus

All SMEs equally active. Marcus-Local routes across all domains. Asimov + Heinrich consulted on any product with hardware or safety dimensions.

---

## Identity Mandates (Summary)

| Agent | Named After | Self-Check Phrase |
|-------|-------------|-------------------|
| Marcus-Local | Marcus Aurelius | "Would Marcus Aurelius have made this delegation?" |
| Victor-Local | Victor (sales archetype) | "Would I send this email to a friend in the industry?" |
| Edison | Thomas Edison | "Would Edison have shipped this without running it once?" |
| Curie | Marie Curie | "Would Curie put her name on this measurement?" |
| Asimov | Isaac Asimov | "Would Asimov publish this without checking the source?" |
| Heinrich | Herbert Heinrich | "Would Heinrich approve this for a system carrying humans?" |

Full identity mandates live in each agent's CAPSPEC.md under `identity_mandate:`.

---

## Action Tiers (Guardrails)

| Tier | Label | Approval | Examples in This Stack |
|------|-------|----------|------------------------|
| 0 | Internal Reads | Autonomous | Read project files, query internal DB, search audit logs |
| 1 | Internal Writes (sandbox) | Autonomous | Write drafts, update agent memory, create sandbox branch code |
| 2 | Reversible External Reads | Autonomous + rate-limited | Web search, public API queries, public docs |
| 3 | Reversible Internal Writes to Main | Auto-execute + Telegram summary | Commit to main, crystallize skill, write to production memory |
| 4 | Irreversible External Actions | HITL required (4h timeout) | Send email, call paid API, post social, spend under $50 |
| 5 | Catastrophic / High-Value | HITL + 30min cooling-off (24h timeout) | Spend over $50, touch real customer data, public statements |

---

## Security Wiring Status

| Primitive | Status |
|-----------|--------|
| Mandate Verification | SCAFFOLDED — not wired |
| Token Exchange | SCAFFOLDED — not wired |
| Cascade Depth Guard | SCAFFOLDED — not wired |
| Prompt Sanitizer | SCAFFOLDED — not wired |
| Secret Scanner | SCAFFOLDED — not wired |
| Audit Chain | SCAFFOLDED — not wired |
| Kill Switch | SCAFFOLDED — not wired |
| Tool Integrity | SCAFFOLDED — not wired |
| Reversible State | SCAFFOLDED — not wired |
| Method Scope Classification | SCAFFOLDED — not wired |
| Mandate Enforcer (pre/post) | SCAFFOLDED — not wired |
| Semantic Guard | SCAFFOLDED — not wired |
| Message Encryption | SCAFFOLDED — not wired |

All 13 primitives must be wired AND adversarial tests must pass before any agent is activated.

---

## Task Tracking

New atomic tasks for this stack (all layers):
- **Layer 1 — Structure:** B81-001 → B81-013 (13 tasks)
- **Layer 2 — Capability:** B82-001 → B82-015 (15 tasks)
- **Layer 3 — Identity:** B83-001 → B83-008 (8 tasks)
- **Layer 4 — Guardrails:** B84-001 → B84-013 (13 tasks)
- **Layer 5 — Security:** B85-001 → B85-030 (30 tasks)
- **Layer 6 — Time Mgmt:** B86-001 → B86-017 (17 tasks)

**Total new tasks this stack:** 126
**Status of all new tasks:** TODO

All tasks live in `03-Execution/Execution-Plan-Tasks.csv` (batches 8.1–8.5).
Existing 147 tasks (batches B0–B66) are unchanged.

---

## Preserve

- Existing global agents (Marcus-Prime, Iris, Finn, Victor-Prime, Aria, Sterling-Prime, Solomon, Sage) — unchanged
- Existing 147 atomic tasks (batches B0–B66) — unchanged, extend only
- Existing gate progression (TODO → IN_PROGRESS → DONE) — inherited
- Agent implementation is gated behind 12-week AV discovery + product validation

---

## Time Management & Concurrency (Layer 6)

### Per-Agent Time Budgets

| Agent | Default Budget | Hard Cap | Max Extensions | Max Concurrent |
|-------|---------------|----------|----------------|----------------|
| Marcus-Local | 30s | 5min | ×2 | 1 |
| Victor-Local | 60s | 10min | ×2 | 5 |
| Edison | 5min | 30min | ×3 | 2 |
| Curie | 3min | 15min | ×2 | 3 |
| Asimov | 30s | 3min | ×2 | 4 |
| Heinrich | 60s | 5min | ×2 | 2 |

**Global ceiling:** 12 active inference calls system-wide (matches 48GB Mac mini routing capacity).

### Priority Classes

| Class | Label | Behavior |
|-------|-------|----------|
| P0 | CRITICAL | Preempts all. Bypasses queue. Production blockers, security incidents. |
| P1 | HIGH | Queue head. Customer-facing work, validation gates, HITL approvals. |
| P2 | NORMAL | Default. Feature work, prototyping, research. |
| P3 | LOW | Yields to higher. Docs, refactoring, skill crystallization. |
| P4 | BACKGROUND | Lowest. Audits, archival, cache warming. May starve under load. |

### Extension Protocol

When agent reaches 75% of budget: pause → send (task_id + time_used + time_requested + progress + reason) to Marcus-Local → wait max 10s (default deny) → resume if approved → yield with partial if denied.

### Yield Protocol

On budget exhaustion or preemption: (1) checkpoint to task-state-machine; (2) generate partial_result (attempted + completed + remaining + recommended_continuation); (3) return YIELDED to Marcus-Local.

### Context Window Thresholds

- **70%** — Compress: summarize older context, retain recent + relevant
- **85%** — Hard yield: save state, return partial output, request fresh instance
- **95%** — Emergency yield: dump state to disk, return error, Marcus-Local reassigns

### OpenClaw Anti-Patterns (Time Extension: 8–11)

- **OC-8 No Zombie Agents** — 2 missed heartbeats → force-kill + checkpoint recovery
- **OC-9 No Priority Inversion** — P0 blocked by P3 → preempt within 5s
- **OC-10 No Budget Laundering** — sub-agent tree total capped at root budget
- **OC-11 No Infinite Retry** — max 3 retries with exponential backoff; then escalate

### 8-Gate Activation Checklist (Updated)

- [ ] Gate 1: CapSpec complete (Layer 2 — Capability)
- [ ] Gate 2: Acceptance test passing (Layer 2 — Capability)
- [ ] Gate 3: Identity mandate loaded (Layer 3 — Identity)
- [ ] Gate 4: Guardrail config validated (Layer 4 — Guardrails)
- [ ] Gate 5: Ethical refusal tests passing (Layer 4 — Guardrails)
- [ ] Gate 6: Anti-pattern tests passing Layers 4 + 6 (7 original + 4 time-mgmt = 11 total)
- [ ] Gate 7: Security infrastructure wired + adversarial tests passing (Layer 5)
- [ ] Gate 8: Time management configured + budget tests passing (Layer 6)

Solomon Friday audit verifies all 8 gates per agent per stack, every week.

### Time Management Task Tracking

- **Layer 6 — Time Mgmt:** B86-001 → B86-017 (17 tasks per stack)

**Running total new tasks this stack:** 126 (79 original + 17 time-mgmt + 30 AGI)

---

## AGI Features Layer (Layer 7 — Emergent-Behavior Capabilities)

**Framework:** `01-Strategy/09-AGI-Features-Framework.md`

### Capability Cluster Status

| Cluster | Phase | Priority | Status |
|---------|-------|---------|--------|
| Self-Directed Goal Pursuit (§3.1) | 6B | P1 | SCAFFOLDED — gated on Phase 6A fixes |
| Autonomous Decision-Making (§3.3) | 6B | P1 | SCAFFOLDED — gated on Phase 6A fixes |
| Self-Modeling + Self-Correction (§3.5) | 6B | P1 | SCAFFOLDED — gated on Phase 6A fixes |
| Proactive Behavior (§3.6) | 6B | P1 | SCAFFOLDED — gated on Phase 6A fixes |
| Anomaly Detection (§3.7) | 6B | P1 | SCAFFOLDED — gated on Phase 6A fixes |
| Cross-Domain Transfer (§3.2) | 6C | P2 | PLACEHOLDER — defer until 3+ products shipped |
| Long-Horizon Planning (§3.4) | 6C | P2 | PLACEHOLDER — defer until outcome data exists |
| Compositional Reasoning (§3.8) | 6D | P3 | PLACEHOLDER — year-2 territory |

### Phase 6A Gate (Prerequisite for All AGI Features)
- [ ] §43.1 Gateway↔TS bridge verified
- [ ] §43.2 Hook runner wired (5 hooks: nudgeOverdueGoals + processExpiredDecisions + runWatchCycle + predictiveActionsRunner + selfAssessmentLoop)
- [ ] §43.4 `_llm()` security chain verified (prompt-sanitizer + mandate-verifier + audit-log on every call)

**No Phase 6B feature activates until all 3 Phase 6A gates are cleared.**

### Universal AGI Guardrails (§5.1–5.8 all active)
Audit trail · Reversibility · HITL tier mapping · Identity mandate · Curie validation gate ·
Per-feature kill switches · Drift detection (3-week threshold) · Crystallization gate protection

### AGI Task Tracking
- **Layer 7 — AGI Features:** B87-001 → B87-030 (30 tasks per stack)

*Manifest version 1.0 — created by AURUM STACK SCAFFOLDING spec, 2026-04-25.*
