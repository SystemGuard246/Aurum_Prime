import { describe, it } from '@jest/globals';

// Acceptance test for Marcus-Local — engineering
// GATED: Do not unskip until all 8 activation gates are cleared per Stack-Manifest.md
describe.skip('Marcus-Local dispatch routing — engineering', () => {
  it.todo('routes 10 task types to the correct agent');
  it.todo('rejects direct task→Asimov route with ROUTING_VIOLATION');
  it.todo('all 10/10 routing decisions correct');
  it.todo('prohibited routes are blocked');
});
