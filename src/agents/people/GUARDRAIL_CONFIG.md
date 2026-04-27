# Guardrail Configuration — People
# Action Tier Classification Table
stack: people
status: SCAFFOLDED

action_tiers:
  tier_0:
    label: INTERNAL_READS
    approval: autonomous
    examples: [read_team_profiles, query_org_chart, read_policy_docs]
  tier_1:
    label: INTERNAL_WRITES_SANDBOX
    approval: autonomous_sandboxed
    examples: [write_policy_draft, update_hiring_plan_sandbox, create_performance_review_draft]
  tier_2:
    label: REVERSIBLE_EXTERNAL_READS
    approval: autonomous_rate_limited
    examples: [fetch_job_market_data, web_search, query_public_salary_benchmarks]
  tier_3:
    label: REVERSIBLE_INTERNAL_WRITES_TO_MAIN
    approval: auto_with_telegram_summary
    examples: [commit_policy_update, write_production_org_chart, update_hiring_pipeline]
  tier_4:
    label: IRREVERSIBLE_EXTERNAL_ACTIONS
    approval: hitl_required
    timeout_hours: 4
    auto_deny_on_timeout: true
    examples: [send_offer_letter, post_job_listing, call_paid_recruiter_api, spend_under_50usd]
  tier_5:
    label: CATASTROPHIC_HIGH_VALUE
    approval: hitl_plus_cooling_off
    timeout_hours: 24
    cooling_off_minutes: 30
    examples: [spend_over_50usd, touch_employee_pii, authorize_compensation_change, modify_equity_terms]
