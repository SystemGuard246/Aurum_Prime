// Aurum Engineering Stack — Budget Extension Protocol
// At 75% budget used, agent pauses and sends an extension request to Marcus-Local.
// Request payload: task_id, time_used, time_requested, progress_pct, reason.
// Marcus-Local has 10 seconds to respond; default is deny.
// Approval: resume with new budget logged in audit trail.
// Denial: yield with partial output immediately.

export interface ExtensionRequest {
  taskId: string;
  agent: string;
  stack: string;
  timeUsedSeconds: number;
  timeRequestedSeconds: number;
  progressPct: number;
  reason: string;
}

export interface ExtensionResponse {
  approved: boolean;
  additionalSeconds?: number;
  denialReason?: string;
  auditRef: string;
}

// TODO: implement sendExtensionRequest(), awaitApproval(), handleDenial()
export async function sendExtensionRequest(req: ExtensionRequest): Promise<ExtensionResponse> {
  throw new Error('Not implemented — scaffold stub only');
}

export const EXTENSION_TRIGGER_PCT = 0.75;
export const EXTENSION_TIMEOUT_MS = 10_000;
export const EXTENSION_DEFAULT_RESPONSE: Partial<ExtensionResponse> = { approved: false };
