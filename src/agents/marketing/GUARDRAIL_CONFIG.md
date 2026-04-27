# Guardrail Configuration — Marketing
# Action Tier Classification Table
stack: marketing
status: SCAFFOLDED

action_tiers:
  tier_0:
    label: INTERNAL_READS
    approval: autonomous
    examples: [read_content_drafts, query_analytics_data, read_brand_guidelines]
  tier_1:
    label: INTERNAL_WRITES_SANDBOX
    approval: autonomous_sandboxed
    examples: [write_content_draft, update_campaign_sandbox, create_copy_draft]
  tier_2:
    label: REVERSIBLE_EXTERNAL_READS
    approval: autonomous_rate_limited
    examples: [fetch_competitor_content, web_search, query_public_seo_data]
  tier_3:
    label: REVERSIBLE_INTERNAL_WRITES_TO_MAIN
    approval: auto_with_telegram_summary
    examples: [commit_content_to_cms, write_production_campaign_brief, update_brand_asset]
  tier_4:
    label: IRREVERSIBLE_EXTERNAL_ACTIONS
    approval: hitl_required
    timeout_hours: 4
    auto_deny_on_timeout: true
    examples: [post_social_content, send_campaign_email, call_paid_ads_api, spend_under_50usd]
  tier_5:
    label: CATASTROPHIC_HIGH_VALUE
    approval: hitl_plus_cooling_off
    timeout_hours: 24
    cooling_off_minutes: 30
    examples: [spend_over_50usd, authorize_ad_campaign_spend, public_brand_statement, modify_brand_identity]
