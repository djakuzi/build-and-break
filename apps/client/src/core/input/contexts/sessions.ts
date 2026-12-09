import { inputLimits } from '../type';
import type {
  iInputBinding,
  iInputCounts,
  iInputNotification,
  iInputOccurrence,
  iInputScopeStamp,
  iNormalizedPhysicalEvent,
  iNormalizedPress,
  iRegistrationHandle,
  tActionDescriptor,
  tInputFault,
  tInputListener,
  tInputPhase,
  tInputTrigger,
  tPhysicalControl,
} from '../type';
import type { tHeldContribution } from '../actions/aggregateBindings';
import { equalInputScope, nextInputCounter, physicalControlKey } from './bindings';

// Trusted composition supplies only validated owned data and recipients in
// registration order. This store does not invoke callbacks or read DOM state.
export interface iSessionRecipient {
  readonly handle: iRegistrationHandle;
  readonly listener: tInputListener;
}

export interface iSessionPlan {
  readonly scope: iInputScopeStamp;
  readonly binding: iInputBinding;
  readonly action: tActionDescriptor;
  readonly recipients: readonly iSessionRecipient[];
}

export interface iPhysicalSession {
  readonly sessionId: number;
  readonly physical: tPhysicalControl;
  readonly modifiers: number;
  readonly scope: iInputScopeStamp;
  readonly action: tActionDescriptor;
  readonly contribution: tHeldContribution | undefined;
}

export interface iSessionDelivery {
  readonly listener: tInputListener;
  readonly notification: iInputNotification;
}

type tSessionMutation<T> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'fault'; readonly fault: tInputFault };

interface iPressOutcome {
  readonly handled: boolean;
  readonly session: iPhysicalSession | undefined;
}

interface iRecipientReservation {
  readonly recipient: iSessionRecipient;
  started: boolean;
}

interface iLiveSession {
  readonly session: iPhysicalSession;
  readonly recipients: Map<iRegistrationHandle, iRecipientReservation>;
}

export interface iSessionStore {
  press(event: iNormalizedPress, plan: iSessionPlan | undefined): tSessionMutation<iPressOutcome>;
  release(event: iNormalizedPhysicalEvent, eligible: boolean): tSessionMutation<boolean>;
  read(physical: tPhysicalControl): iPhysicalSession | undefined;
  cancelPhysical(physical: tPhysicalControl): void;
  cancelModifiers(modifiers: number): void;
  cancelAll(resetPhysical: boolean): void;
  unsubscribe(handle: iRegistrationHandle): void;
  startRecipient(
    session: iPhysicalSession,
    handle: iRegistrationHandle,
  ): iSessionDelivery | undefined;
  moveRecipient(
    session: iPhysicalSession,
    handle: iRegistrationHandle,
  ): iSessionDelivery | undefined;
  recipientHandles(session: iPhysicalSession): readonly iRegistrationHandle[];
  takeTerminal(): iSessionDelivery | undefined;
  hasTerminals(): boolean;
  contributions(scope: iInputScopeStamp): readonly tHeldContribution[];
  drainOccurrences(scope: iInputScopeStamp): readonly iInputOccurrence[] | undefined;
  counts(): Readonly<Omit<iInputCounts, 'registrations'>>;
}

function ok<T>(value: T): tSessionMutation<T> {
  return Object.freeze({ kind: 'ok', value });
}

function fault(reason: tInputFault): tSessionMutation<never> {
  return Object.freeze({ kind: 'fault', fault: reason });
}

function delivery(
  session: iPhysicalSession,
  recipient: iSessionRecipient,
  phase: tInputPhase,
): iSessionDelivery {
  const notification: iInputNotification = Object.freeze({
    phase,
    sessionId: session.sessionId,
    actionId: session.action.actionId,
    physical: session.physical,
    scope: session.scope,
  });
  return Object.freeze({ listener: recipient.listener, notification });
}

function makeContribution(plan: iSessionPlan): tHeldContribution | undefined {
  const actionId = plan.action.actionId;
  if (plan.action.kind === 'heldBoolean') return Object.freeze({ actionId, kind: 'heldBoolean' });
  if (plan.action.kind === 'heldAxis' && plan.binding.contribution !== undefined)
    return Object.freeze({ actionId, kind: 'heldAxis', value: plan.binding.contribution });
  return undefined;
}

export function createSessionStore(): iSessionStore {
  // Down without a live session means suppressed, including unbound input
  // and a session already cancelled while its physical control is still held.
  const down = new Map<string, tPhysicalControl>();
  const live = new Map<string, iLiveSession>();
  const occurrences: iInputOccurrence[] = [];
  const terminals: iSessionDelivery[] = [];
  let lastSessionId = 0;

  function find(session: iPhysicalSession): iLiveSession | undefined {
    const entry = live.get(physicalControlKey(session.physical));
    return entry?.session === session ? entry : undefined;
  }

  function obligationCount(): number {
    let count = terminals.length;
    for (const entry of live.values()) count += entry.recipients.size;
    return count;
  }

  function enqueueOccurrence(session: iPhysicalSession, trigger: tInputTrigger): void {
    // All callers reserve capacity before publishing the relevant transition.
    occurrences.push(
      Object.freeze({
        sessionId: session.sessionId,
        actionId: session.action.actionId,
        trigger,
        scope: session.scope,
      }),
    );
  }

  function discardSessionOccurrences(sessionId: number): void {
    for (let i = occurrences.length - 1; i >= 0; i--) {
      if (occurrences[i]?.sessionId === sessionId) occurrences.splice(i, 1);
    }
  }

  function detach(entry: iLiveSession, phase: 'release' | 'cancel'): void {
    const key = physicalControlKey(entry.session.physical);
    if (live.get(key) !== entry) return;
    live.delete(key);
    if (phase === 'cancel') discardSessionOccurrences(entry.session.sessionId);

    // Transfer only started obligations. Unstarted reservations are discarded.
    // The total live + detached obligation count cannot increase.
    for (const reservation of entry.recipients.values()) {
      if (reservation.started)
        terminals.push(delivery(entry.session, reservation.recipient, phase));
    }
    entry.recipients.clear();
  }

  function press(
    event: iNormalizedPress,
    plan: iSessionPlan | undefined,
  ): tSessionMutation<iPressOutcome> {
    const key = physicalControlKey(event.physical);
    if (down.has(key)) return ok(Object.freeze({ handled: false, session: undefined }));
    if (down.size >= inputLimits.physicalControls) return fault('overflow');

    if (event.repeat || !plan) {
      down.set(key, event.physical);
      return ok(Object.freeze({ handled: false, session: undefined }));
    }

    // Reject capacity before adding any new action, physical record or obligation.
    if (
      live.size >= inputLimits.sessions ||
      obligationCount() + plan.recipients.length > inputLimits.terminalObligations
    )
      return fault('overflow');

    const pressEdge = plan.action.kind === 'discrete' && plan.action.trigger === 'press';
    if (pressEdge && occurrences.length >= inputLimits.occurrences) return fault('overflow');
    const sessionId = nextInputCounter(lastSessionId);
    if (sessionId === undefined) return fault('counterExhausted');

    const contribution = makeContribution(plan);
    if (
      plan.binding.actionId !== plan.action.actionId ||
      plan.binding.modifiers !== event.modifiers ||
      (plan.action.kind === 'heldAxis' && contribution === undefined)
    )
      return fault('integrityFault');

    const recipients = new Map<iRegistrationHandle, iRecipientReservation>();
    for (const recipient of plan.recipients) {
      if (recipients.has(recipient.handle)) return fault('integrityFault');
      recipients.set(recipient.handle, { recipient, started: false });
    }

    const session: iPhysicalSession = Object.freeze({
      sessionId,
      physical: event.physical,
      modifiers: event.modifiers,
      scope: plan.scope,
      action: plan.action,
      contribution,
    });
    down.set(key, event.physical);
    live.set(key, { session, recipients });
    lastSessionId = sessionId;
    if (pressEdge) enqueueOccurrence(session, 'press');
    // State and local edge are established before any press listener runs.
    return ok(Object.freeze({ handled: true, session }));
  }

  function release(event: iNormalizedPhysicalEvent, eligible: boolean): tSessionMutation<boolean> {
    const key = physicalControlKey(event.physical);
    if (!down.has(key)) return ok(false);
    const entry = live.get(key);
    if (!entry) {
      down.delete(key);
      return ok(false);
    }

    const session = entry.session;
    const validRelease = eligible && session.modifiers === event.modifiers;
    const releaseEdge =
      validRelease && session.action.kind === 'discrete' && session.action.trigger === 'release';
    if (releaseEdge && occurrences.length >= inputLimits.occurrences) return fault('overflow');

    down.delete(key);
    detach(entry, validRelease ? 'release' : 'cancel');
    if (releaseEdge) enqueueOccurrence(session, 'release');
    return ok(validRelease);
  }

  function read(physical: tPhysicalControl): iPhysicalSession | undefined {
    return live.get(physicalControlKey(physical))?.session;
  }

  function cancelPhysical(physical: tPhysicalControl): void {
    const entry = live.get(physicalControlKey(physical));
    if (entry) detach(entry, 'cancel');
    // Retain known down until an observed release or physical reset.
  }

  function cancelModifiers(modifiers: number): void {
    // Map insertion order is session start order. No callback during traversal.
    for (const entry of live.values()) {
      if (entry.session.modifiers !== modifiers) detach(entry, 'cancel');
    }
  }

  function cancelAll(resetPhysical: boolean): void {
    for (const entry of live.values()) detach(entry, 'cancel');
    // Include undrained edges from sessions that have already ended normally.
    occurrences.length = 0;
    if (resetPhysical) down.clear();
    // Do not discard terminals already owed or reset lastSessionId.
  }

  function unsubscribe(handle: iRegistrationHandle): void {
    for (const entry of live.values()) {
      const reservation = entry.recipients.get(handle);
      if (!reservation) continue;
      entry.recipients.delete(handle);
      if (reservation.started)
        terminals.push(delivery(entry.session, reservation.recipient, 'cancel'));
    }
    // A prior detached terminal remains owed even if the registration is gone.
  }

  function recipientHandles(session: iPhysicalSession): readonly iRegistrationHandle[] {
    const entry = find(session);
    return Object.freeze(entry ? [...entry.recipients.keys()] : []);
  }

  function startRecipient(
    session: iPhysicalSession,
    handle: iRegistrationHandle,
  ): iSessionDelivery | undefined {
    const reservation = find(session)?.recipients.get(handle);
    if (!reservation || reservation.started) return undefined;
    // Mark immediately before composition invokes the returned capability.
    reservation.started = true;
    return delivery(session, reservation.recipient, 'press');
  }

  function moveRecipient(
    session: iPhysicalSession,
    handle: iRegistrationHandle,
  ): iSessionDelivery | undefined {
    const reservation = find(session)?.recipients.get(handle);
    if (!reservation?.started) return undefined;
    return delivery(session, reservation.recipient, 'move');
  }

  function takeTerminal(): iSessionDelivery | undefined {
    // Removal discharges the obligation before the outer owner invokes it.
    // A nested mutation may append more terminals, never reinstate this item.
    return terminals.shift();
  }

  function contributions(scope: iInputScopeStamp): readonly tHeldContribution[] {
    const result: tHeldContribution[] = [];
    for (const entry of live.values()) {
      if (equalInputScope(entry.session.scope, scope) && entry.session.contribution)
        result.push(entry.session.contribution);
    }
    return Object.freeze(result);
  }

  function drainOccurrences(scope: iInputScopeStamp): readonly iInputOccurrence[] | undefined {
    if (occurrences.some((entry) => !equalInputScope(entry.scope, scope))) return undefined;
    // Ownership is transferred by copying the array of immutable records.
    const result = Object.freeze(occurrences.slice());
    occurrences.length = 0;
    return result;
  }

  function counts(): Readonly<Omit<iInputCounts, 'registrations'>> {
    return Object.freeze({
      down: down.size,
      suppressed: down.size - live.size,
      sessions: live.size,
      occurrences: occurrences.length,
      obligations: obligationCount(),
    });
  }

  return Object.freeze({
    press,
    release,
    read,
    cancelPhysical,
    cancelModifiers,
    cancelAll,
    unsubscribe,
    startRecipient,
    moveRecipient,
    recipientHandles,
    takeTerminal,
    hasTerminals: () => terminals.length > 0,
    contributions,
    drainOccurrences,
    counts,
  });
}
