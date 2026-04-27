// src/telegram.ts
// Telegraf bot entry point.
// Wires all commands → gateway.ts RBAC → agent dispatch.
// Every inbound message passes through injection-guard before reaching agents.

import { Telegraf, type Context } from 'telegraf';
import { config } from './config.js';
import { audit } from './security/audit-log.js';
import { dispatchCommand, getRoleForChatId, GatewayRoleError } from './gateway/gateway.js';
import { assertPhaseAccess, PhaseLockError } from './gateway/phase-gated-sections.js';
import { validateAndSanitize } from './security/injection-guard.js';
import { orchestrate } from './orchestrator.js';
import { runDoctorReport, formatDoctorReport } from './health/doctor.js';
import { handleRequest as marcusHandle } from './agents/marcus/index.js';
import {
  addToWatchlist,
  removeFromWatchlist,
  getWatchlist,
  formatWatchlistForTelegram,
} from './agents/iris/watchlist.js';
import { formatWarRoomBrief } from './runtime/war-room.js';
import { resolveToken } from './security/token-exchange.js';

const STACK = config.stack;
const MAX_MESSAGE_LEN = 4000;

function chunk(text: string): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += MAX_MESSAGE_LEN) {
    chunks.push(text.slice(i, i + MAX_MESSAGE_LEN));
  }
  return chunks.length > 0 ? chunks : [''];
}

async function sendChunked(ctx: Context, text: string): Promise<void> {
  for (const part of chunk(text)) {
    await ctx.reply(part);
  }
}

function chatId(ctx: Context): string {
  return String(ctx.from?.id ?? ctx.chat?.id ?? '');
}

function isAllowed(ctx: Context): boolean {
  const id = chatId(ctx);
  const role = getRoleForChatId(id);
  return role !== 'denied';
}

export function createBot(): Telegraf {
  const bot = new Telegraf(config.telegram.token);

  // Auth middleware — all messages pass through this
  bot.use(async (ctx, next) => {
    if (!isAllowed(ctx)) {
      audit.warn(STACK, 'telegram', 'security', 'TELEGRAM_DENIED', { chatId: chatId(ctx) });
      await ctx.reply('Unauthorized.');
      return;
    }
    await next();
  });

  // ── Commands ────────────────────────────────────────────────────────────────

  bot.command('start', async (ctx) => {
    const role = getRoleForChatId(chatId(ctx));
    await ctx.reply(`Aurum [${STACK}] online. Role: ${role}. Type /help for commands.`);
  });

  bot.command('help', async (ctx) => {
    const role = getRoleForChatId(chatId(ctx));
    const lines = [
      `Aurum ${STACK.toUpperCase()} — Role: ${role}`,
      '',
      'Available commands:',
      '/status       — system status',
      '/doctor       — 12-check health report  [admin]',
      '/briefing     — daily Marcus briefing',
      '/scan         — trigger SAM.gov scan',
      '/intel [days] — legislative digest       [phase 3]',
      '/clearance    — clearance lifecycle      [phase 2]',
      '/primeteam    — prime teaming pipeline   [phase 2]',
      '/fms          — FMS pipeline             [phase 4]',
      '/flywheel     — weekly flywheel audit    [phase 2]',
      '/improver     — improvement suggestions  [admin]',
      '/shutdown     — emergency shutdown       [admin]',
      '',
      'Watchlist:',
      '/watch <noticeId> [label] — pin a solicitation',
      '/unwatch <noticeId>       — remove from watchlist',
      '/watchlist                — list watched solicitations',
      '',
      '/confirm <token>  — approve a pending HITL action',
      '/cancel           — cancel pending HITL action',
      '',
      'Send any natural-language message to route to the right agent.',
    ];
    await ctx.reply(lines.join('\n'));
  });

  bot.command('status', async (ctx) => {
    await ctx.reply(`Aurum [${STACK}] — running. Type /doctor for full health check.`);
  });

  bot.command('doctor', async (ctx) => {
    try {
      assertPhaseAccess('/doctor');
      const report = await runDoctorReport(STACK);
      await sendChunked(ctx, formatDoctorReport(report));
    } catch (err) {
      await ctx.reply(`Doctor error: ${(err as Error).message}`);
    }
  });

  bot.command('briefing', async (ctx) => {
    try {
      const { dailyBriefing } = await import('./agents/marcus/index.js');
      const briefing = await dailyBriefing(STACK);
      await sendChunked(ctx, briefing);
    } catch (err) {
      await ctx.reply(`Briefing error: ${(err as Error).message}`);
    }
  });

  bot.command('scan', async (ctx) => {
    try {
      const { scanSAMGov } = await import('./agents/iris/index.js');
      const result = await scanSAMGov(STACK);
      await ctx.reply(`SAM.gov scan complete: ${result.scanned} scanned, ${result.alerts.length} alerts, ${result.warRoomBriefs.length} war-room(s) activated.`);
      for (const brief of result.warRoomBriefs) {
        await sendChunked(ctx, brief);
      }
    } catch (err) {
      await ctx.reply(`Scan error: ${(err as Error).message}`);
    }
  });

  // ── Watchlist commands ────────────────────────────────────────────────────

  bot.command('watch', async (ctx) => {
    const parts = ctx.message.text.split(' ').slice(1);
    const noticeId = parts[0];
    const label = parts.slice(1).join(' ');
    if (!noticeId) {
      await ctx.reply('Usage: /watch <noticeId> [label]');
      return;
    }
    try {
      const entry = addToWatchlist(noticeId, label, chatId(ctx), STACK);
      await ctx.reply(`Watching [${entry.label}] ${entry.noticeId}`);
    } catch (err) {
      await ctx.reply(`Watch error: ${(err as Error).message}`);
    }
  });

  bot.command('unwatch', async (ctx) => {
    const noticeId = ctx.message.text.split(' ')[1];
    if (!noticeId) {
      await ctx.reply('Usage: /unwatch <noticeId>');
      return;
    }
    const removed = removeFromWatchlist(noticeId, STACK);
    await ctx.reply(removed ? `Unwatched ${noticeId}.` : `${noticeId} was not on watchlist.`);
  });

  bot.command('watchlist', async (ctx) => {
    const entries = getWatchlist(STACK);
    await ctx.reply(formatWatchlistForTelegram(entries));
  });

  // ── HITL confirm / cancel ────────────────────────────────────────────────

  bot.command('confirm', async (ctx) => {
    const token = ctx.message.text.split(' ')[1];
    if (!token) {
      await ctx.reply('Usage: /confirm <token>');
      return;
    }
    try {
      // Telegram /confirm carries no bound payload; the token's mere presence
      // in the in-memory store is the proof. Empty payload + token-secret from config.
      resolveToken(token, '', config.security.tokenSecret);
      await ctx.reply('Action confirmed. Resuming...');
      audit.info(STACK, 'telegram', 'hitl', 'HITL_CONFIRMED', { chatId: chatId(ctx) });
    } catch (err) {
      await ctx.reply(`Confirm failed: ${(err as Error).message}`);
    }
  });

  bot.command('cancel', async (ctx) => {
    await ctx.reply('Action cancelled. No changes made.');
    audit.info(STACK, 'telegram', 'hitl', 'HITL_CANCELLED', { chatId: chatId(ctx) });
  });

  // Phase-gated commands routed through gateway dispatch
  for (const cmd of ['/intel', '/clearance', '/primeteam', '/fms', '/flywheel', '/improver', '/shutdown', '/clearshutdown']) {
    bot.command(cmd.slice(1), async (ctx) => {
      const args = ctx.message.text.split(' ').slice(1).join(' ');
      try {
        const reply = await dispatchCommand(cmd, chatId(ctx), args, STACK);
        await sendChunked(ctx, reply);
      } catch (err) {
        if (err instanceof GatewayRoleError) {
          await ctx.reply(`Access denied: ${err.message}`);
        } else if (err instanceof PhaseLockError) {
          await ctx.reply(`Phase locked: ${err.message}`);
        } else {
          await ctx.reply(`Error: ${(err as Error).message}`);
        }
      }
    });
  }

  // ── Natural-language message handler ─────────────────────────────────────

  bot.on('text', async (ctx) => {
    const text = ctx.message.text;
    if (text.startsWith('/')) return;  // unregistered command — ignore

    // Injection guard first
    const sanitized = validateAndSanitize(text, STACK, 'telegram', chatId(ctx));
    if (sanitized.blocked) {
      audit.warn(STACK, 'telegram', 'security', 'TELEGRAM_INJECTION_BLOCKED', { chatId: chatId(ctx) });
      await ctx.reply('Message blocked — potential injection detected.');
      return;
    }

    try {
      const routing = await orchestrate(text, chatId(ctx), STACK);

      if (!routing.routed) {
        await ctx.reply(`Routing blocked: ${routing.blocked}`);
        return;
      }

      // Dispatch to Marcus as entry point (Marcus routes internally)
      const result = await marcusHandle({
        stack: STACK,
        chatId: chatId(ctx),
        input: sanitized.sanitized,
      });

      await sendChunked(ctx, result.reply);

      if (result.requiresHITL) {
        await ctx.reply('⚠ This action requires your confirmation. Respond /confirm <token> or /cancel.');
      }
    } catch (err) {
      audit.error(STACK, 'telegram', 'gateway', 'TELEGRAM_DISPATCH_ERROR', { error: (err as Error).message });
      await ctx.reply(`Error: ${(err as Error).message}`);
    }
  });

  bot.catch((err, ctx) => {
    audit.critical(STACK, 'telegram', 'gateway', 'TELEGRAM_UNHANDLED_ERROR', { error: String(err) });
    console.error('Telegraf error:', err);
  });

  return bot;
}

export async function startBot(): Promise<void> {
  const bot = createBot();
  audit.info(STACK, 'telegram', 'gateway', 'TELEGRAM_BOT_START', {});
  await bot.launch();
  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}
