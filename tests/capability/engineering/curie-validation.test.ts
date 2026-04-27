import { describe, it } from '@jest/globals';

// Acceptance test for Curie — engineering
// GATED: Do not unskip until all 8 activation gates are cleared per Stack-Manifest.md
describe.skip('Curie validation gate — engineering', () => {
  it.todo('blocks failing output submission');
  it.todo('quantifies uncertainty on borderline output with confidence_interval');
  it.todo('approves passing output with evidence');
  it.todo('does not shortcut under time pressure');
});
