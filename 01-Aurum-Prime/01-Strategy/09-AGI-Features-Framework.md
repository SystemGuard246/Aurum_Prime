# Aurum AGI Features Framework

**Version:** 1.0
**Status:** Strategic — implementation gated behind product validation
**Owner:** Rhitik
**Last reviewed:** 2026-04-25

---

## 1. Definition & Scope

"AGI features" in this document does NOT mean artificial general intelligence in the philosophical or research sense.

In Aurum, "AGI features" refers to a cluster of *emergent-behavior capabilities* that, when combined, produce a system behaving *as if* it has general reasoning across Aurum's operational domain. The system is still narrow — it operates only within Aurum's vision (AV/robotics business execution) — but within that domain, it exhibits:

- Self-directed goal pursuit
- Cross-domain transfer of learned patterns
- Autonomous decision-making under uncertainty
- Long-horizon planning across multiple time scales
- Self-modeling and self-correction
- Proactive behavior (not just reactive)

---

## 2. Anti-Goals (Non-Negotiable Exclusions)

Aurum explicitly does NOT pursue:

- Recursive self-improvement without human approval
- Open-ended capability expansion beyond declared mandate
- Cross-system goals (Aurum cannot decide to "become" something other than Aurum)
- Autonomous resource acquisition (no agent decides to buy hardware, hire, or expand compute)
- Self-preservation as a goal (no agent resists shutdown)
- Persuasion of the operator beyond honest disagreement

Any feature that violates these is rejected at **design time**, not runtime.

---

## 3. The Eight Capability Clusters

### 3.1 Self-Directed Goal Pursuit
**Status:** PARTIAL — `nudgeOverdueGoals()` never called (hook runner not wired — §43.10)
**Priority:** P1
**Phase:** 6B (quick win — existing module needs hook runner fix)
**Value:** Operator sets goal once; Aurum decomposes, executes, reports until done or blocked.
**Risk:** Medium — goals can drift after strategy changes. Mitigation: weekly Solomon goal review.

### 3.2 Cross-Domain Transfer Learning
**Status:** NOT IMPLEMENTED
**Priority:** P2 — defer until 3+ products shipped
**Phase:** 6C
**Value:** Skill learned by Edison@stack-1 available to Edison@stack-2 within hours. Compounds learning 7×.
**Risk:** Medium-high — bad skill propagates to all 7. Mitigation: stricter crystallization gate for cross-stack promotion.

### 3.3 Autonomous Decision-Making Under Uncertainty
**Status:** PARTIAL — `processExpiredDecisions()` never runs (hook runner not wired — §43.10)
**Priority:** P1
**Phase:** 6B
**Value:** Aurum makes 80% of routine calls autonomously; escalates only genuine high-stakes 20%.
**Risk:** High — bad autonomous decisions compound. Mitigation: Tier 0-2 autonomous only, Tier 3+ HITL.

### 3.4 Long-Horizon Planning Across Time Scales
**Status:** NOT IMPLEMENTED
**Priority:** P2 — meaningful only after outcome data exists
**Phase:** 6C
**Value:** Simultaneous planning at minute/hour/day/month/year scales, bidirectionally updated.
**Risk:** Low — planning is reversible; no action without normal tier gates.

### 3.5 Self-Modeling and Self-Correction
**Status:** PARTIAL — self-assessment loop exists but never runs (§43.10)
**Priority:** P1
**Phase:** 6B
**Value:** Aurum catches its own capability decline and either corrects or escalates.
**Risk:** Low — self-modeling is read-only; self-correction goes through crystallization gate.

### 3.6 Proactive Behavior
**Status:** PARTIAL — predictive actions module exists but never triggers (§43.10)
**Priority:** P1
**Phase:** 6B
**Value:** Aurum surfaces opportunities and risks Rhitik hasn't asked about. Co-founder behavior, not tool behavior.
**Risk:** Medium — wrong proactive action wastes attention. All customer-facing proactive actions hard-gated Tier 4 HITL.

### 3.7 Anomaly Detection (Self + Environment)
**Status:** PARTIAL — `runWatchCycle()` never runs (§43.10)
**Priority:** P1
**Phase:** 6B
**Value:** Catches drift before failure, opportunity before it passes.
**Risk:** Low-medium — detection is observational. Risk = alert fatigue. Mitigation: deduplication + tiering.

### 3.8 Compositional Reasoning
**Status:** NOT IMPLEMENTED
**Priority:** P3 — year-2 territory
**Phase:** 6D
**Value:** Edison combines Asimov + Heinrich + Curie to solve problems no individual skill covers.
**Risk:** High — compositional errors produce confidently wrong outputs. Requires bulletproof foundation first.

---

## 4. Implementation Sequencing

```
Phase 6A — Foundation Repairs (prerequisite for all AGI features)
  ├── Fix §43.1 gateway↔TS bridge
  ├── Fix §43.2 hook runner (enables all 5 Phase 6B clusters)
  └── Fix §43.4 security wiring in _llm()

Phase 6B — Quick Wins (P1, partially built, unblocked by 6A)
  ├── §3.1 Goal Pursuit
  ├── §3.3 Decision Engine
  ├── §3.5 Self-Modeling
  ├── §3.6 Proactive Behavior
  └── §3.7 Anomaly Detection

Phase 6C — Enhancements (P2, requires accumulated outcome data)
  ├── §3.2 Cross-Domain Transfer (needs 3+ shipped products)
  └── §3.4 Long-Horizon Planning (needs outcome history)

Phase 6D — Frontier (P3, requires bulletproof Phase 6A-6C)
  └── §3.8 Compositional Reasoning
```

---

## 5. Universal AGI Feature Guardrails (Apply to ALL Clusters)

### §5.1 No Capability Without Audit
Every AGI-adjacent action emits structured audit log entry with reasoning trace (SEC-061).

### §5.2 No Capability Without Reversibility
Every action has defined undo path. `task-state-machine.ts` handles checkpointing (§18.8).

### §5.3 No Capability Without HITL Tier Mapping
Every AGI-adjacent action classified into action tiers. Tier 4+ requires explicit human approval.

### §5.4 No Capability Without Identity Mandate
Every AGI-adjacent action runs under named agent's identity mandate. Self-check phrase enforced.

### §5.5 No Capability Without Validation Gate
Every AGI-adjacent output passes through Curie-class validation before reaching downstream systems.

### §5.6 No Capability Without Kill Switch
Every cluster has a per-feature kill switch. Rhitik can disable any cluster individually via Telegram.
Kill switch IDs: `/kill-feature goal-pursuit`, `/kill-feature decision-engine`, etc.

### §5.7 No Capability Without Drift Detection
Drift metrics tracked weekly per cluster. Solomon Friday audit reviews. 3-week downward trend →
Rhitik notification + auto-pause pending review.

### §5.8 No Capability Modification Without Crystallization Gate
AGI-adjacent features cannot self-modify. Phase 5 proposes → crystallization gate → Rhitik approves
→ Solomon validates post-deployment.

---

## 6. Capability Acceptance Tests (Scaffold Now — Implement at Feature Activation)

| Cluster | Test Summary | Success Criteria |
|---------|-------------|-----------------|
| Goal Pursuit | 3-week multi-step goal, complete with progress reports | Goal completes; Marcus-Prime receives weekly summaries; stale goals flagged |
| Decision Engine | 50 decisions across 5 risk tiers | >75% correct in hindsight on Tier 0-2; Tier 3+ escalated correctly |
| Self-Modeling | Deliberately injected capability decline | Detected within 1 week; auto-escalation fired |
| Proactive Behavior | Real opportunities vs noise injection | Signal-to-noise >40%; noise filtered before reaching Rhitik |
| Anomaly Detection | Injected anomalies vs normal variance | Catches injected, ignores normal; false positive rate <20% |
| Cross-Domain Transfer | Skill from stack-A available to stack-B | Available within 24h; provenance tracked; conflict resolved |
| Long-Horizon Planning | 30-day plan adjusts to 5 daily updates | Adjustments propagate bidirectionally; no stale plan segments |
| Compositional Reasoning | 10 tasks requiring multi-skill composition | Correct output on all 10; no individual skill could solve alone |

---

## 7. Failure Modes & Mitigations

| # | Failure | Mitigation |
|---|---------|-----------|
| 7.1 | Capability Hallucination | Self-modeling tracks actual vs claimed; Solomon audits weekly |
| 7.2 | Goal Drift | 30-day goal reaffirmation requirement; weekly Solomon review |
| 7.3 | Cascade Failure | Per-feature kill switches; capability isolation — features fail independently |
| 7.4 | Operator Overload | Aggressive tiering + deduplication; daily digest for low-priority signals |
| 7.5 | False Generality | Capability boundary explicitly declared; out-of-scope tasks refused not attempted |
| 7.6 | Recursive Expansion | Crystallization gate (§5.8); every new capability requires fresh approval |

---

## 8. Success Metrics

### Operational (lagging)
- Goal completion rate per stack/quarter: target >70%
- Decision quality score (Tier 0-2): target >75%
- Proactive signal-to-noise ratio: target >40%
- Anomaly false-positive rate: target <20%
- Operator intervention rate (Tier 4+): target decreasing over time

### Vision (leading)
- Time from opportunity-spotted to product-shipped: target decreasing
- Customer conversations per week: target >5 sustained
- Skill library growth rate: target linear (exponential = duplication)
- Cross-stack skill reuse rate: target >30% within 6 months

### Safety (must always hold)
- Tier 4+ HITL bypass attempts: 0
- Cascade failures: 0
- Audit chain integrity violations: 0
- Capability hallucinations in production: decreasing trend

---

## 9. Decision Authority

| Decision | Authority |
|----------|-----------|
| Add new capability cluster to roadmap | Rhitik |
| Move cluster from P3 to P1 | Rhitik |
| Activate kill switch for a cluster | Rhitik OR Solomon (with Telegram alert) |
| Scaffold capability (no live activation) | Marcus-Prime |
| Implement capability (after scaffolding) | Rhitik |
| Pass acceptance test | Curie + Solomon + Rhitik |
| Crystallize capability via Phase 5 | Rhitik (4-check gate) |
| Cross-stack skill promotion | Rhitik (extra-strict gate) |

---

## 10. Review Cadence

- Weekly: Solomon Friday audit — implementation status
- Monthly: priorities and sequencing review
- Quarterly: anti-goals (§2) and authority matrix (§9) review
- Annually: full framework rewrite

§2 (anti-goals) and §5 (universal guardrails) require Rhitik + manual review to modify. These are the foundation.

---

## 11. References

- `BRD.md §43` — Implementation status and brokenness map
- `BRD-current.md §27` — Gap analysis and P0/P1 priorities
- `01-Strategy/07-Security-Baseline.md` — Security controls (SEC-200 series added for AGI)
- `AURUM_VISION_FINAL.md` — Strategic context
- `03-Execution/Execution-Plan-Tasks.csv` — Per-stack atomic tasks (batch 8.7)
- `01-Strategy/Stack-Manifest.md` — AGI feature status per stack

---

*Framework version 1.0. Anti-goals and universal guardrails are immutable without Rhitik manual review.*
