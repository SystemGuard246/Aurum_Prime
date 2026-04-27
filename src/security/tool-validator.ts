// src/security/tool-validator.ts
// Validates tool implementations against a MANIFEST.json SHA-256 registry.
// ToolHashMismatchError is thrown if the live hash diverges from the manifest.

import { createHash } from 'crypto';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { audit } from './audit-log.js';

export class ToolHashMismatchError extends Error {
  constructor(readonly toolId: string, readonly expected: string, readonly actual: string) {
    super(`TOOL_HASH_MISMATCH: ${toolId} expected=${expected.slice(0, 8)} actual=${actual.slice(0, 8)}`);
    this.name = 'ToolHashMismatchError';
  }
}

export class ManifestMissingError extends Error {
  constructor(readonly manifestPath: string) {
    super(`MANIFEST_MISSING: ${manifestPath}`);
    this.name = 'ManifestMissingError';
  }
}

interface ToolManifest {
  [toolId: string]: string;  // toolId → expected SHA-256 hex
}

let _manifest: ToolManifest = {};
let _manifestPath = '';

export function loadManifest(manifestPath: string): void {
  if (!existsSync(manifestPath)) throw new ManifestMissingError(manifestPath);
  const raw = readFileSync(manifestPath, 'utf8');
  _manifest = JSON.parse(raw) as ToolManifest;
  _manifestPath = manifestPath;
}

export function validateTool(
  toolId: string,
  toolContent: string,
  stack: string,
  agentId: string,
): void {
  const expected = _manifest[toolId];
  if (!expected) {
    audit.warn(stack, agentId, 'security', 'TOOL_NOT_IN_MANIFEST', { toolId });
    throw new Error(`TOOL_NOT_IN_MANIFEST: ${toolId}`);
  }

  const actual = createHash('sha256').update(toolContent).digest('hex');
  if (actual !== expected) {
    audit.critical(stack, agentId, 'security', 'TOOL_HASH_MISMATCH', {
      toolId,
      expected: expected.slice(0, 8),
      actual: actual.slice(0, 8),
    });
    throw new ToolHashMismatchError(toolId, expected, actual);
  }

  audit.info(stack, agentId, 'security', 'TOOL_HASH_OK', { toolId });
}

export function validateToolFile(
  toolId: string,
  filePath: string,
  stack: string,
  agentId: string,
): void {
  const content = readFileSync(filePath, 'utf8');
  validateTool(toolId, content, stack, agentId);
}

export function hashTool(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}

export function clearManifest(): void {
  _manifest = {};
  _manifestPath = '';
}

export function manifestLoaded(): boolean {
  return Object.keys(_manifest).length > 0;
}
