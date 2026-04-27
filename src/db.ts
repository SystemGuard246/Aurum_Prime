// src/db.ts
// SQLite database schema: 14 tables with retention policies and auto-VACUUM.
// Uses better-sqlite3 (sync API — safe for single-threaded Node.js server).

import Database from 'better-sqlite3';
import { join } from 'path';
import { config } from './config.js';

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) throw new Error('DB_NOT_INITIALIZED: call initDb() first');
  return _db;
}

export function initDb(dbPath?: string): Database.Database {
  const path = dbPath ?? config.database.path;
  _db = new Database(path);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  _db.pragma('auto_vacuum = INCREMENTAL');
  applySchema(_db);
  return _db;
}

export function closeDb(): void {
  _db?.close();
  _db = null;
}

// ── Schema ────────────────────────────────────────────────────────────────────

function applySchema(db: Database.Database): void {
  db.exec(`

  -- 1. Audit log (7-day retention via periodic DELETE)
  CREATE TABLE IF NOT EXISTS audit_entries (
    id          TEXT PRIMARY KEY,
    stack       TEXT NOT NULL,
    agent_id    TEXT NOT NULL,
    category    TEXT NOT NULL,
    severity    TEXT NOT NULL,
    event       TEXT NOT NULL,
    payload     TEXT NOT NULL,   -- JSON
    request_id  TEXT,
    chain_hash  TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_audit_created_at ON audit_entries(created_at);
  CREATE INDEX IF NOT EXISTS idx_audit_stack_agent ON audit_entries(stack, agent_id);

  -- 2. Missions
  CREATE TABLE IF NOT EXISTS missions (
    id            TEXT PRIMARY KEY,
    stack         TEXT NOT NULL,
    agent_id      TEXT NOT NULL,
    title         TEXT NOT NULL,
    description   TEXT NOT NULL,
    state         TEXT NOT NULL DEFAULT 'PLANNED',
    budget_total  INTEGER NOT NULL,
    budget_used   INTEGER NOT NULL DEFAULT 0,
    milestones    TEXT NOT NULL DEFAULT '[]',  -- JSON array
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at  TEXT,
    failure_reason TEXT
  );

  -- 3. Delegate jobs
  CREATE TABLE IF NOT EXISTS delegate_jobs (
    id          TEXT PRIMARY KEY,
    resume_id   TEXT UNIQUE,
    stack       TEXT NOT NULL,
    agent_id    TEXT NOT NULL,
    task        TEXT NOT NULL,
    state       TEXT NOT NULL DEFAULT 'QUEUED',
    result      TEXT,           -- JSON
    error       TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_delegate_resume ON delegate_jobs(resume_id);

  -- 4. Rate limit windows (sliding window bucket store)
  CREATE TABLE IF NOT EXISTS rate_limit_windows (
    key         TEXT NOT NULL,
    ts          INTEGER NOT NULL   -- Unix ms
  );
  CREATE INDEX IF NOT EXISTS idx_rate_limit_key_ts ON rate_limit_windows(key, ts);

  -- 5. Token exchange (one-time tokens)
  CREATE TABLE IF NOT EXISTS token_exchange (
    token_id    TEXT PRIMARY KEY,
    hmac        TEXT NOT NULL,
    stack       TEXT NOT NULL,
    agent_id    TEXT NOT NULL,
    expires_at  INTEGER NOT NULL,  -- Unix ms
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 6. DOI nonce store
  CREATE TABLE IF NOT EXISTS doi_nonces (
    nonce       TEXT PRIMARY KEY,
    stack       TEXT NOT NULL,
    agent_id    TEXT NOT NULL,
    seen_at     INTEGER NOT NULL   -- Unix ms
  );

  -- 7. Heartbeat records
  CREATE TABLE IF NOT EXISTS heartbeat_records (
    agent_id      TEXT NOT NULL,
    stack         TEXT NOT NULL,
    last_beat     TEXT NOT NULL,
    consecutive_failures INTEGER NOT NULL DEFAULT 0,
    disabled      INTEGER NOT NULL DEFAULT 0,  -- 0=false, 1=true
    PRIMARY KEY (agent_id, stack)
  );

  -- 8. HITL request queue (Tier 1-4)
  CREATE TABLE IF NOT EXISTS hitl_requests (
    id          TEXT PRIMARY KEY,
    stack       TEXT NOT NULL,
    agent_id    TEXT NOT NULL,
    tier        INTEGER NOT NULL,  -- 1-4
    action      TEXT NOT NULL,
    payload     TEXT NOT NULL,   -- JSON
    state       TEXT NOT NULL DEFAULT 'PENDING',  -- PENDING | APPROVED | REJECTED | EXPIRED
    operator_id TEXT,
    resolved_at TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at  TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_hitl_state ON hitl_requests(state);

  -- 9. Skill registry + hash manifest
  CREATE TABLE IF NOT EXISTS skill_manifest (
    skill_id    TEXT PRIMARY KEY,
    file_path   TEXT NOT NULL,
    sha256      TEXT NOT NULL,
    version     TEXT,
    registered_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 10. Agent memory (long-term key-value store per agent)
  CREATE TABLE IF NOT EXISTS agent_memory (
    id          TEXT PRIMARY KEY,
    stack       TEXT NOT NULL,
    agent_id    TEXT NOT NULL,
    key         TEXT NOT NULL,
    value       TEXT NOT NULL,   -- JSON
    expires_at  TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(stack, agent_id, key)
  );
  CREATE INDEX IF NOT EXISTS idx_memory_agent ON agent_memory(stack, agent_id);

  -- 11. Circuit breaker state persistence
  CREATE TABLE IF NOT EXISTS circuit_breaker (
    circuit_id  TEXT PRIMARY KEY,
    state       TEXT NOT NULL DEFAULT 'CLOSED',
    failure_count INTEGER NOT NULL DEFAULT 0,
    last_opened_at TEXT,
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 12. Self-evolution learnings
  CREATE TABLE IF NOT EXISTS evolution_learnings (
    id          TEXT PRIMARY KEY,
    stack       TEXT NOT NULL,
    agent_id    TEXT NOT NULL,
    source      TEXT NOT NULL,
    learning    TEXT NOT NULL,  -- JSON
    validated   INTEGER NOT NULL DEFAULT 0,
    synthesized INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 13. Telegram message log (operator audit trail)
  CREATE TABLE IF NOT EXISTS telegram_messages (
    id          TEXT PRIMARY KEY,
    chat_id     TEXT NOT NULL,
    direction   TEXT NOT NULL,  -- 'inbound' | 'outbound'
    text        TEXT NOT NULL,
    stack       TEXT,
    agent_id    TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_telegram_chat ON telegram_messages(chat_id);

  -- 14. Retention policy log (track when cleanup ran)
  CREATE TABLE IF NOT EXISTS retention_log (
    id          TEXT PRIMARY KEY,
    table_name  TEXT NOT NULL,
    rows_deleted INTEGER NOT NULL DEFAULT 0,
    ran_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- B5.5: Commercial tables

  -- 15. Investor pipeline
  CREATE TABLE IF NOT EXISTS investors (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    firm        TEXT,
    stage       TEXT NOT NULL DEFAULT 'prospect',  -- prospect|warm|term_sheet|closed|passed
    last_contact TEXT,
    ask_usd     INTEGER,
    notes       TEXT,
    ts          TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 16. OEM deals
  CREATE TABLE IF NOT EXISTS oem_deals (
    id          TEXT PRIMARY KEY,
    company     TEXT NOT NULL,
    contact     TEXT,
    stage       TEXT NOT NULL DEFAULT 'inquiry',  -- inquiry|nda|loi|agreement|active|closed
    deal_value_usd INTEGER,
    notes       TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 17. Products / digital assets
  CREATE TABLE IF NOT EXISTS products (
    id          TEXT PRIMARY KEY,
    type        TEXT NOT NULL,   -- playbook|whitepaper|capability-statement|datasheet|case-study
    title       TEXT NOT NULL,
    content     TEXT NOT NULL,
    version     INTEGER NOT NULL DEFAULT 1,
    status      TEXT NOT NULL DEFAULT 'DRAFT',
    created_by  TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- B5.6: Defense + flywheel tables

  -- 18. Facility and personnel clearances
  CREATE TABLE IF NOT EXISTS clearances (
    id              TEXT PRIMARY KEY,
    type            TEXT NOT NULL,   -- FCL|SECRET|TOP_SECRET|SCI
    holder_name     TEXT NOT NULL,
    holder_type     TEXT NOT NULL,   -- facility|personnel
    level           TEXT NOT NULL,
    adjudicated_at  TEXT,
    expires_at      TEXT,
    dd254_contract_id TEXT,
    status          TEXT NOT NULL DEFAULT 'active',
    notes           TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 19. Prime contractor teaming pipeline
  CREATE TABLE IF NOT EXISTS prime_teaming (
    id              TEXT PRIMARY KEY,
    prime_company   TEXT NOT NULL,   -- LM|NG|RTX|Anduril|Shield|etc
    contact         TEXT,
    stage           TEXT NOT NULL DEFAULT 'inquiry',  -- inquiry|nda|loi|agreement|subcontract|active
    opportunity_id  TEXT,
    deal_notes      TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 20. Intelligence signals (Congress, DoD, think-tanks)
  CREATE TABLE IF NOT EXISTS intel_signals (
    id          TEXT PRIMARY KEY,
    source      TEXT NOT NULL,   -- congress|dod|thinktank|sam
    signal_type TEXT NOT NULL,   -- ndaa_amendment|contract_award|strategy_doc|rss_item
    title       TEXT NOT NULL,
    summary     TEXT,
    url         TEXT,
    relevance   INTEGER NOT NULL DEFAULT 50,  -- 0-100
    raw_json    TEXT,
    captured_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_intel_signals_source ON intel_signals(source, captured_at);

  -- 21. FMS opportunities
  CREATE TABLE IF NOT EXISTS fms_opportunities (
    id              TEXT PRIMARY KEY,
    country         TEXT NOT NULL,
    program_name    TEXT NOT NULL,
    letter_of_offer TEXT,
    contract_value_usd INTEGER,
    stage           TEXT NOT NULL DEFAULT 'prospect',
    contract_type   TEXT,
    notes           TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 22. Data rights clauses (DFARS tracking)
  CREATE TABLE IF NOT EXISTS data_rights_clauses (
    id              TEXT PRIMARY KEY,
    contract_id     TEXT NOT NULL,
    contract_type   TEXT NOT NULL,
    clause_ref      TEXT NOT NULL,  -- e.g. DFARS 252.227-7013
    rights_retained TEXT NOT NULL,  -- government|limited|restricted|unlimited
    technical_data  TEXT,
    notes           TEXT,
    created_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_data_rights_contract ON data_rights_clauses(contract_id);

  -- B6.5: Learning tables

  -- 23. Knowledge store (encrypted facts)
  CREATE TABLE IF NOT EXISTS knowledge (
    id          TEXT PRIMARY KEY,
    topic       TEXT NOT NULL,
    fact_encrypted TEXT NOT NULL,  -- AES-256-GCM blob JSON
    source      TEXT NOT NULL,
    confidence  REAL NOT NULL DEFAULT 0.5,
    ts          TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_knowledge_topic ON knowledge(topic);

  -- 24. Learned preferences
  CREATE TABLE IF NOT EXISTS preferences (
    key             TEXT PRIMARY KEY,
    value_encrypted TEXT NOT NULL,  -- AES-256-GCM blob JSON
    confidence      REAL NOT NULL DEFAULT 0.5,
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 25. Ops patterns
  CREATE TABLE IF NOT EXISTS ops_patterns (
    id          TEXT PRIMARY KEY,
    pattern_key TEXT NOT NULL UNIQUE,
    count       INTEGER NOT NULL DEFAULT 1,
    last_seen   TEXT NOT NULL DEFAULT (datetime('now')),
    metadata    TEXT  -- JSON
  );

  -- B6.6: Fleet skills

  -- 26. Fleet skill propagation registry
  CREATE TABLE IF NOT EXISTS fleet_skills (
    id                    TEXT PRIMARY KEY,
    skill_id              TEXT NOT NULL,
    manifest_encrypted    TEXT NOT NULL,   -- AES-256-GCM blob JSON
    origin_stack          TEXT NOT NULL,
    prime_signature       TEXT NOT NULL,   -- HMAC-SHA256 hex
    sandbox_runs_passed   INTEGER NOT NULL DEFAULT 0,
    adopted_by_stacks     TEXT NOT NULL DEFAULT '[]',  -- JSON array
    created_at            TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at            TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 27. Flywheel events ledger
  CREATE TABLE IF NOT EXISTS flywheel_events (
    id          TEXT PRIMARY KEY,
    family      TEXT NOT NULL,   -- clearance|prime|intel|fms|itar|telemetry|flywheel
    event_type  TEXT NOT NULL,
    stack       TEXT NOT NULL,
    agent_id    TEXT,
    payload     TEXT NOT NULL,  -- JSON
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_flywheel_family ON flywheel_events(family, created_at);

  -- 28. Budget Signal Monitor — subscribers
  CREATE TABLE IF NOT EXISTS bsm_subscribers (
    id               TEXT PRIMARY KEY,
    stack            TEXT NOT NULL,
    tier             TEXT NOT NULL CHECK (tier IN ('executive','analyst','watcher')),
    topic_filters    TEXT NOT NULL DEFAULT '[]',  -- JSON array of strings
    delivery_channel TEXT NOT NULL CHECK (delivery_channel IN ('telegram','ledger','both')),
    active           INTEGER NOT NULL DEFAULT 1,
    created_at       TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_bsm_subscribers_stack ON bsm_subscribers(stack, active);

  -- 29. SAM Tracker — tracking profiles
  CREATE TABLE IF NOT EXISTS sam_tracking_profiles (
    id               TEXT PRIMARY KEY,
    stack            TEXT NOT NULL,
    naics_codes      TEXT NOT NULL DEFAULT '[]',  -- JSON array
    agencies         TEXT NOT NULL DEFAULT '[]',  -- JSON array
    set_asides       TEXT NOT NULL DEFAULT '[]',  -- JSON array
    keywords         TEXT NOT NULL DEFAULT '[]',  -- JSON array
    min_award_usd    REAL NOT NULL DEFAULT 0,
    max_award_usd    REAL NOT NULL DEFAULT 999999999,
    active           INTEGER NOT NULL DEFAULT 1,
    created_at       TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_sam_profiles_stack ON sam_tracking_profiles(stack, active);

  -- 30. SAM Tracker — watched opportunities
  CREATE TABLE IF NOT EXISTS sam_watched_opportunities (
    notice_id        TEXT NOT NULL,
    stack            TEXT NOT NULL,
    deadline         TEXT NOT NULL,
    active           INTEGER NOT NULL DEFAULT 1,
    added_at         TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (notice_id, stack)
  );

  -- 31. SAM Tracker — deadline reminders sent
  CREATE TABLE IF NOT EXISTS sam_deadline_reminders_sent (
    notice_id        TEXT NOT NULL,
    stack            TEXT NOT NULL,
    days_window      INTEGER NOT NULL,
    sent_at          TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (notice_id, stack, days_window)
  );

  -- 32. SBIR Matcher — topic cache
  CREATE TABLE IF NOT EXISTS sbir_topics (
    topic_id         TEXT PRIMARY KEY,
    topic_title      TEXT NOT NULL,
    agency           TEXT NOT NULL,
    program          TEXT NOT NULL CHECK (program IN ('SBIR','STTR')),
    phase            TEXT NOT NULL CHECK (phase IN ('I','II','III')),
    open_date        TEXT NOT NULL,
    close_date       TEXT NOT NULL,
    award_amount_usd REAL NOT NULL DEFAULT 0,
    abstract         TEXT NOT NULL DEFAULT '',
    keywords         TEXT NOT NULL DEFAULT '[]',  -- JSON array
    url              TEXT NOT NULL DEFAULT '',
    synced_at        TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_sbir_topics_close ON sbir_topics(close_date);
  CREATE INDEX IF NOT EXISTS idx_sbir_topics_agency ON sbir_topics(agency);

  -- 33. SBIR Matcher — PM contacts (PII: never export to audit-log)
  CREATE TABLE IF NOT EXISTS sbir_pm_contacts (
    topic_id         TEXT PRIMARY KEY,
    name             TEXT NOT NULL,
    email            TEXT,
    phone            TEXT,
    office           TEXT NOT NULL DEFAULT '',
    agency           TEXT NOT NULL DEFAULT '',
    cached_at        TEXT NOT NULL DEFAULT (datetime('now'))
  );

  `);
}

// ── Retention + VACUUM ────────────────────────────────────────────────────────

export function runRetention(db?: Database.Database): Record<string, number> {
  const d = db ?? getDb();
  const report: Record<string, number> = {};
  const now = new Date().toISOString();

  const tasks: Array<{ table: string; sql: string }> = [
    {
      table: 'audit_entries',
      sql: `DELETE FROM audit_entries WHERE created_at < datetime('now', '-7 days')`,
    },
    {
      table: 'telegram_messages',
      sql: `DELETE FROM telegram_messages WHERE created_at < datetime('now', '-30 days')`,
    },
    {
      table: 'doi_nonces',
      sql: `DELETE FROM doi_nonces WHERE seen_at < ${Date.now() - 60_000}`,
    },
    {
      table: 'token_exchange',
      sql: `DELETE FROM token_exchange WHERE expires_at < ${Date.now()}`,
    },
    {
      table: 'rate_limit_windows',
      sql: `DELETE FROM rate_limit_windows WHERE ts < ${Date.now() - 120_000}`,
    },
    {
      table: 'hitl_requests',
      sql: `DELETE FROM hitl_requests WHERE state IN ('APPROVED','REJECTED','EXPIRED') AND resolved_at < datetime('now', '-14 days')`,
    },
    {
      table: 'evolution_learnings',
      sql: `DELETE FROM evolution_learnings WHERE synthesized = 1 AND created_at < datetime('now', '-90 days')`,
    },
    {
      table: 'retention_log',
      sql: `DELETE FROM retention_log WHERE ran_at < datetime('now', '-30 days')`,
    },
  ];

  const insertLog = d.prepare(
    `INSERT INTO retention_log (id, table_name, rows_deleted, ran_at) VALUES (?, ?, ?, ?)`
  );

  for (const task of tasks) {
    const result = d.prepare(task.sql).run();
    const deleted = result.changes;
    report[task.table] = deleted;
    if (deleted > 0) {
      insertLog.run(`${Date.now()}-${task.table}`, task.table, deleted, now);
    }
  }

  d.pragma('incremental_vacuum(100)');
  return report;
}
