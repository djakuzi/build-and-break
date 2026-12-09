import { inputLimits } from '../type';
import type {
  iEligibilityObservation,
  iInputBinding,
  iInputContextConfig,
  iInputScopeStamp,
  iNormalizedPhysicalEvent,
  iNormalizedPress,
  tActionDescriptor,
  tInputRejection,
  tInputResult,
  tMouseButton,
  tPhysicalControl,
  tPhysicalSelector,
  tRouteEligibility,
} from '../type';

export function inputOk<T>(value: T): tInputResult<T> {
  return Object.freeze({ kind: 'ok', value });
}

export function inputRejected(reason: tInputRejection): tInputResult<never> {
  return Object.freeze({ kind: 'rejected', reason });
}

// No accessor execution. Same-realm ordinary/null-prototype records only.
// Not a sandbox against hostile Proxy traps or arbitrary resource-sized JS graphs.
export function readInputRecord(
  input: unknown,
  maxKeys: number,
): Record<string, unknown> | undefined {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return undefined;
  const proto: unknown = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return undefined;
  const keys = Reflect.ownKeys(input);
  if (keys.length > maxKeys) return undefined;
  const entries: [string, unknown][] = [];
  for (const key of keys) {
    if (typeof key !== 'string') return undefined;
    const field = Object.getOwnPropertyDescriptor(input, key);
    if (!field || !field.enumerable || !Object.hasOwn(field, 'value')) return undefined;
    const value: unknown = field.value;
    entries.push([key, value]);
  }
  return Object.fromEntries(entries);
}

export function exactInputKeys(
  record: Record<string, unknown>,
  expected: readonly string[],
): boolean {
  return (
    Object.keys(record).length === expected.length &&
    expected.every((key) => Object.hasOwn(record, key))
  );
}

function readDenseInputArray(input: unknown, limit: number): readonly unknown[] | undefined {
  if (!Array.isArray(input) || Object.getPrototypeOf(input) !== Array.prototype) return undefined;
  const length: unknown = Object.getOwnPropertyDescriptor(input, 'length')?.value;
  if (typeof length !== 'number' || !Number.isSafeInteger(length) || length < 0 || length > limit)
    return undefined;
  if (Reflect.ownKeys(input).length !== length + 1) return undefined;
  const values: unknown[] = [];
  for (let i = 0; i < length; i++) {
    const field = Object.getOwnPropertyDescriptor(input, String(i));
    if (!field || !field.enumerable || !Object.hasOwn(field, 'value')) return undefined;
    values.push(field.value as unknown);
  }
  return values;
}

export function isInputIdentifier(input: unknown): input is string {
  return (
    typeof input === 'string' &&
    input.length >= 1 &&
    input.length <= inputLimits.identifierLength &&
    /^[A-Za-z]/.test(input) &&
    !/[^A-Za-z0-9_-]/.test(input)
  );
}

export function isPhysicalCode(input: unknown): input is string {
  return (
    typeof input === 'string' &&
    input !== 'Unidentified' &&
    input.length >= 1 &&
    input.length <= inputLimits.identifierLength &&
    /^[A-Za-z]/.test(input) &&
    !/[^A-Za-z0-9]/.test(input)
  );
}

export function isPositiveInputCounter(input: unknown): input is number {
  return typeof input === 'number' && Number.isSafeInteger(input) && input > 0;
}

// Zero is the unused initial ordinal; undefined signals invalid/exhausted input.
// No MAX+1 calculation and no mutation of any live counter.
export function nextInputCounter(current: unknown): number | undefined {
  return typeof current === 'number' &&
    Number.isSafeInteger(current) &&
    current >= 0 &&
    !Object.is(current, -0) &&
    current < Number.MAX_SAFE_INTEGER
    ? current + 1
    : undefined;
}

export function isMouseButton(input: unknown): input is tMouseButton {
  return (
    typeof input === 'number' &&
    Number.isInteger(input) &&
    !Object.is(input, -0) &&
    input >= 0 &&
    input <= 4
  );
}

export function isModifierMask(input: unknown): input is number {
  return (
    typeof input === 'number' &&
    Number.isInteger(input) &&
    !Object.is(input, -0) &&
    input >= 0 &&
    input <= 15
  );
}

export function readPhysicalControl(input: unknown): tPhysicalControl | undefined {
  const fields = readInputRecord(input, 3);
  if (!fields || !Object.hasOwn(fields, 'kind')) return undefined;
  if (
    fields.kind === 'keyboard' &&
    exactInputKeys(fields, ['kind', 'code']) &&
    isPhysicalCode(fields.code)
  ) {
    return Object.freeze({ kind: 'keyboard', code: fields.code });
  }
  if (
    fields.kind === 'pointer' &&
    exactInputKeys(fields, ['kind', 'pointerId', 'button']) &&
    isPositiveInputCounter(fields.pointerId) &&
    isMouseButton(fields.button)
  ) {
    return Object.freeze({ kind: 'pointer', pointerId: fields.pointerId, button: fields.button });
  }
  if (
    fields.kind === 'lockedMouse' &&
    exactInputKeys(fields, ['kind', 'button']) &&
    isMouseButton(fields.button)
  ) {
    return Object.freeze({ kind: 'lockedMouse', button: fields.button });
  }
  return undefined;
}

export function readPhysicalSelector(input: unknown): tPhysicalSelector | undefined {
  const fields = readInputRecord(input, 2);
  if (!fields) return undefined;
  if (
    fields.kind === 'keyboard' &&
    exactInputKeys(fields, ['kind', 'code']) &&
    isPhysicalCode(fields.code)
  ) {
    return Object.freeze({ kind: 'keyboard', code: fields.code });
  }
  if (
    fields.kind === 'mouse' &&
    exactInputKeys(fields, ['kind', 'button']) &&
    isMouseButton(fields.button)
  ) {
    return Object.freeze({ kind: 'mouse', button: fields.button });
  }
  return undefined;
}

// Only canonical validated identities reach these internal key helpers.
// Separate namespaces and bounded ASCII/numeric components prevent collisions.
export function physicalControlKey(physical: tPhysicalControl): string {
  if (physical.kind === 'keyboard') return 'keyboard:' + physical.code;
  if (physical.kind === 'pointer') return 'pointer:' + physical.pointerId + ':' + physical.button;
  return 'lockedMouse:' + physical.button;
}

function selectorKey(selector: tPhysicalSelector, modifiers: number): string {
  return (
    (selector.kind === 'keyboard' ? 'keyboard:' + selector.code : 'mouse:' + selector.button) +
    ':' +
    modifiers
  );
}

export function matchesPhysicalSelector(
  selector: tPhysicalSelector,
  physical: tPhysicalControl,
): boolean {
  if (selector.kind === 'keyboard')
    return physical.kind === 'keyboard' && selector.code === physical.code;
  return physical.kind !== 'keyboard' && selector.button === physical.button;
}

function readAction(input: unknown): tActionDescriptor | undefined {
  const fields = readInputRecord(input, 3);
  if (!fields || !isInputIdentifier(fields.actionId)) return undefined;
  const actionId = fields.actionId;
  if (fields.kind === 'discrete') {
    if (
      !exactInputKeys(fields, ['actionId', 'kind', 'trigger']) ||
      (fields.trigger !== 'press' && fields.trigger !== 'release')
    )
      return undefined;
    return Object.freeze({ actionId, kind: 'discrete', trigger: fields.trigger });
  }
  if (!exactInputKeys(fields, ['actionId', 'kind'])) return undefined;
  if (fields.kind === 'heldBoolean' || fields.kind === 'heldAxis' || fields.kind === 'interaction')
    return Object.freeze({ actionId, kind: fields.kind });
  return undefined;
}

function readActions(input: unknown): readonly tActionDescriptor[] | undefined {
  const list = readDenseInputArray(input, inputLimits.actionsPerContext);
  if (!list) return undefined;
  const actions: tActionDescriptor[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    const action = readAction(raw);
    if (!action || seen.has(action.actionId)) return undefined;
    seen.add(action.actionId);
    actions.push(action);
  }
  return Object.freeze(actions);
}

// The action list is an already validated owned context descriptor table.
export function readInputBindings(
  input: unknown,
  actions: readonly tActionDescriptor[],
): readonly iInputBinding[] | undefined {
  const list = readDenseInputArray(input, inputLimits.bindingsPerContext);
  if (!list) return undefined;
  const bindings: iInputBinding[] = [];
  const seen = new Set<string>();
  for (const raw of list) {
    const fields = readInputRecord(raw, 4);
    if (!fields || !isInputIdentifier(fields.actionId) || !isModifierMask(fields.modifiers))
      return undefined;
    const action = actions.find((entry) => entry.actionId === fields.actionId);
    const selector = readPhysicalSelector(fields.selector);
    if (!action || !selector) return undefined;
    const key = selectorKey(selector, fields.modifiers);
    if (seen.has(key)) return undefined;
    const base = { selector, modifiers: fields.modifiers, actionId: fields.actionId };
    if (action.kind === 'heldAxis') {
      if (
        !exactInputKeys(fields, ['selector', 'modifiers', 'actionId', 'contribution']) ||
        (fields.contribution !== -1 && fields.contribution !== 1)
      )
        return undefined;
      bindings.push(Object.freeze({ ...base, contribution: fields.contribution }));
    } else {
      if (!exactInputKeys(fields, ['selector', 'modifiers', 'actionId'])) return undefined;
      bindings.push(Object.freeze(base));
    }
    seen.add(key);
  }
  return Object.freeze(bindings);
}

export function readInputContextConfig(input: unknown): iInputContextConfig | undefined {
  const fields = readInputRecord(input, 3);
  if (
    !fields ||
    !exactInputKeys(fields, ['contextId', 'actions', 'bindings']) ||
    !isInputIdentifier(fields.contextId)
  )
    return undefined;
  const actions = readActions(fields.actions);
  if (!actions) return undefined;
  const bindings = readInputBindings(fields.bindings, actions);
  if (!bindings) return undefined;
  return Object.freeze({ contextId: fields.contextId, actions, bindings });
}

// Same canonical order matters: a replacement with reordered bindings is a new revision.
export function equalInputBindings(
  left: readonly iInputBinding[],
  right: readonly iInputBinding[],
): boolean {
  return (
    left.length === right.length &&
    left.every((entry, index) => {
      const other = right[index];
      return (
        other !== undefined &&
        entry.actionId === other.actionId &&
        entry.contribution === other.contribution &&
        selectorKey(entry.selector, entry.modifiers) ===
          selectorKey(other.selector, other.modifiers)
      );
    })
  );
}

export function resolveInputBinding(
  bindings: readonly iInputBinding[],
  physical: tPhysicalControl,
  modifiers: number,
): iInputBinding | undefined {
  return bindings.find(
    (entry) => entry.modifiers === modifiers && matchesPhysicalSelector(entry.selector, physical),
  );
}

function normalizedFields(fields: Record<string, unknown>): iNormalizedPhysicalEvent | undefined {
  if (!isPositiveInputCounter(fields.sourceGeneration) || !isModifierMask(fields.modifiers))
    return undefined;
  const physical = readPhysicalControl(fields.physical);
  if (!physical) return undefined;
  return Object.freeze({
    sourceGeneration: fields.sourceGeneration,
    physical,
    modifiers: fields.modifiers,
  });
}

export function readNormalizedPhysicalEvent(input: unknown): iNormalizedPhysicalEvent | undefined {
  const fields = readInputRecord(input, 3);
  if (!fields || !exactInputKeys(fields, ['sourceGeneration', 'physical', 'modifiers']))
    return undefined;
  return normalizedFields(fields);
}

export function readNormalizedPress(input: unknown): iNormalizedPress | undefined {
  const fields = readInputRecord(input, 4);
  if (
    !fields ||
    !exactInputKeys(fields, ['sourceGeneration', 'physical', 'modifiers', 'repeat']) ||
    typeof fields.repeat !== 'boolean'
  )
    return undefined;
  const event = normalizedFields(fields);
  // At this private normalized boundary repeat also denotes source suppression:
  // a mouse mask observation or consumed gesture can track down, never activate.
  if (!event) return undefined;
  return Object.freeze({ ...event, repeat: fields.repeat });
}

function isRouteEligibility(value: unknown): value is tRouteEligibility {
  return (
    value === 'eligible' ||
    value === 'native' ||
    value === 'editable' ||
    value === 'composing' ||
    value === 'focusBlocked' ||
    value === 'rootBlocked' ||
    value === 'lockBlocked' ||
    value === 'unavailable'
  );
}

export function readEligibilityObservation(input: unknown): iEligibilityObservation | undefined {
  const fields = readInputRecord(input, 3);
  if (
    !fields ||
    !exactInputKeys(fields, ['sourceGeneration', 'eligibility', 'route']) ||
    !isPositiveInputCounter(fields.sourceGeneration) ||
    !isRouteEligibility(fields.eligibility) ||
    (fields.route !== 'unlocked' && fields.route !== 'captured' && fields.route !== 'blocked') ||
    (fields.route === 'blocked' && fields.eligibility === 'eligible')
  )
    return undefined;
  return Object.freeze({
    sourceGeneration: fields.sourceGeneration,
    eligibility: fields.eligibility,
    route: fields.route,
  });
}

export function readInputScopeStamp(input: unknown): iInputScopeStamp | undefined {
  const fields = readInputRecord(input, 6);
  if (
    !fields ||
    !exactInputKeys(fields, [
      'contextId',
      'contextOrdinal',
      'layerId',
      'layerOrdinal',
      'bindingRevision',
      'eligibilityGeneration',
    ]) ||
    !isInputIdentifier(fields.contextId) ||
    !isInputIdentifier(fields.layerId) ||
    !isPositiveInputCounter(fields.contextOrdinal) ||
    !isPositiveInputCounter(fields.layerOrdinal) ||
    !isPositiveInputCounter(fields.bindingRevision) ||
    !isPositiveInputCounter(fields.eligibilityGeneration)
  )
    return undefined;
  return Object.freeze({
    contextId: fields.contextId,
    contextOrdinal: fields.contextOrdinal,
    layerId: fields.layerId,
    layerOrdinal: fields.layerOrdinal,
    bindingRevision: fields.bindingRevision,
    eligibilityGeneration: fields.eligibilityGeneration,
  });
}

export function equalInputScope(left: iInputScopeStamp, right: iInputScopeStamp): boolean {
  return (
    left.contextId === right.contextId &&
    left.contextOrdinal === right.contextOrdinal &&
    left.layerId === right.layerId &&
    left.layerOrdinal === right.layerOrdinal &&
    left.bindingRevision === right.bindingRevision &&
    left.eligibilityGeneration === right.eligibilityGeneration
  );
}
