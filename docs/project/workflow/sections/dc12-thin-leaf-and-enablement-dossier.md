# DC12.3 — Thin leaf and enablement dossier

**Disposition: Q05/G3-thin BLOCKED; exact private qualification subset retained; live enabled IDs 0/72; new runtime NOT_RUN.** [Entry](dc12-implementation-plan.md), [integrated evidence](dc12-integrated-evidence-register.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md), [7.49 registry](../../../stages/07-networking/49-complete-protocol-and-public-contracts.md), [7.52 corrections](../../../stages/07-networking/52-networking-architecture-review.md). Remote-only review at 668b16e0863a8f64f0b56affd65d333cd5706f53. Sole new documentary leaf. No new owner approval, wire schema or activation.

## 1. Reservation identity reconciliation

Independently parsed all 72 numbered rows of 7.49 and all 72 literal reserve calls in [actual reservation metadata](../../../../apps/client/src/match/protocol/registry/messageIds.const.ts). Ordered tuples exactly equal for eight fields: ID, name, direction, context, traffic class, complete encoded frame cap, outer/conditional tag and JSON/raw body kind. Unique IDs 72, mismatches0; 56 outer specified and16 conditional, not a count of approved complete schemas. 59 caps2048B, two4096B (201/903), eleven8192B; only903 rawChunk, other71 JSON. Phase and payload are not fields of this metadata and were not claimed verified by tuple equality. 7.52 preserves 71 original identities plus605.

| Family | Complete ID set (inclusive ranges) | Count | Live disposition / missing route proof |
| --- | --- | ---: | --- |
| Admission | 101–111 | 11 | Disabled; authenticated endpoint, transactional consent/commit/status and exact safe reasons |
| Lobby | 201–206 | 6 | Disabled; actual roster/config/consent and owner lifecycle |
| Start | 301–312 | 12 | Disabled; actual frozen agreement, both prepared/observed/activated and release proof |
| Clock | 401–403 | 3 | Disabled; current authenticated clock context and actual mapping |
| Intent | 501–503 | 3 | Disabled; actual closed semantic leaves, current Game admission and neutral eligibility |
| Command/input evidence | 601–605 | 5 | Disabled live; only603/604 selected in private qualification |
| State | 701–705 | 5 | Disabled; actual scoped publication/apply/observation; 703 separately Delta-gated |
| Events | 801–802 | 2 | Disabled; actual owner facts/cues, scoped dependency and dedup |
| Transfer | 901–908 | 8 | Disabled; approved purpose/content, bounded native custody and raw903 |
| Resume | 1001–1012 | 12 | Disabled; actual same surviving Full, proof rotation, safety and activation barrier |
| End/rejection | 1101–1105 | 5 | Disabled; actual terminal/unknown evidence, exact safe reason/correlation |
| Total | No gaps inside listed families; no extra IDs | 72 | 0 live |

Exact conditional IDs: 201,301,501,502,503,602,604,605,701,702,703,801,802,901,1104,1105. All remaining identities outer specified only. No 504/505/706 or generic RPC invented. Disabled means no approved actual live publisher/handler composition, not a claim that the private qualification manifest lists all72 as disabled entries.

## 2. Exact implemented qualification boundary

[Actual composition](../../../../apps/client/src/match/protocol/registry/createEnabledRegistry.ts) accepts purpose qualification-only, profile thin-status-qualification, revision1. Descriptor/schema/profile revisions1; required603 status-request depends exactly on604 authority-outcome-unknown; 604 no dependency. 601 external-queued is an optional requirement identity only, descriptor construction rejects it; when present as absent optional requirement it is reported disabled. No third selectable descriptor. Exact plan/descriptor/evidence, metadata and callable identity, required closure, duplicate/orphan/cycle rejection and compact bound checks; trusted local evidence is a premise, not cryptographic or independent live owner attestation.

[Actual schemas](../../../../apps/client/src/match/protocol/schemas/commandResult.schema.ts): root seq/context/payload; R context sessionId,connectionGeneration,runId,authorityId; Op commandRef operationOrdinal,requestId. IDs canonical 22 ASCII base64url chars for16B, final A/Q/g/w; counters positive safe integers. 603 payload commandRef only; 604 commandRef and evidence exactly kind authorityOutcomeUnknown. No tick, terminal result or reason in this variant. [Codec decode](../../../../apps/client/src/match/protocol/codec/decodeFrame.ts) checks header/selected route before body parse, uses bounded parser; [encode](../../../../apps/client/src/match/protocol/codec/encodeFrame.ts) serializes fresh closed DTO and checks frame/detail caps. [Policy](../../../../apps/client/src/match/protocol/validation/validateProtocolMessage.ts) requires activeVerified true, phase active, exact direction/current context/ref and literal true scope/owner predicates; explicit qualification consumer revalidates before invoking handler. All other IDs reservedType or unknown unsupportedType. No sequence ledger/transport dispatch in this codec. NET-REV06 supersedes 7.49 recovering wording: 603/604 only after actual current postgate recovery active, never arm/refresh. 605 exact per-stream evidence is not cumulative ACK; no schema here. 1105 disabled pending safe reason/ref approval.

| Variant | Direction / cap | Actual compact max frame incl12B | Detail max | Disposition |
| --- | --- | ---: | ---: | --- |
| 603 status-request | P→A /2048 | 297 | 89 | Private qualification PASS |
| 604 authority-outcome-unknown | A→P /8192 | 343 | 135 | Private qualification PASS, unknown not terminal |
| 601 external-queued | A→P /2048 | NOT_RUN | NOT_RUN | Disabled optional, no schema |
| Other69 IDs | Per reservation | NOT_RUN | NOT_RUN | Unselected variants and IDs |

Last row denotes remaining 69 IDs outside 601/603/604; other604 alternatives also unqualified. Compact maximum only for selected exact schema, not full valid raw frame or complete604 union. [DC07 contract](dc07-thin-schema-receipt-contract.md), [qualification](dc07-strict-thin-full-regression-evidence.md), [latest regression](dc11-full-regression-evidence.md) retain actual176 per runtime and strict negative evidence. Actual [fixture](../../../../apps/client/tests/qualification/dc07StrictThinCodecFixture.mjs) supplies independently authored literal bytes and local scope/handler, not native authority.

## 3. Ten leaf groups, owner and required proof

Every group remains subject to 8.13 §4: exact discriminants/fields, units/ranges/cardinality, strict runtime shape, current owner semantic predicate/scope/phase, lifecycle and ownership/copy, encoded size plus positive/negative actual handler evidence. Partial implementation below is not closure or scope removal. L02/L03 are the two parts of one 7.49 unresolved row; all nine source rows retained as ten planning groups.

| Group / owner | Available bounded contribution | Missing actual proof / destination |
| --- | --- | --- |
| L01 PublicConfig/Roster/SeatMapping/ReleaseId/Profile; Session + Definitions/Modes | [DC06](dc06-final-scoped-review.md) closed internal configuration candidate and DC02 definition resolution | Actual authored catalog/release/profile and roster/seat/config identity, live 201/301 approval; Q05 used thin; Q16/Q17 complete |
| L02 DiscreteLeaf; Construction/Character/Machines/Combat/Modes/Blueprint | [DC02](dc02-final-scoped-review.md) closed construction precheck and permission/resource candidates, [DC04](dc04-final-scoped-review.md) private FIFO | Per-kind real permissions/geometry/cost/phase/effect, public submit and 501, exact unsupported rejection; Q04/Q05 used leaves, Q16/Q17 remainder |
| L03 HeldLeaf/HeldLevel/NeutralLeaf; Participants/Control/Machines | [DC03](dc03-final-scoped-review.md), [DC08](dc08-final-scoped-review.md) private binding/neutral and local DOM | Actual device/domain revoke before effect, current binding, complete held units and neutral semantics, live502/503/605; Q05/Q06 |
| L04 ScopedCommandResult/GameAdmissionReason/GameExecutionReason; Game Core + domain | DC04 scoped candidate outcome, DC07 exact unknown only, [DC09](dc09-final-scoped-review.md) private ledger | Actual per-kind P11/denial mapping, 601/602/complete604 and compact live retention/scope; Q05/Q06 |
| L05 ParticipantLeaf; Game projection and fact owners | [DC05](dc05-final-scoped-review.md) typed scoped closure and data-only replacement | Actual P11 authorized publication, strict scoped codec/caps and actual atomic Limited apply, 701/702/704; Q05 schema, Q09 actual apply, Q16 complete |
| L06 DeltaLeaf; Match Sync + Game projection | Full-first DC05 foundation, no Delta implementation | Exact keyed remove/upsert and singleton replace, complete candidate closure and baseline policy, 703 disabled; Q09/Q15 conditional |
| L07 SemanticEventLeaf/PresentationEventLeaf/ScopedTarget; Game + Match | DC04 candidate scope-safe events and coherent commit | Actual owner facts/cues, visibility/dependency/dedup and encoded801/802; Q05 thin, Q16/Q17 complete |
| L08 Blueprint content; Game Blueprint/Definitions/Storage | DC06 closed portable candidate, local identities and dependencies | Actual capture/placement with fresh IDs/current permissions/cost, one-use staged ref, storage and purpose901–908; Q16, disabled default |
| L09 ScopedActualModeResult; Modes + Match | DC06 committed/none/unknown candidate, [DC10](dc10-final-scoped-review.md) bounded terminal distinction | Actual P9/P11 committed result and authorized final precedence, 1104, interruption not winner; Q17 |
| L10 Reason subsets/RejectedRef; all owners + Protocol | DC04 private finite reasons and DC07 fixed local rejection, no wire reason enum | Actual message-specific safe reason/correlation and no existence oracle, 1105 disabled; Q05 thin, Q17 complete |

DC11 [parity/fault review](dc11-final-scoped-review.md) adds conditional equal route and exact receipt evidence, not actual owner composition. [Game public index](../../../../game/src/index.ts) exports createGame and eight headless types only; [public capability](../../../../game/src/game/game.types.ts) exposes headlessQualification lifecycle/state/history, no semantic submit or Limited apply. Actual Match tree contains24 private leaves (authority6, lifecycle3, protocol10, runner3, recovery2), no production coordinator/index or transport composition. [Bootstrap](../../../../apps/client/src/main.ts) mounts Vue App, not a shared route. This inventory does not imply a public API merely because private owner methods exist.

## 4. Q05 gate verdict

Approved design: scoped closed profile, unsupported default-deny. Implementation: partial private owner leaves and exact qualification-only parser/registry subset. Verification: retained bounded PASS, actual aggregate Q05 BLOCKED; actual live manifest/handlers NOT_RUN, new runtime NOT_RUN. DC01 synthetic enablement oracle plus DC07 actual private composition provide bounded DC-A01 evidence, not live generator approval. DC-A04 actual bounded parser evidence retained; DC-A07 selected compact status does not establish full wire reason/terminal evidence. No arbitrary payload, coercion or untrusted native checkpoint; no generic fallback or fabricated result. No requirement to close all DC06 complete leaves before a valid thin profile, but required thin leaves may not be omitted to obtain PASS. Q05 exit requires actual owner-reviewed exact enabled subset and live predicate/handler/size/negative evidence for every required thin leaf; Q06 additionally requires actual safety. No aggregate G3/G4, M02 or release closure. Next DC12.4 maps all20 assertion obligations and exact safety blockers.
