// src/graph/aurum-graph.ts
// Aurum StateGraph — routes between agents based on taskId and gate decisions.
// Nodes: router → marcus | victor | archimedes | solomon | hitl-gate → outcome-node → END

import { StateGraph, END } from '@langchain/langgraph';
import { AurumStateAnnotation } from './state.js';
import { hitlNode } from './hitl-node.js';
import { outcomeNode } from './nodes/outcome-node.js';
import { getCheckpointer } from './checkpointer.js';
import { audit } from '../security/audit-log.js';
import type { AurumState } from './state.js';

// ── Stub agent nodes (replaced in Batch 5) ──────────────────────────────────

async function routerNode(state: AurumState): Promise<Partial<AurumState>> {
  audit.info(state.stack, 'router', 'agent', 'ROUTER_DISPATCH', { taskId: state.taskId });
  // Routing logic implemented in Batch 5; default to marcus
  return { agentSlug: state.agentSlug || 'marcus-local' };
}

async function marcusNode(state: AurumState): Promise<Partial<AurumState>> {
  audit.info(state.stack, 'marcus-local', 'agent', 'MARCUS_PROCESS', { taskId: state.taskId });
  return { messages: [`[marcus-local stub] processed task: ${state.taskId}`] };
}

async function victorNode(state: AurumState): Promise<Partial<AurumState>> {
  audit.info(state.stack, 'victor-local', 'agent', 'VICTOR_PROCESS', { taskId: state.taskId });
  return { messages: [`[victor-local stub] intel drafted for task: ${state.taskId}`] };
}

async function archimedesNode(state: AurumState): Promise<Partial<AurumState>> {
  audit.info(state.stack, 'archimedes-local', 'agent', 'ARCHIMEDES_PROCESS', { taskId: state.taskId });
  return { messages: [`[archimedes-local stub] plan drafted for task: ${state.taskId}`] };
}

async function solomonNode(state: AurumState): Promise<Partial<AurumState>> {
  audit.info(state.stack, 'solomon', 'agent', 'SOLOMON_PROCESS', { taskId: state.taskId });
  return { messages: [`[solomon stub] audit review for task: ${state.taskId}`] };
}

// ── Edge conditions ──────────────────────────────────────────────────────────

function routingEdge(state: AurumState): string {
  if (state.awaitingHITL) return 'hitl-gate';

  const slug = state.agentSlug;
  if (slug === 'victor-local') return 'victor';
  if (slug === 'archimedes-local') return 'archimedes';
  if (slug === 'solomon') return 'solomon';
  return 'marcus';
}

function afterAgentEdge(state: AurumState): string {
  if (state.awaitingHITL) return 'hitl-gate';
  return 'outcome-node';
}

// ── Graph assembly ───────────────────────────────────────────────────────────

export function buildAurumGraph() {
  const graph = new StateGraph(AurumStateAnnotation)
    .addNode('router',       routerNode)
    .addNode('marcus',       marcusNode)
    .addNode('victor',       victorNode)
    .addNode('archimedes',   archimedesNode)
    .addNode('solomon',      solomonNode)
    .addNode('hitl-gate',    hitlNode)
    .addNode('outcome-node', outcomeNode)
    .addEdge('__start__', 'router')
    .addConditionalEdges('router', routingEdge, {
      'marcus':    'marcus',
      'victor':    'victor',
      'archimedes':'archimedes',
      'solomon':   'solomon',
      'hitl-gate': 'hitl-gate',
    })
    .addConditionalEdges('marcus',      afterAgentEdge, { 'hitl-gate': 'hitl-gate', 'outcome-node': 'outcome-node' })
    .addConditionalEdges('victor',      afterAgentEdge, { 'hitl-gate': 'hitl-gate', 'outcome-node': 'outcome-node' })
    .addConditionalEdges('archimedes',  afterAgentEdge, { 'hitl-gate': 'hitl-gate', 'outcome-node': 'outcome-node' })
    .addConditionalEdges('solomon',     afterAgentEdge, { 'hitl-gate': 'hitl-gate', 'outcome-node': 'outcome-node' })
    .addEdge('hitl-gate',    'outcome-node')
    .addEdge('outcome-node', END);

  return graph.compile({ checkpointer: getCheckpointer() });
}

export type AurumCompiledGraph = ReturnType<typeof buildAurumGraph>;
