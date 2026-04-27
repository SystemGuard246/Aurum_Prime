# Aurum-Commercial Solomon Audit Configuration
status: SCAFFOLDED
layer: capability
stack: commercial
# Added in Batch 8.2 — capability gate verification for Solomon Friday audit

## Audit Gates — Capability Layer

audit_entries:
  - id: CAP-001
    check: all_6_capspecs_present
    description: Verify all 6 agent CAPSPEC.md files exist in src/agents/commercial/
    agents: [marcus-local, victor-local, edison, curie, asimov, heinrich]
    pass_condition: 6/6 CAPSPEC files present with status=CAPSPEC_AUTHORED
    fail_action: block_deployment

  - id: CAP-002
    check: interface_contract_present
    description: Verify INTERFACE_CONTRACT.md exists and schema matches Prime template
    file: src/agents/commercial/INTERFACE_CONTRACT.md
    pass_condition: file present; TaskRequest/TaskResult/OutcomeReport types all defined
    fail_action: block_deployment

  - id: CAP-003
    check: capability_acceptance_tests_passing
    description: Verify 7 capability acceptance tests are passing (unskipped and green)
    test_files:
      - tests/capability/commercial/marcus-local-routing.test.ts
      - tests/capability/commercial/victor-local-conversation.test.ts
      - tests/capability/commercial/edison-experiment.test.ts
      - tests/capability/commercial/curie-validation.test.ts
      - tests/capability/commercial/asimov-domain.test.ts
      - tests/capability/commercial/heinrich-hazard.test.ts
      - tests/capability/commercial/solo-capability-full.test.ts
    pass_condition: all 7 tests present; unskipped when activation gates cleared
    fail_action: block_deployment

solomon_hook: verify_capability_layer
audit_schedule: every_friday
reporter: solomon

solomon_identity_grading:
  stack: commercial
  sample_size_per_agent_per_week: 3
  grading_scale: 0-1
  alert_threshold: 0.7
  alert_channel: telegram
  table: identity_adherence
  status: SCAFFOLDED  # wire after activation gates cleared
