// src/gateway/gateway.ts
// Telegram-facing gateway stub with RBAC tier validation.
// Roles: owner > admin > operator (read from config TELEGRAM_ALLOWED_IDS / TELEGRAM_OWNER_CHAT_ID).
// Tier-gated commands: /doctor /improver /shutdown /clearshutdown → admin+; /evolve → owner only.

import { config } from '../config.js';
import { audit } from '../security/audit-log.js';

export type GatewayRole = 'owner' | 'admin' | 'operator' | 'denied';

// In-process role overrides (for testing / bootstrap)
const _roleOverrides = new Map<string, GatewayRole>();

export function setRoleOverride(chatId: string, role: GatewayRole): void {
  _roleOverrides.set(chatId, role);
}

export function clearRoleOverrides(): void {
  _roleOverrides.clear();
}

export function getRoleForChatId(chatId: string): GatewayRole {
  if (_roleOverrides.has(chatId)) return _roleOverrides.get(chatId)!;

  const ownerChatId = config.telegram.ownerChatId;
  if (chatId === ownerChatId) return 'owner';

  const allowedIds = config.telegram.allowedIds;
  if (allowedIds.includes(chatId)) return 'admin';

  return 'denied';
}

export class GatewayRoleError extends Error {
  constructor(
    readonly chatId: string,
    readonly command: string,
    readonly required: GatewayRole,
    readonly actual: GatewayRole,
  ) {
    super(`GATEWAY_ROLE_DENIED: ${command} requires ${required}, user ${chatId} has ${actual}`);
    this.name = 'GatewayRoleError';
  }
}

const ROLE_RANKS: Record<GatewayRole, number> = {
  owner: 3,
  admin: 2,
  operator: 1,
  denied: 0,
};

function hasRole(actual: GatewayRole, required: GatewayRole): boolean {
  return ROLE_RANKS[actual] >= ROLE_RANKS[required];
}

// Command → minimum role required
const COMMAND_ROLE_MAP: Record<string, GatewayRole> = {
  '/doctor':       'admin',
  '/improver':     'admin',
  '/shutdown':     'admin',
  '/clearshutdown':'admin',
  '/evolve':       'owner',
  '/status':       'operator',
  '/help':         'operator',
};

export function assertCommandAccess(
  command: string,
  chatId: string,
  stack: string,
): void {
  const role = getRoleForChatId(chatId);
  const required = COMMAND_ROLE_MAP[command] ?? 'operator';

  if (!hasRole(role, required)) {
    audit.warn(stack, 'gateway', 'security', 'GATEWAY_ROLE_DENIED', {
      command, chatId, required, actual: role,
    });
    throw new GatewayRoleError(chatId, command, required, role);
  }

  audit.info(stack, 'gateway', 'security', 'GATEWAY_COMMAND_ALLOWED', {
    command, chatId, role,
  });
}

// Command → minimum role required (extended for B5.6 commands)
const EXTENDED_COMMAND_ROLE_MAP: Record<string, GatewayRole> = {
  '/flywheel':  'admin',
  '/clearance': 'admin',
  '/primeteam': 'admin',
  '/fms':       'admin',
  '/intel':     'operator',
  '/briefing':  'operator',
  '/scan':      'operator',
  '/opportunities': 'operator',
};

Object.assign(COMMAND_ROLE_MAP, EXTENDED_COMMAND_ROLE_MAP);

export async function dispatchCommand(
  command: string,
  chatId: string,
  args: string,
  stack: string,
): Promise<string> {
  // Phase gate check
  const { assertPhaseAccess } = await import('./phase-gated-sections.js');
  assertPhaseAccess(command);

  assertCommandAccess(command, chatId, stack);

  // Dispatch routing (B5.6 commands)
  const { clearanceLifecycle } = await import('../agents/solomon/clearance-lifecycle.js');
  const { primeTeamingPipeline } = await import('../agents/solomon/prime-teaming-pipeline.js');
  const { fmsPipeline } = await import('../agents/solomon/fms-pipeline.js');
  const { legislativeDigest } = await import('../agents/solomon/legislative-digest.js');
  const { flywheelWeeklyAudit } = await import('../agents/solomon/flywheel-weekly-audit.js');

  switch (command) {
    case '/clearance': return JSON.stringify(clearanceLifecycle(stack), null, 2);
    case '/primeteam': return JSON.stringify(primeTeamingPipeline(stack), null, 2);
    case '/fms':       return JSON.stringify(fmsPipeline(stack), null, 2);
    case '/intel': {
      const days = parseInt(args) || 7;
      const digest = await legislativeDigest(stack, days);
      return digest.digest;
    }
    case '/flywheel': {
      const audit = await flywheelWeeklyAudit(stack);
      return audit.narrative;
    }
    default:
      return `[STUB] ${command} acknowledged — full dispatch pending`;
  }
}
