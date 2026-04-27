# AGI Feature Config — Anomaly Detection
# Stack: engineering
cluster: anomaly-detection
brd_ref: §3.7
status: SCAFFOLDED
enabled: false  # NEVER set to true without all 8 activation gates cleared
kill_switch_id: feature::engineering::anomaly-detection
drift_metric_key: anomaly-detection_quality_score
drift_alert_threshold: 0.7
drift_lookback_weeks: 3
depends_on:
  - phase_6a_gateway_bridge_verified
  - phase_6a_hook_runner_wired
  - phase_6a_llm_security_verified
  - hook-runner-wired
  - per-stack-baselines-set
description: >
  Per-stack anomaly baselines; multi-channel detection (agent behavior, customer
  behavior, market signals); alert tiers: low=log medium=Telegram-FYI
  high=Telegram-action-required; runWatchCycle() scheduled.
  anomaly_detection_enabled: false.
alert_tiers:
  low: log_only
  medium: telegram_fyi
  high: telegram_action_required
detection_channels:
  - agent_behavior
  - customer_behavior
  - market_signals
  - operator_pattern
  - environmental
hooks:
  - runWatchCycle()
metrics:
  anomaly_fpr: false positive rate (<20% target)
  anomaly_detection_rate: percentage of injected anomalies detected
