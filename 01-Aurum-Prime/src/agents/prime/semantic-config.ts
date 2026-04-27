# Gap Closure Config — P0: Semantic check fail-closed config (prime)
# Stack: prime
# Gap Source: P0 gap closure — stack prime
# Priority: P0
# Status: SCAFFOLDED
# Key_Changes: Set semantic_check_fail_mode=closed for Victor-Local Tier 4/5 and Marcus-Local Tier 4/5 in stack prime; all other agents Tier 0-3 = fail-open; config validated at boot
# Verification: Boot log shows fail-mode per agent; Tier 4 semantic failure blocks action; Tier 2 semantic timeout proceeds
# Implement before: any agent moves to ACTIVE status
