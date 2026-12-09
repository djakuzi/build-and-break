# DC01.3 — Protocol registry and domain leaf dependency inventory

**Status:** STATIC SOURCE AUDIT COMPLETE / no executable protocol enablement. Stage11 IT04/M02/Q05, WP-DOMAIN-LEAF-INVENTORY. Owners Game domain owners / Architecture; consumers Match / Protocol / Verification. Exact integrated baseline 3b7167ea35e2b802290b6ee705b52f6cd698364a; review branch stage11/dc01-domain-leaf-inventory-work at 07287c05345371c0098eb3a64d690a30c5a66745. Exact write lease this document only, remote-only. [DC01.2 owner inventory](dc01-domain-owner-inventory.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md), [7.20 original registry](../../../stages/07-networking/20-message-contracts-and-registry.md), [7.49 canonical registry and structural library](../../../stages/07-networking/49-complete-protocol-and-public-contracts.md), [7.52 explicit supersessions](../../../stages/07-networking/52-networking-architecture-review.md).

## Actual source extraction checks

Parsed the numeric Markdown rows at exact revision. 72 rows, 72 unique IDs, 72 unique names, 11 families; counts 11/6/12/3/3/5/5/2/8/12/5 in canonical order. Original 7.20 71 rows all matched on ID/name/direction/context/class/cap (355 non-ID field comparisons plus exact ID match), zero mismatches; sole addition 605 InputStatus. Caps include 12B header: 59 rows at 2048B, 2 at 4096B, 11 at 8192B. Explicit conditional rows16: 201, 301, 501, 502, 503, 602, 604, 605, 701, 702, 703, 801, 802, 901, 1104, 1105. Remaining56 outer specified are not approved or dispatchable. Eight context variants B0/B1/L/T/R/Q0/Q1/X. Preserve strict UTF8 JSON, 903 raw chunk exception and exact current context rules. Actual checks are document extraction/comparison, not codec/runtime tests.

## Row-by-row inventory

Schema column identifies explicit L01–L10 leaf references including nested structural library alternatives. Dash means no identified unresolved L-group token in the row payload, not no schema, no parent dependency or approval. Operational column is a conservative family-level prerequisite summary (not a new normative dispatch predicate); exact per-variant eligibility remains owner-defined by 7.49 and applicable 7.52 supersessions. Source tags outer/conditional retained verbatim in meaning. All 72 are reserved design identities; no enabled kinds inferred. L10 includes the named reason subsets requiring owner approval; ResyncReason in 705 already has explicit structural enumeration but its actual handler and privacy mapping remain required.

| ID | Name | Direction | Context | Class | Max B | Source tag | Payload/nested owner leaf | Operational dependency / hold |
| --- | --- | --- | --- | --- | ---: | --- | --- | --- |
| 101 | JoinHello | G→S | B0 | control | 2048 | outer | L01: Profile, Compat | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 102 | JoinChallenge | S→G | B1 | control | 2048 | outer | L01: Compat | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 103 | JoinResponse | G→S | B1 | control | 2048 | outer | — | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 104 | AdmissionPrepared | S→G | B1 | control | 2048 | outer | — | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 105 | AdmissionAccept | G→S | B1 | control | 2048 | outer | — | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 106 | AdmissionCommitted | S→G | B1 | control | 2048 | outer | — | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 107 | AdmissionObserved | G→S | B1 | control | 2048 | outer | — | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 108 | AdmissionStatusRequest | G→S | B1 | control | 2048 | outer | — | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 109 | AdmissionStatus | S→G | B1 | control | 2048 | outer | — | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 110 | AdmissionRejected | S→G | B0/B1 | control | 2048 | outer | L10: AdmissionReason | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 111 | AdmissionCancel | G→S | B0/B1 | control | 2048 | outer | L10: CancelReason | Actual admission compatibility, transaction and route; L01 profile/roster context |
| 201 | LobbySnapshot | S→G | L | state | 4096 | conditional | L01: PublicConfig, Roster | L01 compatible actual lobby and consent |
| 202 | LobbyObserved | G→S | L | control | 2048 | outer | — | L01 compatible actual lobby and consent |
| 203 | ReadyIntent | G→S | L | critical | 2048 | outer | — | L01 compatible actual lobby and consent |
| 204 | LobbyActionResult | S→G | L | critical | 2048 | outer | L10: LobbyOutcome.rejected | L01 compatible actual lobby and consent |
| 205 | LobbyResyncRequest | G→S | L | control | 2048 | outer | — | L01 compatible actual lobby and consent |
| 206 | LobbyActionStatusRequest | G→S | L | control | 2048 | outer | — | L01 compatible actual lobby and consent |
| 301 | StartPrepare | S→P | T | control | 8192 | conditional | L01: SeatMapping | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 302 | StartPrepareAccepted | P→S | T | control | 2048 | outer | — | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 303 | StartPrepared | P→S | T | control | 2048 | outer | — | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 304 | StartCommitted | S→P | T | control | 2048 | outer | — | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 305 | StartObserved | P→S | T | control | 2048 | outer | — | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 306 | RunActivated | A→P | T | control | 2048 | outer | — | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 307 | StartStatusRequest | P→S | T | control | 2048 | outer | — | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 308 | StartStatus | S→P | T | control | 2048 | outer | — | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 309 | StartCancelRequest | P→S | T | control | 2048 | outer | L10: CancelReason | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 310 | StartFailed | P→S | T | control | 2048 | outer | L10: StartReason | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 311 | StartAborted | S→P | T | control | 2048 | outer | L10: StartReason | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 312 | StartAbortObserved | P→S | T | control | 2048 | outer | — | L01 frozen config/seat; L05 actual initial apply before readiness/activation |
| 401 | TimeProbe | P→A | R | control | 2048 | outer | — | Actual active route and clock/mapping; no Game wall-clock authority |
| 402 | TimeReply | A→P | R | control | 2048 | outer | — | Actual active route and clock/mapping; no Game wall-clock authority |
| 403 | TickMapping | A→P | R | control | 2048 | outer | — | Actual active route and clock/mapping; no Game wall-clock authority |
| 501 | DiscreteIntent | P→A | R | critical | 8192 | conditional | L02: DiscreteLeaf | L01 current actor/context; L02 or L03 exact owner predicates; L04/L10 required receipt and denial |
| 502 | ContinuousIntent | P→A | R | continuous | 8192 | conditional | L03: HeldLeaf | L01 current actor/context; L02 or L03 exact owner predicates; L04/L10 required receipt and denial |
| 503 | InputNeutralize | P→A | R | critical | 2048 | conditional | L03: NeutralLeaf | L01 current actor/context; L02 or L03 exact owner predicates; L04/L10 required receipt and denial |
| 601 | CommandAdmission | A→P | R | critical | 2048 | outer | L04: GameAdmissionReason; L10: ExternalReason | L02/L03 actual originating operation or stream; L04/L10 retained safe evidence |
| 602 | CommandResult | A→P | R | critical | 8192 | conditional | L04: ScopedCommandResult, GameExecutionReason | L02/L03 actual originating operation or stream; L04/L10 retained safe evidence |
| 603 | CommandStatusRequest | P→A | R | control | 2048 | outer | — | Active only after actual recovery activation; exact own retained reference |
| 604 | CommandStatus | A→P | R | critical | 8192 | conditional | L04: AdmissionEvidence, CommittedEvidence; L10: ExternalReason | Active only after actual recovery activation; exact own retained reference |
| 605 | InputStatus | A→P | R | critical | 2048 | conditional | L03: HeldLevel; L10: SafetyReason, ExternalReason | L02/L03 actual originating operation or stream; L04/L10 retained safe evidence |
| 701 | InitialState | A→P | T | state | 8192 | conditional | L05: InitialPublication.scopedState | L05 actual scoped state/identity; L06 only negotiated Delta with proven base |
| 702 | FullSnapshot | A→P | R | state | 8192 | conditional | L05: FullPublication.scopedState | L05 actual scoped state/identity; L06 only negotiated Delta with proven base |
| 703 | DeltaSnapshot | A→P | R | state | 8192 | conditional | L06: DeltaLeaf | L05 actual scoped state/identity; L06 only negotiated Delta with proven base |
| 704 | StateObserved | P→A | T/R | control | 2048 | outer | — | L05 actual scoped state/identity; L06 only negotiated Delta with proven base |
| 705 | StateResyncRequest | P→A | R | control | 2048 | outer | — | L05 actual scoped state/identity; L06 only negotiated Delta with proven base |
| 801 | SemanticEvent | A→P | R | critical | 8192 | conditional | L07: SemanticEventLeaf, ScopedTarget | L07 actual owner event and permission; L05 where exact state/target required |
| 802 | PresentationEvent | A→P | R | state | 8192 | conditional | L07: PresentationEventLeaf, ScopedTarget | L07 actual owner event and permission; L05 where exact state/target required |
| 901 | TransferManifest | X→Y | X | control | 2048 | conditional | — | L05 or L08 purpose-specific content and exact parent; Blueprint disabled until qualified |
| 902 | TransferAccepted | Y→X | X | control | 2048 | outer | — | L05 initial/full/recovery content or L08 Blueprint by exact purpose; parent eligibility and custody |
| 903 | TransferChunk | X→Y | X | bulk | 4096 | outer | — | L05 initial/full/recovery content or L08 Blueprint by exact purpose; parent eligibility and custody |
| 904 | TransferCompleted | Y→X | X | control | 2048 | outer | — | L05 initial/full/recovery content or L08 Blueprint by exact purpose; parent eligibility and custody |
| 905 | TransferCancel | X↔Y | X | control | 2048 | outer | L10: TransferReason | L05 initial/full/recovery content or L08 Blueprint by exact purpose; parent eligibility and custody |
| 906 | TransferStatusRequest | X↔Y | X | control | 2048 | outer | — | L05 initial/full/recovery content or L08 Blueprint by exact purpose; parent eligibility and custody |
| 907 | TransferStatus | X↔Y | X | control | 2048 | outer | L10: TransferStatusEvidence.cancelled/rejected | L05 initial/full/recovery content or L08 Blueprint by exact purpose; parent eligibility and custody |
| 908 | TransferRejected | Y→X | X | control | 2048 | outer | L10: TransferReason | L05 initial/full/recovery content or L08 Blueprint by exact purpose; parent eligibility and custody |
| 1001 | ResumeHello | G→A | Q0 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1002 | ResumeChallenge | A→G | Q1 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1003 | ResumeProof | G→A | Q1 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1004 | ResumePrepared | A→G | Q1 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1005 | ResumeAccept | G→A | Q1 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1006 | ResumeCommitted | A→G | Q1 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1007 | ResumeObserved | G→A | Q1 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1008 | RecoveryReady | P→A | R | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1009 | RecoveryActivated | A→P | R | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1010 | RecoveryStatusRequest | G→A | Q1 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1011 | RecoveryStatus | A→G | Q1 | control | 2048 | outer | — | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1012 | RecoveryRejected | A→G | Q0/Q1 | control | 2048 | outer | L10: RecoveryReason | L01 actual same identity/profile; L03/L04 safety/pending evidence and L05 actual recovery apply for activation |
| 1101 | SessionClosing | S/A→P | L/T/R | control | 2048 | outer | L10: EndReason | L09 actual terminal outcome where applicable; L10 safe reasons; actual stopped/closing context |
| 1102 | LeaveRequest | P→S/A | L/T/R | control | 2048 | outer | L10: LeaveReason | L09 actual terminal outcome where applicable; L10 safe reasons; actual stopped/closing context |
| 1103 | RunInterrupted | A→P | R | control | 2048 | outer | L10: InterruptReason | L09 actual terminal outcome where applicable; L10 safe reasons; actual stopped/closing context |
| 1104 | RunEnded | A→P | R | critical | 8192 | conditional | L09: DomainOutcome.committed; L10: EndReason | L09 actual terminal outcome where applicable; L10 safe reasons; actual stopped/closing context |
| 1105 | ProtocolRejected | S/A/P→eligible counterpart | L/T/R | control | 2048 | conditional | L10: RejectedRef, ProtocolReason | Disabled until exact safe reason/correlation approval |

## Explicit transitive dependencies and supersessions

Compat expands ReleaseId/Profile and compatibility digests, not arbitrary remote release. Consent digest does not contain PublicConfig but depends on current compatible L01. AdmissionEvidence expands ExternalReason or GameAdmissionReason; CommittedEvidence -> CommittedOutcome -> ScopedCommandResult or GameExecutionReason; CommandStatusEvidence includes both. InputEvidence expands HeldLevel and SafetyReason/ExternalReason; offered/received/accepted are not committed neutral. InitialPublication/FullPublication contain ParticipantLeaf; DeltaLeaf requires independently proven full target and base. EventDependency.semanticTarget uses ScopedTarget, same L07 owner obligation, no hidden target fallback. TransferParent is a structural union, not the transferred content: initial/full/recovery content depends on L05, Blueprint on L08; completion means verified bytes, not semantic effect. DomainOutcome.committed requires actual L09 scoped mode result; unknown/noCommittedResult are distinct. All reason-bearing alternatives require exact safe owner subsets and no existence oracle.

7.52 NET-REV06 supersedes 603/604 phase text: active only after actual postgate recovery activation, never during arm/refresh; no replay, reset or new execution. 1105 disabled pending exact correlation/reason contract. 703 conditional on actual Delta-enabled profile, not a fallback. Blueprint content/transfer and optional event variants remain independently gated. Source conditional row count16 does not count all nested/operational holds. No source identity or historical phase table rewritten.

## Verification disposition

Static inventory 72/72 extracted, original71/71 invariant matches; no duplicate IDs/names and no missing original entry. Manual leaf mapping reviewed against 7.49 section6 and section8, conservative family dependencies intentionally not claimed as full handler closure. No protocol parser, generated union, handler, actual permission proof, provider action or runtime test. Q05/Q06 open; next DC01.4 exact fail-closed eligibility model and independent negative oracle, separating descriptor completeness from actual runtime/owner evidence. No public contract or production mutation.
