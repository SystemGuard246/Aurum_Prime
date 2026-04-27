# AURUM BUILD TEMPLATE — THE VEHICLE

**Build Blueprint | April 2026 | Confidential**

*Aurum is not the product. The product is a defense AI autonomy company selling a platform-agnostic autonomy stack across unmanned air + ground vehicles — targeting $1B revenue in 10 years (see `AURUM_VISION_FINAL.md`).*

*Aurum (the 5-agent Telegram system) is the **vehicle** — the internal operating system that lets a 3–6 person founding team execute like a 15-person team during Years 1–3, while the actual autonomy stack (Aurum Core, Coordinate, Edge, Simulate, Sustainment) is being built by engineering.*

*Every feature below traces to a business outcome. If it does not, it does not ship.*

---

## 1. THE 14 BUSINESS OUTCOMES AURUM MUST SERVE

These come from the business plan. Aurum is judged on whether it helps close them faster, cheaper, with fewer hires.

### Capital & Runway
1. **Close pre-seed ($4M)** — investor pipeline, intro sequences, data room
2. **Manage burn + runway** — P&L, cash position, runway modeling with hire-plan sensitivity
3. **Prepare Seed ($15M)** — data room artifacts, KPI dashboards, investor update cadence

### Contract Capture
4. **Win SBIR Phase I × 3** — Army (unmanned ground-air teaming), SOCOM (contested-env small unit autonomy), AFWERX (CCA edge autonomy)
5. **Lock 2 paid pilots** — 1 defense (SOFWERX / DIU) + 1 commercial (mining / ag / forestry) for operational data
6. **Win first OTA / prototype contract** — $500K–$5M via NAMC, DIU, SOFWERX, or AFWERX
7. **Track multi-source opportunity pipeline** — SAM.gov, SBIR.gov, grants.gov, DIU CSOs, SOFWERX calls, AFWERX open topics, consortium announcements

### Compliance & Clearance
8. **File SECRET facility clearance** — FSO sponsorship tracker, DCSA liaison log, document milestones
9. **Maintain CMMC + ITAR + DFARS posture** — real-time readiness, audit-exportable logs
10. **Export-control flag everything** — every RFP, proposal, draft screened before storage

### Team & Relationships
11. **Hire Head of BD / GovCon (Seed-round critical hire)** — candidate pipeline, interview tracker, clearance status
12. **Track prime + program-office conversations** — Anduril, Lockheed, Northrop, Raytheon, General Atomics, Kratos, Textron, GDLS, Boeing Defense — lead → NDA → teaming → signed

### Product & Credibility
13. **Ship 3 digital products** — multi-domain autonomy architecture playbook, autonomy procurement guide, operator training module ($30–$2,500 each)
14. **Produce after-action reports from every demo** — evidence package reusable in SBIR / OTA / PoR past-performance sections

---

## 2. THE 5 AGENTS — OUTCOME-MAPPED

Each agent's purpose is stated as the outcomes it owns. Features are downstream.

### **Marcus — Chief of Staff**
**Owns:** Outcome 1–3 coordination, weekly cadence, 90-day commitment tracking

- Daily 9AM briefing: what moved on each of the 14 outcomes yesterday + what must move today
- Weekly Friday review: outcomes on track vs at risk, flagged for founder intervention
- Monthly internal board-style update: 1-page metrics rollup
- Routes inbound to the owning agent
- Escalates anything irreversible (send, sign, submit, commit) via HITL interrupt

**Refuses:** making decisions for the founder; all final calls stay human.

### **Iris — Opportunity Scanner + Defense Intelligence**
**Owns:** Outcomes 4, 6, 7, 12 intel

**Sources scanned every 6h:**
- **SAM.gov** — full federal RFP/RFQ feed
- **SBIR.gov / STTR** — Phase I / II / III + commercialization pilots
- **grants.gov** — federal grants matching autonomy + defense + dual-use keywords
- **USASpending.gov** — competitor award tracking (Shield AI, Forterra, Overland AI, Anduril subcontractors)
- **DIU Commercial Solutions Openings** — published CSOs
- **SOFWERX** — rapid prototyping topics
- **AFWERX / SpaceWERX** — open topics + challenge cycles
- **NAMC / S2MARTS / DEFENSEWERX** — consortium OTAs
- **Replicator initiative + successor program announcements**

**Keyword targeting (mission-wedge-specific):**
- `unmanned ground vehicle`, `UGV`, `RCV`, `RCV-L`, `RCV-M`, `SMET`, `leader-follower`, `autonomous offroad`, `offroad autonomy`, `DARPA RACER`
- `collaborative combat aircraft`, `CCA`, `FTUAS`, `Launched Effects`, `loyal wingman`, `autonomous air teaming`
- `multi-domain autonomy`, `air-ground teaming`, `manned-unmanned teaming`, `MUM-T`
- `GPS-denied`, `contested environment`, `comms-degraded`, `EW-contested`
- `edge autonomy`, `on-platform inference`, `tactical AI`
- `Replicator`, `attritable`, `mass autonomous`, `swarm`

**Per opportunity, Iris produces:**
- Score 0–100 against mission wedge
- Revenue stage tag (pilot / SBIR / OTA / PoR / FMS)
- ITAR flag if sensitive
- Competitor-awareness note (who else is likely bidding)
- Program office / agency contact history pulled from prior engagement memory

**Iris also monitors:**
- Anduril, Shield AI, Forterra, Overland AI, Applied Intuition, Kodiak, Robotic Research, Skydio awards — competitive intelligence feed
- DoD budget line items (PB-26 and successors) for autonomy-relevant programs
- Primes' public teaming signals (press releases, CRADA announcements)

**Refuses:** submitting, emailing, contacting any external party.

### **Victor — Proposal + Product Engine**
**Owns:** Outcomes 4, 5, 13 execution + Outcome 12 drafts

**Proposal templates:**
- SBIR Phase I / II / III structured templates (DoD + DHS + DOE formats)
- DIU CSO white papers
- SOFWERX rapid proposal format
- AFWERX open topic responses
- OTA consortium submissions (NAMC, S2MARTS formats)
- Prime teaming inquiry letters (Anduril, LM, NG, RTX, GA-ASI, Kratos, Textron, GDLS, Boeing Defense)
- Commercial pilot agreements (mining, ag, forestry, energy)
- FMS capability statement templates

**Digital product templates:**
- Multi-domain autonomy architecture playbook
- Autonomy procurement guide for program offices
- Operator training module (per platform class)
- Capability statement (platform-agnostic, multi-domain)
- One-pager (per program target)
- Pitch deck sections (investor-facing)
- White paper templates (technical, contested-environment autonomy)

**Flags every draft with:**
- `[HUMAN_REQUIRED]` on pricing, timelines, technical claims
- `[ITAR_REVIEW_REQUIRED]` on sensitive sections
- `[CMMC_RISK: level]` on CUI-adjacent sections

**Refuses:** submitting, sending, signing, publishing, transmitting externally.

### **Archimedes — Demo Coordinator + Evidence Producer**
**Owns:** Outcomes 5, 14 + feeds Outcome 4 (proposal past performance)

**Demo target types:**
- Defense: SOFWERX prototyping exercises, DIU Commercial Solutions demos, service-specific demo days, prime evaluation events
- Adjacent: commercial mining / ag / forestry / energy operators
- Academic: Keweenaw Research Center (cold weather autonomy), Yuma Proving Ground, Aberdeen Test Center-adjacent ranges

**Structured test-run telemetry per demo:**
- Air platform: type, airframe, endurance, comms range, autonomy level engaged, mission outcome
- Ground platform: type, chassis, terrain class, slope/obstacle max, autonomy level engaged, mission outcome
- Multi-domain coordination events: handoffs, joint decisions, latency
- Environmental conditions: GPS availability, comms degradation level, EW pressure (if simulated), weather
- Failure modes and recovery time
- Operator load + cognitive-load metrics (if instrumented)

**Produces after-action reports in:**
- SBIR past-performance format
- OTA past-performance format
- PoR proposal evidence format
- Commercial pilot case study format
- Reusable raw telemetry packages for engineering model retraining

**Feeds telemetry to:**
- Solomon's revenue-stage report ("proved N on platforms of type X")
- Victor's next proposal draft (specific claims backed by real data)
- Engineering team (model retraining, failure-mode library)

**Refuses:** committing scope, timelines, pricing — all HITL.

### **Solomon — Strategy, Capital, Compliance**
**Owns:** Outcomes 1–3, 8–12 (capital + compliance + relationships)

**Capital:**
- Monthly P&L
- Cash position + burn + runway (baseline + scenario with +$3M raise + +3 hires + etc.)
- Investor pipeline: aware → interested → diligence → committed → passed, with last-contact and next-action
- Cap table modeling (SAFE, priced round, dilution curves, founder ownership projections)

**Prime + Program-Office Tracker:**
- Named entities: Anduril, Lockheed, Northrop, RTX, General Atomics (GA-ASI), Kratos, Textron Systems, General Dynamics Land Systems, Boeing Defense
- Program offices: Army PEO GCS, PEO Aviation, PEO C3T, SOCOM PEO-SW, Air Force Life Cycle Management Center
- Stage: lead → NDA → teaming agreement → joint proposal → signed contract
- Cadence alerts when a contact has gone cold > 30 days

**BD / GovCon Hire Pipeline (Outcome 11 — most important):**
- Candidate source, clearance level, prior programs, prior primes, years of experience
- Interview tracker, reference checks, offer-stage status

**Compliance dashboards:**
- CMMC Level 1: 15 practices with real-time score on `/status`
- CMMC Level 2 readiness tracker (ramp begins Year 2)
- ITAR event log (every flag, every founder disposition)
- SECRET facility clearance milestone tracker (FSO hired, facility prep, DCSA submission, approval stages)
- DFARS 252.204-7012 attestation evidence

**Revenue-stage report:**
- Current rung on revenue ladder
- Specific missing artifacts to advance (past performance, FCL, technical TRL, customer reference)
- Gap analysis vs. named target program requirements

**Board update draft generator:**
- Structured monthly memo (metrics, pipeline, risks, asks) — HITL required before external send

**Self-evolution gatekeeper:**
- Approves new agent skills via crystallization gate (test 3x, founder review, commit)

**Refuses:** transacting, moving money, legal/financial advice, any external send without HITL.

---

## 3. BATCH → BUSINESS MILESTONE MAPPING

Every batch unlocks a business milestone, not just a technical capability.

| Batch | Unlocks | Business Outcome |
|---|---|---|
| **B0** Pre-flight | Clean src/ scaffold, LangGraph installed | Foundation — none alone |
| **B1** Observability | Audit chain, cascade guard, prompt sanitizer | Outcome 9 (compliance posture begins) |
| **B1.5** Runtime | SwarmClaw port: parallel scanners, heartbeat, durable jobs | Outcomes 4, 7 (Iris parallel-scans 8+ federal sources every 6h) |
| **B2** Identity | Prime directive + 5 mandates + constitution loader | Outcome 9 (auditable agent behavior — required for gov customers) |
| **B3** Security | 11 modules + 7 critical bug fixes + 20-table DB | Outcomes 8, 9 (clearance-ready security baseline) |
| **B3.5** Compliance | CMMC L1 tracker, ITAR flag detector, RBAC, audit export | Outcomes 8, 9, 10 (clearance application evidence package) |
| **B4** Core | Decision gate, outcome logger | Outcome 14 (evidence loop live) |
| **B4.5** LangGraph | StateGraph, SQLite checkpointer, HITL interrupt | Outcomes 1–14 (durable workflows survive crashes — no lost investor intros, no lost proposals) |
| **B5** Agents | 5 agent index.ts + gateway + heartbeat + doctor + entry + nl_router port | Outcomes 1–14 (all agents operational) |
| **B5.5** Commercial | Iris multi-source scanner, Victor product engine, Solomon capital + prime tracker | Outcomes 4, 7, 11, 12, 13 (capture + relationships live) |
| **B6** Self-Evolution | Improvement cycle, failure post-mortem, skill synthesizer | Outcomes 4, 5 (loss analysis on every failed proposal) |
| **B6.5** Learning | Pattern engine, preference model, knowledge writer, business-ops learner | Outcomes 1, 4, 6 (system learns what wins vs loses) |
| **B7** Validation | Integration tests, final lint, git tag v2.1 | Outcome 9 (audit-grade release posture) |

No batch starts before the previous batch's lint gate passes (zero warnings, zero errors).

---

## 4. WHAT AURUM IS NOT — EXPLICITLY

Aurum (the agent system) is bounded by the business plan.

**Aurum (agent system) is NOT:**
- The autonomy stack for drones or ground vehicles (that is Aurum Core / Coordinate / Edge — engineering product work, separate from this)
- A customer-facing product
- A replacement for a Head of BD / GovCon (must be a cleared human)
- A general-purpose chatbot
- A system that transacts, signs, submits, or commits anything externally
- A system that makes decisions on the founder's behalf

**Aurum (agent system) IS:**
- The founder's force multiplier for the 14 outcomes
- The compliance + audit scaffolding that shortens clearance timelines
- The pipeline memory no single human can hold (8 funnels × dozens of entities × months of context)
- The reason Seed round can run leaner than comps (delays 4–6 operational hires by ~18 months)

---

## 5. SUCCESS CRITERIA — WHEN IS THE VEHICLE BUILT?

Aurum (as a build) is done when the founder can truthfully say:

- [ ] Marcus's daily 9AM briefing replaces my morning check-ins across 8+ sources
- [ ] Iris finds every relevant SBIR / OTA / DIU / SOFWERX / AFWERX opportunity before I would have heard of it
- [ ] Iris alerts me within 24h when a named competitor (Shield AI, Forterra, Overland, Anduril, Applied Intuition) wins a relevant award
- [ ] Victor drafts 80% of a credible SBIR Phase I proposal before I touch it
- [ ] Victor produces a prime teaming inquiry letter in my voice, by name, with the correct program context
- [ ] Archimedes turns every demo into reusable proposal evidence within 24h
- [ ] Solomon answers "what's our runway at current burn + $4M raise + 3 hires in Month 6" in under 10 seconds
- [ ] Solomon's prime+program-office tracker has not let a conversation go cold for > 30 days without alerting me
- [ ] I have not manually tracked an investor, prime, or program-office conversation in 30 days
- [ ] CMMC L1 readiness score on `/status` is trending toward 15/15
- [ ] Every ITAR-sensitive piece of content in the system carries a flag
- [ ] `/audit` produces a JSON export a DCSA or FedRAMP auditor could consume
- [ ] A process kill mid-workflow resumes cleanly from LangGraph checkpoint

If any of these is false, the vehicle is not built yet.

---

## 6. HOW AURUM CONNECTS TO THE 90-DAY COMMITMENTS

From `AURUM_VISION_FINAL.md` § 14 — the 8 commitments for the next 90 days:

| Commitment | Aurum Role |
|---|---|
| Close pre-seed ($4M) | Solomon: investor pipeline, intro sequences, data room |
| File SECRET facility clearance | Solomon: milestone tracker, FSO doc log, DCSA cadence |
| Submit 3 SBIR proposals (Army + SOCOM + AFWERX) | Iris finds; Victor drafts; founder edits + submits |
| Lock 1 defense + 1 commercial pilot | Iris identifies; Victor drafts agreement; Archimedes schedules |
| Hire Head of BD / GovCon | Solomon: candidate pipeline, interview tracker |
| Ship Aurum Core MVP on 1 drone + 1 UGV | Archimedes: demo scheduling + test-run logging (product work is engineering, not agent) |
| Ship 3 digital products | Victor: generate drafts from templates; founder reviews |
| Deploy Aurum internal ops system | **This build** — delivered B0 → B7 |

**Aurum itself is commitment #8.** Everything else above is in service of 1–7.

---

## 7. TARGET PROGRAMS + COMPETITORS — ENCODED IN THE BUILD

These are hard-coded into Iris's scanning keywords and Solomon's tracker. Not just config — the build expects them.

**Primary target programs (Iris monitors + tags):**
- Army Robotic Combat Vehicle family (RCV-L, RCV-M)
- Army Squad Multipurpose Equipment Transport (SMET) Increment II
- Army Leader-Follower / AMAS
- Army Future Tactical UAS (FTUAS)
- Army Launched Effects (LE-Medium, LE-Small)
- Air Force Collaborative Combat Aircraft (CCA)
- SOCOM / SOFWERX autonomy topics
- Marine Corps Force Design 2030 / ROGUE-Fires
- DIU Autonomy Portfolio + Replicator (1 + successors)
- DARPA RACER + AIR (Air Combat Evolution)

**Primary competitors tracked (Iris + Solomon competitive intel):**
- Anduril (Lattice + Roadrunner / Bolt / Pulsar / Dive-LD)
- Shield AI (Hivemind, V-BAT, Nova)
- Forterra (ground offroad autonomy)
- Overland AI (ground offroad autonomy)
- Applied Intuition (simulation + autonomy tooling, defense arm)
- Kodiak Robotics (defense pivot)
- Skydio (air autonomy)
- Robotic Research / AutonomousSolutions (ARGO ground autonomy, Yamaha-owned)
- Carnegie Robotics (ground + sensor integration)
- Palantir (MetaConstellation, Warp Speed — adjacent)

**Primes tracked (Solomon's relationship tracker):**
Anduril, Lockheed Martin, Northrop Grumman, Raytheon (RTX), General Atomics (GA-ASI), Kratos Defense, Textron Systems, General Dynamics Land Systems, Boeing Defense, BAE Systems, Elbit Systems of America.

---

## 8. WHY THIS TEMPLATE WORKS

1. **Every feature has a named business owner in the plan.** No feature creep from "wouldn't it be cool if…" — if it doesn't move one of 14 outcomes, it's cut.
2. **Agent roles mirror the 15-person team we'd otherwise hire.** Marcus = Chief of Staff. Iris = Defense BD Analyst. Victor = Proposal Writer + Marketing + Product Marketing. Archimedes = Field Ops + Test Engineering. Solomon = CFO + GC + VP BD + VP Strategy.
3. **Compliance is built in from Batch 3.** When the facility clearance application goes in, the audit evidence already exists.
4. **The learning loop (B6 + B6.5) teaches Aurum from wins and losses.** By Month 12, the system proposes better proposal win-themes and investor framings than a new BD hire could match in their first 6 months.
5. **The vehicle is bounded.** Aurum does not pretend to be the autonomy product. It does not pretend to win contracts. It does exactly the operational leverage that delays expensive hires — nothing more.

---

## 9. THE ONE-PARAGRAPH VERSION

**Aurum is the founder's operating system for running a defense AI autonomy startup from pre-seed through Series A without prematurely hiring BD, proposal, compliance, or finance staff. It watches every federal opportunity channel relevant to unmanned air + ground autonomy (SAM, SBIR, DIU, SOFWERX, AFWERX, consortium OTAs). It drafts every proposal first. It turns every demo into reusable program-of-record evidence. It tracks every investor, prime, and program-office relationship. It maintains audit-grade ITAR / CMMC / DFARS posture from day 1. All through a Telegram interface with human approval on every irreversible action. It is the vehicle. The autonomy stack (Aurum Core, Coordinate, Edge, Simulate, Sustainment) is the product. The company is the destination. $1B is the outcome.**

---

**AURUM — THE VEHICLE FOR THE BILLION-DOLLAR COMPANY.**

*One founder. Five agents. Fourteen outcomes. One lane to $1B in defense AI autonomy.*
