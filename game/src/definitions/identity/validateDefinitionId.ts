import type { iDefinitionRef, tDefinitionResult, tDefinitionRole } from './definitionRef.types';
import { acceptDefinition, rejectDefinition } from './definitionRef.types';

export function isDefinitionRevision(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

export function readDefinitionRole(value: unknown): tDefinitionRole | undefined {
  if (typeof value !== 'string' || value.length > 96) return undefined;
  const match =
    /^qualification:(material|part|connection|entry)\/[a-z][a-z0-9-]{0,23}(?:\/[a-z][a-z0-9-]{0,23}){0,2}$/.exec(
      value,
    );
  // JavaScript $ can match before a final line terminator.
  if (!match || match[0] !== value) return undefined;
  const role = match[1];
  if (role === 'material' || role === 'part' || role === 'connection' || role === 'entry')
    return role;
  return undefined;
}

export function validateDefinitionRef(
  value: unknown,
  expectedRole?: tDefinitionRole,
): tDefinitionResult<iDefinitionRef> {
  if (typeof value !== 'object' || value === null) return rejectDefinition('invalidShape');
  const prototype: unknown = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return rejectDefinition('invalidShape');
  const keys = Reflect.ownKeys(value);
  if (keys.length !== 2 || !keys.includes('id') || !keys.includes('revision'))
    return rejectDefinition('invalidShape');
  const idDescriptor = Object.getOwnPropertyDescriptor(value, 'id');
  const revisionDescriptor = Object.getOwnPropertyDescriptor(value, 'revision');
  if (
    !idDescriptor?.enumerable ||
    !revisionDescriptor?.enumerable ||
    !Object.hasOwn(idDescriptor, 'value') ||
    !Object.hasOwn(revisionDescriptor, 'value')
  )
    return rejectDefinition('invalidShape');
  const id: unknown = idDescriptor.value;
  const revision: unknown = revisionDescriptor.value;
  const role = readDefinitionRole(id);
  if (
    typeof id !== 'string' ||
    !role ||
    (expectedRole && role !== expectedRole) ||
    !isDefinitionRevision(revision)
  )
    return rejectDefinition('invalidValue');
  return acceptDefinition(Object.freeze({ id, revision }));
}
