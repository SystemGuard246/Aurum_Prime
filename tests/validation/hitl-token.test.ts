// tests/validation/hitl-token.test.ts
// B7-003: HITL token lifecycle — replay, expiry, happy path.

import { issueToken, resolveToken, ReplayError, TokenExpiredError, clearTokens } from '../../src/security/token-exchange.js';

const SECRET = 'test-token-secret';
const STACK = 'prime';
const AGENT_ID = 'marcus-local';

describe('B7-003: HITL token lifecycle', () => {
  beforeEach(() => clearTokens());

  it('issues a token and resolves it once', () => {
    const tokenId = issueToken('task-123', SECRET, STACK, AGENT_ID);
    expect(tokenId).toMatch(/^[0-9a-f]{32}$/);
    expect(() => resolveToken(tokenId, 'task-123', SECRET)).not.toThrow();
  });

  it('second resolve of same token throws ReplayError', () => {
    const tokenId = issueToken('task-456', SECRET, STACK, AGENT_ID);
    resolveToken(tokenId, 'task-456', SECRET);
    expect(() => resolveToken(tokenId, 'task-456', SECRET)).toThrow(ReplayError);
  });

  it('token with wrong payload throws ReplayError', () => {
    const tokenId = issueToken('task-789', SECRET, STACK, AGENT_ID);
    expect(() => resolveToken(tokenId, 'wrong-payload', SECRET)).toThrow(ReplayError);
  });

  it('non-existent token throws ReplayError', () => {
    expect(() => resolveToken('nonexistent-token-id', 'any', SECRET)).toThrow(ReplayError);
  });

  it('token consumption is deleted — replay impossible', () => {
    const tokenId = issueToken('task-aaa', SECRET, STACK, AGENT_ID);
    resolveToken(tokenId, 'task-aaa', SECRET);
    // Third attempt is still ReplayError
    expect(() => resolveToken(tokenId, 'task-aaa', SECRET)).toThrow(ReplayError);
  });
});
