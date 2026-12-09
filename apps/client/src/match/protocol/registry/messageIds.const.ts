// DC07.7C — canonical reservation metadata from 7.49, not executable authorization.
// All live entries remain disabled. NET-REV06 phase gating belongs to policy.
export type tReservedDirection =
  | 'G→S'
  | 'S→G'
  | 'S→P'
  | 'P→S'
  | 'A→P'
  | 'P→A'
  | 'X→Y'
  | 'Y→X'
  | 'X↔Y'
  | 'G→A'
  | 'A→G'
  | 'S/A→P'
  | 'P→S/A'
  | 'S/A/P→eligible counterpart';
export type tReservedContext =
  'B0' | 'B1' | 'B0/B1' | 'L' | 'T' | 'R' | 'T/R' | 'X' | 'Q0' | 'Q1' | 'Q0/Q1' | 'L/T/R';
export type tTrafficClass = 'control' | 'state' | 'critical' | 'continuous' | 'bulk';
export type tFrameCap = 2048 | 4096 | 8192;
export type tSourceTag = 'outer' | 'conditional';
export type tBodyKind = 'json' | 'rawChunk';

export interface iReservedMessage {
  readonly messageId: number;
  readonly name: string;
  readonly direction: tReservedDirection;
  readonly context: tReservedContext;
  readonly trafficClass: tTrafficClass;
  readonly maxEncodedBytes: tFrameCap;
  readonly sourceTag: tSourceTag;
  readonly bodyKind: tBodyKind;
}

function reserve(
  messageId: number,
  name: string,
  direction: tReservedDirection,
  context: tReservedContext,
  trafficClass: tTrafficClass,
  maxEncodedBytes: tFrameCap,
  sourceTag: tSourceTag,
  bodyKind: tBodyKind,
): iReservedMessage {
  return Object.freeze({
    messageId,
    name,
    direction,
    context,
    trafficClass,
    maxEncodedBytes,
    sourceTag,
    bodyKind,
  });
}

export const reservedMessages: readonly iReservedMessage[] = Object.freeze([
  reserve(101, 'JoinHello', 'G→S', 'B0', 'control', 2048, 'outer', 'json'),
  reserve(102, 'JoinChallenge', 'S→G', 'B1', 'control', 2048, 'outer', 'json'),
  reserve(103, 'JoinResponse', 'G→S', 'B1', 'control', 2048, 'outer', 'json'),
  reserve(104, 'AdmissionPrepared', 'S→G', 'B1', 'control', 2048, 'outer', 'json'),
  reserve(105, 'AdmissionAccept', 'G→S', 'B1', 'control', 2048, 'outer', 'json'),
  reserve(106, 'AdmissionCommitted', 'S→G', 'B1', 'control', 2048, 'outer', 'json'),
  reserve(107, 'AdmissionObserved', 'G→S', 'B1', 'control', 2048, 'outer', 'json'),
  reserve(108, 'AdmissionStatusRequest', 'G→S', 'B1', 'control', 2048, 'outer', 'json'),
  reserve(109, 'AdmissionStatus', 'S→G', 'B1', 'control', 2048, 'outer', 'json'),
  reserve(110, 'AdmissionRejected', 'S→G', 'B0/B1', 'control', 2048, 'outer', 'json'),
  reserve(111, 'AdmissionCancel', 'G→S', 'B0/B1', 'control', 2048, 'outer', 'json'),
  reserve(201, 'LobbySnapshot', 'S→G', 'L', 'state', 4096, 'conditional', 'json'),
  reserve(202, 'LobbyObserved', 'G→S', 'L', 'control', 2048, 'outer', 'json'),
  reserve(203, 'ReadyIntent', 'G→S', 'L', 'critical', 2048, 'outer', 'json'),
  reserve(204, 'LobbyActionResult', 'S→G', 'L', 'critical', 2048, 'outer', 'json'),
  reserve(205, 'LobbyResyncRequest', 'G→S', 'L', 'control', 2048, 'outer', 'json'),
  reserve(206, 'LobbyActionStatusRequest', 'G→S', 'L', 'control', 2048, 'outer', 'json'),
  reserve(301, 'StartPrepare', 'S→P', 'T', 'control', 8192, 'conditional', 'json'),
  reserve(302, 'StartPrepareAccepted', 'P→S', 'T', 'control', 2048, 'outer', 'json'),
  reserve(303, 'StartPrepared', 'P→S', 'T', 'control', 2048, 'outer', 'json'),
  reserve(304, 'StartCommitted', 'S→P', 'T', 'control', 2048, 'outer', 'json'),
  reserve(305, 'StartObserved', 'P→S', 'T', 'control', 2048, 'outer', 'json'),
  reserve(306, 'RunActivated', 'A→P', 'T', 'control', 2048, 'outer', 'json'),
  reserve(307, 'StartStatusRequest', 'P→S', 'T', 'control', 2048, 'outer', 'json'),
  reserve(308, 'StartStatus', 'S→P', 'T', 'control', 2048, 'outer', 'json'),
  reserve(309, 'StartCancelRequest', 'P→S', 'T', 'control', 2048, 'outer', 'json'),
  reserve(310, 'StartFailed', 'P→S', 'T', 'control', 2048, 'outer', 'json'),
  reserve(311, 'StartAborted', 'S→P', 'T', 'control', 2048, 'outer', 'json'),
  reserve(312, 'StartAbortObserved', 'P→S', 'T', 'control', 2048, 'outer', 'json'),
  reserve(401, 'TimeProbe', 'P→A', 'R', 'control', 2048, 'outer', 'json'),
  reserve(402, 'TimeReply', 'A→P', 'R', 'control', 2048, 'outer', 'json'),
  reserve(403, 'TickMapping', 'A→P', 'R', 'control', 2048, 'outer', 'json'),
  reserve(501, 'DiscreteIntent', 'P→A', 'R', 'critical', 8192, 'conditional', 'json'),
  reserve(502, 'ContinuousIntent', 'P→A', 'R', 'continuous', 8192, 'conditional', 'json'),
  reserve(503, 'InputNeutralize', 'P→A', 'R', 'critical', 2048, 'conditional', 'json'),
  reserve(601, 'CommandAdmission', 'A→P', 'R', 'critical', 2048, 'outer', 'json'),
  reserve(602, 'CommandResult', 'A→P', 'R', 'critical', 8192, 'conditional', 'json'),
  reserve(603, 'CommandStatusRequest', 'P→A', 'R', 'control', 2048, 'outer', 'json'),
  reserve(604, 'CommandStatus', 'A→P', 'R', 'critical', 8192, 'conditional', 'json'),
  reserve(605, 'InputStatus', 'A→P', 'R', 'critical', 2048, 'conditional', 'json'),
  reserve(701, 'InitialState', 'A→P', 'T', 'state', 8192, 'conditional', 'json'),
  reserve(702, 'FullSnapshot', 'A→P', 'R', 'state', 8192, 'conditional', 'json'),
  reserve(703, 'DeltaSnapshot', 'A→P', 'R', 'state', 8192, 'conditional', 'json'),
  reserve(704, 'StateObserved', 'P→A', 'T/R', 'control', 2048, 'outer', 'json'),
  reserve(705, 'StateResyncRequest', 'P→A', 'R', 'control', 2048, 'outer', 'json'),
  reserve(801, 'SemanticEvent', 'A→P', 'R', 'critical', 8192, 'conditional', 'json'),
  reserve(802, 'PresentationEvent', 'A→P', 'R', 'state', 8192, 'conditional', 'json'),
  reserve(901, 'TransferManifest', 'X→Y', 'X', 'control', 2048, 'conditional', 'json'),
  reserve(902, 'TransferAccepted', 'Y→X', 'X', 'control', 2048, 'outer', 'json'),
  reserve(903, 'TransferChunk', 'X→Y', 'X', 'bulk', 4096, 'outer', 'rawChunk'),
  reserve(904, 'TransferCompleted', 'Y→X', 'X', 'control', 2048, 'outer', 'json'),
  reserve(905, 'TransferCancel', 'X↔Y', 'X', 'control', 2048, 'outer', 'json'),
  reserve(906, 'TransferStatusRequest', 'X↔Y', 'X', 'control', 2048, 'outer', 'json'),
  reserve(907, 'TransferStatus', 'X↔Y', 'X', 'control', 2048, 'outer', 'json'),
  reserve(908, 'TransferRejected', 'Y→X', 'X', 'control', 2048, 'outer', 'json'),
  reserve(1001, 'ResumeHello', 'G→A', 'Q0', 'control', 2048, 'outer', 'json'),
  reserve(1002, 'ResumeChallenge', 'A→G', 'Q1', 'control', 2048, 'outer', 'json'),
  reserve(1003, 'ResumeProof', 'G→A', 'Q1', 'control', 2048, 'outer', 'json'),
  reserve(1004, 'ResumePrepared', 'A→G', 'Q1', 'control', 2048, 'outer', 'json'),
  reserve(1005, 'ResumeAccept', 'G→A', 'Q1', 'control', 2048, 'outer', 'json'),
  reserve(1006, 'ResumeCommitted', 'A→G', 'Q1', 'control', 2048, 'outer', 'json'),
  reserve(1007, 'ResumeObserved', 'G→A', 'Q1', 'control', 2048, 'outer', 'json'),
  reserve(1008, 'RecoveryReady', 'P→A', 'R', 'control', 2048, 'outer', 'json'),
  reserve(1009, 'RecoveryActivated', 'A→P', 'R', 'control', 2048, 'outer', 'json'),
  reserve(1010, 'RecoveryStatusRequest', 'G→A', 'Q1', 'control', 2048, 'outer', 'json'),
  reserve(1011, 'RecoveryStatus', 'A→G', 'Q1', 'control', 2048, 'outer', 'json'),
  reserve(1012, 'RecoveryRejected', 'A→G', 'Q0/Q1', 'control', 2048, 'outer', 'json'),
  reserve(1101, 'SessionClosing', 'S/A→P', 'L/T/R', 'control', 2048, 'outer', 'json'),
  reserve(1102, 'LeaveRequest', 'P→S/A', 'L/T/R', 'control', 2048, 'outer', 'json'),
  reserve(1103, 'RunInterrupted', 'A→P', 'R', 'control', 2048, 'outer', 'json'),
  reserve(1104, 'RunEnded', 'A→P', 'R', 'critical', 8192, 'conditional', 'json'),
  reserve(
    1105,
    'ProtocolRejected',
    'S/A/P→eligible counterpart',
    'L/T/R',
    'control',
    2048,
    'conditional',
    'json',
  ),
]);

export function readReservedMessage(messageId: unknown): iReservedMessage | undefined {
  if (typeof messageId !== 'number' || !Number.isSafeInteger(messageId)) return undefined;
  return reservedMessages.find((entry) => entry.messageId === messageId);
}
