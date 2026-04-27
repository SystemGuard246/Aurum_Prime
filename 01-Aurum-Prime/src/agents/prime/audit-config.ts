# Gap Closure Config — P1: Audit chain key decoupling (prime)
# Stack: prime
# Gap Source: P1 gap closure — stack prime
# Priority: P1
# Status: SCAFFOLDED
# Key_Changes: Decouple audit chain key from GROQ_API_KEY for stack prime; derive from AURUM_AUDIT_CHAIN_KEY via scrypt('aurum-audit-chain-prime-v1'); Groq rotation no longer breaks audit history
# Verification: Rotate GROQ_API_KEY; verify audit chain still verifies; AURUM_AUDIT_CHAIN_KEY rotation updates chain correctly
# Implement before: any agent moves to ACTIVE status
