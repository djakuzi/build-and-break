// DC07.7F — selected qualification-only 603/604 bodies, not live Game evidence.
export interface iCommandRef {
  readonly operationOrdinal: number;
  readonly requestId: string;
}

export interface iRunContext {
  readonly sessionId: string;
  readonly connectionGeneration: number;
  readonly runId: string;
  readonly authorityId: string;
}

export interface iCommandStatusRequestPayload {
  readonly commandRef: iCommandRef;
}

export interface iAuthorityOutcomeUnknown {
  readonly kind: 'authorityOutcomeUnknown';
}

export interface iCommandStatusPayload {
  readonly commandRef: iCommandRef;
  readonly evidence: iAuthorityOutcomeUnknown;
}

export interface iCommandStatusRequestBody {
  readonly seq: number;
  readonly context: iRunContext;
  readonly payload: iCommandStatusRequestPayload;
}

export interface iCommandStatusBody {
  readonly seq: number;
  readonly context: iRunContext;
  readonly payload: iCommandStatusPayload;
}

// Local decoded selection only; messageId remains in the binary header,
// never an additional property of the wire JSON body.
export type tSelectedStatusMessage =
  | { readonly messageId: 603; readonly body: iCommandStatusRequestBody }
  | { readonly messageId: 604; readonly body: iCommandStatusBody };

export type tStatusSchemaResult<T> =
  | { readonly kind: 'ok'; readonly value: T }
  | { readonly kind: 'rejected'; readonly reason: 'schemaMismatch' };
