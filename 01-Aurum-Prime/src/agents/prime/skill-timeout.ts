# Gap Closure Config — P1: Skill execution timeout config (prime)
# Stack: prime
# Gap Source: P1 gap closure — stack prime
# Priority: P1
# Status: SCAFFOLDED
# Key_Changes: Add 30s default skill execution timeout for all agents in stack prime; configurable per agent via CAPSPEC timeout_seconds field; timeout → SKILL_TIMEOUT audit entry + graceful abort
# Verification: Skill running beyond 30s aborted; audit entry present; shorter configured timeout respected
# Implement before: any agent moves to ACTIVE status
