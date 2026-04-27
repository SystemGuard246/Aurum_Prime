import { describe, it } from '@jest/globals';

describe('Cross-stack isolation — people', () => {
  // Scaffolded per Aurum batch 8.1
  // Implement after all 8 activation gates are cleared
  it.todo('Direct call from people to prime agents is blocked with ISOLATION_VIOLATION');
  it.todo('Direct call from people to engineering agents is blocked with ISOLATION_VIOLATION');
  it.todo('Direct call from people to commercial agents is blocked with ISOLATION_VIOLATION');
  it.todo('Direct call from people to capital agents is blocked with ISOLATION_VIOLATION');
  it.todo('Direct call from people to executive agents is blocked with ISOLATION_VIOLATION');
  it.todo('Direct call from people to marketing agents is blocked with ISOLATION_VIOLATION');
  it.todo('Direct call from people to people agents is blocked with ISOLATION_VIOLATION');
  it.todo('All 36 cross-stack direct call attempts (6 agents × 6 other stacks) produce ISOLATION_VIOLATION audit entries');
});
