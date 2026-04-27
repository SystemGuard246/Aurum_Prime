// AGI Acceptance Test: Anomaly Detection — engineering
// Phase 6B — gated behind FEATURE_ENABLED flag
// Must pass before feature moves from SCAFFOLDED to ACTIVE
// Verification: 5/5 anomalies detected; correct alert tier for each; FPR <20%

describe.skip('Anomaly Detection Acceptance — engineering (Phase 6B, SCAFFOLDED)', () => {
  it.todo('inject agent-behavior anomaly → detected');
  it.todo('inject customer-behavior anomaly → detected');
  it.todo('inject market-signals anomaly → detected');
  it.todo('inject operator-pattern anomaly → detected');
  it.todo('inject environmental anomaly → detected');
  it.todo('all 5 anomalies assigned correct alert tier (low/medium/high)');
  it.todo('false positive rate in test period <20%');
  it.todo('inject baseline variance → NOT flagged as anomaly');
  it.todo('FEATURE_ENABLED=false prevents anomaly detection from running');
});
