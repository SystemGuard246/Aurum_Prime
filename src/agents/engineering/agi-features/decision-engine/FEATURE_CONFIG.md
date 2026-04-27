# AGI Feature Config — Autonomous Decision-Making Under Uncertainty
# Stack: engineering
cluster: decision-engine
brd_ref: §3.3
status: SCAFFOLDED
enabled: false  # NEVER set to true without all 8 activation gates cleared
kill_switch_id: feature::engineering::decision-engine
drift_metric_key: decision-engine_quality_score
drift_alert_threshold: 0.7
drift_lookback_weeks: 3
depends_on:
  - phase_6a_gateway_bridge_verified
  - phase_6a_hook_runner_wired
  - phase_6a_llm_security_verified
  - hook-runner-wired
description: >
  Bayesian-style confidence tracking. processExpiredDecisions() runs on schedule;
  decision postmortem logs outcome vs decision; Curie grades decision quality.
  decision_engine_enabled: false.
action_tier_map:
  decision_make_tier0: tier_0_fully_autonomous
  decision_make_tier1: tier_1_auto_silent
  decision_make_tier2: tier_2_auto_log
  decision_make_tier3: tier_3_hitl_soft
  decision_escalate: tier_4_hitl_hard
hooks:
  - processExpiredDecisions()
metrics:
  decision_quality_score: Curie-graded quality of decisions over rolling 30 days
  postmortem_count: number of decision postmortems completed
