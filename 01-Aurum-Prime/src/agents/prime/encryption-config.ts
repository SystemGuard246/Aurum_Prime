# Gap Closure Config — P1: Extended encryption coverage (prime)
# Stack: prime
# Gap Source: P1 gap closure — stack prime
# Priority: P1
# Status: SCAFFOLDED
# Key_Changes: Extend AES-256-GCM coverage for stack prime: mandate_events.excerpt (encryptExcerpt()) + audit_log.command (encryptDetail()) now encrypted at rest; previously plaintext per BRD-current §21.3
# Verification: Raw SQLite read of both columns shows ciphertext; decryption via crypto-store returns plaintext
# Implement before: any agent moves to ACTIVE status
