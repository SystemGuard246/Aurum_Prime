// src/intel/win-rate-predictor.ts
// ML-lite bid win-rate predictor.
//
// Learns from your actual bid history (won/lost outcomes) using a simple
// Naive Bayes approach over feature buckets. No external ML library needed.
//
// Features tracked:
//   agency, naics_2digit, set_aside_type, dollar_band, days_to_due, competition_level
//
// Iris calls predictWinRate() on every new opportunity before deciding whether
// to alert Marcus. Score replaces the static scoring in iris/index.ts.

import { getDb } from '../db.js';
import { audit } from '../security/audit-log.js';

export interface BidOutcome {
  opportunityId: string;
  agency: string;
  naicsCode: string;
  setAside: string;
  valueUsd: number;
  daysToDue: number;
  competitionLevel: 'sole_source' | 'limited' | 'full_open';
  won: boolean;
  ts: string;
}

export interface WinPrediction {
  opportunityId: string;
  predictedWinRate: number;   // 0.0–1.0
  confidence: 'low' | 'medium' | 'high';
  featureContributions: Record<string, number>;
  sampleSize: number;
}

// ── Feature extraction ────────────────────────────────────────────────────────

function dollarBand(usd: number): string {
  if (usd < 150_000)    return 'micro';
  if (usd < 1_000_000)  return 'small';
  if (usd < 5_000_000)  return 'mid';
  if (usd < 25_000_000) return 'large';
  return 'mega';
}

function dueBand(days: number): string {
  if (days < 7)  return 'rush';
  if (days < 21) return 'tight';
  if (days < 60) return 'normal';
  return 'long';
}

function extractFeatures(outcome: Omit<BidOutcome, 'won' | 'ts'>): Record<string, string> {
  return {
    agency:      outcome.agency.slice(0, 20),
    naics2:      outcome.naicsCode.slice(0, 2),
    set_aside:   outcome.setAside.toLowerCase().replace(/\s+/g, '_').slice(0, 20),
    dollar_band: dollarBand(outcome.valueUsd),
    due_band:    dueBand(outcome.daysToDue),
    competition: outcome.competitionLevel,
  };
}

// ── DB helpers ────────────────────────────────────────────────────────────────
// We reuse ops_patterns to store feature win/loss counts:
//   pattern_key = "bid_feature::<feature_name>::<feature_value>::<won|lost>"

function featureKey(name: string, value: string, won: boolean): string {
  return `bid_feature::${name}::${value}::${won ? 'won' : 'lost'}`;
}

// ── Record an outcome ─────────────────────────────────────────────────────────

export function recordBidOutcome(outcome: BidOutcome, stack: string, agentId: string): void {
  const db = getDb();
  const features = extractFeatures(outcome);

  for (const [name, value] of Object.entries(features)) {
    const key = featureKey(name, value, outcome.won);
    const existing = db.prepare('SELECT count FROM ops_patterns WHERE pattern_key = ?').get(key) as { count: number } | undefined;

    if (existing) {
      db.prepare(`UPDATE ops_patterns SET count = count + 1, last_seen = datetime('now') WHERE pattern_key = ?`).run(key);
    } else {
      db.prepare(`INSERT INTO ops_patterns (id, pattern_key, count, last_seen) VALUES (?, ?, 1, datetime('now'))`).run(`bid-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, key);
    }
  }

  audit.info(stack, agentId, 'agent', 'BID_OUTCOME_RECORDED', {
    opportunityId: outcome.opportunityId, won: outcome.won,
  });
}

// ── Predict win rate ──────────────────────────────────────────────────────────

export function predictWinRate(
  opportunity: Omit<BidOutcome, 'won' | 'ts' | 'opportunityId'> & { opportunityId: string },
  stack: string,
  agentId: string,
): WinPrediction {
  const db = getDb();
  const features = extractFeatures(opportunity);
  const contributions: Record<string, number> = {};

  let logOdds = 0;
  let totalSamples = 0;

  for (const [name, value] of Object.entries(features)) {
    const wonKey  = featureKey(name, value, true);
    const lostKey = featureKey(name, value, false);

    const wonRow  = db.prepare('SELECT count FROM ops_patterns WHERE pattern_key = ?').get(wonKey)  as { count: number } | undefined;
    const lostRow = db.prepare('SELECT count FROM ops_patterns WHERE pattern_key = ?').get(lostKey) as { count: number } | undefined;

    const wonCount  = wonRow?.count  ?? 0;
    const lostCount = lostRow?.count ?? 0;
    const total     = wonCount + lostCount;
    totalSamples   += total;

    if (total > 0) {
      // Laplace-smoothed probability
      const pWon  = (wonCount  + 1) / (total + 2);
      const pLost = (lostCount + 1) / (total + 2);
      const contribution = Math.log(pWon / pLost);
      logOdds += contribution;
      contributions[`${name}:${value}`] = Math.round(contribution * 100) / 100;
    }
  }

  const rawProbability = 1 / (1 + Math.exp(-logOdds));

  const confidence: WinPrediction['confidence'] =
    totalSamples < 5  ? 'low' :
    totalSamples < 20 ? 'medium' : 'high';

  audit.info(stack, agentId, 'agent', 'WIN_RATE_PREDICTED', {
    opportunityId: opportunity.opportunityId,
    predictedWinRate: rawProbability,
    confidence,
    sampleSize: totalSamples,
  });

  return {
    opportunityId: opportunity.opportunityId,
    predictedWinRate: Math.round(rawProbability * 1000) / 1000,
    confidence,
    featureContributions: contributions,
    sampleSize: totalSamples,
  };
}
