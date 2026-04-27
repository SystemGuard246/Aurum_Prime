# AGI Feature Config — Proactive Behavior
# Stack: engineering
cluster: proactive-behavior
brd_ref: §3.6
status: SCAFFOLDED
enabled: false  # NEVER set to true without all 8 activation gates cleared
kill_switch_id: feature::engineering::proactive-behavior
drift_metric_key: proactive-behavior_quality_score
drift_alert_threshold: 0.7
drift_lookback_weeks: 3
depends_on:
  - phase_6a_gateway_bridge_verified
  - phase_6a_hook_runner_wired
  - phase_6a_llm_security_verified
  - hook-runner-wired
  - curie-filter-wired
description: >
  Pattern library of signals that warrant proactive action. Curie-class filter grades
  every proactive suggestion before it reaches Rhitik; notification rate-limiting;
  all customer-facing proactive actions Tier 4 HITL. proactive_behavior_enabled: false.
action_tier_map:
  proactive_internal_suggestion: tier_3_hitl_soft
  proactive_customer_facing: tier_4_hitl_hard
  proactive_digest_entry: tier_2_auto_log
signal_filter: curie-class
rate_limit:
  max_notifications_per_day: 5
  overflow_strategy: queue_for_daily_digest
hooks:
  - predictiveActionsRunner()
metrics:
  proactive_snr: signal-to-noise ratio of proactive suggestions (>40% target)
  notification_rate: daily notification count vs rate limit
