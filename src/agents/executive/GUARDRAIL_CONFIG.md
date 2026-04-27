# Guardrail Configuration — Executive
# Action Tier Classification Table
stack: executive
status: SCAFFOLDED

action_tiers:
  tier_0:
    label: INTERNAL_READS
    approval: autonomous
    examples: [read_board_updates, query_kpi_data, read_strategy_docs]
  tier_1:
    label: INTERNAL_WRITES_SANDBOX
    approval: autonomous_sandboxed
    examples: [write_strategy_draft, update_okr_sandbox, create_board_memo_draft]
  tier_2:
    label: REVERSIBLE_EXTERNAL_READS
    approval: autonomous_rate_limited
    examples: [fetch_competitive_intel, web_search, query_public_industry_reports]
  tier_3:
    label: REVERSIBLE_INTERNAL_WRITES_TO_MAIN
    approval: auto_with_telegram_summary
    examples: [crystallize_strategy_doc, write_production_okr_update, update_board_deck]
  tier_4:
    label: IRREVERSIBLE_EXTERNAL_ACTIONS
    approval: hitl_required
    timeout_hours: 4
    auto_deny_on_timeout: true
    examples: [send_board_email, post_public_statement, call_paid_analyst_api, spend_under_50usd]
  tier_5:
    label: CATASTROPHIC_HIGH_VALUE
    approval: hitl_plus_cooling_off
    timeout_hours: 24
    cooling_off_minutes: 30
    examples: [authorize_major_pivot, spend_over_50usd, public_company_statement, modify_strategic_mandate]
