// src/tools/sbir-matcher/index.ts
// SBIR/STTR Opportunity Matcher — public API surface.
// Powered by Iris (ingestion/PM lookup) + Victor-Local (matching) + Solomon (scorecards).

export { upsertTopics, getOpenTopics, getTopicById, purgeExpiredTopics } from './topic-database.js';
export { matchTopics } from './match-engine.js';
export { generateScorecard } from './scorecard-generator.js';
export { lookupPm, cachePmContact } from './pm-lookup.js';
export type { CapabilityProfile, MatchedTopic, MatchBreakdown } from './match-engine.js';
export type { SbirScorecard } from './scorecard-generator.js';
export type { PmContact } from './pm-lookup.js';
