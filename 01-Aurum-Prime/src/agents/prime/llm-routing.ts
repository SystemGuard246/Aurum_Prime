# Gap Closure Config — P0: Fallback LLM routing config (prime)
# Stack: prime
# Gap Source: P0 gap closure — stack prime
# Priority: P0
# Status: SCAFFOLDED
# Key_Changes: Configure fallback LLM chain for stack prime: primary=Groq; secondary=Anthropic-claude-sonnet-4-6; tertiary=local-Qwen; circuit-breaker detects Groq OPEN state and routes to secondary automatically; tertiary for offline operation
# Verification: Simulated Groq circuit-open routes to Anthropic within 2s; Anthropic failure routes to local Qwen; audit log shows routing decisions
# Implement before: any agent moves to ACTIVE status
