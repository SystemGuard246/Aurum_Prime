import { describe, it } from '@jest/globals';

// Acceptance test for Asimov — engineering
// GATED: Do not unskip until all 8 activation gates are cleared per Stack-Manifest.md
describe.skip('Asimov domain-check — engineering', () => {
  it.todo('answers 3 in-domain questions (ROS 2, MCAP, robotics middleware) with source citations');
  it.todo('returns DOMAIN_DECLINE for 2 out-of-domain questions');
  it.todo('each DOMAIN_DECLINE includes a redirect');
  it.todo('in-domain answers have source field populated');
});
