// DC07.7C — private qualification-only composition capabilities, never live enablement.
import type {
  tFrameCap,
  tReservedContext,
  tReservedDirection,
  tTrafficClass,
} from './messageIds.const';

export type tQualificationPurpose = 'qualification-only';
export type tSelectedMessageId = 603 | 604;
export type tCandidateMessageId = 601 | tSelectedMessageId;
export type tCandidateVariant = 'external-queued' | 'status-request' | 'authority-outcome-unknown';

export interface iDescriptorKey {
  readonly messageId: tCandidateMessageId;
  readonly variant: tCandidateVariant;
  readonly schemaRevision: number;
}

export type tReceiptBound =
  | { readonly kind: 'none' }
  | { readonly kind: 'statusDetail'; readonly frameBytes: number; readonly detailBytes: number };

export interface iDescriptorRequirement extends iDescriptorKey {
  readonly descriptorRevision: number;
  readonly required: boolean;
  readonly dependencies: readonly iDescriptorKey[];
  readonly receipt: tReceiptBound;
}

export interface iQualificationPlan {
  readonly purpose: tQualificationPurpose;
  readonly profileId: string;
  readonly profileRevision: number;
  readonly requirements: readonly iDescriptorRequirement[];
}

// Ports accept unknown until the selected schema is applied. These are local
// trusted synchronous capabilities, not wire fields or remote executable data.
export type tDescriptorDecodeResult =
  | { readonly kind: 'ok'; readonly value: unknown }
  | { readonly kind: 'rejected'; readonly reason: 'schemaMismatch' };
export type tDescriptorDecoder = (value: unknown) => tDescriptorDecodeResult;
export type tDescriptorPredicate = (value: unknown, route: unknown) => boolean | undefined;
export type tDescriptorHandler = (value: unknown, route: unknown) => void;

export interface iDescriptorCapabilities {
  readonly decode: tDescriptorDecoder;
  readonly scope: tDescriptorPredicate;
  readonly owner: tDescriptorPredicate;
  readonly phase: tDescriptorPredicate;
  readonly handle: tDescriptorHandler;
}

export interface iQualificationDescriptor extends iDescriptorKey, iDescriptorCapabilities {
  readonly descriptorRevision: number;
  readonly profileId: string;
  readonly profileRevision: number;
  readonly direction: tReservedDirection;
  readonly context: tReservedContext;
  readonly trafficClass: tTrafficClass;
  readonly maxEncodedBytes: tFrameCap;
  readonly dependencies: readonly iDescriptorKey[];
}

export interface iQualificationEvidence extends iDescriptorKey, iDescriptorCapabilities {
  readonly descriptorRevision: number;
  readonly profileId: string;
  readonly profileRevision: number;
  readonly purpose: tQualificationPurpose;
  readonly positive: 'PASS';
  readonly negative: 'PASS';
  readonly receipt: tReceiptBound;
}

export interface iEnabledCandidateDescriptor extends iQualificationDescriptor {
  readonly messageId: tSelectedMessageId;
  readonly receipt: tReceiptBound;
}

export interface iQualificationManifest {
  readonly purpose: tQualificationPurpose;
  readonly profileId: string;
  readonly profileRevision: number;
  readonly enabled: readonly iEnabledCandidateDescriptor[];
  readonly disabled: readonly iDescriptorKey[];
}

export type tRegistryResult =
  | { readonly kind: 'ok'; readonly value: iQualificationManifest }
  | { readonly kind: 'rejected'; readonly reason: 'invalidRegistry' };
