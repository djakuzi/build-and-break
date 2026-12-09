import {
  inputLimits,
  type iNormalizedPhysicalEvent,
  type tMouseButton,
  type tObservedLockRoute,
  type tPhysicalControl,
} from '../../type';
import { isModifierMask, isMouseButton, isPositiveInputCounter } from '../../contexts/bindings';
import { readKeyboardModifiers, type iModifierFacts } from '../keyboard/keyboard';
import {
  fenceMouseMask,
  initialMouseMaskState,
  mouseButtonBit,
  readPointerObservation,
  reconcileMouseMask,
  type iMouseMaskResult,
  type iMouseMaskState,
  type iPointerFacts,
  type tMouseButtonOperation,
  type tMouseTransition,
} from '../pointer/pointer';

export interface iLockedMouseFacts extends iModifierFacts {
  readonly button: unknown;
  readonly buttons: unknown;
}

export interface iLockedMouseObservation {
  readonly modifiers: number;
  readonly button: unknown;
  readonly buttons: unknown;
}

export function readLockedMouseObservation(
  facts: iLockedMouseFacts,
): iLockedMouseObservation | undefined {
  try {
    const modifiers = readKeyboardModifiers(facts);
    if (modifiers === undefined) return undefined;
    const button = facts.button;
    const buttons = facts.buttons;
    return Object.freeze({
      modifiers,
      button: typeof button === 'number' ? button : undefined,
      buttons: typeof buttons === 'number' ? buttons : undefined,
    });
  } catch {
    return undefined;
  }
}

type tMouseIdentity =
  { readonly kind: 'pointer'; readonly pointerId: number } | { readonly kind: 'lockedMouse' };
type tMousePhysical = Exclude<tPhysicalControl, { kind: 'keyboard' }>;

export interface iMouseSourceOperation {
  readonly kind: tMouseButtonOperation['kind'];
  readonly physical: tMousePhysical;
}

export interface iMouseSourceBatch {
  readonly status: 'accepted' | 'ignored' | 'invalid' | 'capacity';
  readonly modifiers: number | undefined;
  readonly operations: readonly iMouseSourceOperation[];
}

interface iMouseDevice {
  readonly identity: tMouseIdentity;
  readonly mask: iMouseMaskState;
}

const buttonOrder: readonly tMouseButton[] = Object.freeze([0, 1, 2, 3, 4]);
const lockedIdentity = Object.freeze({ kind: 'lockedMouse' as const });

function batch(
  status: iMouseSourceBatch['status'],
  operations: iMouseSourceOperation[] = [],
  modifiers?: number,
): iMouseSourceBatch {
  return Object.freeze({ status, modifiers, operations: Object.freeze(operations) });
}

function physical(identity: tMouseIdentity, button: tMouseButton): tMousePhysical {
  return Object.freeze(
    identity.kind === 'pointer'
      ? { kind: 'pointer', pointerId: identity.pointerId, button }
      : { kind: 'lockedMouse', button },
  );
}

function append(
  target: iMouseSourceOperation[],
  identity: tMouseIdentity,
  operations: readonly tMouseButtonOperation[],
): void {
  for (const operation of operations) {
    target.push(
      Object.freeze({
        kind: operation.kind,
        physical: physical(identity, operation.button),
      }),
    );
  }
}

function countBits(mask: number): number {
  let count = 0;
  for (const button of buttonOrder) if ((mask & mouseButtonBit(button)) !== 0) count++;
  return count;
}

export function normalizeMouseOperation(
  operation: iMouseSourceOperation,
  sourceGeneration: unknown,
  modifiers: unknown,
): iNormalizedPhysicalEvent | undefined {
  if (!isPositiveInputCounter(sourceGeneration) || !isModifierMask(modifiers)) return undefined;
  return Object.freeze({ sourceGeneration, physical: operation.physical, modifiers });
}

// Source-only custody. No Event, browser global, callback, action session or
// movement delta is retained. The lifecycle owner applies each returned batch
// synchronously in order, with the current generation and modifier facts.
// For retire it must cancel before bookkeeping release; suppress is repeat=true.
export function createMouseRouteCustody() {
  let route: tObservedLockRoute = 'blocked';
  let carry = 0;
  let capacityFault = false;
  const devices = new Map<number, iMouseDevice>();

  function retireAll(): iMouseSourceOperation[] {
    const operations: iMouseSourceOperation[] = [];
    for (const device of devices.values()) {
      carry |= device.mask.down;
      for (const button of buttonOrder) {
        if ((device.mask.down & mouseButtonBit(button)) === 0) continue;
        operations.push(
          Object.freeze({
            kind: 'retire',
            physical: physical(device.identity, button),
          }),
        );
      }
    }
    devices.clear();
    return operations;
  }

  function switchRoute(next: tObservedLockRoute): iMouseSourceBatch {
    if (next !== 'unlocked' && next !== 'captured' && next !== 'blocked') return batch('invalid');
    if (next === route) return batch('ignored');
    const operations = retireAll();
    route = next;
    // Do not discard carry while passing through requesting/blocked.
    return batch('accepted', operations);
  }

  function overflow(modifiers?: number): iMouseSourceBatch {
    capacityFault = true;
    return batch('capacity', retireAll(), modifiers);
  }

  function reconcile(
    key: number,
    identity: tMouseIdentity,
    transition: tMouseTransition,
    observation: iLockedMouseObservation | undefined,
    explicitMove: boolean,
    consumeDown: boolean,
  ): iMouseSourceBatch {
    if (capacityFault) return batch('capacity');
    const previous =
      devices.get(key)?.mask ??
      (carry === 0
        ? initialMouseMaskState()
        : Object.freeze({ down: carry, suppressed: carry, fenced: false }));
    let result: iMouseMaskResult;
    if (
      !observation ||
      (!explicitMove &&
        transition === 'move' &&
        observation.button !== -1 &&
        !isMouseButton(observation.button))
    ) {
      result = fenceMouseMask(previous);
    } else {
      result = reconcileMouseMask(
        previous,
        transition,
        observation.button,
        observation.buttons,
        explicitMove,
        consumeDown,
      );
    }

    // Bound even invalid/fenced device records. Empty reliable identities do
    // not accumulate; a capacity failure cannot be repaired by route switching.
    const retain = result.state.down !== 0 || result.state.fenced;
    let tracked = countBits(result.state.down);
    for (const [otherKey, device] of devices) {
      if (otherKey !== key) tracked += countBits(device.mask.down);
    }
    if (
      tracked > inputLimits.physicalControls ||
      (retain && !devices.has(key) && devices.size >= inputLimits.physicalControls)
    ) {
      carry |= result.state.down;
      return overflow(observation?.modifiers);
    }

    if (result.valid) carry &= result.state.down;
    if (retain) devices.set(key, Object.freeze({ identity, mask: result.state }));
    else devices.delete(key);
    const operations: iMouseSourceOperation[] = [];
    append(operations, identity, result.operations);
    return batch(result.valid ? 'accepted' : 'invalid', operations, observation?.modifiers);
  }

  function pointer(
    transition: tMouseTransition,
    facts: iPointerFacts,
    consumeDown = false,
  ): iMouseSourceBatch {
    if (route !== 'unlocked') return batch('ignored');
    // Read identity independently so malformed modifiers/buttons can fence
    // the known mouse instead of silently abandoning its release.
    try {
      if (facts.pointerType !== 'mouse') return batch('ignored');
      const pointerId = facts.pointerId;
      if (!isPositiveInputCounter(pointerId)) return batch('invalid');
      const observation = readPointerObservation(facts);
      const identity = Object.freeze({ kind: 'pointer' as const, pointerId });
      return reconcile(
        pointerId,
        identity,
        transition,
        observation?.pointerId === pointerId ? observation : undefined,
        true,
        consumeDown,
      );
    } catch {
      return batch('invalid');
    }
  }

  function mouse(transition: tMouseTransition, facts: iLockedMouseFacts): iMouseSourceBatch {
    if (route !== 'captured') return batch('ignored');
    // A MouseEvent move never denotes a fresh button transition.
    return reconcile(
      0,
      lockedIdentity,
      transition,
      readLockedMouseObservation(facts),
      false,
      false,
    );
  }

  function cancelPointer(pointerId: unknown): iMouseSourceBatch {
    if (route !== 'unlocked') return batch('ignored');
    if (!isPositiveInputCounter(pointerId)) return batch('invalid');
    const device = devices.get(pointerId);
    if (!device) return batch('ignored');
    const result = fenceMouseMask(device.mask);
    devices.set(pointerId, Object.freeze({ identity: device.identity, mask: result.state }));
    const operations: iMouseSourceOperation[] = [];
    append(operations, device.identity, result.operations);
    return batch('accepted', operations);
  }

  function resetPhysical(): void {
    // Only the owner may invoke this alongside Core Input physical reset
    // (blur, hidden, explicit recovery or lifecycle teardown).
    devices.clear();
    carry = 0;
    capacityFault = false;
  }

  return Object.freeze({
    switchRoute,
    pointer,
    mouse,
    cancelPointer,
    resetPhysical,
    readRoute: () => route,
  });
}
