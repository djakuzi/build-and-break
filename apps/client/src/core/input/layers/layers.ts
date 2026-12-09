import { inputLimits } from '../type';
import type { iContextHandle, iLayerHandle, tInputResult } from '../type';
import { inputOk, inputRejected, isInputIdentifier, nextInputCounter } from '../contexts/bindings';
import type { iContextRegistry } from '../contexts/contexts';

export interface iLayerEntry {
  readonly handle: iLayerHandle;
  readonly context: iContextHandle;
  readonly priority: number;
}

export interface iLayerRegistry {
  open(context: unknown, layerId: unknown, priority: unknown): tInputResult<iLayerHandle>;
  close(handle: unknown): tInputResult<void>;
  read(handle: unknown): iLayerEntry | undefined;
  selected(): iLayerEntry | undefined;
  removeContext(context: iContextHandle): readonly iLayerHandle[];
  count(context: unknown): number;
  clear(): void;
}

// Context registry is the sole source of current owned context identity.
// Input composition owns the transaction across both registries and sessions.
export function createLayerRegistry(contexts: iContextRegistry): iLayerRegistry {
  const entries = new Map<iLayerHandle, iLayerEntry>();
  let lastOrdinal = 0;

  function read(handle: unknown): iLayerEntry | undefined {
    for (const [owned, entry] of entries) {
      if (owned === handle && contexts.read(entry.context) !== undefined) return entry;
    }
    return undefined;
  }

  function count(context: unknown): number {
    const current = contexts.read(context);
    if (!current) return 0;
    let total = 0;
    for (const entry of entries.values()) {
      if (entry.context === current.handle) total++;
    }
    return total;
  }

  function open(context: unknown, layerId: unknown, priority: unknown): tInputResult<iLayerHandle> {
    const current = contexts.read(context);
    if (!current) return inputRejected('stale');
    if (!isInputIdentifier(layerId) || typeof priority !== 'number' || !Number.isFinite(priority))
      return inputRejected('invalidConfig');

    let total = 0;
    for (const entry of entries.values()) {
      if (entry.context !== current.handle) continue;
      if (entry.handle.layerId === layerId) return inputRejected('invalidConfig');
      total++;
    }
    if (
      total >= inputLimits.layersPerContext ||
      entries.size >= inputLimits.contexts * inputLimits.layersPerContext
    )
      return inputRejected('capacity');

    const ordinal = nextInputCounter(lastOrdinal);
    if (ordinal === undefined) return inputRejected('faulted');
    const handle = Object.freeze({
      contextId: current.handle.contextId,
      contextOrdinal: current.handle.ordinal,
      layerId,
      ordinal,
    });
    const entry = Object.freeze({
      handle,
      context: current.handle,
      priority: priority === 0 ? 0 : priority,
    });
    entries.set(handle, entry);
    lastOrdinal = ordinal;
    return inputOk(handle);
  }

  function close(handle: unknown): tInputResult<void> {
    const entry = read(handle);
    if (!entry) return inputRejected('stale');
    entries.delete(entry.handle);
    return inputOk(undefined);
  }

  function selected(): iLayerEntry | undefined {
    const context = contexts.selected();
    if (!context) return undefined;
    let winner: iLayerEntry | undefined;
    for (const entry of entries.values()) {
      if (entry.context !== context.handle) continue;
      // Direct comparison avoids overflow from subtraction of finite extremes.
      if (
        !winner ||
        entry.priority > winner.priority ||
        (entry.priority === winner.priority && entry.handle.ordinal > winner.handle.ordinal)
      )
        winner = entry;
    }
    // Eligibility and binding matching are deliberately not part of arbitration.
    // The highest layer can block routing; it cannot fall through to a lower one.
    return winner;
  }

  function removeContext(context: iContextHandle): readonly iLayerHandle[] {
    const removed: iLayerHandle[] = [];
    // Cleanup by exact retained identity works after the context was removed.
    // The composition owner must detach its sessions and owed callbacks too.
    for (const [handle, entry] of entries) {
      if (entry.context !== context) continue;
      entries.delete(handle);
      removed.push(handle);
    }
    return Object.freeze(removed);
  }

  function clear(): void {
    entries.clear();
    // Never reset the ordinal or recycle a previous layer identity.
  }

  return Object.freeze({ open, close, read, selected, removeContext, count, clear });
}
