# Role & Task Delegation — Business Operations Across the Seven Stacks

This document assigns **default ownership** of every business operation to a specific Aurum stack. It does **not** restrict capability — every stack has every agent and every command, per `05-Multi-Stack-Architecture.md`. Delegation here means:

1. Which stack **initiates** a given workflow by default
2. Which stack's operator sees it in their **morning brief first**
3. Which stack **owns the ledger events** for that workflow
4. Which stack is **on the hook** for the success metric

Anything can be pulled to any stack. Delegation is the "happy path," not a fence.

---

## The Seven Operator Roles and Their Lanes

| Stack | Operator | Bias | Business Functions Owned by Default |
|---|---|---|---|
| **01 Prime** | Founder | Strategic orchestration | Climb-phase advancement, cross-stack arbitration, founder-only decisions, investor relationships above $500K ask, founding-team hires |
| **02 Engineering** | CTO / Head of Engineering | Tech + architecture + benchmarks | Tech hiring, ADR + RFC writing, tech roadmap, benchmarks, compute budget, open-source posture, technical due-diligence responses |
| **03 Commercial** | Head of Sales / BD | Pipeline + pilots + customer demos + marketing | Sales pipeline, pilot contracts, demo scheduling, OEM BD, content marketing, conference presence, SBIR/STTR proposals, government RFP response |
| **04 Capital** | CFO / Head of Finance | P&L + cap table + investors + compliance | Monthly close, runway modeling, burn control, investor pipeline ≤ $500K, cap-table events, SAFE/priced-round structuring, CMMC/ITAR compliance evidence, vendor legal review, insurance |
| **05 Executive** | CEO / COO (non-founder) | Synthesis + board + M&A + external narrative | Board meetings, cross-stack synthesis, M&A pursuit, press/PR, strategic partnerships, HR policy, people-ops, culture, performance reviews |

Prime sits above — not inside — the other four lanes. When operators disagree, Prime arbitrates.

---

## Business Operations Coverage — Every Function, Every Stack

This is the concrete mapping. For each function, "Default Stack" is the one that owns the workflow today. "Secondary Stack" is the redundancy target if the primary is offline. "Climb-phase activation" is when that function becomes non-trivial in the business.

### Strategy & Execution

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| Climb-phase advancement | Prime | Executive | Phase 0+ | `climb.phase_advanced` |
| Cross-stack arbitration | Prime | Executive | Phase 1+ | `handoff.resolved` |
| Daily 9AM brief | Every stack (operator-biased) | — | Phase 0+ | `brief.delivered` |
| Weekly ops review | Executive | Prime | Phase 3+ | `ops.week_closed` |
| Monthly board memo | Executive | Prime | Phase 3+ | `board.memo_sent` (HITL-gated) |
| Annual planning cycle | Prime + Executive (co) | — | Phase 4+ | `plan.cycle_opened` |

### Engineering

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| Tech roadmap | Engineering | Prime | Phase 1+ | `adr.finalized` |
| Architecture decision records | Engineering | — | Phase 1+ | `adr.finalized` |
| Benchmarks (swarm, latency, recovery) | Engineering (via Archimedes) | Prime | Phase 0+ | `bench.run_logged` |
| Open-source + dependency hygiene | Engineering | — | Phase 1+ | `dep.audit_logged` |
| Security review before release | Engineering + Prime (co) | Capital | Phase 2+ | `release.security_signed` |
| Tech hiring pipeline | Engineering | Executive | Phase 2+ | `hr.candidate_logged` |
| Technical due-diligence response | Engineering | Executive | Phase 3+ | `dd.tech_packet_sent` (HITL) |

### Commercial — Sales + BD + Marketing

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| SAM.gov scan + scoring | Commercial (via Iris) | Prime | Phase 0+ | `opportunity.discovered` / `.scored` |
| SBIR.gov / grants.gov scan | Commercial | Prime | Phase 1+ | `opportunity.discovered` |
| Government proposal draft | Commercial (via Victor) | Executive | Phase 2+ | `product.drafted` |
| Government proposal submit | Commercial (HITL) | Prime (HITL) | Phase 2+ | `product.sent` |
| Commercial pilot agreement | Commercial | Capital | Phase 1+ | `pilot.contract_drafted` |
| Demo scheduling + logistics | Commercial (via Archimedes) | — | Phase 1+ | `demo.scheduled` |
| After-action report (AAR) | Commercial | — | Phase 1+ | `demo.after_action` |
| Content marketing (playbook, whitepaper, capability statement, one-pager) | Commercial (via Victor) | Prime | Phase 0+ | `product.drafted` |
| Website + landing pages | Commercial | Engineering | Phase 0+ | `web.change_logged` |
| Conference + event presence | Commercial | Executive | Phase 2+ | `event.registered` |
| Dual-use / commercial OEM licensing (non-prime) | Commercial | Capital | Phase 4+ | `oem.deal_stage_changed` |
| Congressional markup + NDAA tracking | Commercial (via Iris) | Prime | Phase 3+ | `intel.markup_logged` |
| Think-tank commentary (RUSI, CSIS, CNAS, War on the Rocks) | Commercial (via Iris) | Prime | Phase 1+ | `intel.commentary_logged` |
| Competitor contract-award tracking (USASpending) | Commercial (via Iris) | Prime | Phase 0+ | `intel.competitor_award_logged` |

### Capital — Finance + Compliance + Legal

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| Monthly P&L close | Capital (via Solomon) | Prime | Phase 1+ | `pl.monthly_closed` |
| Burn + runway modeling | Capital | Prime | Phase 0+ | `runway.updated` |
| Cost rollup (LLM, infra, tooling) | Capital | Engineering | Phase 0+ | `cost.daily_rollup` |
| Cap-table maintenance | Capital | Prime | Phase 1+ | `captable.event_logged` |
| SAFE note / priced round prep | Capital + Prime (co) | Executive | Phase 3+ | `round.stage_changed` |
| Investor pipeline (small asks, ≤ $500K) | Capital (via Solomon) | Prime | Phase 1+ | `investor.contact_logged` |
| Investor pipeline (large asks, > $500K) | Prime + Executive (co) | Capital | Phase 3+ | `investor.contact_logged` |
| SBIR award financial admin | Capital | Commercial | Phase 2+ | `award.admin_logged` |
| Federal contract financial admin | Capital | Commercial | Phase 3+ | `award.admin_logged` |
| CMMC Level 1 evidence | Capital | Engineering | Phase 0+ | `compliance.evidence_logged` |
| CMMC Level 2 evidence | Capital | Engineering | Phase 2+ | `compliance.evidence_logged` |
| ITAR registration + ongoing compliance | Capital | Prime | Phase 2+ | `itar.event_logged` |
| Vendor legal review | Capital | Executive | Phase 1+ | `vendor.contract_logged` |
| Insurance (E&O, cyber, D&O) | Capital | Executive | Phase 2+ | `insurance.policy_logged` |
| Audit export (CMMC/FedRAMP) | Capital | — | Phase 2+ | `audit.export_generated` |

### Executive — Board, M&A, Narrative, People

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| Board packet + agenda | Executive (via Solomon draft) | Prime | Phase 3+ | `board.packet_drafted` |
| Board memo dispatch | Executive (HITL 2-of-2) | Prime | Phase 3+ | `board.memo_sent` |
| Press / PR response | Executive (HITL) | Prime (HITL) | Phase 2+ | `press.response_drafted` |
| M&A inbound screening | Executive | Prime | Phase 4+ | `ma.inbound_logged` |
| M&A outbound pursuit | Executive + Prime (co) | — | Phase 4+ | `ma.outbound_stage_changed` |
| Strategic narrative + messaging | Executive + Commercial (co) | Prime | Phase 2+ | `narrative.version_logged` |
| HR policy authoring | Executive | Capital | Phase 2+ | `hr.policy_logged` |
| Offer letters + comp bands | Executive | Capital | Phase 2+ | `hr.offer_drafted` (HITL) |
| Onboarding / offboarding | Executive | — | Phase 2+ | `hr.lifecycle_logged` |
| Performance reviews | Executive | — | Phase 3+ | `hr.review_logged` |
| Equity grants (post-hire) | Executive + Capital (co) | Prime | Phase 2+ | `equity.grant_logged` (HITL) |
| Culture + ops cadence | Executive | Prime | Phase 2+ | `culture.ritual_logged` |

---

## Defense-Specific Operations

These lanes exist because Aurum is building for the defense customer. They do not map cleanly to generic business functions, they have their own lifecycles, and they have their own failure modes. The vision and climb plan depend on every one of these lanes being actively operated.

### Clearance Lifecycle — Facility + Personnel

Phase 2 sees `SECRET facility clearance in motion`; Phase 3 sees `FCL granted`; Phase 4+ requires personnel SECRET and selective TS/SCI for classified program participation (`02-Climb-Plan-Dynamic-Runbook.md`).

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| FSO sponsorship identification + DCSA liaison | Capital | Executive | Phase 2+ | `clearance.dcsa_contact_logged` |
| SECRET facility clearance (FCL) pursuit | Capital | Executive | Phase 2+ | `clearance.fcl_stage_changed` |
| SECRET personnel clearances (founder + key staff) | Capital | Executive | Phase 2+ | `clearance.personnel_stage_changed` |
| TS / SCI personnel clearances | Capital + Executive (co) | Prime | Phase 4+ | `clearance.personnel_stage_changed` |
| DD Form 254 classification guidance per contract | Capital | Engineering | Phase 3+ | `dd254.logged` |
| Classified-work SOP + information-system authorization | Capital + Engineering (co) | Prime | Phase 3+ | `classified.sop_version_logged` |
| Reciprocity + cross-program clearance transfers | Capital | Executive | Phase 4+ | `clearance.reciprocity_logged` |

### Prime Teaming — Defense Integrators (Distinct from Commercial OEM)

Primes are defense integrators Aurum must sub to or partner with to reach Programs of Record (Lockheed, Northrop, Raytheon, Anduril, General Atomics, Kratos, Textron, GDLS, Boeing Defense). Conflating them with commercial OEM deals creates lane collision and leaves this critical lane unowned.

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| Prime teaming inquiry (intro, mutual-interest) | Executive + Prime (co) | Commercial | Phase 3+ | `prime.teaming_inquiry_drafted` |
| Prime NDA execution | Capital + Executive (co) | Prime | Phase 3+ | `prime.nda_signed` |
| Prime teaming agreement (LOI → signed) | Executive + Prime (co) | Capital | Phase 4+ | `prime.teaming_stage_changed` |
| Prime-subcontract delivery | Commercial (exec PM'd) | Engineering | Phase 4+ | `prime.subcontract_milestone_logged` |
| Prime licensing (autonomy layer → LM, NG, RTX, GA-ASI) | Prime + Executive (co) | Capital | Phase 5+ | `prime.license_stage_changed` |
| Prime-relationship health audit (quarterly) | Executive | Prime | Phase 4+ | `prime.relationship_audit_logged` |

### Legislative + Procurement Intelligence

The vision expects Iris to track NDAA markups, Congressional appropriations, AUKUS/NATO procurement, and think-tank commentary from Phase 1 onward, maturing to full legislative intelligence at Phase 4 (`01-Vision-Strategic-Builder-Path.md`, Phase 4 activities). Iris scans, Commercial synthesizes pipeline impact, Executive + Prime own strategic response.

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| Think-tank / RUSI / CSIS / CNAS commentary tracking | Commercial (via Iris) | Prime | Phase 1+ | `intel.commentary_logged` |
| Congressional budget markup tracking | Commercial (via Iris) | Prime | Phase 3+ | `intel.markup_logged` |
| NDAA provision tracking | Commercial (via Iris) | Executive | Phase 3+ | `intel.ndaa_logged` |
| Replicator / CCA / RCV / FTUAS acquisition-strategy watching | Commercial (via Iris) | Prime | Phase 2+ | `intel.por_strategy_logged` |
| AUKUS Pillar 2 + NATO allied procurement signals | Executive + Commercial (co) | Prime | Phase 4+ | `intel.allied_signal_logged` |
| Competitor contract-award tracking (USASpending) | Commercial (via Iris) | Prime | Phase 0+ | `intel.competitor_award_logged` |

### Foreign Military Sales (FMS)

Phase 4 climb-plan exit criterion: "First FMS customer. Australia (AUKUS) or Ukraine (active conflict)" (`01-Vision-Strategic-Builder-Path.md`). Phase 5 expands to UK, Canada, Poland, Finland, Baltics, Taiwan.

| Function | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| FMS opportunity identification | Commercial + Executive (co) | Prime | Phase 4+ | `fms.opportunity_logged` |
| ITAR export license application (DDTC) | Capital | Executive | Phase 4+ | `itar.license_stage_changed` |
| EAR99 / ECCN / USML country-review | Capital | Engineering | Phase 4+ | `export.review_logged` |
| AUKUS Pillar 2 working-group engagement | Executive + Prime (co) | Commercial | Phase 4+ | `aukus.engagement_logged` |
| NATO STANAG alignment review | Engineering + Capital (co) | Executive | Phase 4+ | `stanag.alignment_logged` |
| First FMS contract execution | Commercial + Capital (co) | Executive | Phase 4+ | `fms.contract_signed` (HITL 2-of-2) |
| Active-conflict customer (Ukraine-equivalent) | Prime + Executive (co) | Capital | Phase 4+ | `fms.active_conflict_logged` (HITL 2-of-2) |
| FMS sustainment / parts / upgrades ARR tracking | Capital | Commercial | Phase 5+ | `fms.sustainment_logged` |

---

## Flywheel & Moat Ownership — The $1B Compounding Engine

The vision's central thesis: **deployed platforms → operational telemetry → better models → more capability → more deployments → more telemetry** (`01-Vision-Strategic-Builder-Path.md`, "The Flywheel"). The moat is not the software — the software is the substrate. The flywheel is the moat.

Every phase must turn the flywheel. Without named ownership across stacks, the flywheel quietly dies and we become a vendor with capped margins instead of an integrator with compounding returns.

| Flywheel Component | Default | Secondary | Activation | Ledger event kind |
|---|---|---|---|---|
| Simulation telemetry capture (Isaac, Gazebo, PX4 SITL) | Engineering | Prime | Phase 0+ | `telemetry.sim_run_logged` |
| Field-demo telemetry capture | Engineering (via Archimedes) | Commercial | Phase 2+ | `telemetry.field_run_logged` |
| Customer data-rights clauses in every pilot + contract | Capital + Commercial (co) | Executive | Phase 1+ | `contract.data_rights_clause_logged` |
| Fleet telemetry pipeline infrastructure | Engineering | Prime | Phase 3+ | `telemetry.pipeline_deployed` |
| Model-improvement capability delta (held-out contested scenario) | Engineering | Prime | Phase 3+ | `flywheel.delta_measured` |
| PoR + prime-subcontract data-rights retention (blocker clauses) | Prime + Capital (co) | Executive | Phase 4+ | `contract.data_rights_retained` |
| Moat narrative + competitive positioning (investor + DD) | Prime + Executive (co) | Commercial | Phase 2+ | `narrative.moat_version_logged` |
| Cross-platform data-reuse permissions (sustainment ARR enabler) | Capital + Engineering (co) | Commercial | Phase 5+ | `contract.data_reuse_logged` |
| Weekly flywheel audit (Friday, per operating discipline) | Prime | Executive | Phase 0+ | `flywheel.weekly_audit_logged` |

### The Friday Flywheel Audit (Prime)

Per the vision's operating discipline, every Friday Prime asks:

1. Did the flywheel turn this week? Which step (1–6 per the vision diagram)?
2. Which step is weakest? Why?
3. What single move next week turns it harder?

Solomon drafts from the week's `telemetry.*`, `flywheel.*`, and `contract.data_rights_*` events. Prime signs. Logged as `flywheel.weekly_audit_logged`. **Missing two consecutive Friday audits raises a Critical signal** — the moat is not being tended, and Prime must escalate to Executive for an emergency synthesis.

### Why Flywheel Ownership Must Be Named

Without explicit ownership:
- Engineering builds telemetry pipelines nobody uses commercially (Phase 3+ risk)
- Commercial signs pilots without data-rights clauses (Phase 1+ risk — irreversible)
- Capital lets primes extract data-rights in subcontracts (Phase 4+ risk — moat-destroying)
- Prime narrates a moat that doesn't actually exist in the contracts (investor + DD risk)

Naming the owners above prevents each failure mode.

---

## How the Same 5 Agents Behave Differently Per Stack

Each stack runs the same Marcus, Iris, Victor, Archimedes, Solomon — but `src/agents/<agent>/SOUL.md` and `src/config/bias.ts` tune behavior to the operator's lane. Mandates (`MANDATE.json`) are byte-identical across stacks — capability does not drift, only emphasis.

### Marcus — Orchestrator

| On… | Default brief leads with | Default routing priority |
|---|---|---|
| Prime | Open handoffs, climb-phase status, today's founder-only decisions | Strategy > Compliance > everything else |
| Engineering | Overdue ADRs, benchmark drift, tech-hiring pipeline | Engineering > Commercial > Capital |
| Commercial | Top 3 opportunities by score, overdue demo follow-ups, pilot expiry dates | Commercial > Engineering > Capital |
| Capital | Runway delta, monthly close status, overdue vendor invoices, compliance evidence gaps | Capital > Compliance > Commercial |
| Executive | Cross-stack rollup, board-prep status, HR + people signals, press/M&A pulse | Executive > Prime > Capital |

### Iris — Opportunity Scanner

Same sources, same scoring, same ITAR flag logic. Bias changes which opportunities surface first:
- Prime: highest-stage opportunity (closest to revenue ladder advancement)
- Engineering: RFPs with embedded tech challenges or SBIR topics
- Commercial: fastest-to-close pilots and demos
- Capital: RFPs with the best unit economics + the cleanest payment terms
- Executive: OEM pipeline signals + press-worthy wins

### Victor — Proposal + Product Engine

Same template library, same HITL gates. Bias changes default output:
- Prime: climb-phase-advancing product type
- Engineering: technical white papers, ADRs, SBIR Phase I proposals
- Commercial: capability statements, pilot agreements, one-pagers, commercial proposals
- Capital: investor memos, cap-table summaries, board financial packets
- Executive: board narratives, press statements, M&A letters of interest

### Archimedes — Demo Coordinator

Same demo/AAR mechanics. Bias changes which demos appear first:
- Prime: next milestone demo advancing the climb plan
- Engineering: benchmark-focused test runs
- Commercial: customer-facing demos with a pilot at the end of the funnel
- Capital: demos tied to award reimbursement milestones
- Executive: investor + board demos

### Solomon — Strategy + Capital

Same financial, OKR, investor, OEM, and CMMC tracking. Bias changes default query:
- Prime: climb phase + signals-met table
- Engineering: engineering burn + compute budget + tech-hire ROI
- Commercial: pipeline $ + conversion rates + pilot LTV
- Capital: P&L + runway + cap table + investor stage view
- Executive: cross-stack rollup + board KPIs + M&A synthesis

---

## Handoff Contracts — The Ledger Is the Contract

Stacks don't call each other directly. They emit handoff events to the shared ledger (`~/Sync/Aurum-Shared/ledger.jsonl`); other stacks read and react. Every handoff is a typed contract, enforced by schema validation at ledger-consumer time.

### Standard handoff envelope

```json
{
  "kind": "handoff.emitted",
  "from_stack": "commercial",
  "to_stack": "capital",
  "business_function": "pilot.contract_signed",
  "reference_id": "pilot-2026-0421-firedept-slo",
  "context": "Pilot signed $8K with SLO Fire. Need invoice + revenue recognition.",
  "constraints": ["CMMC L1 evidence required", "ITAR clean"],
  "expect_reply_by": "2026-04-30T23:59:59Z",
  "hitl_required_for_execute": true
}
```

The receiving stack's Marcus reads on next consumer tick, queues the task in local DB, briefs the operator in next brief, logs `handoff.resolved` when done.

### Common handoff flows (happy paths)

| Flow | From → To | Trigger | Expected turnaround |
|---|---|---|---|
| Opportunity → Proposal | Commercial → Commercial (Iris → Victor) | `opportunity.scored > 70` | 24h draft |
| Pilot signed → Invoice | Commercial → Capital | `pilot.contract_signed` | 72h invoice draft |
| Demo AAR → Benchmark | Commercial → Engineering | `demo.after_action` | 24h benchmark captured |
| CMMC gap found → Fix plan | Capital → Engineering | `compliance.gap_detected` | 7d remediation plan |
| Board memo needed → Draft | Executive → Executive (Solomon) | weekly cron | 48h draft |
| Press inquiry → Response | Any → Executive | `press.inquiry_received` | 4h triage |
| Large-ask investor → Founder | Capital → Prime | `investor.contact_logged && ask > $500K` | 24h founder response |
| Climb-phase advance vote | Prime → Executive | `climb.signal_met (final)` | 72h ack + co-sign |

---

## Coverage of Sales, Marketing, Engineering, HR — The Multi-Faceted Answer

The user asked: *"What operations of the business are taken care of? There should at least be some Sales, Marketing, HR, Engineering."* Here's the explicit mapping to the seven existing stacks:

| Function | Owner stack | How it works before dedicated stacks exist |
|---|---|---|
| **Sales** | Commercial (03) | Iris scores opportunities, Victor drafts, Archimedes demos, Solomon tracks pipeline — all biased to sales surface. |
| **Marketing** | Commercial (03) | Victor generates content (playbooks, whitepapers, capability statements). Commercial stack owns distribution + conference presence. When the marketing load exceeds what a sales-biased operator can run, spin up stack **06-Aurum-Marketing** (content + demand-gen bias). |
| **Engineering** | Engineering (02) | Victor drafts ADRs/RFCs, Archimedes runs benchmarks, Solomon tracks engineering burn + hiring pipeline. |
| **HR / People** | Executive (05) | Victor drafts offer letters (HITL), Solomon tracks open reqs, Executive stack owns policy + performance + culture. When headcount exceeds ~15 or HR complexity requires dedicated ownership, spin up stack **07-Aurum-People** (HR + culture + performance bias). |
| **Legal + Compliance** | Capital (04) | Victor drafts contracts + NDAs + MSAs, Solomon surfaces CMMC L1/L2 evidence gaps, Capital stack owns vendor legal review, ITAR filings, insurance. |
| **Finance** | Capital (04) | Solomon owns P&L, runway, cap table, investor pipeline. |
| **Product** | Prime (01) + Engineering (02) | Prime sets product vision (climb plan), Engineering builds. Victor drafts product specs. |
| **Operations** | Executive (05) | Cross-stack operational cadence, rituals, performance reviews. |
| **PR / Press / External narrative** | Executive (05) | Victor drafts, Executive approves, 2-of-2 HITL for external send. |
| **M&A + strategic partnerships** | Executive (05) + Prime (01) | Executive initiates; Prime signs. |
| **Clearances (FSO, FCL, SECRET, TS/SCI, DD254)** | Capital (04) + Executive (05 secondary) | Capital owns DCSA liaison, filings, and clearance administration; Executive owns personnel-clearance operations (HR-adjacent). Phase 2+ activation. |
| **Prime teaming (LM, NG, RTX, Anduril, GA-ASI, Kratos, Textron, GDLS, Boeing Defense)** | Executive (05) + Prime (01) | Distinct from commercial OEM. Executive initiates and negotiates, Prime signs, Commercial delivers subcontracts, Capital handles NDAs. Phase 3+ activation. |
| **Legislative + procurement intelligence (NDAA, markups, think-tanks)** | Commercial (03) + Prime (01) | Iris scans RUSI/CSIS/CNAS and Congressional sources; Commercial synthesizes pipeline impact; Prime + Executive own strategic response. Phase 1+ activation. |
| **Foreign Military Sales (FMS, AUKUS Pillar 2, NATO)** | Commercial (03) + Capital (04) | Commercial identifies and runs; Capital files export licenses; Executive handles allied-government relations; Prime signs active-conflict customer deals. Phase 4+ activation. |
| **Flywheel / data moat** | Engineering (02) + Prime (01) | Engineering owns telemetry pipelines and capability-delta measurement; Capital + Commercial own data-rights clauses in every contract; Prime owns weekly flywheel audit + moat narrative. All phases. |

**Future-stack triggers** (stacks 06 Marketing and 07 People are scoped but not yet active):

| Spin up 06-Aurum-Marketing when… | Spin up 07-Aurum-People when… |
|---|---|
| First full-time marketing hire | First dedicated HR hire |
| Inbound demand exceeds sales-stack throughput | Headcount ≥ 15 full-time |
| Multiple simultaneous content tracks (demand-gen, community, developer-relations) | First formal performance-review cycle with ≥ 5 reviewees |
| Conference/event load exceeds 2 concurrent events | First HRIS integration (payroll, benefits, compliance) |

When spun up, both follow the same redundancy design: byte-identical mandates, shared ledger, role-biased `SOUL.md` + `bias.ts` + `defaults.ts`.

---

## Success Metrics By Stack

Each stack is measured on a short, explicit metric set. No stack is measured on another stack's metric — prevents turf wars and keeps lanes clean.

| Stack | Metrics |
|---|---|
| **Prime** | Climb-phase advance cadence (phases/quarter); founder-only decisions resolved ≤ 72h; cross-stack handoff arbitration ≤ 24h; **weekly flywheel audit completed every Friday** (critical signal if 2 consecutive misses); moat-narrative version freshness |
| **Engineering** | ADR cadence (≥ 2/mo in Phase 1+); benchmark-run frequency; tech-hire funnel conversion; open-source release cadence; **flywheel capability delta measurable on held-out contested-env scenario (Phase 3+)**; telemetry pipeline uptime |
| **Commercial** | Pipeline $ (weighted + unweighted); new opportunities scored/week; pilot count active; proposal submit count; demo-to-pilot conversion rate; **legislative-intel items surfaced/week (Phase 3+)**; FMS opportunities in flight (Phase 4+) |
| **Capital** | Monthly close ≤ 7d from month-end; runway in months; CMMC L1 score; investor-stage movement count; overdue-invoice $; **every signed contract carries a logged data-rights clause (critical for moat)**; clearance pipeline stage progression; ITAR export licenses current |
| **Executive** | Board-cycle completion rate; press-response SLA (≤ 4h triage); M&A pipeline movement; HR policy coverage; cross-stack rollup accuracy (verified at board cycle); **prime-teaming agreement count active (Phase 4+)**; AUKUS/NATO engagement cadence (Phase 4+) |

---

## Default Brief Ordering — What The Operator Sees First

Each stack's Marcus delivers a morning brief at 9AM local to the operator's `TELEGRAM_OWNER_CHAT_ID`. Ordering reflects bias:

### Prime (Founder)
1. Climb phase + signals met today
2. **Flywheel state — did it turn this week? Which step is weakest? (On Fridays: full audit)**
3. Open handoffs requiring founder arbitration
4. Founder-only decisions queued (investor > $500K, founding-team hires, strategic pivots)
5. Cross-stack integrity check summary
6. Today's top-3 ITAR/CMMC risk items across the company

### 02-Engineering (CTO)
1. Overdue ADRs + tech decisions pending
2. Benchmark drift since yesterday
3. Engineering burn vs. budget
4. Tech-hiring pipeline movement
5. Security-review queue (pending releases)

### 03-Commercial (Head of Sales/BD)
1. Top 5 opportunities by Iris score (with revenue_stage tag)
2. Demos scheduled this week
3. Overdue follow-ups (pilot, RFP, OEM, prime-subcontract)
4. Content-marketing queue (playbooks, whitepapers)
5. Conference/event calendar for next 30 days
6. **Legislative-intel digest (NDAA markups, PoR acquisition-strategy shifts, competitor awards) — Phase 3+**
7. **FMS / AUKUS opportunities in flight — Phase 4+**

### 04-Capital (CFO)
1. Runway + burn delta vs. last month
2. Monthly-close progress
3. Investor pipeline movement (contacts, next steps)
4. CMMC/ITAR evidence gaps
5. Overdue vendor invoices + insurance renewals
6. **Clearance pipeline stage movement (FCL + personnel SECRET / TS) — Phase 2+**
7. **Contracts signed this week without a logged data-rights clause (flywheel-critical — should be zero)**

### 05-Executive (CEO/COO)
1. Cross-stack weekly rollup
2. Board-cycle status (if in cycle)
3. HR pulse (open reqs, reviews, offboardings)
4. Press/PR queue (inbound + drafts pending)
5. M&A + strategic-partnership signals
6. **Prime teaming status — active inquiries, NDAs, LOIs, subcontract milestones — Phase 3+**
7. **AUKUS Pillar 2 + allied-government engagement cadence — Phase 4+**

---

## Operator Handbook — "What do I do on my stack?"

### Founder (Prime)
You are the arbiter. You never do the work. You approve, you redirect, you advance phases, you hire. If you're doing another operator's job, flag it to that operator; if the lane is vacant, hire. Prime is a climbing tool, not an execution tool.

### CTO (Engineering)
You own the tech lane. Everything that compiles, deploys, benchmarks, or scales is yours. You are the technical escalation path for the other operators. Your success is measured in shipped capability and technical due-diligence readiness.

### Head of Sales/BD (Commercial)
You own revenue discovery and conversion. Everything from the SAM.gov scan to the signed pilot is your lane. You coordinate with Engineering for demos, Capital for invoicing, Executive for strategic deals. Your success is measured in pipeline → signed revenue.

### CFO (Capital)
You own every number that touches money, cap table, or compliance. Every decision-maker will ask "can we afford it?" and "are we compliant?" — both questions come to your stack. Your success is measured in runway extended, compliance maintained, and clean financial disclosure.

### CEO/COO (Executive)
You own synthesis, people, board, and external narrative. You are the glue. You make the other four lanes work together. Your success is measured in how well the company as a whole performs — not any single lane.

---

## When Delegation Breaks Down

If a task cannot cleanly be assigned to one stack, or two stacks claim it, escalate to Prime via:

```
handoff.emitted { from_stack: <claimant>, to_stack: "prime", business_function: "ownership.dispute", ... }
```

Prime reads, arbitrates within 24h, and writes:

```
handoff.resolved { from_stack: "prime", decision: "<owner_stack>", rationale: "<text>" }
```

The decision updates `01-Strategy/08-Role-Delegation.md` if the ownership question is structural (likely to recur). Otherwise the decision is case-specific.

---

*Seven stacks. One company. Every function owned. No lane vacant. No lane duplicated by accident.*
