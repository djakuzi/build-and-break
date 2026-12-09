import type { iDefinitionRef } from '../../definitions/identity/definitionRef.types';

export type tConstructionMountKey = 'minusX' | 'plusX';

export interface iConstructionPosition {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface iConstructionRotation extends iConstructionPosition {
  readonly w: number;
}

export interface iConstructionPose {
  readonly positionMeters: iConstructionPosition;
  readonly rotation: iConstructionRotation;
}

// Exact runtime shapes are validated before retention.
export type tConstructionConfiguration =
  { readonly lengthMeters?: never } | { readonly lengthMeters: number };

export interface iConstructionEndpoint {
  readonly partId: number;
  readonly mountKey: tConstructionMountKey;
  readonly expectedConfigRevision: number;
}

interface iConstructionActor {
  readonly participantId: number;
  readonly ruleRevision: number;
}

interface iConstructionPartTarget {
  readonly partId: number;
  readonly expectedConfigRevision: number;
}

// Internal qualification-only semantic intent, not the public Game or wire command.
export type tConstructionCommand = iConstructionActor &
  (
    | {
        readonly kind: 'create';
        readonly payload: {
          readonly entryRef: iDefinitionRef;
          readonly configuration: tConstructionConfiguration;
          readonly worldFromPart: iConstructionPose;
        };
      }
    | {
        readonly kind: 'reconfigure';
        readonly payload: iConstructionPartTarget & {
          readonly configuration: tConstructionConfiguration;
        };
      }
    | {
        readonly kind: 'connect';
        readonly payload: {
          readonly entryRef: iDefinitionRef;
          readonly a: iConstructionEndpoint;
          readonly b: iConstructionEndpoint;
        };
      }
    | {
        readonly kind: 'disconnect';
        readonly payload: {
          readonly connectionId: number;
          readonly expectedConnectionRevision: number;
        };
      }
    | {
        readonly kind: 'remove';
        readonly payload: iConstructionPartTarget;
      }
  );

export type tConstructionValidationReason = 'invalidShape' | 'invalidValue';

export type tConstructionValidationResult<T> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'rejected'; readonly reason: tConstructionValidationReason };

export function acceptConstruction<T>(value: T): tConstructionValidationResult<T> {
  return Object.freeze({ kind: 'ok', value });
}

export function rejectConstruction(
  reason: tConstructionValidationReason,
): tConstructionValidationResult<never> {
  return Object.freeze({ kind: 'rejected', reason });
}
