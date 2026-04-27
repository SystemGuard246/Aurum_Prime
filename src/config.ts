// src/config.ts — startup validation for all required env vars.
// Throws a single error listing every missing var so the operator
// can fix all problems in one run rather than one at a time.

import 'dotenv/config';

const REQUIRED = [
  'TELEGRAM_BOT_TOKEN',
  'TELEGRAM_ALLOWED_IDS',
  'TELEGRAM_OWNER_CHAT_ID',
  'ANTHROPIC_API_KEY',
  'AURUM_MASTER_KEY',
  'AURUM_TOKEN_SECRET',
  'GATEWAY_TIMEOUT_MS',
  'DATABASE_PATH',
] as const;

type RequiredKey = typeof REQUIRED[number];

function validateEnv(): Record<RequiredKey, string> {
  const missing = REQUIRED.filter(k => !process.env[k]);
  if (missing.length > 0) {
    throw new Error(
      `Aurum startup failed — missing required env vars:\n  ${missing.join('\n  ')}\n` +
      `Copy .env.example to .env and set all values.`
    );
  }
  return Object.fromEntries(
    REQUIRED.map(k => [k, process.env[k] as string])
  ) as Record<RequiredKey, string>;
}

export const env = validateEnv();

export const config = {
  telegram: {
    token: env.TELEGRAM_BOT_TOKEN,
    allowedIds: env.TELEGRAM_ALLOWED_IDS.split(',').map(s => s.trim()),
    ownerChatId: env.TELEGRAM_OWNER_CHAT_ID,
  },
  anthropic: {
    apiKey: env.ANTHROPIC_API_KEY,
    defaultModel: 'claude-sonnet-4-6',
  },
  security: {
    masterKey: env.AURUM_MASTER_KEY,
    tokenSecret: env.AURUM_TOKEN_SECRET,
  },
  gateway: {
    baseUrl: process.env.GATEWAY_BASE_URL ?? 'http://localhost:4000',
    timeoutMs: Number(env.GATEWAY_TIMEOUT_MS),
  },
  database: {
    path: env.DATABASE_PATH,
  },
  stack: (process.env.ACTIVE_STACK ?? 'prime') as
    'prime' | 'engineering' | 'commercial' | 'capital' | 'executive' | 'marketing' | 'people',
  nodeEnv: (process.env.NODE_ENV ?? 'development') as 'development' | 'production' | 'test',
} as const;
