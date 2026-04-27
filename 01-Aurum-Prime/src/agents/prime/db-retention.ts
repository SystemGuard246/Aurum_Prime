# Gap Closure Config — P1: Per-stack DB retention policies (prime)
# Stack: prime
# Gap Source: P1 gap closure — stack prime
# Priority: P1
# Status: SCAFFOLDED
# Key_Changes: Define retention policies for stack prime SQLite: security_events=90d; mandate_events=90d; heartbeat_log=30d; automated pruning job runs daily; pruned rows archived to ~/.aurum/prime/archive/ before deletion
# Verification: Rows older than retention limit pruned on schedule; archive file written before deletion; recent rows preserved
# Implement before: any agent moves to ACTIVE status
