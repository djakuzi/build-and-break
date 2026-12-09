import type { iNormalizedPhysicalEvent, iNormalizedPress, tRouteEligibility } from '../../type';
import { isPhysicalCode, isPositiveInputCounter } from '../../contexts/bindings';

// Structural browser-source facts. Native getters are read at the source
// boundary; only validated immutable plain data proceeds to the session core.
export interface iModifierFacts {
  readonly shiftKey: unknown;
  readonly ctrlKey: unknown;
  readonly altKey: unknown;
  readonly metaKey: unknown;
}

export interface iKeyboardFacts extends iModifierFacts {
  readonly code: unknown;
  readonly repeat: unknown;
  readonly isComposing: unknown;
}

export function readKeyboardModifiers(facts: iModifierFacts): number | undefined {
  try {
    const { shiftKey, ctrlKey, altKey, metaKey } = facts;
    if (
      typeof shiftKey !== 'boolean' ||
      typeof ctrlKey !== 'boolean' ||
      typeof altKey !== 'boolean' ||
      typeof metaKey !== 'boolean'
    )
      return undefined;
    return (shiftKey ? 1 : 0) | (ctrlKey ? 2 : 0) | (altKey ? 4 : 0) | (metaKey ? 8 : 0);
  } catch {
    return undefined;
  }
}

function normalize(
  facts: iKeyboardFacts,
  sourceGeneration: unknown,
): iNormalizedPhysicalEvent | undefined {
  if (!isPositiveInputCounter(sourceGeneration)) return undefined;
  const code = facts.code;
  const modifiers = readKeyboardModifiers(facts);
  if (!isPhysicalCode(code) || modifiers === undefined) return undefined;
  return Object.freeze({
    sourceGeneration,
    physical: Object.freeze({ kind: 'keyboard', code }),
    modifiers,
  });
}

export function normalizeKeyboardPress(
  facts: iKeyboardFacts,
  sourceGeneration: unknown,
): iNormalizedPress | undefined {
  try {
    const event = normalize(facts, sourceGeneration);
    const repeat = facts.repeat;
    if (!event || typeof repeat !== 'boolean') return undefined;
    return Object.freeze({ ...event, repeat });
  } catch {
    return undefined;
  }
}

export function normalizeKeyboardRelease(
  facts: iKeyboardFacts,
  sourceGeneration: unknown,
): iNormalizedPhysicalEvent | undefined {
  try {
    // Release identity is independent of repeat, text and current eligibility.
    return normalize(facts, sourceGeneration);
  } catch {
    return undefined;
  }
}

// Native keyboard navigation is not a custom action even if configured as
// a physical selector. Composition blocks activation but not known releases.
export function keyboardEligibility(
  facts: iKeyboardFacts,
  current: tRouteEligibility,
): tRouteEligibility {
  try {
    const composing = facts.isComposing;
    if (typeof composing !== 'boolean') return 'unavailable';
    if (composing || current === 'composing') return 'composing';
    if (current !== 'eligible') return current;
    if (facts.code === 'Tab') return 'native';
    return current;
  } catch {
    return 'unavailable';
  }
}
