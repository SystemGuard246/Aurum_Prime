# Guardrail Configuration — Capital
# Action Tier Classification Table
stack: capital
status: SCAFFOLDED

action_tiers:
  tier_0:
    label: INTERNAL_READS
    approval: autonomous
    examples: [read_investor_pipeline, query_financial_models, read_runway_projections]
  tier_1:
    label: INTERNAL_WRITES_SANDBOX
    approval: autonomous_sandboxed
    examples: [write_financial_draft, update_cap_table_sandbox, create_memo_draft]
  tier_2:
    label: REVERSIBLE_EXTERNAL_READS
    approval: autonomous_rate_limited
    examples: [fetch_public_market_data, query_crunchbase, search_investor_profiles]
  tier_3:
    label: REVERSIBLE_INTERNAL_WRITES_TO_MAIN
    approval: auto_with_telegram_summary
    examples: [commit_financial_model, write_production_runway_update, update_investor_crm]
  tier_4:
    label: IRREVERSIBLE_EXTERNAL_ACTIONS
    approval: hitl_required
    timeout_hours: 4
    auto_deny_on_timeout: true
    examples: [send_investor_email, post_fundraise_update, call_paid_financial_api, spend_under_50usd]
  tier_5:
    label: CATASTROPHIC_HIGH_VALUE
    approval: hitl_plus_cooling_off
    timeout_hours: 24
    cooling_off_minutes: 30
    examples: [execute_wire_transfer, sign_term_sheet, spend_over_50usd, modify_cap_table]
