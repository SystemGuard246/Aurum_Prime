// Phase 6A CI Test: Gateway↔TS Bridge — engineering
// Gate 1 of 3. All 9 tests must pass before Phase 6A Gate 1 is VERIFIED.

import {
  TypedGatewayClient,
  wireBridgeItem,
  resetBridgeState,
  verifyGatewayBridge,
  blockedPhase6BIfBridgeUnverified,
} from '../../../src/agents/engineering/gateway-bridge.js';

const mockAudit = { emit: jest.fn() };

function makeConfig(timeoutMs = 5000) {
  return {
    baseUrl: 'http://gateway.internal',
    timeoutMs,
    retryPolicy: { maxAttempts: 3, backoffMultiplier: 2, initialDelayMs: 100 },
    auditEmitter: mockAudit,
  };
}

describe('Phase 6A Gate 1: Gateway Bridge — engineering', () => {
  beforeEach(() => {
    resetBridgeState();
    process.env.GATEWAY_TIMEOUT_MS = '5000';
  });

  afterEach(() => {
    delete process.env.GATEWAY_TIMEOUT_MS;
  });

  it('§43.1-1: TypedGatewayClient constructor marks usesTypedClient', async () => {
    new TypedGatewayClient(makeConfig());
    const result = await verifyGatewayBridge();
    expect(result.missingItems.some(m => m.includes('§43.1-1'))).toBe(false);
  });

  it('§43.1-2: GatewayResponse<T> usage tracked via TypedGatewayClient constructor', async () => {
    new TypedGatewayClient(makeConfig());
    const result = await verifyGatewayBridge();
    expect(result.missingItems.some(m => m.includes('§43.1-2'))).toBe(false);
  });

  it('§43.1-3: timeout sourced from GATEWAY_TIMEOUT_MS env var', async () => {
    new TypedGatewayClient(makeConfig(5000)); // matches env var
    const result = await verifyGatewayBridge();
    expect(result.missingItems.some(m => m.includes('§43.1-3'))).toBe(false);
  });

  it('§43.1-4: exponential backoff detected when backoffMultiplier > 1', async () => {
    new TypedGatewayClient(makeConfig());
    const result = await verifyGatewayBridge();
    expect(result.missingItems.some(m => m.includes('§43.1-4'))).toBe(false);
  });

  it('§43.1-5: auditEmitter presence marks emitsGatewayErrors', async () => {
    new TypedGatewayClient(makeConfig());
    const result = await verifyGatewayBridge();
    expect(result.missingItems.some(m => m.includes('§43.1-5'))).toBe(false);
  });

  it('verifyGatewayBridge() returns verified: true when all 5 items resolved', async () => {
    new TypedGatewayClient(makeConfig());
    const result = await verifyGatewayBridge();
    expect(result.verified).toBe(true);
    expect(result.missingItems).toHaveLength(0);
  });

  it('verifyGatewayBridge() lists specific missing items when gate not cleared', async () => {
    // Bridge not configured at all — all 5 items missing
    const result = await verifyGatewayBridge();
    expect(result.verified).toBe(false);
    expect(result.missingItems).toHaveLength(5);
    expect(result.missingItems[0]).toMatch(/§43.1-1/);
  });

  it('Phase 6B dispatch throws BRIDGE_NOT_VERIFIED if bridge unverified', async () => {
    await expect(blockedPhase6BIfBridgeUnverified()).rejects.toThrow('BRIDGE_NOT_VERIFIED');
  });

  it('startup log emits BRIDGE_VERIFIED when all 5 items pass', async () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    new TypedGatewayClient(makeConfig());
    await blockedPhase6BIfBridgeUnverified();
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('BRIDGE_VERIFIED'));
    spy.mockRestore();
  });
});
