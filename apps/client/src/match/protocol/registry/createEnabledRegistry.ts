// DC07.7D — bounded private qualification composition; no live publisher.
import { readReservedMessage } from './messageIds.const';
import type {
  iDescriptorCapabilities,
  iDescriptorKey,
  iDescriptorRequirement,
  iEnabledCandidateDescriptor,
  iQualificationDescriptor,
  iQualificationEvidence,
  iQualificationManifest,
  tReceiptBound,
  tRegistryResult,
} from './messageDescriptor.types';

type tRecord = Record<string, unknown>;

const profileId = 'thin-status-qualification';
const purpose = 'qualification-only';
const revision = 1;
const keyFields = ['messageId', 'variant', 'schemaRevision'] as const;
const capabilityFields = ['decode', 'scope', 'owner', 'phase', 'handle'] as const;
const identityFields = [...keyFields, 'descriptorRevision', 'profileId', 'profileRevision'];

class InvalidRegistry extends Error {}

function invalid(): never {
  throw new InvalidRegistry('Invalid qualification registry');
}

function record(input: unknown, fields: readonly string[]): tRecord {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) invalid();
  const prototype: unknown = Object.getPrototypeOf(input);
  if (prototype !== Object.prototype && prototype !== null) invalid();
  const keys = Reflect.ownKeys(input);
  if (keys.length !== fields.length) invalid();
  const copy: tRecord = {};
  for (const field of fields) {
    const property = Object.getOwnPropertyDescriptor(input, field);
    if (!property || !property.enumerable || !Object.hasOwn(property, 'value')) invalid();
    const value: unknown = property.value;
    copy[field] = value;
  }
  return copy;
}

function array(input: unknown, cap: number): readonly unknown[] {
  if (!Array.isArray(input) || Object.getPrototypeOf(input) !== Array.prototype) invalid();
  const length: unknown = Object.getOwnPropertyDescriptor(input, 'length')?.value;
  if (typeof length !== 'number' || !Number.isSafeInteger(length) || length < 0 || length > cap)
    invalid();
  if (Reflect.ownKeys(input).length !== length + 1) invalid();
  const copy: unknown[] = [];
  for (let index = 0; index < length; index++) {
    const property = Object.getOwnPropertyDescriptor(input, String(index));
    if (!property || !property.enumerable || !Object.hasOwn(property, 'value')) invalid();
    const value: unknown = property.value;
    copy.push(value);
  }
  return copy;
}

function key(input: tRecord): iDescriptorKey {
  const { messageId, variant, schemaRevision } = input;
  if (schemaRevision !== revision) invalid();
  if (messageId === 601 && variant === 'external-queued')
    return Object.freeze({ messageId, variant, schemaRevision });
  if (messageId === 603 && variant === 'status-request')
    return Object.freeze({ messageId, variant, schemaRevision });
  if (messageId === 604 && variant === 'authority-outcome-unknown')
    return Object.freeze({ messageId, variant, schemaRevision });
  return invalid();
}

function equalKey(a: iDescriptorKey, b: iDescriptorKey): boolean {
  return (
    a.messageId === b.messageId && a.variant === b.variant && a.schemaRevision === b.schemaRevision
  );
}

function dependencies(input: unknown): readonly iDescriptorKey[] {
  const list = array(input, 16).map((item) => key(record(item, keyFields)));
  if (new Set(list.map((item) => item.messageId)).size !== list.length) invalid();
  return Object.freeze(list.sort((a, b) => a.messageId - b.messageId));
}

function equalDependencies(a: readonly iDescriptorKey[], b: readonly iDescriptorKey[]): boolean {
  return (
    a.length === b.length &&
    a.every((entry, index) => {
      const other = b[index];
      return other !== undefined && equalKey(entry, other);
    })
  );
}

// Private leaf helper for independent synthetic size-bound qualification.
// A passing bound alone never establishes evidence or an enabled descriptor.
export function fitsStatusDetail(frameBytes: unknown, detailBytes: unknown, cap: unknown): boolean {
  return (
    (cap === 2048 || cap === 4096 || cap === 8192) &&
    typeof frameBytes === 'number' &&
    Number.isSafeInteger(frameBytes) &&
    frameBytes > 0 &&
    frameBytes <= cap &&
    typeof detailBytes === 'number' &&
    Number.isSafeInteger(detailBytes) &&
    detailBytes >= 0 &&
    !Object.is(detailBytes, -0) &&
    detailBytes <= 2048
  );
}

function receipt(input: unknown, messageId: iDescriptorKey['messageId']): tReceiptBound {
  if (messageId !== 604) {
    const item = record(input, ['kind']);
    if (item.kind !== 'none') invalid();
    return Object.freeze({ kind: 'none' });
  }
  const item = record(input, ['kind', 'frameBytes', 'detailBytes']);
  if (
    item.kind !== 'statusDetail' ||
    !fitsStatusDetail(item.frameBytes, item.detailBytes, 8192) ||
    item.frameBytes !== 343 ||
    item.detailBytes !== 135
  )
    invalid();
  return Object.freeze({
    kind: 'statusDetail',
    frameBytes: item.frameBytes,
    detailBytes: item.detailBytes,
  });
}

function equalReceipt(a: tReceiptBound, b: tReceiptBound): boolean {
  if (a.kind === 'none') return b.kind === 'none';
  return (
    b.kind === 'statusDetail' && a.frameBytes === b.frameBytes && a.detailBytes === b.detailBytes
  );
}

function requirement(input: unknown): iDescriptorRequirement {
  const item = record(input, [
    ...keyFields,
    'descriptorRevision',
    'required',
    'dependencies',
    'receipt',
  ]);
  const identity = key(item);
  if (item.descriptorRevision !== revision || item.required !== (identity.messageId !== 601))
    invalid();
  return Object.freeze({
    ...identity,
    descriptorRevision: revision,
    required: identity.messageId !== 601,
    dependencies: dependencies(item.dependencies),
    receipt: receipt(item.receipt, identity.messageId),
  });
}

function indexed<T extends iDescriptorKey>(items: readonly T[]): Map<number, T> {
  const result = new Map<number, T>();
  for (const item of items) {
    if (result.has(item.messageId)) invalid();
    result.set(item.messageId, item);
  }
  return result;
}

function capabilities(item: tRecord): iDescriptorCapabilities {
  for (const field of capabilityFields) {
    if (typeof item[field] !== 'function') invalid();
  }
  // These are independently supplied trusted callable identities. Their
  // behavior is not executed or inferred by this composition boundary.
  return {
    decode: item.decode as iDescriptorCapabilities['decode'],
    scope: item.scope as iDescriptorCapabilities['scope'],
    owner: item.owner as iDescriptorCapabilities['owner'],
    phase: item.phase as iDescriptorCapabilities['phase'],
    handle: item.handle as iDescriptorCapabilities['handle'],
  };
}

function checkIdentity(item: tRecord): iDescriptorKey {
  if (
    item.descriptorRevision !== revision ||
    item.profileId !== profileId ||
    item.profileRevision !== revision
  )
    invalid();
  return key(item);
}

function descriptor(input: unknown): iQualificationDescriptor {
  const item = record(input, [
    ...identityFields,
    'direction',
    'context',
    'trafficClass',
    'maxEncodedBytes',
    'dependencies',
    ...capabilityFields,
  ]);
  const identity = checkIdentity(item);
  if (identity.messageId === 601) invalid();
  const reserved = readReservedMessage(identity.messageId);
  if (
    !reserved ||
    item.direction !== reserved.direction ||
    item.context !== reserved.context ||
    item.trafficClass !== reserved.trafficClass ||
    item.maxEncodedBytes !== reserved.maxEncodedBytes
  )
    invalid();
  return Object.freeze({
    ...identity,
    descriptorRevision: revision,
    profileId,
    profileRevision: revision,
    direction: reserved.direction,
    context: reserved.context,
    trafficClass: reserved.trafficClass,
    maxEncodedBytes: reserved.maxEncodedBytes,
    dependencies: dependencies(item.dependencies),
    ...capabilities(item),
  });
}

type tEvidenceRecord = iDescriptorKey & { readonly data: tRecord };

function evidenceRecord(input: unknown): tEvidenceRecord {
  const data = record(input, [
    ...identityFields,
    'purpose',
    ...capabilityFields,
    'positive',
    'negative',
    'receipt',
  ]);
  return { ...checkIdentity(data), data };
}

function qualifiedEvidence(input: tEvidenceRecord): iQualificationEvidence {
  const { data } = input;
  if (data.purpose !== purpose || data.positive !== 'PASS' || data.negative !== 'PASS') invalid();
  return {
    messageId: input.messageId,
    variant: input.variant,
    schemaRevision: input.schemaRevision,
    descriptorRevision: revision,
    profileId,
    profileRevision: revision,
    purpose,
    positive: 'PASS',
    negative: 'PASS',
    ...capabilities(data),
    receipt: receipt(data.receipt, input.messageId),
  };
}

// Iterative deterministic dependency closure. A missing optional dependency
// is not repaired; a cycle cannot make any remaining node eligible.
function checkClosure(
  requirements: readonly iDescriptorRequirement[],
  descriptors: ReadonlyMap<number, iQualificationDescriptor>,
): void {
  const pending = requirements.filter((item) => descriptors.has(item.messageId));
  const settled = new Set<number>();
  for (const item of pending) {
    for (const dependency of item.dependencies) {
      const target = descriptors.get(dependency.messageId);
      if (!target || !equalKey(dependency, target)) invalid();
    }
  }
  while (pending.length > 0) {
    const index = pending.findIndex((item) =>
      item.dependencies.every((dependency) => settled.has(dependency.messageId)),
    );
    if (index < 0) invalid();
    const item = pending[index];
    if (!item) invalid();
    settled.add(item.messageId);
    pending.splice(index, 1);
  }
}

function prepare(
  rawPlan: unknown,
  rawDescriptors: unknown,
  rawEvidence: unknown,
): iQualificationManifest {
  // E-A: independent plan, bounded own-data shape and exact profile.
  const plan = record(rawPlan, ['purpose', 'profileId', 'profileRevision', 'requirements']);
  if (plan.purpose !== purpose || plan.profileId !== profileId || plan.profileRevision !== revision)
    invalid();
  const requirements = array(plan.requirements, 72)
    .map(requirement)
    .sort((a, b) => a.messageId - b.messageId);
  const requiredById = indexed(requirements);
  if (!requiredById.has(603) || !requiredById.has(604)) invalid();

  // E-B: unique exact identities and matching metadata, no capability calls.
  const descriptors = indexed(array(rawDescriptors, 72).map(descriptor));
  const evidence = indexed(array(rawEvidence, 72).map(evidenceRecord));
  for (const [id, item] of descriptors) {
    const expected = requiredById.get(id);
    if (
      !expected ||
      !equalKey(item, expected) ||
      item.descriptorRevision !== expected.descriptorRevision ||
      !equalDependencies(item.dependencies, expected.dependencies)
    )
      invalid();
  }
  for (const [id, item] of evidence) {
    const expected = descriptors.get(id);
    if (!expected || !equalKey(item, expected)) invalid();
  }
  for (const expected of requirements) {
    if (expected.required && !descriptors.has(expected.messageId)) invalid();
  }

  // E-C: verify dependency closure, then the independently frozen thin pair.
  checkClosure(requirements, descriptors);
  for (const expected of requirements) {
    if (expected.messageId === 603) {
      const target = expected.dependencies[0];
      if (
        expected.dependencies.length !== 1 ||
        !target ||
        target.messageId !== 604 ||
        target.variant !== 'authority-outcome-unknown' ||
        target.schemaRevision !== revision
      )
        invalid();
    } else if (expected.dependencies.length !== 0) {
      invalid();
    }
  }

  // E-D: evidence is independently supplied, exact identity and size bound.
  const enabled: iEnabledCandidateDescriptor[] = [];
  const disabled: iDescriptorKey[] = [];
  for (const expected of requirements) {
    const item = descriptors.get(expected.messageId);
    if (!item) {
      if (expected.required) invalid();
      disabled.push(
        Object.freeze({
          messageId: expected.messageId,
          variant: expected.variant,
          schemaRevision: expected.schemaRevision,
        }),
      );
      continue;
    }
    const proofRecord = evidence.get(item.messageId);
    if (!proofRecord || item.messageId === 601) invalid();
    const proof = qualifiedEvidence(proofRecord);
    if (
      !equalKey(item, proof) ||
      item.descriptorRevision !== proof.descriptorRevision ||
      capabilityFields.some((field) => item[field] !== proof[field]) ||
      !equalReceipt(expected.receipt, proof.receipt)
    )
      invalid();
    enabled.push(
      Object.freeze({
        ...item,
        messageId: item.messageId,
        receipt: expected.receipt,
      }),
    );
  }

  // E-E: one complete owned candidate or no result at all.
  return Object.freeze({
    purpose,
    profileId,
    profileRevision: revision,
    enabled: Object.freeze(enabled),
    disabled: Object.freeze(disabled),
  });
}

export function createEnabledRegistry(
  plan: unknown,
  descriptors: unknown,
  evidence: unknown,
): tRegistryResult {
  try {
    return Object.freeze({ kind: 'ok', value: prepare(plan, descriptors, evidence) });
  } catch (error) {
    if (!(error instanceof InvalidRegistry)) throw error;
    return Object.freeze({ kind: 'rejected', reason: 'invalidRegistry' });
  }
}
