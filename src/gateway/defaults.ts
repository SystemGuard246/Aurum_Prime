// src/gateway/defaults.ts
// Stack-specific /help command ordering and surface prominence.
// Swap this file to change which commands appear at the top of /help.
// All commands remain available regardless — this only changes visual ordering.

export const HELP_SECTIONS_ORDER = [
  '/briefing',
  '/scan',
  '/status',
  '/intel',
  '/clearance',
  '/primeteam',
  '/fms',
  '/flywheel',
  '/watch',
  '/watchlist',
  '/doctor',
  '/improver',
  '/shutdown',
] as const;

export const STACK_DISPLAY_NAME = 'Aurum Prime';
export const OPERATOR_TITLE = 'Founder';
