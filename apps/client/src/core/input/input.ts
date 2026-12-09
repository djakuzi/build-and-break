import { inputLimits } from './type';
import type {
  iContextHandle,
  iInput,
  iInputDelivery,
  iInputOccurrence,
  iInputScopeStamp,
  iInputSnapshot,
  iLayerHandle,
  iNormalizedPhysicalEvent,
  iRegistrationHandle,
  tInputFault,
  tInputLifecycle,
  tInputListener,
  tInputRejection,
  tInputResult,
  tObservedLockRoute,
  tRouteEligibility,
} from './type';
import {
  equalInputScope,
  inputOk,
  inputRejected,
  isInputIdentifier,
  nextInputCounter,
  readEligibilityObservation,
  readInputScopeStamp,
  readNormalizedPhysicalEvent,
  readNormalizedPress,
  resolveInputBinding,
} from './contexts/bindings';
import { createContextRegistry } from './contexts/contexts';
import { createLayerRegistry } from './layers/layers';
import { aggregateBindings } from './actions/aggregateBindings';
import { createSessionStore } from './contexts/sessions';
import type {
  iPhysicalSession,
  iSessionDelivery,
  iSessionPlan,
  iSessionRecipient,
} from './contexts/sessions';

interface iRegistration extends iSessionRecipient {
  readonly layer: iLayerHandle;
  readonly actionId: string;
}

function sameScope(
  left: iInputScopeStamp | undefined,
  right: iInputScopeStamp | undefined,
): boolean {
  return left === undefined || right === undefined ? left === right : equalInputScope(left, right);
}

function handled(value: boolean): tInputResult<iInputDelivery> {
  return inputOk(Object.freeze({ handled: value }));
}

// Instance-local composition only. No listener acquisition, browser access,
// semantic command dispatch, clock or implicit context activation.
export function createInput(): iInput {
  const contexts = createContextRegistry();
  const layers = createLayerRegistry(contexts);
  const sessions = createSessionStore();
  const registrations = new Map<iRegistrationHandle, iRegistration>();
  let lastRegistrationOrdinal = 0;
  let lifecycle: tInputLifecycle = 'stopped';
  let fault: tInputFault | undefined;
  let sourceGeneration = 0;
  let eligibilityGeneration = 1;
  let eligibility: tRouteEligibility = 'unavailable';
  let route: tObservedLockRoute = 'blocked';
  let listenerErrors = 0;
  let inCallback = false;
  let draining = false;

  function scope(): iInputScopeStamp | undefined {
    const context = contexts.selected();
    const layer = layers.selected();
    if (!context || !layer || context.handle !== layer.context) return undefined;
    return Object.freeze({
      contextId: context.handle.contextId,
      contextOrdinal: context.handle.ordinal,
      layerId: layer.handle.layerId,
      layerOrdinal: layer.handle.ordinal,
      bindingRevision: context.bindingRevision,
      eligibilityGeneration,
    });
  }

  function eligibleScope(): iInputScopeStamp | undefined {
    return lifecycle === 'running' && eligibility === 'eligible' && route !== 'blocked'
      ? scope()
      : undefined;
  }

  function busy(): boolean {
    return inCallback || draining || sessions.hasTerminals();
  }

  function invoke(item: iSessionDelivery): void {
    // All recipients are trusted callbacks, but exceptions cannot abort other
    // obligations. No raw exception or Event is retained.
    inCallback = true;
    try {
      const listener = item.listener;
      listener(item.notification);
    } catch {
      if (listenerErrors < Number.MAX_SAFE_INTEGER) listenerErrors++;
    } finally {
      inCallback = false;
    }
  }

  function flushTerminals(): void {
    if (inCallback || draining) return;
    draining = true;
    try {
      for (let item = sessions.takeTerminal(); item !== undefined; item = sessions.takeTerminal())
        invoke(item);
    } finally {
      draining = false;
    }
  }

  function fail(reason: tInputFault): void {
    if (lifecycle === 'disposed') return;
    // A nonrecoverable fault cannot be downgraded by a nested overflow.
    if (fault === undefined || fault === 'overflow') fault = reason;
    lifecycle = 'faulted';
    eligibility = 'unavailable';
    route = 'blocked';
    sessions.cancelAll(true);
  }

  // Every public mutation completes its state transition before terminal
  // callbacks run. Nested mutations update state immediately but the enclosing
  // callback/terminal drain retains exclusive notification custody.
  function mutate<T>(operation: () => tInputResult<T>): tInputResult<T> {
    try {
      return operation();
    } catch {
      fail('integrityFault');
      return inputRejected('faulted');
    } finally {
      flushTerminals();
    }
  }

  function configurationGuard(): tInputRejection | undefined {
    if (lifecycle === 'disposed') return 'disposed';
    if (lifecycle === 'faulted') return 'faulted';
    return undefined;
  }

  function eventGuard(generation: number): tInputRejection | undefined {
    const rejected = configurationGuard();
    if (rejected) return rejected;
    if (lifecycle !== 'running' || generation !== sourceGeneration) return 'stale';
    return undefined;
  }

  function invalidate(resetPhysical: boolean): boolean {
    // Detach before delivery and clear even already ended undrained edges.
    sessions.cancelAll(resetPhysical);
    const next = nextInputCounter(eligibilityGeneration);
    if (next === undefined) {
      fail('counterExhausted');
      return false;
    }
    eligibilityGeneration = next;
    return true;
  }

  function refreshScope(previous: iInputScopeStamp | undefined): boolean {
    return sameScope(previous, scope()) || invalidate(false);
  }

  function registryResult<T>(result: tInputResult<T>): tInputResult<T> {
    if (result.kind === 'rejected' && result.reason === 'faulted') fail('counterExhausted');
    return result;
  }

  function beginRunning(): tInputResult<number> {
    const generation = nextInputCounter(sourceGeneration);
    if (generation === undefined) {
      fail('counterExhausted');
      return inputRejected('faulted');
    }
    if (!invalidate(true)) return inputRejected('faulted');
    sourceGeneration = generation;
    eligibility = 'unavailable';
    route = 'blocked';
    fault = undefined;
    lifecycle = 'running';
    return inputOk(generation);
  }

  function start(): tInputResult<number> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      if (lifecycle === 'running') return inputOk(sourceGeneration);
      if (busy()) return inputRejected('busy');
      return beginRunning();
    });
  }

  function stop(): tInputResult<void> {
    return mutate(() => {
      if (lifecycle === 'disposed') return inputRejected('disposed');
      if (lifecycle === 'stopped') return inputOk(undefined);
      eligibility = 'unavailable';
      route = 'blocked';
      if (lifecycle === 'faulted') {
        sessions.cancelAll(true);
        return inputOk(undefined);
      }
      lifecycle = 'stopped';
      return invalidate(true) ? inputOk(undefined) : inputRejected('faulted');
    });
  }

  function dispose(): tInputResult<void> {
    return mutate(() => {
      if (lifecycle === 'disposed') return inputOk(undefined);
      lifecycle = 'disposed';
      eligibility = 'unavailable';
      route = 'blocked';
      sessions.cancelAll(true);
      registrations.clear();
      layers.clear();
      contexts.clear();
      // Already detached callbacks remain owed, even after registry disposal.
      return inputOk(undefined);
    });
  }

  function reset(): tInputResult<number> {
    return mutate(() => {
      if (lifecycle === 'disposed') return inputRejected('disposed');
      if (busy()) return inputRejected('busy');
      if (lifecycle !== 'faulted' || fault !== 'overflow') return inputRejected('faulted');
      return beginRunning();
    });
  }

  function registerContext(config: unknown): tInputResult<iContextHandle> {
    return mutate(() => {
      const rejected = configurationGuard();
      return rejected ? inputRejected(rejected) : registryResult(contexts.register(config));
    });
  }

  function removeRegistrations(handles: readonly iLayerHandle[]): void {
    for (const [handle, entry] of registrations) {
      if (!handles.includes(entry.layer)) continue;
      registrations.delete(handle);
      sessions.unsubscribe(handle);
    }
  }

  function removeContext(handle: unknown): tInputResult<void> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      const entry = contexts.read(handle);
      if (!entry) return inputRejected('stale');
      const previous = scope();
      const result = contexts.remove(entry.handle);
      if (result.kind === 'rejected') return registryResult(result);
      const removed = layers.removeContext(entry.handle);
      const refreshed = refreshScope(previous);
      removeRegistrations(removed);
      return refreshed ? result : inputRejected('faulted');
    });
  }

  function selectContext(handle: unknown): tInputResult<void> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      const previous = scope();
      const result = contexts.select(handle);
      if (result.kind === 'rejected') return registryResult(result);
      return refreshScope(previous) ? result : inputRejected('faulted');
    });
  }

  function replaceBindings(handle: unknown, bindings: unknown): tInputResult<number> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      const previous = scope();
      const result = contexts.replaceBindings(handle, bindings);
      if (result.kind === 'rejected') return registryResult(result);
      return refreshScope(previous) ? result : inputRejected('faulted');
    });
  }

  function openLayer(
    context: unknown,
    layerId: unknown,
    priority: unknown,
  ): tInputResult<iLayerHandle> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      const previous = scope();
      const result = layers.open(context, layerId, priority);
      if (result.kind === 'rejected') return registryResult(result);
      return refreshScope(previous) ? result : inputRejected('faulted');
    });
  }

  function closeLayer(handle: unknown): tInputResult<void> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      const entry = layers.read(handle);
      if (!entry) return inputRejected('stale');
      const previous = scope();
      const result = layers.close(entry.handle);
      if (result.kind === 'rejected') return registryResult(result);
      const refreshed = refreshScope(previous);
      removeRegistrations([entry.handle]);
      return refreshed ? result : inputRejected('faulted');
    });
  }

  function subscribe(
    layer: unknown,
    actionId: unknown,
    listener: unknown,
  ): tInputResult<iRegistrationHandle> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      const entry = layers.read(layer);
      if (!entry) return inputRejected('stale');
      const context = contexts.read(entry.context);
      if (
        !context ||
        !isInputIdentifier(actionId) ||
        typeof listener !== 'function' ||
        !context.config.actions.some((action) => action.actionId === actionId)
      )
        return inputRejected('invalidConfig');
      if (registrations.size >= inputLimits.registrations) return inputRejected('capacity');
      const ordinal = nextInputCounter(lastRegistrationOrdinal);
      if (ordinal === undefined) {
        fail('counterExhausted');
        return inputRejected('faulted');
      }
      const handle = Object.freeze({ ordinal });
      registrations.set(
        handle,
        Object.freeze({
          handle,
          layer: entry.handle,
          actionId,
          listener: listener as tInputListener,
        }),
      );
      lastRegistrationOrdinal = ordinal;
      return inputOk(handle);
    });
  }

  function unsubscribe(handle: unknown): tInputResult<void> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      for (const owned of registrations.keys()) {
        if (owned !== handle) continue;
        registrations.delete(owned);
        sessions.unsubscribe(owned);
        return inputOk(undefined);
      }
      return inputRejected('stale');
    });
  }

  function observeEligibility(input: unknown): tInputResult<void> {
    return mutate(() => {
      const observation = readEligibilityObservation(input);
      if (!observation) return inputRejected('invalidEvent');
      const rejected = eventGuard(observation.sourceGeneration);
      if (rejected) return inputRejected(rejected);
      if (observation.eligibility === eligibility && observation.route === route)
        return inputOk(undefined);
      eligibility = observation.eligibility;
      route = observation.route;
      return invalidate(false) ? inputOk(undefined) : inputRejected('faulted');
    });
  }

  function routeMatches(event: iNormalizedPhysicalEvent): boolean {
    return (
      event.physical.kind === 'keyboard' ||
      (event.physical.kind === 'pointer' && route === 'unlocked') ||
      (event.physical.kind === 'lockedMouse' && route === 'captured')
    );
  }

  function plan(event: iNormalizedPhysicalEvent): iSessionPlan | undefined {
    const stamp = eligibleScope();
    const context = contexts.selected();
    const layer = layers.selected();
    if (!stamp || !context || !layer || !routeMatches(event)) return undefined;
    const binding = resolveInputBinding(context.config.bindings, event.physical, event.modifiers);
    if (!binding) return undefined;
    const action = context.config.actions.find((entry) => entry.actionId === binding.actionId);
    if (!action) throw Error('Invalid owned input binding');
    const recipients: iSessionRecipient[] = [];
    for (const entry of registrations.values()) {
      if (entry.layer === layer.handle && entry.actionId === action.actionId)
        recipients.push(entry);
    }
    return Object.freeze({ scope: stamp, binding, action, recipients: Object.freeze(recipients) });
  }

  function currentSession(session: iPhysicalSession): boolean {
    const stamp = eligibleScope();
    return (
      stamp !== undefined &&
      equalInputScope(stamp, session.scope) &&
      sessions.read(session.physical) === session
    );
  }

  function dispatch(session: iPhysicalSession, phase: 'press' | 'move'): void {
    const handles = sessions.recipientHandles(session);
    for (const handle of handles) {
      if (!currentSession(session)) break;
      if (!registrations.has(handle)) continue;
      const item =
        phase === 'press'
          ? sessions.startRecipient(session, handle)
          : sessions.moveRecipient(session, handle);
      if (item) invoke(item);
    }
    // A callback may have detached this or another session. Drain at the
    // enclosing mutation boundary, after any still eligible recipients.
  }

  function press(input: unknown): tInputResult<iInputDelivery> {
    return mutate(() => {
      if (busy()) return inputRejected('busy');
      const event = readNormalizedPress(input);
      if (!event) return inputRejected('invalidEvent');
      const rejected = eventGuard(event.sourceGeneration);
      if (rejected) return inputRejected(rejected);
      const previous = scope();
      sessions.cancelModifiers(event.modifiers);
      // Old chord obligations must be discharged before a new activation.
      // Reentrant callbacks can change the scope or lifecycle, so revalidate.
      flushTerminals();
      const currentRejection = eventGuard(event.sourceGeneration);
      if (currentRejection) return inputRejected(currentRejection);
      const selected = sameScope(previous, scope()) ? plan(event) : undefined;
      const result = sessions.press(event, selected);
      if (result.kind === 'fault') {
        fail(result.fault);
        return inputRejected(result.fault === 'overflow' ? 'capacity' : 'faulted');
      }
      if (result.value.session) dispatch(result.value.session, 'press');
      // Do not request default prevention for a newly invalidated activation.
      return handled(
        result.value.handled &&
          result.value.session !== undefined &&
          currentSession(result.value.session),
      );
    });
  }

  function move(input: unknown): tInputResult<iInputDelivery> {
    return mutate(() => {
      if (busy()) return inputRejected('busy');
      const event = readNormalizedPhysicalEvent(input);
      if (!event) return inputRejected('invalidEvent');
      const rejected = eventGuard(event.sourceGeneration);
      if (rejected) return inputRejected(rejected);
      sessions.cancelModifiers(event.modifiers);
      const session = sessions.read(event.physical);
      if (!session) return handled(false);
      if (!currentSession(session) || !routeMatches(event)) {
        sessions.cancelPhysical(event.physical);
        return handled(false);
      }
      // Follow-up callbacks must not overtake already owed terminals.
      flushTerminals();
      if (!currentSession(session)) return handled(false);
      dispatch(session, 'move');
      return handled(currentSession(session));
    });
  }

  function release(input: unknown): tInputResult<iInputDelivery> {
    return mutate(() => {
      const event = readNormalizedPhysicalEvent(input);
      if (!event) return inputRejected('invalidEvent');
      const rejected = eventGuard(event.sourceGeneration);
      if (rejected) return inputRejected(rejected);
      sessions.cancelModifiers(event.modifiers);
      const session = sessions.read(event.physical);
      const valid = session !== undefined && currentSession(session) && routeMatches(event);
      const result = sessions.release(event, valid);
      if (result.kind === 'fault') {
        fail(result.fault);
        return inputRejected(result.fault === 'overflow' ? 'capacity' : 'faulted');
      }
      return handled(result.value);
    });
  }

  function cancelPhysical(input: unknown): tInputResult<void> {
    return mutate(() => {
      const event = readNormalizedPhysicalEvent(input);
      if (!event) return inputRejected('invalidEvent');
      const rejected = eventGuard(event.sourceGeneration);
      if (rejected) return inputRejected(rejected);
      sessions.cancelPhysical(event.physical);
      return inputOk(undefined);
    });
  }

  function cancelAll(): tInputResult<void> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      return invalidate(false) ? inputOk(undefined) : inputRejected('faulted');
    });
  }

  function resetPhysical(): tInputResult<void> {
    return mutate(() => {
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      return invalidate(true) ? inputOk(undefined) : inputRejected('faulted');
    });
  }

  function snapshot(): iInputSnapshot {
    const stamp = scope();
    const context = contexts.selected();
    const actions = aggregateBindings(
      stamp && context ? context.config.actions : [],
      stamp ? sessions.contributions(stamp) : [],
    );
    return Object.freeze({
      lifecycle,
      fault,
      sourceGeneration,
      scope: stamp,
      eligibility,
      route,
      actions,
      counts: Object.freeze({ ...sessions.counts(), registrations: registrations.size }),
      listenerErrors,
    });
  }

  function drainOccurrences(input: unknown): tInputResult<readonly iInputOccurrence[]> {
    return mutate(() => {
      if (busy()) return inputRejected('busy');
      const rejected = configurationGuard();
      if (rejected) return inputRejected(rejected);
      const requested = readInputScopeStamp(input);
      if (!requested) return inputRejected('invalidEvent');
      const current = eligibleScope();
      if (!current) return inputRejected('notEligible');
      if (!equalInputScope(requested, current)) return inputRejected('stale');
      const result = sessions.drainOccurrences(current);
      if (result === undefined) {
        fail('integrityFault');
        return inputRejected('faulted');
      }
      return inputOk(result);
    });
  }

  return Object.freeze({
    start,
    stop,
    dispose,
    reset,
    registerContext,
    removeContext,
    selectContext,
    replaceBindings,
    openLayer,
    closeLayer,
    subscribe,
    unsubscribe,
    observeEligibility,
    press,
    move,
    release,
    cancelPhysical,
    cancelAll,
    resetPhysical,
    snapshot,
    drainOccurrences,
  });
}
