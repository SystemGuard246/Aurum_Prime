# Aurum-Prime — Agent Scaffolding

Every stack has the **same 5 agents** as Prime: Marcus, Iris, Victor, Archimedes, Solomon. Permissions (MANDATE.json) are byte-identical across stacks. Only SOUL.md and default output ordering differ.

Each agent directory will contain, at activation:

```
<agent>/
├── index.ts         ← agent entry point + graph node
├── SOUL.md          ← voice, tone tuned for prime (cross-domain)
└── MANDATE.json     ← permission boundary (BYTE-IDENTICAL to all stacks)
```

## The 5 Global Agents

| Dir | Agent | Role |
|---|---|---|
| `marcus/` | Marcus-Prime | Global Orchestrator — routes across all stacks |
| `iris/` | Iris | Opportunity Scanner — SAM.gov, SBIR, grants, commercial, arXiv |
| `victor/` | Victor-Prime | Proposal + Product Engine |
| `archimedes/` | Archimedes | Demo Coordinator |
| `solomon/` | Solomon | Strategy + Capital |

## Prime Directive

`src/agents/mythos/prime-directive.ts` — byte-identical across all stacks. Cross-stack integrity check enforces this at cold start.
---

## Stack Roster — V1 (6 Active Agents + 3 V2 Placeholders)

> Extended per AURUM STACK SCAFFOLDING spec (2026-04-25).
> These are **per-stack cloned instances** — not shared with other stacks.
> Architecture is v2-ready: adding 3 placeholders requires no breaking changes.

---

### Active Agents — V1

| Role | Agent | Reports To | Default Invoker | Status |
|------|-------|------------|-----------------|--------|
| Stack Orchestrator | **Marcus-Local** | Marcus-Prime (global) | — | SCAFFOLDED |
| Sales / Customer Conversations | **Victor-Local** | Marcus-Local | Marcus-Local | SCAFFOLDED |
| Prototype Engineer | **Edison** | Marcus-Local | Marcus-Local | SCAFFOLDED |
| Validation Scientist | **Curie** | Marcus-Local | Marcus-Local | SCAFFOLDED |
| Robotics SME (ROS 2, MCAP) | **Asimov** | Edison | Edison only | SCAFFOLDED |
| Functional Safety SME (ISO 26262, UL 4600) | **Heinrich** | Curie | Curie only | SCAFFOLDED |

**Enforcement:** SMEs (Asimov, Heinrich) cannot be invoked by Business Tier directly.
All SME calls must route through the Senior Engineer that owns them.

---

### V2 Placeholders — Do Not Implement

| Agent | Role | Status | Promotion Trigger |
|-------|------|--------|-------------------|
| **Sterling-Local** | Capital tracking + unit economics per stack | PLACEHOLDER — scaffold only | Sterling-Prime cannot keep up with unit economics across 3+ active products simultaneously |
| **Archimedes-Local** | Research Scientist | PLACEHOLDER — scaffold only | Iris-Prime bottlenecked on stack-specific research; stacks waiting on her |
| **Kalman** | Sensor fusion, state estimation, controls | PLACEHOLDER — scaffold only | Edison repeatedly stuck on sensor fusion problems Asimov cannot answer |

---

### Reporting Lines (Enforced — Identical Across All 7 Stacks)

```
Marcus-Prime (global)
  └── Marcus-Local            ← stack orchestrator
        ├── Victor-Local      ← sales / customer conversations
        ├── Edison            ← prototype engineer
        │     └── Asimov      ← robotics SME (invoked only by Edison)
        └── Curie             ← validation scientist
              └── Heinrich    ← safety SME (invoked only by Curie)
```

---

### Coordination Modes

**SOLO MODE** (default, v1 — year 1):
Stack runs end-to-end on its own 6 agents. No cross-stack dependencies.
Can scout an opportunity, build a technical product, validate it, and sell it — alone.

**SWARM MODE** (architecture ready from day 1, primary use year 2+):
Marcus-Prime decomposes a goal across multiple stacks. Each stack runs its assigned slice
in solo mode. Results bubble up to Marcus-Prime for synthesis.
No direct agent-to-agent calls across stack boundaries. Ever.

---

### Stack Capability Focus

All SMEs equally active. Marcus-Local routes across all domains. Asimov + Heinrich consulted on any product with hardware or safety dimensions.

---

### Agent Files (Scaffold — Create at Activation Gate)

```
agents/
├── marcus-local/
│   ├── CAPSPEC.md          ← capability specification + identity mandate + guardrail config
│   ├── SOUL.md             ← voice and tone (stack-specific)
│   └── MANDATE.json        ← signed permission boundary (authored at activation)
├── victor-local/
│   ├── CAPSPEC.md
│   ├── SOUL.md
│   └── MANDATE.json
├── edison/
│   ├── CAPSPEC.md
│   ├── SOUL.md
│   └── MANDATE.json
├── curie/
│   ├── CAPSPEC.md
│   ├── SOUL.md
│   └── MANDATE.json
├── asimov/
│   ├── CAPSPEC.md
│   ├── SOUL.md
│   └── MANDATE.json
├── heinrich/
│   ├── CAPSPEC.md
│   ├── SOUL.md
│   └── MANDATE.json
├── sterling-local/
│   └── PLACEHOLDER.md      ← v2 placeholder only
├── archimedes-local/
│   └── PLACEHOLDER.md      ← v2 placeholder only
└── kalman/
    └── PLACEHOLDER.md      ← v2 placeholder only
```

**Gate:** Do not create CAPSPEC.md, SOUL.md, or MANDATE.json until all 7 activation gates
are cleared per agent (CapSpec → Acceptance Test → Identity Mandate → Guardrail Config →
Ethical Refusal Tests → Anti-Pattern Tests → Security Infrastructure Wired).

---

### 7-Gate Activation Checklist (Per Agent)

- [ ] Gate 1: CapSpec complete (Layer 2 — Capability)
- [ ] Gate 2: Acceptance test passing (Layer 2 — Capability)
- [ ] Gate 3: Identity mandate loaded (Layer 3 — Identity)
- [ ] Gate 4: Guardrail config validated (Layer 4 — Guardrails)
- [ ] Gate 5: Ethical refusal tests passing (Layer 4 — Guardrails)
- [ ] Gate 6: Anti-pattern tests passing (Layer 4 — Guardrails)
- [ ] Gate 7: Security infrastructure wired AND adversarial tests passing (Layer 5 — Security)

Solomon Friday audit verifies all 7 gates per agent per stack, every week.

---

### Solomon Friday Audit Extensions (V1 Roster)

- Verify all 6 active agents have identical roster structure across all 7 stacks
- Verify reporting lines are intact (Asimov→Edison, Heinrich→Curie — not direct to business tier)
- Verify V2 placeholders are documented (PLACEHOLDER.md) but inactive (no CAPSPEC, no MANDATE)
- Verify cross-stack isolation: no direct agent-to-agent calls across stack boundaries
- Sample 3 outputs per agent per week and grade identity mandate adherence (0–1 scale)
- Alert Rhitik if any agent scores below 0.7 adherence

---

*This section added by AURUM STACK SCAFFOLDING spec. Existing 5-agent global tier (Marcus-Prime, Iris, Finn, Victor-Prime, Aria, Sterling-Prime, Solomon, Sage) is unchanged.*
