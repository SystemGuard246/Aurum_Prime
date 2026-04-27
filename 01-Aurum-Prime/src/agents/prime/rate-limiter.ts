# Gap Closure Config — P1: Per-agent burst rate limit persistence (prime)
# Stack: prime
# Gap Source: P1 gap closure — stack prime
# Priority: P1
# Status: SCAFFOLDED
# Key_Changes: Persist burst rate limit counters per agent to SQLite for stack prime; survives process restart; per-agent limits from guardrail config; excess → RATE_LIMIT_EXCEEDED + audit entry
# Verification: Rate limit counter persists across process restart; excess attempt blocked; audit entry logged
# Implement before: any agent moves to ACTIVE status
