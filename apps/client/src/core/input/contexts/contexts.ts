import { inputLimits } from '../type';
import type { iContextHandle, iInputContextConfig, tInputResult } from '../type';
import {
  equalInputBindings,
  inputOk,
  inputRejected,
  nextInputCounter,
  readInputBindings,
  readInputContextConfig,
} from './bindings';

// Registry leaves never notify consumers. The input owner compares the effective
// scope before/after a successful mutation and discharges old session obligations.
export interface iContextEntry {
  readonly handle: iContextHandle;
  readonly config: iInputContextConfig;
  readonly bindingRevision: number;
}

export interface iContextRegistry {
  register(config: unknown): tInputResult<iContextHandle>;
  remove(handle: unknown): tInputResult<void>;
  select(handle: unknown): tInputResult<void>;
  replaceBindings(handle: unknown, bindings: unknown): tInputResult<number>;
  read(handle: unknown): iContextEntry | undefined;
  selected(): iContextEntry | undefined;
  count(): number;
  clear(): void;
}

export function createContextRegistry(): iContextRegistry {
  const entries = new Map<iContextHandle, iContextEntry>();
  let lastOrdinal = 0;
  let active: iContextHandle | undefined;

  // Original handle identity is mandatory. Never read arbitrary handle fields
  // or match a forged object by its externally visible ordinal.
  function read(handle: unknown): iContextEntry | undefined {
    for (const [owned, entry] of entries) {
      if (owned === handle) return entry;
    }
    return undefined;
  }

  function register(input: unknown): tInputResult<iContextHandle> {
    const config = readInputContextConfig(input);
    if (!config) return inputRejected('invalidConfig');
    for (const entry of entries.values()) {
      if (entry.config.contextId === config.contextId) return inputRejected('invalidConfig');
    }
    if (entries.size >= inputLimits.contexts) return inputRejected('capacity');
    const ordinal = nextInputCounter(lastOrdinal);
    if (ordinal === undefined) return inputRejected('faulted');
    const handle = Object.freeze({ contextId: config.contextId, ordinal });
    const entry = Object.freeze({ handle, config, bindingRevision: 1 });
    entries.set(handle, entry);
    lastOrdinal = ordinal;
    // Registration is inert even when there is no selected context.
    return inputOk(handle);
  }

  function remove(handle: unknown): tInputResult<void> {
    const entry = read(handle);
    if (!entry) return inputRejected('stale');
    entries.delete(entry.handle);
    if (active === entry.handle) active = undefined;
    // No implicit selection of another registered context.
    return inputOk(undefined);
  }

  function select(handle: unknown): tInputResult<void> {
    const entry = read(handle);
    if (!entry) return inputRejected('stale');
    active = entry.handle;
    return inputOk(undefined);
  }

  function replaceBindings(handle: unknown, input: unknown): tInputResult<number> {
    const entry = read(handle);
    if (!entry) return inputRejected('stale');
    const bindings = readInputBindings(input, entry.config.actions);
    if (!bindings) return inputRejected('invalidConfig');
    if (equalInputBindings(entry.config.bindings, bindings))
      return inputOk(entry.bindingRevision);
    const bindingRevision = nextInputCounter(entry.bindingRevision);
    if (bindingRevision === undefined) return inputRejected('faulted');

    // Publish only after all checks. Keep the owned context identity and action
    // descriptors, and preserve earlier immutable config observations.
    const config = Object.freeze({
      contextId: entry.config.contextId,
      actions: entry.config.actions,
      bindings,
    });
    entries.set(entry.handle, Object.freeze({ handle: entry.handle, config, bindingRevision }));
    return inputOk(bindingRevision);
  }

  function selected(): iContextEntry | undefined {
    return active === undefined ? undefined : entries.get(active);
  }

  function clear(): void {
    active = undefined;
    entries.clear();
    // Do not reset the identity ordinal even after cleanup.
  }

  return Object.freeze({
    register,
    remove,
    select,
    replaceBindings,
    read,
    selected,
    count: () => entries.size,
    clear,
  });
}
