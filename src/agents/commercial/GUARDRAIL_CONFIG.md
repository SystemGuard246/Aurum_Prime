# Guardrail Configuration — Commercial
# Action Tier Classification Table
stack: commercial
status: SCAFFOLDED

action_tiers:
  tier_0:
    label: INTERNAL_READS
    approval: autonomous
    examples: [read_opportunity_db, query_proposal_drafts, search_audit_logs]
  tier_1:
    label: INTERNAL_WRITES_SANDBOX
    approval: autonomous_sandboxed
    examples: [write_proposal_draft, update_crm_notes_sandbox, create_pitch_deck_draft]
  tier_2:
    label: REVERSIBLE_EXTERNAL_READS
    approval: autonomous_rate_limited
    examples: [search_sam_gov, fetch_company_info, query_public_contract_awards_db]
  tier_3:
    label: REVERSIBLE_INTERNAL_WRITES_TO_MAIN
    approval: auto_with_telegram_summary
    examples: [crystallize_proposal, write_production_crm_note, update_opportunity_status]
  tier_4:
    label: IRREVERSIBLE_EXTERNAL_ACTIONS
    approval: hitl_required
    timeout_hours: 4
    auto_deny_on_timeout: true
    examples: [send_proposal_email, submit_contract_bid, call_paid_crm_api, spend_under_50usd]
  tier_5:
    label: CATASTROPHIC_HIGH_VALUE
    approval: hitl_plus_cooling_off
    timeout_hours: 24
    cooling_off_minutes: 30
    examples: [sign_contract, spend_over_50usd, public_pricing_statement, authorize_partnership]
