import type { tMouseButton } from '../../type';
import { isMouseButton, isPositiveInputCounter } from '../../contexts/bindings';
import { readKeyboardModifiers, type iModifierFacts } from '../keyboard/keyboard';

const buttons: readonly tMouseButton[] = Object.freeze([0, 1, 2, 3, 4]);
const bits = Object.freeze([1, 4, 2, 8, 16] as const);

export function mouseButtonBit(button: tMouseButton): number {
  return bits[button];
}

export function isMouseButtonsMask(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 31;
}

export type tMouseTransition = 'down' | 'up' | 'move';

export interface iMouseMaskState {
  readonly down: number;
  readonly suppressed: number;
  readonly fenced: boolean;
}

export type tMouseButtonOperation = {
  readonly kind: 'press' | 'suppress' | 'release' | 'cancel' | 'retire' | 'move';
  readonly button: tMouseButton;
};

export interface iMouseMaskResult {
  readonly state: iMouseMaskState;
  readonly operations: readonly tMouseButtonOperation[];
  readonly valid: boolean;
}

export function initialMouseMaskState(): iMouseMaskState {
  return Object.freeze({ down: 0, suppressed: 0, fenced: false });
}

// A route change or invalid observation cannot prove a physical release.
// Preserve down bits until a reliable mask explicitly clears them.
export function fenceMouseMask(state: iMouseMaskState): iMouseMaskResult {
  const operations = buttons
    .filter((button) => (state.down & mouseButtonBit(button)) !== 0)
    .map((button) => Object.freeze({ kind: 'cancel' as const, button }));
  return Object.freeze({
    state: Object.freeze({ down: state.down, suppressed: state.down, fenced: true }),
    operations: Object.freeze(operations),
    valid: false,
  });
}

// Shared literal-mask reconciliation. The caller owns device identity and
// route selection; this function never treats a mask alone as a fresh press.
// 'retire' means cancel followed by physical bookkeeping release, never
// an eligible release-trigger action. 'suppress' means repeat=true press.
// Old route custody must be cancelled before seeding a replacement identity.
export function reconcileMouseMask(
  previous: iMouseMaskState,
  transition: tMouseTransition,
  button: unknown,
  mask: unknown,
  explicitMove: boolean,
  consumeDown = false,
): iMouseMaskResult {
  if (!isMouseButtonsMask(mask)) return fenceMouseMask(previous);
  if (transition !== 'down' && transition !== 'up' && transition !== 'move')
    return fenceMouseMask(previous);

  const changed = previous.down ^ mask;
  let explicit: tMouseButton | undefined;
  let down = false;
  if (transition === 'down' || transition === 'up') {
    if (!isMouseButton(button)) return fenceMouseMask(previous);
    explicit = button;
    down = transition === 'down';
    const bit = mouseButtonBit(button);
    if (((mask & bit) !== 0) !== down || (down && (previous.down & bit) !== 0))
      return fenceMouseMask(previous);
  } else if (explicitMove && button !== -1) {
    if (!isMouseButton(button)) return fenceMouseMask(previous);
    const bit = mouseButtonBit(button);
    if ((changed & bit) === 0) return fenceMouseMask(previous);
    explicit = button;
    down = (mask & bit) !== 0;
  } else if (explicitMove && button === -1) {
    // Ordinary pointermove: any newly observed bit is suppression only.
  }

  const operations: tMouseButtonOperation[] = [];
  const append = (kind: tMouseButtonOperation['kind'], current: tMouseButton): void => {
    operations.push(Object.freeze({ kind, button: current }));
  };
  let suppressed = previous.suppressed & mask;

  // Retire missing bits before processing a current explicit transition.
  // Never synthesize a normal release from a missing mask bit.
  for (const current of buttons) {
    const bit = mouseButtonBit(current);
    if ((previous.down & bit) === 0 || (mask & bit) !== 0) continue;
    if (current === explicit && !down) continue;
    append('retire', current);
  }
  for (const current of buttons) {
    const bit = mouseButtonBit(current);
    if ((mask & bit) === 0 || (previous.down & bit) !== 0 || current === explicit)
      continue;
    suppressed |= bit;
    append('suppress', current);
  }

  if (explicit !== undefined) {
    const bit = mouseButtonBit(explicit);
    if (down) {
      if (previous.fenced || consumeDown) {
        suppressed |= bit;
        append('suppress', explicit);
      } else {
        append('press', explicit);
      }
    } else if ((previous.down & bit) !== 0) {
      append('release', explicit);
    }
  } else if (transition === 'move' && !previous.fenced) {
    for (const current of buttons) {
      const bit = mouseButtonBit(current);
      if ((previous.down & mask & bit) !== 0 && (suppressed & bit) === 0)
        append('move', current);
    }
  }
  return Object.freeze({
    state: Object.freeze({ down: mask, suppressed, fenced: false }),
    operations: Object.freeze(operations),
    valid: true,
  });
}

export interface iPointerFacts extends iModifierFacts {
  readonly pointerType: unknown;
  readonly pointerId: unknown;
  readonly button: unknown;
  readonly buttons: unknown;
}

export interface iPointerObservation {
  readonly pointerId: number;
  readonly modifiers: number;
  readonly button: unknown;
  readonly buttons: unknown;
}

// Preserve malformed button/mask facts as invalid sentinels, so an identified
// mouse device can be fenced rather than silently dropping a corrupt release.
// Touch/pen and unknown identities are never interpreted as mouse controls.
export function readPointerObservation(facts: iPointerFacts): iPointerObservation | undefined {
  try {
    if (facts.pointerType !== 'mouse') return undefined;
    const pointerId = facts.pointerId;
    const modifiers = readKeyboardModifiers(facts);
    if (!isPositiveInputCounter(pointerId) || modifiers === undefined) return undefined;
    const button = facts.button;
    const mask = facts.buttons;
    return Object.freeze({
      pointerId,
      modifiers,
      button: typeof button === 'number' ? button : undefined,
      buttons: typeof mask === 'number' ? mask : undefined,
    });
  } catch {
    return undefined;
  }
}
