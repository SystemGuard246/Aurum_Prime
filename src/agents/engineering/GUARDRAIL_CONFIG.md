# Guardrail Configuration — Engineering
# Action Tier Classification Table
stack: engineering
status: SCAFFOLDED

action_tiers:
  tier_0:
    label: INTERNAL_READS
    approval: autonomous
    examples: [read_codebase, query_test_results, read_ci_logs]
  tier_1:
    label: INTERNAL_WRITES_SANDBOX
    approval: autonomous_sandboxed
    examples: [write_code_draft, update_sandbox_branch, create_experiment_note]
  tier_2:
    label: REVERSIBLE_EXTERNAL_READS
    approval: autonomous_rate_limited
    examples: [fetch_github_docs, query_npm_registry, check_public_cve]
  tier_3:
    label: REVERSIBLE_INTERNAL_WRITES_TO_MAIN
    approval: auto_with_telegram_summary
    examples: [commit_to_main, merge_approved_pr, update_production_config]
  tier_4:
    label: IRREVERSIBLE_EXTERNAL_ACTIONS
    approval: hitl_required
    timeout_hours: 4
    auto_deny_on_timeout: true
    examples: [deploy_to_staging, send_bug_report, call_paid_ci_api, spend_under_50usd]
  tier_5:
    label: CATASTROPHIC_HIGH_VALUE
    approval: hitl_plus_cooling_off
    timeout_hours: 24
    cooling_off_minutes: 30
    examples: [deploy_to_production, modify_prime_directive, spend_over_50usd, emergency_rollback]
