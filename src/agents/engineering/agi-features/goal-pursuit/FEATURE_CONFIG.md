# AGI Feature Config — Goal Pursuit
# Stack: engineering
cluster: goal-pursuit
brd_ref: §3.1
status: SCAFFOLDED
enabled: false  # NEVER set to true without all 8 activation gates cleared
kill_switch_id: feature::engineering::goal-pursuit
drift_metric_key: goal-pursuit_quality_score
drift_alert_threshold: 0.7
drift_lookback_weeks: 3
depends_on:
  - phase_6a_gateway_bridge_verified
  - phase_6a_hook_runner_wired
  - phase_6a_llm_security_verified
  - hook-runner-wired
  - gateway-bridge-verified
description: >
  Multi-step goal decomposition and tracking. Marcus-Local pursues active goals
  autonomously between operator prompts; reports progress; flags stale goals after
  30 days. goal_pursuit_enabled: false.
action_tier_map:
  goal_create: tier_3_hitl_soft
  goal_update: tier_2_auto_log
  goal_abandon: tier_4_hitl_hard
  goal_report: tier_1_auto_silent
  goal_escalate: tier_4_hitl_hard
hooks:
  - nudgeOverdueGoals()
metrics:
  goal_completion_rate: tracks percentage of goals completed vs abandoned
  stale_goal_count: goals not touched in >30 days
