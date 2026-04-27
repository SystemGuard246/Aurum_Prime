// src/tools/budget-signal-monitor/index.ts
// Defense Budget Signal Monitor — public API surface.
// Powered by Iris (signal ingestion) + Solomon (brief composition) + Marcus (delivery).

export { addSubscriber, removeSubscriber, listSubscribers, updateFilters } from './subscriber-manager.js';
export { composeBrief } from './brief-composer.js';
export { detectSpikes, acknowledgeAlert } from './spike-alert.js';
export { deliverBrief, deliverSpikeAlert } from './delivery.js';
export type { BudgetBrief, ToplineItem, ProgramMove, AutonomyDelta, WatchItem } from './brief-composer.js';
export type { SpikeAlert } from './spike-alert.js';
export type { Subscriber } from './subscriber-manager.js';
