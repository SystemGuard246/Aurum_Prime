// tests/jest.setup.cjs
// CommonJS so jest's setupFiles loader runs it before the ESM test modules
// get a chance to import config.ts and trigger validateEnv().

process.env.TELEGRAM_BOT_TOKEN     ||= 'test-bot-token';
process.env.TELEGRAM_ALLOWED_IDS   ||= '12345';
process.env.TELEGRAM_OWNER_CHAT_ID ||= '12345';
process.env.ANTHROPIC_API_KEY      ||= 'test-anthropic-key';
process.env.AURUM_MASTER_KEY       ||= 'test-master-key-32-chars-minimum!!';
process.env.AURUM_TOKEN_SECRET     ||= 'test-token-secret-32-chars-min!!';
process.env.GATEWAY_TIMEOUT_MS     ||= '30000';
process.env.DATABASE_PATH          ||= ':memory:';
process.env.ACTIVE_STACK           ||= 'prime';
process.env.NODE_ENV               ||= 'test';
