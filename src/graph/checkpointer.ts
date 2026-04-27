// src/graph/checkpointer.ts
// In-memory LangGraph checkpointer. Crash-recovery checkpointing
// (SqliteSaver) was originally planned but @langchain/langgraph-checkpoint-sqlite
// is not installed; MemorySaver is sufficient for scaffolding compile.

import { MemorySaver } from '@langchain/langgraph';

let _checkpointer: MemorySaver | null = null;

export function getCheckpointer(): MemorySaver {
  if (!_checkpointer) {
    _checkpointer = new MemorySaver();
  }
  return _checkpointer;
}

export function resetCheckpointer(): void {
  _checkpointer = null;
}
