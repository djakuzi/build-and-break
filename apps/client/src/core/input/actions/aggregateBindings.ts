import type { tActionDescriptor, tHeldActionValue } from '../type';

// One entry per active contributing physical session; the session owner
// guarantees uniqueness and membership in the current effective scope.
export type tHeldContribution =
  | { readonly actionId: string; readonly kind: 'heldBoolean' }
  | { readonly actionId: string; readonly kind: 'heldAxis'; readonly value: -1 | 1 };

// Pure reconstruction from the complete current set, never from a previous
// clamped result. Inputs are already bounded and validated by their owner.
export function aggregateBindings(
  actions: readonly tActionDescriptor[],
  contributions: readonly tHeldContribution[],
): readonly tHeldActionValue[] {
  const values: tHeldActionValue[] = [];
  for (const action of actions) {
    if (action.kind === 'heldBoolean') {
      const value = contributions.some(
        (entry) => entry.kind === 'heldBoolean' && entry.actionId === action.actionId,
      );
      values.push(Object.freeze({ actionId: action.actionId, kind: 'heldBoolean', value }));
    } else if (action.kind === 'heldAxis') {
      let sum = 0;
      for (const entry of contributions) {
        if (entry.kind === 'heldAxis' && entry.actionId === action.actionId)
          sum += entry.value;
      }
      const value = sum > 0 ? 1 : sum < 0 ? -1 : 0;
      values.push(Object.freeze({ actionId: action.actionId, kind: 'heldAxis', value }));
    }
    // Discrete and interaction actions are not held levels.
  }
  return Object.freeze(values);
}
