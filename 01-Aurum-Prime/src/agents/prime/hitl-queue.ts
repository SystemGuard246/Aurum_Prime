# Gap Closure Config — P1: HITL token immediate invalidation (prime)
# Stack: prime
# Gap Source: P1 gap closure — stack prime
# Priority: P1
# Status: SCAFFOLDED
# Key_Changes: Modify HITL flow for stack prime: invalidate confirm token immediately upon use (not after 5min TTL expiry); second use of same token returns TOKEN_ALREADY_USED; closes replay window
# Verification: Same confirm token used twice: first succeeds; second returns TOKEN_ALREADY_USED; audit log shows both attempts
# Implement before: any agent moves to ACTIVE status
