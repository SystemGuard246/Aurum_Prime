// src/tools/sam-tracker/index.ts
// SAM.gov Opportunity Tracker — public API surface.
// Powered by Victor-Local (profile/scoring) + Solomon (digest) + Marcus (delivery).

export { createProfile, getProfile, listProfiles, deactivateProfile } from './profile-manager.js';
export { scoreOpportunities } from './opportunity-scorer.js';
export { buildDigest } from './digest-builder.js';
export { getDueReminders, markReminderSent, watchOpportunity, unwatchOpportunity } from './deadline-tracker.js';
export { deliverDigest, deliverReminder } from './delivery.js';
export type { TrackingProfile } from './profile-manager.js';
export type { ScoredOpportunity, ScoreBreakdown } from './opportunity-scorer.js';
export type { OpportunityDigest } from './digest-builder.js';
export type { DeadlineReminder } from './deadline-tracker.js';
