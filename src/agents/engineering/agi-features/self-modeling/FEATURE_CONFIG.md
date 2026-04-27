# AGI Feature Config — Self-Modeling and Self-Correction
# Stack: engineering
cluster: self-modeling
brd_ref: §3.5
status: SCAFFOLDED
enabled: false  # NEVER set to true without all 8 activation gates cleared
kill_switch_id: feature::engineering::self-modeling
drift_metric_key: self-modeling_quality_score
drift_alert_threshold: 0.7
drift_lookback_weeks: 3
depends_on:
  - phase_6a_gateway_bridge_verified
  - phase_6a_hook_runner_wired
  - phase_6a_llm_security_verified
  - hook-runner-wired
  - self-assessment-loop-verified
description: >
  Per-agent 30-day rolling success rate per task type. Capability-aware routing
  sends tasks to highest-success agent; auto-escalation when score drops below
  threshold. self_modeling_enabled: false.
action_tier_map:
  reroute_task: tier_2_auto_log
  escalate_degraded_agent: tier_3_hitl_soft
  update_capability_model: tier_2_auto_log
hooks:
  - selfAssessmentLoop()
metrics:
  skill_growth_rate: improvement in per-agent success rates over time
  reroute_count: tasks rerouted due to capability degradation
