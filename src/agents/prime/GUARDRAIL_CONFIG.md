# Guardrail Configuration — Prime
# Action Tier Classification Table
stack: prime
status: SCAFFOLDED

action_tiers:
  tier_0:
    label: INTERNAL_READS
    approval: autonomous
    examples: [read_agent_capspecs, query_audit_log, read_mandate_json]
  tier_1:
    label: INTERNAL_WRITES_SANDBOX
    approval: autonomous_sandboxed
    examples: [write_routing_decision, update_agent_memory, create_sandbox_note]
  tier_2:
    label: REVERSIBLE_EXTERNAL_READS
    approval: autonomous_rate_limited
    examples: [web_search, fetch_public_defense_contract_db, query_public_api]
  tier_3:
    label: REVERSIBLE_INTERNAL_WRITES_TO_MAIN
    approval: auto_with_telegram_summary
    examples: [commit_routing_config, crystallize_skill, write_production_memory]
  tier_4:
    label: IRREVERSIBLE_EXTERNAL_ACTIONS
    approval: hitl_required
    timeout_hours: 4
    auto_deny_on_timeout: true
    examples: [send_cross_stack_directive, escalate_external_comms, call_paid_coordination_api, spend_under_50usd]
  tier_5:
    label: CATASTROPHIC_HIGH_VALUE
    approval: hitl_plus_cooling_off
    timeout_hours: 24
    cooling_off_minutes: 30
    examples: [modify_agent_prompts, spend_over_50usd, authorize_stack_shutdown, touch_multi_stack_config]
