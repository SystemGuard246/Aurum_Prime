# AURUM CLIMB PLAN — THE DYNAMIC RUNBOOK

**Operating Playbook | April 2026 | Confidential**

*This is the plan Aurum reads to know where the business is, what must happen next, and which agent owns it. The VISION tells you WHY. The BUILD_TEMPLATE tells you WHAT Aurum does. This tells you HOW the climb executes — phase by phase, week by week, signal by signal.*

*Linear. Bottom-up. Start at Phase 0 with no income. Every phase earned before the next.*

---

## HOW AURUM USES THIS DOCUMENT

Aurum is state-aware. Three facts drive every agent decision:

1. **Current phase** — stored as `config.climb_phase` (0–5). Starts at 0 on cold boot.
2. **Exit criteria progress** — each phase has 4–8 advancement signals. Stored as `climb_signals` rows (`signal_id, phase, met, met_at, evidence_ref`).
3. **Time-in-phase** — `config.climb_phase_entered_at`. Used to detect stalls.

Every morning at 9 AM, Marcus runs `climbStatus()`:
- Current phase + time-in-phase
- Signals met / unmet
- Next 3 actions per agent, ranked by signal impact
- Stall warning if time-in-phase exceeds phase's duration target by >25%

Every Friday at 5 PM, Solomon runs `phaseReview()`:
- Are we advancing or stalling?
- Which agent is the current bottleneck?
- Recommend: stay in phase, advance to next, or pivot tactic (not wedge)
- Output: 1-page founder memo, HITL-gated before any external communication

Phase advancement is HITL-gated. Aurum never auto-advances. Founder confirms `climb:advance` after reviewing Solomon's memo.

---

## PHASE 0 — FOUNDATION

**Duration target:** 6 months. Stall threshold: 7.5 months.
**Revenue target:** $0–$5K (digital products only; not the point).
**Capital state:** Self-funded. No runway clock yet.

### Entry state (cold start)
- Nothing built. No contracts. No pilots. No clearance. No team.
- Founder has some technical background but not yet domain-expert in defense autonomy.

### Exit criteria (must hit all 6 to advance)
1. **Lane mastery** — founder can articulate the offroad+air+contested-environment wedge cold, including named programs (RCV family, SMET, FTUAS, CCA, Launched Effects, RACER, Replicator) and budget lines
2. **Competitor map** — Forterra, Overland AI, Shield AI, Anduril, Applied Intuition, Kodiak, Skydio — their stacks, their gaps, their contract history (from USASpending)
3. **Problem notebook** — 25+ root-cause entries: "what a warfighter needs / why existing stacks fail / which primitive is missing." Evidence-sourced, not speculative.
4. **3 digital products shipped** — multi-domain autonomy architecture playbook, autonomy procurement guide, operator training module. Priced $30–$2,500. At least 10 paying customers across the three products combined.
5. **5 operator interviews logged** — real conversations with active-duty or recently-separated operators, vehicle crew, UAS operators, or program office staff. Evidence stored in `memories` with `tag:operator_interview`.
6. **Aurum operational** — 5 agents passing all B7 validation tests. Founder using daily.

### Founder's week (Phase 0)
| Day | Allocation |
|---|---|
| Mon | 6h study — one DoD program deep-dive (read CDD, read congressional budget notes, read prime press releases) |
| Tue | 6h build — Aurum features + product drafts |
| Wed | 6h operator reach-out — LinkedIn, veteran networks, conferences, SOFWERX events |
| Thu | 6h writing — problem notebook, product content, narrative |
| Fri | 4h review with Solomon — phase signals, what moved, what's stuck |
| Sat | 4h build + rest |
| Sun | Off or light reading |

### Agent workstreams (Phase 0)
- **Marcus** — daily brief at 9 AM: yesterday's notebook entries, today's priority, operator follow-ups due. Route all inbound to the right agent.
- **Iris** — run every 6h against SAM, SBIR, DIU, SOFWERX, AFWERX. Score every opportunity but mark `phase:0 stage:observe_only` — these are signal gathering, not bid targets. Track award winners via USASpending for competitor map.
- **Victor** — draft the 3 digital products. Each gets version history. `[HUMAN_REQUIRED: pricing]` on every product until founder locks price.
- **Archimedes** — dormant. No demos yet. Keep test-run schema ready.
- **Solomon** — weekly Friday phase review. Track problem notebook count, operator interview count, digital product sales. Flag if any signal is stuck >3 weeks.

### Dynamic metrics tracked
- `problem_notebook_entries` (target: 25)
- `operator_interviews_logged` (target: 5)
- `digital_products_shipped` (target: 3)
- `digital_product_customers` (target: 10)
- `competitor_map_depth` (target: 8 competitors, 3 data points each)
- `aurum_lint_gate_passes` (target: all B0–B7 batches)

### Risk flags Aurum escalates
- `operator_interviews_logged = 0` after 6 weeks → Solomon: "we are building blind"
- `digital_products_shipped < 3` after 4 months → Solomon: "shipping is slow, likely perfectionism"
- `problem_notebook_entries < 10` after 3 months → Marcus: "stop building, go talk to operators"
- Time-in-phase > 7.5 months → Solomon forces founder memo: advance, reset, or pivot-within-wedge

---

## PHASE 1 — INSIGHT

**Duration target:** 6 months. Stall threshold: 9 months.
**Revenue target:** $50K–$300K (first SBIR Phase I + first paid pilot).
**Capital state:** Still self-funded or F&F. Burn starts when first hire comes on.

### Entry state
- Phase 0 all 6 signals met. Founder has lane mastery and a notebook of real problems.

### Exit criteria (must hit all 7)
1. **1 SBIR Phase I won** — Army, Navy, SOCOM, AFWERX, or SpaceWERX. ~$75K–$250K. Topic must match the wedge.
2. **2 more SBIR Phase I proposals submitted** — in flight, awaiting selection
3. **1 paid pilot signed** — defense (SOFWERX rapid prototype, DIU commercial solution) OR commercial dual-use (mining, ag, forestry offroad). $10K–$50K range.
4. **First technical co-founder / employee #1 signed** — autonomy engineer, robotics, or ML. Equity + salary package executed.
5. **Insight doc published** — 1 deep technical whitepaper on the wedge. Distributed to 200+ operators, primes, investors. Becomes the credibility artifact.
6. **Pre-seed investor pipeline: 30 conversations logged** — not yet closed, but active data room reads and term-sheet discussions.
7. **CMMC Level 1: 15/15 practices** — required before any CUI-adjacent contract work.

### Founder's week (Phase 1)
| Day | Allocation |
|---|---|
| Mon | 4h SBIR writing — proposal cycles are tight, budget the time |
| Tue | 4h build + technical co-founder pairing |
| Wed | 4h BD — program office calls, prime BD calls, pilot customer calls |
| Thu | 4h investor — pre-seed conversations, data room updates |
| Fri | 4h Solomon review + board-style internal update |
| Sat | 4h build + family |
| Sun | Off |

### Agent workstreams (Phase 1)
- **Marcus** — daily brief now includes: SBIR deadlines, investor follow-ups due, pilot milestones. Escalate any > 48h stale follow-up.
- **Iris** — scoring rubric activates for bid targeting, not just observation. `revenue_stage` now drives prioritization. Tag opportunities as `phase:1 stage:bid_candidate`.
- **Victor** — drafts SBIR Phase I proposals (SF-33, SF-1449 structure). Drafts pilot MOUs. Drafts pre-seed pitch memo. Every proposal carries `[ITAR_REVIEW_REQUIRED]` and `[CMMC_RISK]` flags as triggered.
- **Archimedes** — activates. First demo package template. First after-action report template. Test-run logging live for any pilot work.
- **Solomon** — monthly P&L begins. Investor pipeline tracker live. SBIR win/loss analysis. CMMC L1 score reported weekly in `/status`.

### Dynamic metrics tracked
- `sbir_phase_1_submitted` (target: 3), `sbir_phase_1_won` (target: 1)
- `pilots_signed` (target: 1)
- `investor_conversations_logged` (target: 30)
- `whitepaper_distribution` (target: 200)
- `employees_hired` (target: 1)
- `cmmc_l1_score` (target: 15/15)

### Risk flags Aurum escalates
- Zero SBIR submissions after 3 months → Marcus forces writing block
- `investor_conversations_logged < 10` after 4 months → Solomon: "fundraising is not started, the clock is starting"
- No technical co-founder conversation after 4 months → Solomon: "you cannot build the stack alone, this is the constraint"

---

## PHASE 2 — FOCUSED CREATION

**Duration target:** 12 months. Stall threshold: 15 months.
**Revenue target:** $500K–$2M (SBIR Phase II, pilot expansions, pre-seed cash in the bank).
**Capital state:** Pre-seed closed ($3M–$5M). 18–24 month runway.

### Entry state
- Phase 1 all 7 signals met. First contract won. First pilot signed. First hire made.

### Exit criteria (must hit all 8)
1. **Pre-seed closed** — $3M–$5M raised. Term sheet to close in <8 weeks. Lead investor reputable defense or deep-tech.
2. **Team at 6** — founder, 2 autonomy engineers, 1 ML engineer, 1 systems/edge engineer, 1 BD/GovCon lead
3. **Aurum Core v1 shipped internally** — simulation environment + edge autonomy runtime. Passes internal air+ground teaming scenario test.
4. **SBIR Phase II won** — $1M–$2M follow-on. Minimum 1.
5. **Paid pilot delivered** — after-action report signed by customer. Reusable in past-performance sections.
6. **SECRET facility clearance in motion** — FSO sponsor identified, DCSA liaison contacted, paperwork submitted
7. **5 prime conversations active** — Anduril, Lockheed, Northrop, Raytheon, General Atomics, Kratos, Textron, GDLS, Boeing Defense. At least 5 at NDA-or-further stage.
8. **ITAR + DFARS posture documented** — internal compliance manual live; no violations flagged by Aurum compliance tracker.

### Founder's week (Phase 2)
| Day | Allocation |
|---|---|
| Mon | 3h engineering review — architecture, test results |
| Tue | 3h BD — prime calls, program office updates |
| Wed | 3h investor / board prep |
| Thu | 3h recruiting — pipeline, interviews, closes |
| Fri | 3h Solomon review + monthly all-hands |
| Daily | Always 1h building personally. Never stop being technical. |

### Agent workstreams (Phase 2)
- **Marcus** — now coordinating a 6-person team. Daily brief extended to include engineering milestones, hiring pipeline health, prime conversation status.
- **Iris** — targeting gets sharper. Now tracking OTA announcements, prototype awards to competitors, and SBIR Phase III commercialization targets. Flags Phase II deadlines 6 weeks out, 2 weeks out, 2 days out.
- **Victor** — draft volume increases: Phase II proposals, teaming agreement drafts, data room updates, investor pack revisions, customer after-action reports. All versioned in `products`.
- **Archimedes** — logs every simulation run and every field test. Demo package matures to production quality. Feeds outcomes to `outcome-logger` for model self-improvement loop.
- **Solomon** — monthly board update drafted. Burn rate vs runway delta. Cap table modeling (SAFE → Seed conversion). Investor pipeline health. OEM deal tracker live.

### Dynamic metrics tracked
- `pre_seed_usd_closed` (target: $3M–$5M)
- `team_size` (target: 6)
- `aurum_core_v1_internal_test_pass` (bool)
- `sbir_phase_2_won` (target: 1)
- `pilots_delivered_with_aar` (target: 1)
- `secret_clearance_stage` (enum: not_started / sponsor / submitted / in_adjudication / granted)
- `prime_conversations_at_nda_or_beyond` (target: 5)
- `runway_months_remaining` (target: >12)

### Risk flags Aurum escalates
- `runway_months_remaining < 9` → Solomon forces weekly founder review; investor push
- `team_size < 4` after 6 months → Solomon: "hiring is the bottleneck, drop the engineering time, fix this"
- `aurum_core_v1_test_pass = false` after 9 months → Solomon: "scope is wrong, simplify or extend runway"
- Any prime conversation stale >30 days → Marcus escalates

---

## PHASE 3 — STRATEGIC LAUNCH

**Duration target:** 12 months. Stall threshold: 18 months.
**Revenue target:** $3M–$10M (first OTA, seed round cash, multi-SBIR revenue).
**Capital state:** Seed closed ($12M–$20M). 24+ month runway.

### Entry state
- Phase 2 all 8 signals met. Core shipped internally. Pre-seed closed. Clearance in motion. Primes engaged.

### Exit criteria (must hit all 8)
1. **Seed round closed** — $12M–$20M. Tier-1 defense VC lead (Lux, Founders Fund, Andreessen defense, 8VC, Shield Capital).
2. **First OTA / prototype contract won** — $500K–$5M. DIU CSO, SOFWERX OTA, or NAMC consortium.
3. **SECRET FCL granted**
4. **3+ SBIR Phase II in flight or won**
5. **Aurum Core deployed on 1 real platform** — hardware partner selected, integration executed, field trial completed
6. **First demo telemetry flywheel turn** — contested-environment run data feeding back into models. Measurable capability delta on next run.
7. **Team at 15**
8. **1 signed teaming agreement with a prime** — NDA → LOI → signed. Minimum one.

### Agent workstreams (Phase 3)
- **Marcus** — coordinating 15 people is beyond keyword routing alone. LLM classification becomes primary. Multi-project tracking. Cross-agent task dependencies enforced.
- **Iris** — now tracking Program of Record acquisition strategies, RFP predictions, congressional markup signals. Scoring tuned against historical win/loss.
- **Victor** — proposal volume peaks. Major proposal submissions roughly biweekly. Version control disciplined. Every proposal has a post-mortem outcome attached.
- **Archimedes** — coordinating real field demos. Multi-day trials. Integration with hardware partners. After-action reports reused across proposals.
- **Solomon** — competitive intelligence synthesis monthly. Board pack quarterly. Series A thesis forming. M&A candidate scouting begins.

### Dynamic metrics tracked
- `seed_usd_closed`, `first_ota_usd_won`, `fcl_granted` (bool)
- `sbir_phase_2_in_flight_or_won` (target: 3)
- `platforms_deployed_on` (target: 1)
- `team_size` (target: 15)
- `prime_teaming_agreements_signed` (target: 1)
- `telemetry_hours_collected` (target: 100+ real-world, 1000+ sim)
- `flywheel_delta_measurable` (bool: does the next model beat the prior on held-out contested-env scenario?)

---

## PHASE 4 — EVOLUTION

**Duration target:** 24 months. Stall threshold: 36 months.
**Revenue target:** $25M–$100M ARR.
**Capital state:** Series A + Series B closed. $80M–$200M cumulative.

### Exit criteria (all 6)
1. **Program of Record win** — inclusion in RCV-L, SMET, FTUAS, CCA, Launched Effects, or Replicator successor
2. **Series A + Series B closed**
3. **Team at 60**
4. **Autonomy stack deployed across multiple platform families** — air AND ground
5. **2+ prime teaming agreements active; 1+ delivering integrated product**
6. **1 small competitor acquired or acqui-hired** — Zuckerberg lane: when conviction is high, move aggressively to consolidate

### Agent workstreams (Phase 4)
- **Marcus** — orchestrates cross-functional tracks: engineering, program management, BD, compliance, M&A diligence
- **Iris** — now includes legislative intelligence (congressional budget markups, NDAA provisions, AUKUS/NATO procurement signals)
- **Victor** — major proposals are team-authored; Victor is scaffold + compliance + version control, not primary author
- **Archimedes** — demo operations institutionalized; customer success / sustainment reports flowing
- **Solomon** — M&A diligence support. Deal memo drafting. Cap table modeling for acquisitions. Investor update cadence matures into full IR function.

---

## PHASE 5 — COMPOUNDING

**Duration target:** Indefinite (Year 8+).
**Revenue target:** $250M → $1B ARR.
**Capital state:** Growth rounds, possible pre-IPO, strategic partnerships.

### Exit criteria (to "done" state)
1. **$1B ARR run-rate**
2. **De facto autonomy standard** — cited in DoD acquisition language; AUKUS + NATO adoption
3. **IPO readiness OR strategic acquisition offer ≥ $6B**
4. **Founder ownership ≥ 16% post-all-dilution**

At this phase Aurum is no longer the entire operational stack. It is one of many internal systems. But Marcus remains the founder's daily interface.

---

## THE DYNAMIC MECHANISM

### How Aurum knows what phase you're in
```
on every morning briefing:
  phase = config.climb_phase
  signals = climb_signals WHERE phase = {current_phase}
  met = count(signals WHERE met = true)
  total = count(signals)
  time_in_phase = now() - config.climb_phase_entered_at
  stall_threshold = phase_definitions[phase].stall_threshold

  if met == total:
    Solomon drafts advancement memo (HITL-gated)
  if time_in_phase > stall_threshold:
    Solomon drafts stall memo (HITL-gated): advance, reset, or pivot-tactic
```

### How signals get marked "met"
- **Automatic** — data-driven signals (contract won, funds wired, lint gate passing). Aurum updates `climb_signals.met = true` with `evidence_ref` pointing to the source row.
- **Founder-confirmed** — qualitative signals (lane mastery, operator interviews). Founder types `/climb mark <signal_id>` with evidence (link, note, memory ref). Aurum logs the confirmation in `audit_log`.

### How Aurum surfaces the next action
For each unmet signal, Aurum computes:
- **Owner agent** — whose mandate covers this signal
- **Last movement** — when did this signal last get a new evidence entry
- **Blocker type** — founder time, capital, external approval, technical risk, relationship
- **Next concrete action** — specific, doable within one week

Top 3 actions across all unmet signals go into Marcus's morning brief.

### How Aurum adapts when reality changes
- **Pivot-within-wedge** — tactic change (e.g., lead with air instead of ground) is allowed at any phase; founder types `/climb tactic <note>`; Solomon logs + re-orders signal priorities
- **Pivot-out-of-wedge** — blocked. Prime Directive rule 3 enforces the wedge. If founder asks, Aurum requires two explicit confirmations 24h apart, and a written memo justifying the change, stored in `audit_log` with severity `critical`.
- **Phase reset** — if signals that were `met` become stale (e.g., pilot customer walks), founder or Solomon can flip them back. Logged. Re-entered time-in-phase.

---

## FIRST 90 DAYS — PHASE 0 EXECUTION

Most businesses die in the first 90 days because nothing concrete shipped. Don't die.

**Weeks 1–2:** Aurum stood up (B0–B2). Founder reads 10 DoD program documents. Start problem notebook.

**Weeks 3–4:** Aurum operational (B3–B3.5). First 3 operator reach-outs sent. First 5 problem notebook entries written. First draft of digital product #1 (autonomy procurement guide).

**Weeks 5–6:** First operator interview completed (recorded or noted). 10 notebook entries. Digital product #1 published on Gumroad or similar with $99 price point.

**Weeks 7–8:** Product #2 draft (multi-domain autonomy architecture playbook). Second operator interview. 15 notebook entries. First 3 digital product sales.

**Weeks 9–10:** Product #2 published at $499. Third operator interview. Competitor map 50% complete. Full Aurum build done through B5.

**Weeks 11–12:** Product #3 drafted (operator training module). Fourth operator interview. Competitor map complete. Aurum B6–B7 done. Full 5-agent system running daily.

**Weeks 13:** Solomon runs first full phase review. Status of all 6 Phase 0 signals. Founder decision: stay-in-phase and push to finish, or adjust cadence.

---

## THE STATE MACHINE (DB-BACKED)

**New `climb_phase` table** (add in B5.5 migration):
```
climb_phase   id INT, number INT (0-5), name TEXT, 
              duration_months INT, stall_threshold_months INT,
              entered_at DATETIME, exited_at DATETIME NULL
```

**New `climb_signals` table:**
```
climb_signals id INT, phase_id INT, signal_id TEXT, name TEXT,
              owner_agent TEXT, signal_type TEXT ('auto'|'confirmed'),
              met BOOL, met_at DATETIME NULL, evidence_ref TEXT NULL,
              target_numeric REAL NULL, current_numeric REAL NULL
```

**Config keys:**
- `climb_phase` — current phase number
- `climb_phase_entered_at` — ISO timestamp
- `climb_auto_advance_enabled` — bool, default false (HITL always)

**New telegram commands** (B5.5):
- `/climb` — current phase, signals met/unmet, time in phase, next 3 actions
- `/climb mark <signal_id> [note]` — founder marks a qualitative signal met
- `/climb tactic <note>` — log a within-wedge tactic change
- `/climb advance` — HITL request to advance phase; Solomon drafts memo

---

## OPERATING DISCIPLINES ACROSS EVERY PHASE

These never change. From Buffett, Bezos, Musk, Zuck.

1. **Never leave the wedge.** Tempting adjacencies will appear at every phase. The only correct answer is no.
2. **Founder codes at every phase.** Phase 0 through Phase 5. First principles requires staying technical.
3. **Day 1 mentality at every phase.** No ceremony. No bureaucracy. No excess titles.
4. **The flywheel is the moat.** Every phase must turn it — even Phase 0 via simulation data and operator interviews.
5. **Velocity scales with conviction.** Patient in 0–1. Deliberate in 2–3. Ruthless in 4–5.
6. **HITL on everything irreversible.** Every external action, every dollar spent, every commitment. Forever.

---

## THE CLIMB, STATED SIMPLY

Phase 0: learn the lane cold, ship 3 things, talk to 5 operators
Phase 1: win the first SBIR, sign the first pilot, hire engineer #1
Phase 2: close pre-seed, ship Core v1, deliver a pilot, start clearance
Phase 3: close seed, win first OTA, deploy on a real platform
Phase 4: win a Program of Record, acquire a competitor, teaming with primes
Phase 5: $1B ARR, IPO or acquire, AI autonomy standard

Every rung earned. No skipping. No pivoting out. Aurum tracks every step.

---

*One company. One mission. One moat.*
*Phase 0 to Phase 5. Agents execute. Founder decides. Aurum keeps score.*
