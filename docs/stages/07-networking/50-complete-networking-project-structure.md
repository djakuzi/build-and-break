# Rivet Paradox — Complete Networking Project Structure

## 7.50 — Complete Networking Project Structure

**Date:** 2026-12-07  
**Status:** complete merged candidate path inventory and grouped import allowlist; no actual source or file-level graph.  
**Pinned baseline:** djakuzi/build-and-break main f1997db301b38b2f883bb7f1b44af6cc8ea9abee.  
**Plan:** [Networking plan](00-networking-plan.md), [Stage6 complete tree](../06-architecture/41-complete-project-structure.md), [Integration](48-complete-network-integration.md), [Registry](49-complete-protocol-and-public-contracts.md).

## 1. Evidence

Parsed exact 6.41 consolidated tree, 1322 unique named paths. Union with 174 actual Git blobs at pinned head (README and docs only), current/remaining stage7 docs and new candidate paths. Reopened [6.3 dependencies](../06-architecture/03-module-and-dependency-architecture.md), [6.37 setup](../06-architecture/37-application-lifecycle-and-setup.md), [7.6 transport](06-transport-abstraction.md), [7.8 Trystero](08-trystero-integration.md), [7.48 integration](48-complete-network-integration.md), [7.49 registry](49-complete-protocol-and-public-contracts.md). No actual code, no actual source imports to analyze. Other source families referenced via integrated decisions.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-TREE01 | Merge baseline | Parse and preserve all1322 stage6 paths; union actual pinned blobs and current/remaining stage7 docs, no rename/delete; retain conditional groups |
| NET-TREE02 | Area boundaries | Reject root Networking package, all-in-Core or Game networking |
| NET-TREE03 | Transport structure | core/platform/tool/transport follows tool/type/index convention |
| NET-TREE04 | Generic reuse | Extend existing bounded JSON and browser system tool; neutral Web Crypto random/hash and scoped capacity/generation helpers |
| NET-TREE05 | Profile config | Config/network immutable candidate profile/limits, no credentials, SDK or activation |
| NET-TREE06 | Protocol structure | Eleven paired family contracts and schemas, one descriptor registry and enabled manifest |
| NET-TREE07 | Protocol runtime | Separate framing/codec, validation, routing, queues and injected dispatch |
| NET-TREE08 | Session structure | Extend existing Session owner with invitation/admission/compatibility/lobby/startup/recovery |
| NET-TREE09 | Authority and Player | Host Runtime Full, Player Limited; both players same encoded path; reuse existing runner via injected port |
| NET-TREE10 | Sync structure | Shared pure metadata, full/delta helpers, distinct publishers/receivers, scoped events and exact apply |
| NET-TREE11 | Transfer and clock | Separate Match purpose/custody and advisory clock owners, no Game transfer or remote time authority |
| NET-TREE12 | Lifecycle and diagnostics | Reuse existing owners, add shared interruption/end and bounded redacted metrics/ring |
| NET-TREE13 | Public exports | Named transport and Match facade only; no raw SDK, protocol, proof or Full handle |
| NET-TREE14 | Import DAG | Stage6 root matrix unchanged |
| NET-TREE15 | File convention and delivery | Keep existing naming and tool/type conventions; factories/functions baseline, no speculative classes or empty scaffold |
| NET-TREE16 | Verification and closure | Preserved paths, actual tree, collision, family coverage, grouped DAG checked |

## 3. Decisions

### 7.50.1. Merge baseline (NET-TREE01)

**Принято:** Parse and preserve all1322 stage6 paths; union actual pinned blobs and current/remaining stage7 docs, no rename/delete; retain conditional groups. Actual and planned tags distinct.

### 7.50.2. Area boundaries (NET-TREE02)

**Принято:** Reject root Networking package, all-in-Core or Game networking. Keep Core neutral transport, Match application protocol and orchestration, existing root manifest, Engine/Game untouched.

### 7.50.3. Transport structure (NET-TREE03)

**Принято:** core/platform/tool/transport follows tool/type/index convention. Local pair, remote group, queues, lifecycle, diagnostics distinct. Only private web.adapter.ts imports pinned Trystero root; no private SDK mutation or parallel fallback.

### 7.50.4. Generic reuse (NET-TREE04)

**Принято:** Extend existing bounded JSON and browser system tool; neutral Web Crypto random/hash and scoped capacity/generation helpers. No universal service locator, network rule or second input system.

### 7.50.5. Profile config (NET-TREE05)

**Принято:** Config/network immutable candidate profile/limits, no credentials, SDK or activation. Inject validated copied options into Core, no Core→Config. No approved provider; default remote denied.

### 7.50.6. Protocol structure (NET-TREE06)

**Принято:** Eleven paired family contracts and schemas, one descriptor registry and enabled manifest. No 72x file explosion, generic RPC or duplicate types. Owner leaves remain disabled until complete. No registry→feature handler import.

### 7.50.7. Protocol runtime (NET-TREE07)

**Принято:** Separate framing/codec, validation, routing, queues and injected dispatch. One exact ordered sequence per binding direction, B/Q restricted, raw903. Actual source before permission. No handler import back to facade.

### 7.50.8. Session structure (NET-TREE08)

**Принято:** Extend existing Session owner with invitation/admission/compatibility/lobby/startup/recovery. Private pre-router intake via narrow bootstrap-only composition result, no secret in router/store. Explicit create/join only.

### 7.50.9. Authority and Player (NET-TREE09)

**Принято:** Host Runtime Full, Player Limited; both players same encoded path; reuse existing runner via injected port. Separate authority command and lease safety, player pending and receipt evidence; Solo direct no protocol.

### 7.50.10. Sync structure (NET-TREE10)

**Принято:** Shared pure metadata, full/delta helpers, distinct publishers/receivers, scoped events and exact apply. Sync cannot import runtime orchestrator. Game public projection/read/apply stays source neutral. No prediction scaffold; extend existing Presentation interpolation.

### 7.50.11. Transfer and clock (NET-TREE11)

**Принято:** Separate Match purpose/custody and advisory clock owners, no Game transfer or remote time authority. Inject parent capabilities, no reverse imports.

### 7.50.12. Lifecycle and diagnostics (NET-TREE12)

**Принято:** Reuse existing owners, add shared interruption/end and bounded redacted metrics/ring. Actual cleanup separate logical close, App uses existing diagnostics. No remote telemetry.

### 7.50.13. Public exports (NET-TREE13)

**Принято:** Named transport and Match facade only; no raw SDK, protocol, proof or Full handle. Existing Game/Engine/Presentation public contracts preserved. Internal direct leaf imports, no self barrel or wildcard deep aliases.

### 7.50.14. Import DAG (NET-TREE14)

**Принято:** Stage6 root matrix unchanged. Explicit grouped networking allowlist below; injection for callbacks and cross-owner coordination. No registry→handlers, Core→Match/Config, Presentation→Match. Type, dynamic and reexport edges included in future real graph.

### 7.50.15. File convention and delivery (NET-TREE15)

**Принято:** Keep existing naming and tool/type conventions; factories/functions baseline, no speculative classes or empty scaffold. 11/7 new design path for stage11, stage9 minimal authorized foundation only. Tests detailed7.51.

### 7.50.16. Verification and closure (NET-TREE16)

**Принято:** Preserved paths, actual tree, collision, family coverage, grouped DAG checked. Real imports/compile/lint/runtime tests not possible yet; open semantic leaves7.49, W2, input safety, native SDK and provider gates. Next7.51 then7.52. No implementation or Blind changes.

## 4. New networking path delta

Relative to apps/client/src/. All candidate stage11 paths, no empty scaffolds. Directory ownership and leaf names below; exact merged tree in §9.

| Directory | New leaves | Responsibility |
| --- | --- | --- |
| `core/platform/tool/transport/` | `index.ts`, `tool.ts`, `type.ts`, `transportLimits.types.ts` | Neutral public seam |
| `core/platform/tool/transport/local/` | `createLocalTransportPair.ts`, `localEndpoint.ts`, `localPairOwner.ts` | Owned deferred paired byte endpoints, no SDK |
| `core/platform/tool/transport/remote/` | `openRemoteTransportGroup.ts`, `remoteGroupOwner.ts`, `remoteEndpoint.ts`, `remoteProfile.types.ts`, `observeEndpointIdentity.ts` | Explicit group acquisition and technical identity |
| `core/platform/tool/transport/adapters/` | `web.adapter.ts`, `trystero.types.ts`, `observeNativeTransport.ts` | Private pinned Trystero root import only in web.adapter.ts |
| `core/platform/tool/transport/queues/` | `createByteQueue.ts`, `createSendTicket.ts`, `settleSendTicket.ts`, `reserveTransportCapacity.ts`, `drainOwnedBytes.ts` | Actual byte and ticket custody |
| `core/platform/tool/transport/lifecycle/` | `transportLifecycle.types.ts`, `closeTransportGroup.ts`, `observeTransportHealth.ts`, `createTransportCustody.ts` | Technical release and quarantine |
| `core/platform/tool/transport/diagnostics/` | `transportDiagnostic.types.ts`, `getTransportMetrics.ts` | Neutral evidence counters |
| `core/platform/tool/system/` | `platformLifecycle.types.ts`, `observePlatformLifecycle.ts` | Neutral browser lifecycle observation |
| `core/lib/json/` | `validateUtf8.ts`, `scanJsonTokens.ts` | Extend existing bounded lexical and UTF8 helpers |
| `core/lib/crypto/` | `index.ts`, `crypto.types.ts`, `generateRandomBytes.ts`, `sha256.ts` | Neutral Web Crypto random/hash capability |
| `core/lib/ownership/` | `ownerScope.types.ts`, `createOwnerScope.ts`, `createCapacityLedger.ts` | Scoped generation and capacity primitives, no global owner |
| `config/network/` | `networkProfile.types.ts`, `networkProfiles.const.ts`, `networkLimits.const.ts` | Immutable candidate profile and limits, no SDK/secrets |
| `match/contracts/` | `identity.types.ts`, `protocolContext.types.ts`, `operationRef.types.ts`, `matchPort.types.ts` | Private structural leaves, no feature handlers |
| `match/protocol/contracts/` | `message.types.ts`, `admission.types.ts`, `lobby.types.ts`, `startup.types.ts`, `time.types.ts`, `command.types.ts`, `commandResult.types.ts`, `state.types.ts`, `event.types.ts`, `transfer.types.ts`, `recovery.types.ts`, `lifecycle.types.ts` | Wire outer contracts by family, owner leaf gates |
| `match/protocol/schemas/` | `primitives.schema.ts`, `context.schema.ts`, `admission.schema.ts`, `lobby.schema.ts`, `startup.schema.ts`, `time.schema.ts`, `command.schema.ts`, `commandResult.schema.ts`, `state.schema.ts`, `event.schema.ts`, `transfer.schema.ts`, `recovery.schema.ts`, `lifecycle.schema.ts` | Closed runtime schemas by family, no generic payload |
| `match/protocol/registry/` | `messageIds.const.ts`, `messageRegistry.ts`, `messageDescriptor.types.ts`, `createEnabledRegistry.ts`, `validateRegistry.ts`, `createProtocolManifest.ts` | Single 72-entry registry and enabled manifest |
| `match/protocol/codec/` | `frame.types.ts`, `decodeFrameHeader.ts`, `encodeFrame.ts`, `decodeFrame.ts`, `encodeTransferChunk.ts`, `decodeTransferChunk.ts` | 12B frame and raw903 |
| `match/protocol/validation/` | `validateProtocolMessage.ts`, `validateMessageContext.ts`, `protocolFault.types.ts` | Context/schema/source and injected phase predicates |
| `match/protocol/routing/` | `binding.types.ts`, `createBindingTable.ts`, `resolveObservedOrigin.ts`, `createWireSequence.ts`, `createProtocolDispatcher.ts` | Actual binding and exact sequence, injected dispatch |
| `match/protocol/queues/` | `protocolQueue.types.ts`, `createProtocolQueue.ts`, `createRateLimiter.ts`, `selectEligibleOffer.ts`, `drainProtocolIngress.ts`, `drainProtocolOutbound.ts`, `updateBackpressure.ts` | Priority, rates, reservation and pressure |
| `match/protocol/` | `protocol.types.ts`, `createProtocolRuntime.ts` | Private composition facade |
| `match/session/invitation/` | `invitation.types.ts`, `createInvitation.ts`, `parseInvitation.ts`, `consumeInvitationFragment.ts` | Private intake/scrub and explicit sharing |
| `match/session/admission/` | `admission.types.ts`, `createAdmissionController.ts`, `handleAdmissionMessage.ts` | B transaction seat commit and observation |
| `match/session/compatibility/` | `compatibility.types.ts`, `createCompatibilityDescriptor.ts`, `compareCompatibility.ts`, `createAgreementRef.ts` | Exact public compatibility and agreement |
| `match/session/lobby/` | `lobby.types.ts`, `createLobbyController.ts`, `handleLobbyMessage.ts` | Revision, consent and desired readiness |
| `match/session/startup/` | `startup.types.ts`, `createStartupController.ts`, `handleStartupMessage.ts` | T transaction and activation barriers |
| `match/session/recovery/` | `recovery.types.ts`, `createRecoveryController.ts`, `handleRecoveryMessage.ts`, `rotateResumeProof.ts` | Q/R transaction and proof rotation |
| `match/session/` | `createSharedSession.ts`, `joinSharedSession.ts`, `closeSharedSession.ts`, `handleLifecycleMessage.ts` | Existing Session controller extended, explicit shared actions |
| `match/authority/` | `authority.types.ts`, `createHostRuntime.ts`, `runAuthorityPump.ts`, `disposeHostRuntime.ts` | Host Runtime Full Game and authority pump |
| `match/authority/commands/` | `commandLedger.types.ts`, `createCommandLedger.ts`, `admitCommand.ts`, `scheduleCommandBatch.ts`, `captureCommandResults.ts`, `handleCommandMessage.ts` | Scheduling, ordinal and receipts |
| `match/authority/input/` | `inputLease.types.ts`, `createInputLeaseController.ts`, `evaluateInputSafety.ts`, `handleHeldInput.ts` | Current lease and actual safety evidence |
| `match/player/` | `player.types.ts`, `createPlayerMatch.ts`, `runPlayerPump.ts`, `disposePlayerMatch.ts` | Player Match Limited Game and owned consumer |
| `match/player/commands/` | `createPendingCommandLedger.ts`, `submitPlayerIntent.ts`, `handleCommandResult.ts`, `handleInputStatus.ts` | Local intent and result evidence |
| `match/sync/` | `sync.types.ts`, `stateIdentity.types.ts`, `validatePublicationIdentity.ts` | Shared pure scoped publication identity |
| `match/sync/authority/` | `createStatePublisher.ts`, `captureParticipantPublication.ts`, `selectStatePublication.ts`, `handleStateObserved.ts`, `handleStateResyncRequest.ts` | Per-recipient publisher and actual ACK pins |
| `match/sync/player/` | `createStateReceiver.ts`, `handleStatePublication.ts`, `applyScopedPublication.ts`, `createResyncController.ts` | Candidate reconstruction and controlled apply |
| `match/sync/full/` | `fullPublication.types.ts`, `createFullPublication.ts`, `validateFullPublication.ts` | Exact full authorized representation |
| `match/sync/delta/` | `delta.types.ts`, `createBaselineStore.ts`, `createDeltaPublication.ts`, `reconstructDeltaPublication.ts` | Conditional exact-base lineage |
| `match/sync/events/` | `scopedEvent.types.ts`, `createScopedEventPublisher.ts`, `createScopedEventReceiver.ts` | Scoped fact/cue and dependency |
| `match/transfer/` | `transfer.types.ts`, `createTransferController.ts`, `validateTransferManifest.ts`, `receiveTransferChunk.ts`, `verifyTransferContent.ts`, `handleTransferMessage.ts` | Purpose-bound transfer custody and staging |
| `match/clock/` | `clock.types.ts`, `createClockEstimator.ts`, `createTickMapping.ts`, `handleTimeMessage.ts` | Probe, mapping and continuity; no Game clock authority |
| `match/lifecycle/` | `interruptSharedRun.ts`, `endSharedRun.ts`, `observeMatchLifecycle.ts` | Actual interruption/end and cleanup |
| `match/diagnostics/` | `createNetworkMetrics.ts`, `createDiagnosticRing.ts`, `projectConnectionDiagnostics.ts` | Fixed redacted local metrics and ring |
| `presentation/interpolation/` | `resolveInterpolationContinuity.ts`, `sampleVisualFrame.ts` | Extend existing visual buffer, source-neutral |
| `app/features/lobby/composables/` | `useSessionInvitation.ts` | Public explicit invitation intents only |
| `app/features/lobby/widgets/` | `WidgetPeerPrivacyNotice.vue` | Explicit P2P privacy disclosure |
| `app/setup/match/` | `bindSessionReadModel.ts` | Safe read-only Session binding |

| Area | New source paths |
| --- | ---: |
| core | 37 |
| config | 3 |
| match | 143 |
| presentation | 2 |
| app | 3 |
| Total | 188 |

## 5. Existing candidate files refined, not duplicated

Relative to apps/client/src/. All present in original6.41 design. The initial validation caught incorrect guessed core/platform/tool/index.ts and type.ts paths; corrected to actual stage6 core/platform/index.ts and type.ts, no additional barrel. No actual source edits.

| Existing path | Stage7 refinement |
| --- | --- |
| `main.ts` | Private pre-router invite intake; compose idle owner and lazy factories |
| `core/platform/index.ts` | Named narrow transport factory composition |
| `core/platform/type.ts` | Typed injected neutral capability |
| `core/platform/tool/system/tool.ts` | Neutral lifecycle observation port |
| `core/platform/tool/system/adapters/browser.adapter.ts` | Actual browser observation |
| `core/input/lifecycle/resetInput.ts` | Fresh context after focus or visibility |
| `core/lib/json/preflightJson.ts` | Reuse strict bounded preflight |
| `core/lib/json/parseBoundedJson.ts` | Reuse decoded validation |
| `core/lib/json/serializeBoundedJson.ts` | Exact UTF8 length |
| `match/index.ts` | Public facade only |
| `match/match.types.ts` | Safe App read and intent |
| `match/createMatchCoordinator.ts` | Compose Session, Authority, Player, protocol and tools |
| `match/session/createSessionController.ts` | Single Session owner |
| `match/session/session.types.ts` | Safe projection distinct from secrets |
| `match/session/sessionLifecycle.ts` | Independent phases |
| `match/lifecycle/disposeMatch.ts` | Fence and actual release |
| `match/lifecycle/replaceMatchState.ts` | Controlled Limited apply, not Full restore |
| `match/lifecycle/pauseMatch.ts` | Solo policy and actual owner stop |
| `match/lifecycle/resumeMatch.ts` | Authorized recovery only |
| `match/lifecycle/restartMatch.ts` | Shared new Session |
| `match/runner/simulationRunner.ts` | Reuse one Full runner |
| `match/runner/runMatchFrame.ts` | Safety before due tick |
| `match/runner/accumulator.ts` | 60Hz, max4 steps, >100ms gate |
| `match/input/createMatchInputBridge.ts` | Semantic mapping not direct Full path |
| `match/input/flushPendingIntents.ts` | Current lease and context |
| `match/input/neutralizeMatchInput.ts` | Best effort only, actual safety evidence |
| `match/readModels/projectMatchReadModel.ts` | Scoped evidence and unknown |
| `match/readModels/captureScopedSample.ts` | Owned source-neutral projection |
| `match/diagnostics/getMatchMetrics.ts` | Safe metric evidence |
| `match/presentation/bindMatchPresentation.ts` | Inject source-neutral frames |
| `presentation/interpolation/poseBuffer.ts` | Bounded confirmed visual frames |
| `presentation/interpolation/interpolatePose.ts` | Pure cosmetic interpolation |
| `presentation/interpolation/interpolation.types.ts` | Source-neutral continuity |
| `app/setup/match/match.setup.ts` | Idle setup, never join |
| `app/setup/match/bindMatchReadModels.ts` | Read-only subscription |
| `app/router/index.ts` | After invite scrub |
| `app/features/lobby/composables/useLobby.ts` | Safe readiness/consent intents |
| `app/features/lobby/widgets/WidgetLobby.vue` | Safe lobby status |
| `app/features/lobby/widgets/WidgetSessionJoin.vue` | Explicit join, no stored secret |
| `app/stores/session/session.store.ts` | Public read projection |
| `app/stores/session/session.types.ts` | Safe status |
| `app/features/diagnostics/widgets/WidgetConnectionDiagnostics.vue` | Unknown vs observed metrics |

## 6. Registry owner trace

Relative to apps/client/src/match/. All72 IDs unchanged from7.49. Family schema and contract files paired. Handlers supplied via typed local injection; no registry imports of feature owners, no generic peer-selected handler. Authority handles603 query, Player handles601/602/604 receipts and605 evidence. Exact direction/phase for all others from7.49, including recovery two-phase ready. Game-owned leaf closure still required.

| Family | IDs | Contract file | Runtime schema file | Feature owner handler |
| --- | --- | --- | --- | --- |
| admission | 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111 | `protocol/contracts/admission.types.ts` | `protocol/schemas/admission.schema.ts` | `session/admission/handleAdmissionMessage.ts` |
| lobby | 201, 202, 203, 204, 205, 206 | `protocol/contracts/lobby.types.ts` | `protocol/schemas/lobby.schema.ts` | `session/lobby/handleLobbyMessage.ts` |
| startup | 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312 | `protocol/contracts/startup.types.ts` | `protocol/schemas/startup.schema.ts` | `session/startup/handleStartupMessage.ts` |
| time | 401, 402, 403 | `protocol/contracts/time.types.ts` | `protocol/schemas/time.schema.ts` | `clock/handleTimeMessage.ts` |
| command | 501, 502, 503 | `protocol/contracts/command.types.ts` | `protocol/schemas/command.schema.ts` | `authority/commands/handleCommandMessage.ts` + `authority/input/handleHeldInput.ts` |
| commandResult | 601, 602, 603, 604, 605 | `protocol/contracts/commandResult.types.ts` | `protocol/schemas/commandResult.schema.ts` | `player/commands/handleCommandResult.ts` + `player/commands/handleInputStatus.ts` + `authority/commands/handleCommandMessage.ts` |
| state | 701, 702, 703, 704, 705 | `protocol/contracts/state.types.ts` | `protocol/schemas/state.schema.ts` | `sync/authority/handleStateObserved.ts` + `sync/authority/handleStateResyncRequest.ts` + `sync/player/handleStatePublication.ts` |
| event | 801, 802 | `protocol/contracts/event.types.ts` | `protocol/schemas/event.schema.ts` | `sync/events/createScopedEventPublisher.ts` + `sync/events/createScopedEventReceiver.ts` |
| transfer | 901, 902, 903, 904, 905, 906, 907, 908 | `protocol/contracts/transfer.types.ts` | `protocol/schemas/transfer.schema.ts` | `transfer/handleTransferMessage.ts` |
| recovery | 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012 | `protocol/contracts/recovery.types.ts` | `protocol/schemas/recovery.schema.ts` | `session/recovery/handleRecoveryMessage.ts` |
| lifecycle | 1101, 1102, 1103, 1104, 1105 | `protocol/contracts/lifecycle.types.ts` | `protocol/schemas/lifecycle.schema.ts` | `session/handleLifecycleMessage.ts` |

## 7. Public entrypoints and grouped graph

| Entry | Named scope | Forbidden |
| --- | --- | --- |
| core/platform/tool/transport/index.ts | createLocalTransportPair, openRemoteTransportGroup, neutral endpoint/group/ticket/options/result types | SDK Room/Action/PC, Game or Session |
| core/platform/index.ts | existing platform capabilities and injected factory composition | auto acquisition, private adapter |
| core/lib/crypto/index.ts | neutral random bytes/hash | agreement or proof semantics |
| match/index.ts | createMatchCoordinator and narrow public intent/read/lifecycle contracts from7.49 | codec/registry, raw route, proof, Full Game |
| presentation/index.ts | existing scoped visual/audio/viewport | Match or transport types |
| game/src/index.ts | existing semantic Game API | network context |
| engine/src/index.ts | existing technical API | Game/network |

Private bootstrap-only invitation intake delivered via narrow composition result; not exposed through App-facing facade. App invokes explicit create/join after approved profile, receives safe read-only status. No private proof in route/store. Named exports, internal direct allowed leaves, no wildcard deep aliases.

Root matrix unchanged: Bootstrap→App/Match/Presentation/Core/Game/Config/Assets; App→Match/Core/Config/Assets + approved Game type/pure leaves; Match→Core/Game/Config/Presentation; Presentation→Core/Config/Assets and Game type-only; Game→Engine only; Engine/Core/Config/Assets no cross-area import. Networking slice below is an additional grouped constraint; existing6.41 graphs still apply.

| Owner group | Permitted lower groups in networking slice |
| --- | --- |
| Core.crypto | None within slice |
| Core.json | None within slice |
| Core.ownership | None within slice |
| Core.system | None within slice |
| Core.transport.types | None within slice |
| Core.transport.queues | Core.transport.types, Core.ownership |
| Core.transport.lifecycle | Core.transport.types, Core.ownership |
| Core.transport.local | Core.transport.types, Core.transport.queues, Core.transport.lifecycle |
| Core.transport.adapters | Core.transport.types |
| Core.transport.remote | Core.transport.types, Core.transport.queues, Core.transport.lifecycle, Core.transport.adapters |
| Core.transport.diagnostics | Core.transport.types |
| Core.transport.facade | Core.transport.types, Core.transport.local, Core.transport.remote, Core.transport.diagnostics |
| Config.network | None within slice |
| Game.public | None within slice |
| Presentation.public | None within slice |
| Match.contracts | Game.public |
| Match.protocol.contracts | Match.contracts, Game.public |
| Match.protocol.schemas | Match.protocol.contracts, Core.json, Game.public |
| Match.protocol.registry | Match.protocol.contracts, Match.protocol.schemas, Core.crypto |
| Match.protocol.codec | Match.protocol.contracts, Match.protocol.registry, Core.json |
| Match.protocol.validation | Match.protocol.registry, Match.protocol.codec, Match.contracts |
| Match.protocol.routing | Match.protocol.contracts, Match.contracts, Core.transport.types |
| Match.protocol.queues | Match.protocol.registry, Match.protocol.routing, Core.ownership, Core.transport.types |
| Match.protocol.facade | Match.protocol.codec, Match.protocol.validation, Match.protocol.routing, Match.protocol.queues, Core.transport.facade |
| Match.session.invitation | Match.contracts, Core.crypto |
| Match.session.compatibility | Match.contracts, Match.protocol.contracts, Core.crypto, Game.public, Config.network |
| Match.session.admission | Match.protocol.contracts, Match.contracts, Match.session.compatibility |
| Match.session.lobby | Match.protocol.contracts, Match.contracts, Game.public |
| Match.session.startup | Match.protocol.contracts, Match.contracts, Game.public |
| Match.session.recovery | Match.protocol.contracts, Match.contracts, Core.crypto |
| Match.session.owner | Match.session.invitation, Match.session.compatibility, Match.session.admission, Match.session.lobby, Match.session.startup, Match.session.recovery, Match.protocol.facade, Config.network |
| Match.clock | Match.protocol.contracts, Match.contracts |
| Match.transfer | Match.protocol.contracts, Match.contracts, Core.crypto, Core.ownership |
| Match.sync.common | Match.protocol.contracts, Game.public |
| Match.sync.full | Match.sync.common, Game.public |
| Match.sync.delta | Match.sync.common, Match.sync.full, Core.crypto |
| Match.sync.events | Match.sync.common, Game.public |
| Match.sync.authority | Match.sync.common, Match.sync.full, Match.sync.delta, Match.sync.events, Match.transfer, Game.public |
| Match.sync.player | Match.sync.common, Match.sync.full, Match.sync.delta, Match.sync.events, Match.transfer, Game.public |
| Match.authority.commands | Match.protocol.contracts, Match.contracts, Game.public |
| Match.authority.input | Match.protocol.contracts, Match.contracts, Game.public |
| Match.authority.runtime | Match.authority.commands, Match.authority.input, Match.sync.authority, Match.clock, Game.public |
| Match.player.commands | Match.protocol.contracts, Match.contracts, Game.public |
| Match.player.runtime | Match.player.commands, Match.sync.player, Match.clock, Game.public |
| Match.lifecycle | Match.contracts, Core.system |
| Match.diagnostics | Match.contracts, Core.transport.types |
| Match.presentation | Match.contracts, Presentation.public |
| Match.coordinator | Match.session.owner, Match.protocol.facade, Match.authority.runtime, Match.player.runtime, Match.lifecycle, Match.diagnostics, Match.presentation, Core.transport.facade, Config.network, Game.public |
| Match.public | Match.coordinator, Match.contracts |
| App | Match.public, Core.system, Config.network |
| Bootstrap | App, Match.public, Core.transport.facade, Game.public, Presentation.public, Config.network |

Only Core.transport.adapters web.adapter.ts may import pinned root trystero@0.27.0 (SDK declaration types confined to private adapter). Facades compose downwards. Feature owners receive injected narrow ports (including Runner, lifecycle and presentation binding) rather than import orchestrator. Game.public and Presentation.public boundary nodes in slice do not describe their internal graph. Callback flow may be opposite to import flow. Actual file-level edges, type declarations, dynamic imports, aliases, SFCs, reexports and transitive closure to be tested in later stages. Grouped graph not actual source proof.

```mermaid
flowchart TD
 B[Bootstrap] --> A[App]
 A --> M[Match public]
 M --> C[Coordinator]
 C --> S[Session owners]
 C --> H[Authority runtime]
 C --> P[Player runtime]
 C --> F[Protocol facade]
 S --> F
 H --> Y[Authority sync]
 P --> Z[Player sync]
 H --> G[Game public]
 P --> G
 Y --> G
 Z --> G
 F --> R[Registry schemas contracts]
 F --> T[Core transport facade]
 T --> L[Local adapter]
 T --> W[Remote adapter]
 W --> SDK[Private Trystero web adapter]
 G --> E[Engine]
```

## 8. Budgets and lifecycle handoff

Use7.47 revised candidate sender64KiB/s burst32KiB,96/s burst32; receiver192KiB/128 tokens; aggregate in128KiB/128 incl16KiB/16 reserve, out256KiB/256 incl32KiB/32; bulk32KiB/s,16/s,4KiB frame,3072B raw. Remote2.5MiB and clipped preflight, Local4MiB; no compression. 60Hz, max4 steps, >100ms shared debt/delta interrupts. No approved Nostr/STUN profile; no default provider activation or TURN. App→Session→Run→Binding→Operation, distinct actual release and logical close, 2s close wait and one unresolved retired group. No late current mutation or hidden safety tick. Exact leaf schemas7.49, actual safe neutralization7.29/43, native SDK/CPU/heap/HOL/W2 and provider permission open.

## 9. Full merged project tree

[existing] actual pinned blob; [7] current/remaining planned stage7 doc; [11/7] new stage7 candidate production path for stage11; other stage6 tags retained ([9], [9/11], [10], [11], [6]). Actual historical docs retagged existing. Conditional empty groups retained but not counted as named files. No generated folders or unspecified asset/workflow filenames. No source scaffold is created. Detailed test paths7.51.

```text
build-and-break/
├── .ai-core/
│   ├── client/
│   │   └── skills/
│   │       ├── match-architecture/
│   │       │   └── SKILL.md [10]
│   │       ├── platform-bridge/
│   │       │   └── SKILL.md [10]
│   │       ├── ui-animation/
│   │       │   └── SKILL.md [10]
│   │       ├── ui-ux-design/
│   │       │   └── SKILL.md [10]
│   │       ├── visual-asset-design/
│   │       │   └── SKILL.md [10]
│   │       └── visual-review/
│   │           └── SKILL.md [10]
│   ├── engine/
│   │   └── skills/
│   │       └── engine-architecture/
│   │           └── SKILL.md [10]
│   └── game/
│       └── skills/
│           ├── game-architecture/
│           │   └── SKILL.md [10]
│           └── game-design/
│               └── SKILL.md [10]
├── .github/
│   ├── ISSUE_TEMPLATE/ # conditional group, no named leaf
│   └── workflows/ # conditional group, no named leaf
├── apps/
│   └── client/
│       ├── public/ # conditional group, no named leaf
│       ├── src/
│       │   ├── app/
│       │   │   ├── domain/
│       │   │   │   ├── blueprints/
│       │   │   │   │   ├── blueprintDocument.schema.ts [11]
│       │   │   │   │   ├── blueprintDocument.types.ts [11]
│       │   │   │   │   ├── blueprintLibrary.types.ts [11]
│       │   │   │   │   ├── decodeBlueprintDocument.ts [11]
│       │   │   │   │   ├── encodeBlueprintDocument.ts [11]
│       │   │   │   │   ├── migrateBlueprintDocument.ts [11]
│       │   │   │   │   └── resolveBlueprintCompatibility.ts [11]
│       │   │   │   ├── construction/
│       │   │   │   │   ├── constructionDraft.types.ts [11]
│       │   │   │   │   └── mapConstructionDiagnostics.ts [11]
│       │   │   │   ├── game/
│       │   │   │   │   ├── gameConfigurationDraft.types.ts [11]
│       │   │   │   │   ├── gameModeOption.types.ts [11]
│       │   │   │   │   ├── mapGameModeOptions.ts [11]
│       │   │   │   │   └── resolveGameConfiguration.ts [11]
│       │   │   │   ├── gameplay/
│       │   │   │   │   ├── gameplayView.types.ts [11]
│       │   │   │   │   ├── mapHudView.ts [11]
│       │   │   │   │   └── mapInspectionView.ts [11]
│       │   │   │   ├── session/
│       │   │   │   │   ├── sessionPreparationDraft.types.ts [11]
│       │   │   │   │   └── validateSessionPreparationDraft.ts [11]
│       │   │   │   └── settings/
│       │   │   │       ├── migratePreferences.ts [11]
│       │   │   │       ├── preferences.schema.ts [11]
│       │   │   │       └── preferences.types.ts [11]
│       │   │   ├── features/
│       │   │   │   ├── blueprints/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   ├── useBlueprintLibrary.ts [11]
│       │   │   │   │   │   └── useBlueprintOperations.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetBlueprintDetails.vue [11]
│       │   │   │   │       └── WidgetBlueprintLibrary.vue [11]
│       │   │   │   ├── catalog/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useComponentCatalog.ts [11]
│       │   │   │   │   ├── ui/
│       │   │   │   │   │   └── UiComponentCard.vue [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetComponentCatalog.vue [11]
│       │   │   │   ├── configuration/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useDeviceConfiguration.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetDeviceConfiguration.vue [11]
│       │   │   │   ├── construction/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   ├── useConstruction.ts [11]
│       │   │   │   │   │   └── usePlacementPreview.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetBuildTools.vue [11]
│       │   │   │   │       └── WidgetBuildWorkspace.vue [11]
│       │   │   │   ├── diagnostics/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useDiagnostics.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetConnectionDiagnostics.vue [11]
│       │   │   │   │       └── WidgetDiagnostics.vue [11]
│       │   │   │   ├── gameMode/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useGameModeView.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetMatchResult.vue [11]
│       │   │   │   │       └── WidgetModeStatus.vue [11]
│       │   │   │   ├── gameplay/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useGameplayHud.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetCharacterStatus.vue [11]
│       │   │   │   │       ├── WidgetGameplayHud.vue [11]
│       │   │   │   │       └── WidgetMachineHud.vue [11]
│       │   │   │   ├── interaction/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useWorldInteraction.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetInteractionHints.vue [11]
│       │   │   │   │       └── WidgetObjectInspection.vue [11]
│       │   │   │   ├── inventory/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useInventory.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetEquipment.vue [11]
│       │   │   │   │       ├── WidgetHotbar.vue [11]
│       │   │   │   │       └── WidgetInventory.vue [11]
│       │   │   │   ├── lobby/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   ├── useLobby.ts [11]
│       │   │   │   │   │   └── useSessionInvitation.ts [11/7]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── WidgetLobby.vue [11]
│       │   │   │   │       ├── WidgetPeerPrivacyNotice.vue [11/7]
│       │   │   │   │       └── WidgetSessionJoin.vue [11]
│       │   │   │   ├── locale/
│       │   │   │   │   └── composables/
│       │   │   │   │       ├── useAppLanguage.ts [11]
│       │   │   │   │       └── useLocale.ts [11]
│       │   │   │   ├── matchSetup/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useMatchSetup.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetMatchSetup.vue [11]
│       │   │   │   ├── pause/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── usePauseMenu.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetPauseMenu.vue [11]
│       │   │   │   └── settings/
│       │   │   │       ├── composables/
│       │   │   │       │   ├── useInputRemapping.ts [11]
│       │   │   │       │   └── useSettings.ts [11]
│       │   │   │       ├── helpers/
│       │   │   │       │   └── applyPreferences.helper.ts [11]
│       │   │   │       └── widgets/
│       │   │   │           ├── WidgetInputRemapping.vue [11]
│       │   │   │           └── WidgetSettingsPanel.vue [11]
│       │   │   ├── layouts/
│       │   │   │   ├── LayoutBase.vue [11]
│       │   │   │   ├── LayoutGame.vue [11]
│       │   │   │   └── LayoutRoot.vue [11]
│       │   │   ├── overlay/
│       │   │   │   ├── dialog/
│       │   │   │   │   ├── composables/
│       │   │   │   │   │   └── useDialog.ts [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetConfirm.vue [11]
│       │   │   │   ├── loader/
│       │   │   │   │   └── widgets/
│       │   │   │   │       └── WidgetLoader.vue [11]
│       │   │   │   └── notifications/
│       │   │   │       └── widgets/
│       │   │   │           └── WidgetNotifications.vue [11]
│       │   │   ├── providers/
│       │   │   │   ├── ProviderDialog.vue [11]
│       │   │   │   ├── ProviderLoaderApp.vue [11]
│       │   │   │   └── ProviderNotifications.vue [11]
│       │   │   ├── router/
│       │   │   │   ├── routes/
│       │   │   │   │   ├── blueprints.ts [11]
│       │   │   │   │   ├── game.ts [11]
│       │   │   │   │   ├── lobby.ts [11]
│       │   │   │   │   ├── menu.ts [11]
│       │   │   │   │   └── settings.ts [11]
│       │   │   │   ├── types/
│       │   │   │   │   └── vue-router.d.ts [11]
│       │   │   │   └── index.ts [11]
│       │   │   ├── setup/
│       │   │   │   ├── interface/
│       │   │   │   │   ├── appearance.setup.ts [11]
│       │   │   │   │   ├── audio.setup.ts [11]
│       │   │   │   │   ├── input.setup.ts [11]
│       │   │   │   │   ├── locale.setup.ts [11]
│       │   │   │   │   ├── menuAssets.setup.ts [11]
│       │   │   │   │   └── preferences.setup.ts [11]
│       │   │   │   ├── match/
│       │   │   │   │   ├── bindMatchReadModels.ts [11]
│       │   │   │   │   ├── bindSessionReadModel.ts [11/7]
│       │   │   │   │   └── match.setup.ts [11]
│       │   │   │   ├── platform/
│       │   │   │   │   └── view.setup.ts [11]
│       │   │   │   ├── appSetup.registry.ts [11]
│       │   │   │   ├── appSetup.types.ts [11]
│       │   │   │   ├── createApplicationOwner.ts [11]
│       │   │   │   ├── disposeApplicationOwner.ts [11]
│       │   │   │   └── showBootstrapError.ts [11]
│       │   │   ├── shared/
│       │   │   │   ├── components/
│       │   │   │   │   ├── atoms/
│       │   │   │   │   │   ├── block/
│       │   │   │   │   │   │   ├── AppBlock.vue [11]
│       │   │   │   │   │   │   ├── AppFlex.vue [11]
│       │   │   │   │   │   │   └── AppGrid.vue [11]
│       │   │   │   │   │   └── layer/
│       │   │   │   │   │       └── AppPosition.vue [11]
│       │   │   │   │   ├── effects/
│       │   │   │   │   │   └── transition/
│       │   │   │   │   │       ├── AppFadeTransition.vue [11]
│       │   │   │   │   │       └── AppScaleTransition.vue [11]
│       │   │   │   │   ├── elements/
│       │   │   │   │   │   ├── card/
│       │   │   │   │   │   │   └── AppCard.vue [11]
│       │   │   │   │   │   ├── media/
│       │   │   │   │   │   │   ├── AppIcon.vue [11]
│       │   │   │   │   │   │   └── AppImage.vue [11]
│       │   │   │   │   │   ├── row/
│       │   │   │   │   │   │   └── AppDistributedRow.vue [11]
│       │   │   │   │   │   └── typography/
│       │   │   │   │   │       ├── AppText.vue [11]
│       │   │   │   │   │       └── AppTitle.vue [11]
│       │   │   │   │   ├── interaction/
│       │   │   │   │   │   ├── overlay/
│       │   │   │   │   │   │   ├── AppAlertDialog.vue [11]
│       │   │   │   │   │   │   ├── AppContextMenu.vue [11]
│       │   │   │   │   │   │   ├── AppModal.vue [11]
│       │   │   │   │   │   │   ├── AppPopover.vue [11]
│       │   │   │   │   │   │   └── AppTooltip.vue [11]
│       │   │   │   │   │   └── slider/
│       │   │   │   │   │       └── AppSlider.vue [11]
│       │   │   │   │   ├── ui/
│       │   │   │   │   │   ├── button/
│       │   │   │   │   │   │   └── AppButton.vue [11]
│       │   │   │   │   │   ├── control/
│       │   │   │   │   │   │   ├── AppCheckbox.vue [11]
│       │   │   │   │   │   │   ├── AppSegmentedControl.vue [11]
│       │   │   │   │   │   │   ├── AppSelect.vue [11]
│       │   │   │   │   │   │   ├── AppSwitch.vue [11]
│       │   │   │   │   │   │   └── AppTabs.vue [11]
│       │   │   │   │   │   ├── info/
│       │   │   │   │   │   │   └── AppInfoRow.vue [11]
│       │   │   │   │   │   ├── input/
│       │   │   │   │   │   │   ├── AppInputNumber.vue [11]
│       │   │   │   │   │   │   ├── AppInputSearch.vue [11]
│       │   │   │   │   │   │   └── AppInputText.vue [11]
│       │   │   │   │   │   ├── loader/
│       │   │   │   │   │   │   └── AppProgress.vue [11]
│       │   │   │   │   │   └── status/
│       │   │   │   │   │       └── AppStatusBlock.vue [11]
│       │   │   │   │   └── widgets/
│       │   │   │   │       ├── list/
│       │   │   │   │       │   └── WidgetList.vue [11]
│       │   │   │   │       ├── picker/
│       │   │   │   │       │   └── WidgetSearchPicker.vue [11]
│       │   │   │   │       ├── steps/
│       │   │   │   │       │   └── WidgetSteps.vue [11]
│       │   │   │   │       └── table/
│       │   │   │   │           └── WidgetDataTable.vue [11]
│       │   │   │   ├── composables/
│       │   │   │   │   ├── audio/
│       │   │   │   │   │   └── useAudio.ts [11]
│       │   │   │   │   ├── dom/
│       │   │   │   │   │   ├── useEventListener.ts [11]
│       │   │   │   │   │   └── useResizeObserver.ts [11]
│       │   │   │   │   ├── input/
│       │   │   │   │   │   ├── useInputLayer.ts [11]
│       │   │   │   │   │   └── useInputTarget.ts [11]
│       │   │   │   │   ├── style/
│       │   │   │   │   │   └── useControlSize.ts [11]
│       │   │   │   │   └── system/
│       │   │   │   │       └── usePrefersReducedMotion.ts [11]
│       │   │   │   ├── locale/
│       │   │   │   │   ├── formatDuration.ts [11]
│       │   │   │   │   ├── formatNumber.ts [11]
│       │   │   │   │   ├── formatTimestamp.ts [11]
│       │   │   │   │   ├── locale.types.ts [11]
│       │   │   │   │   ├── parseLocalizedNumber.ts [11]
│       │   │   │   │   └── resolveLocale.ts [11]
│       │   │   │   ├── styles/
│       │   │   │   │   ├── contracts/
│       │   │   │   │   │   ├── appScale.contract.ts [11]
│       │   │   │   │   │   ├── base.ts [11]
│       │   │   │   │   │   ├── border.contract.ts [11]
│       │   │   │   │   │   ├── color.contract.ts [11]
│       │   │   │   │   │   ├── fontSize.contract.ts [11]
│       │   │   │   │   │   ├── fontWeight.contract.ts [11]
│       │   │   │   │   │   ├── layer.contract.ts [11]
│       │   │   │   │   │   ├── radius.contract.ts [11]
│       │   │   │   │   │   └── space.contract.ts [11]
│       │   │   │   │   ├── core/
│       │   │   │   │   │   ├── base.css [11]
│       │   │   │   │   │   ├── fonts.css [11]
│       │   │   │   │   │   ├── reset.css [11]
│       │   │   │   │   │   └── root.css [11]
│       │   │   │   │   ├── helpers/
│       │   │   │   │   │   └── resolveSurface.helper.ts [11]
│       │   │   │   │   ├── presets/
│       │   │   │   │   │   └── control.preset.ts [11]
│       │   │   │   │   ├── tokens/
│       │   │   │   │   │   ├── borders.css [11]
│       │   │   │   │   │   ├── colors.css [11]
│       │   │   │   │   │   ├── layer.css [11]
│       │   │   │   │   │   ├── motion.css [11]
│       │   │   │   │   │   ├── radius.css [11]
│       │   │   │   │   │   ├── scale.css [11]
│       │   │   │   │   │   ├── spacing.css [11]
│       │   │   │   │   │   └── typography.css [11]
│       │   │   │   │   ├── utilities/
│       │   │   │   │   │   ├── focus-reveal.css [11]
│       │   │   │   │   │   ├── interactive.css [11]
│       │   │   │   │   │   └── selectable.css [11]
│       │   │   │   │   └── index.css [11]
│       │   │   │   └── types/
│       │   │   │       └── props/
│       │   │   │           ├── accessibility.props.ts [11]
│       │   │   │           ├── dimensions.props.ts [11]
│       │   │   │           ├── interaction.props.ts [11]
│       │   │   │           ├── spacing.props.ts [11]
│       │   │   │           └── surface.props.ts [11]
│       │   │   ├── stores/
│       │   │   │   ├── blueprints/
│       │   │   │   │   ├── actions/
│       │   │   │   │   │   └── createBlueprintActions.ts [11]
│       │   │   │   │   ├── persistence/
│       │   │   │   │   │   ├── blueprintDatabase.types.ts [11]
│       │   │   │   │   │   ├── createBlueprintRepository.ts [11]
│       │   │   │   │   │   ├── readBlueprintPage.ts [11]
│       │   │   │   │   │   ├── upgradeBlueprintDatabase.ts [11]
│       │   │   │   │   │   └── writeBlueprintRecord.ts [11]
│       │   │   │   │   ├── blueprints.store.ts [11]
│       │   │   │   │   └── blueprints.types.ts [11]
│       │   │   │   ├── dialog/
│       │   │   │   │   ├── dialog.store.ts [11]
│       │   │   │   │   └── dialog.types.ts [11]
│       │   │   │   ├── gameplay/
│       │   │   │   │   ├── actions/
│       │   │   │   │   │   └── applyGameplayRead.ts [11]
│       │   │   │   │   ├── gameplay.store.ts [11]
│       │   │   │   │   └── gameplay.types.ts [11]
│       │   │   │   ├── loader/
│       │   │   │   │   ├── loader.store.ts [11]
│       │   │   │   │   └── loader.types.ts [11]
│       │   │   │   ├── notifications/
│       │   │   │   │   ├── notifications.store.ts [11]
│       │   │   │   │   └── notifications.types.ts [11]
│       │   │   │   ├── preGame/
│       │   │   │   │   ├── preGame.store.ts [11]
│       │   │   │   │   └── preGame.types.ts [11]
│       │   │   │   ├── session/
│       │   │   │   │   ├── session.store.ts [11]
│       │   │   │   │   └── session.types.ts [11]
│       │   │   │   ├── settings/
│       │   │   │   │   ├── actions/
│       │   │   │   │   │   └── createSettingsActions.ts [11]
│       │   │   │   │   ├── persistence/
│       │   │   │   │   │   ├── createPreferencesRepository.ts [11]
│       │   │   │   │   │   └── createPreferencesSaveQueue.ts [11]
│       │   │   │   │   ├── settings.store.ts [11]
│       │   │   │   │   └── settings.types.ts [11]
│       │   │   │   └── workspace/
│       │   │   │       ├── actions/
│       │   │   │       │   └── createWorkspaceActions.ts [11]
│       │   │   │       ├── workspace.store.ts [11]
│       │   │   │       └── workspace.types.ts [11]
│       │   │   └── view/
│       │   │       ├── blueprints/
│       │   │       │   └── ViewBlueprints.vue [11]
│       │   │       ├── game/
│       │   │       │   └── ViewGame.vue [11]
│       │   │       ├── lobby/
│       │   │       │   └── ViewLobby.vue [11]
│       │   │       ├── menu/
│       │   │       │   └── ViewMenu.vue [11]
│       │   │       └── settings/
│       │   │           └── ViewSettings.vue [11]
│       │   ├── assets/
│       │   │   ├── audio/ # conditional group, no named leaf
│       │   │   ├── fonts/ # conditional group, no named leaf
│       │   │   ├── icons/ # conditional group, no named leaf
│       │   │   ├── images/ # conditional group, no named leaf
│       │   │   ├── locales/
│       │   │   │   ├── en/
│       │   │   │   │   ├── common.json [11]
│       │   │   │   │   └── gameplay.json [11]
│       │   │   │   └── ru/
│       │   │   │       ├── common.json [11]
│       │   │   │       └── gameplay.json [11]
│       │   │   ├── manifest/
│       │   │   │   ├── assetManifest.ts [11]
│       │   │   │   ├── audioAssets.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   ├── modelAssets.ts [11]
│       │   │   │   ├── textureAssets.ts [11]
│       │   │   │   └── uiAssets.ts [11]
│       │   │   ├── models/ # conditional group, no named leaf
│       │   │   └── textures/ # conditional group, no named leaf
│       │   ├── config/
│       │   │   ├── localization/
│       │   │   │   ├── localePolicy.ts [11]
│       │   │   │   └── supportedLocales.const.ts [11]
│       │   │   ├── navigation/
│       │   │   │   ├── navigation.types.ts [11]
│       │   │   │   └── routeNames.const.ts [11]
│       │   │   └── network/
│       │   │       ├── networkLimits.const.ts [11/7]
│       │   │       ├── networkProfile.types.ts [11/7]
│       │   │       └── networkProfiles.const.ts [11/7]
│       │   ├── core/
│       │   │   ├── app/
│       │   │   │   └── setup/
│       │   │   │       └── lifecycle/
│       │   │   │           ├── createSetupScope.ts [11]
│       │   │   │           ├── disposeSetupScope.ts [11]
│       │   │   │           ├── index.ts [11]
│       │   │   │           ├── scheduleSetupTasks.ts [11]
│       │   │   │           ├── setupLifecycle.runner.ts [11]
│       │   │   │           ├── setupLifecycle.state.ts [11]
│       │   │   │           ├── setupLifecycle.type.ts [11]
│       │   │   │           ├── useSetupLifecycle.ts [11]
│       │   │   │           └── validateSetupRegistry.ts [11]
│       │   │   ├── dom/
│       │   │   │   ├── attribute/
│       │   │   │   │   ├── features.ts [11]
│       │   │   │   │   └── index.ts [11]
│       │   │   │   └── property/
│       │   │   │       ├── features.ts [11]
│       │   │   │       └── index.ts [11]
│       │   │   ├── input/
│       │   │   │   ├── actions/
│       │   │   │   │   ├── actionDeltas.ts [11]
│       │   │   │   │   ├── actionState.ts [11]
│       │   │   │   │   └── aggregateBindings.ts [11]
│       │   │   │   ├── contexts/
│       │   │   │   │   ├── bindings.ts [11]
│       │   │   │   │   ├── contexts.ts [11]
│       │   │   │   │   └── sessions.ts [11]
│       │   │   │   ├── dom/
│       │   │   │   │   └── availability.ts [11]
│       │   │   │   ├── events/
│       │   │   │   │   ├── actionBus.ts [11]
│       │   │   │   │   └── eventBus.ts [11]
│       │   │   │   ├── focus/
│       │   │   │   │   ├── attributes.ts [11]
│       │   │   │   │   ├── controller.ts [11]
│       │   │   │   │   ├── elements.ts [11]
│       │   │   │   │   ├── navigation.ts [11]
│       │   │   │   │   └── pointer.ts [11]
│       │   │   │   ├── layers/
│       │   │   │   │   └── layers.ts [11]
│       │   │   │   ├── lifecycle/
│       │   │   │   │   └── resetInput.ts [11]
│       │   │   │   ├── navigation/
│       │   │   │   │   ├── navigation.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── sources/
│       │   │   │   │   ├── keyboard/
│       │   │   │   │   │   └── keyboard.ts [11]
│       │   │   │   │   ├── mouse/
│       │   │   │   │   │   └── lockedMouse.ts [11]
│       │   │   │   │   ├── pointer/
│       │   │   │   │   │   └── pointer.ts [11]
│       │   │   │   │   └── wheel/
│       │   │   │   │       └── wheel.ts [11]
│       │   │   │   ├── targets/
│       │   │   │   │   └── targets.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   ├── input.ts [11]
│       │   │   │   └── type.ts [11]
│       │   │   ├── lib/
│       │   │   │   ├── crypto/
│       │   │   │   │   ├── crypto.types.ts [11/7]
│       │   │   │   │   ├── generateRandomBytes.ts [11/7]
│       │   │   │   │   ├── index.ts [11/7]
│       │   │   │   │   └── sha256.ts [11/7]
│       │   │   │   ├── json/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── json.types.ts [11]
│       │   │   │   │   ├── parseBoundedJson.ts [11]
│       │   │   │   │   ├── preflightJson.ts [11]
│       │   │   │   │   ├── scanJsonTokens.ts [11/7]
│       │   │   │   │   ├── serializeBoundedJson.ts [11]
│       │   │   │   │   └── validateUtf8.ts [11/7]
│       │   │   │   └── ownership/
│       │   │   │       ├── createCapacityLedger.ts [11/7]
│       │   │   │       ├── createOwnerScope.ts [11/7]
│       │   │   │       └── ownerScope.types.ts [11/7]
│       │   │   ├── media/
│       │   │   │   ├── audio/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── cache/
│       │   │   │   │   ├── acquireResource.ts [11]
│       │   │   │   │   ├── createResourceCache.ts [11]
│       │   │   │   │   ├── evictIdleResources.ts [11]
│       │   │   │   │   ├── releaseResource.ts [11]
│       │   │   │   │   ├── resolveResourceKey.ts [11]
│       │   │   │   │   └── resourceCache.types.ts [11]
│       │   │   │   ├── icons/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── lifecycle/
│       │   │   │   │   └── disposeMedia.ts [11]
│       │   │   │   ├── loading/
│       │   │   │   │   ├── createLoadQueue.ts [11]
│       │   │   │   │   ├── loadResource.ts [11]
│       │   │   │   │   ├── loadResourceGroup.ts [11]
│       │   │   │   │   └── resourceLoader.types.ts [11]
│       │   │   │   ├── models/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── registry/
│       │   │   │   │   ├── createResourceRegistry.ts [11]
│       │   │   │   │   └── validateResourceManifest.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   └── type.ts [11]
│       │   │   ├── platform/
│       │   │   │   ├── adapter/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── resolver.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── runtime/
│       │   │   │   │   ├── index.ts [11]
│       │   │   │   │   ├── runtime.ts [11]
│       │   │   │   │   └── type.ts [11]
│       │   │   │   ├── tool/
│       │   │   │   │   ├── audio/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── web.adapter.ts [11]
│       │   │   │   │   │   ├── engines/
│       │   │   │   │   │   │   └── web-audio.engine.ts [11]
│       │   │   │   │   │   ├── helpers/
│       │   │   │   │   │   │   └── audio.helper.ts [11]
│       │   │   │   │   │   ├── mixer/
│       │   │   │   │   │   │   └── createAudioMixer.ts [11]
│       │   │   │   │   │   ├── spatial/
│       │   │   │   │   │   │   └── updateAudioPose.ts [11]
│       │   │   │   │   │   ├── voices/
│       │   │   │   │   │   │   ├── createAudioVoice.ts [11]
│       │   │   │   │   │   │   ├── disposeAudioVoice.ts [11]
│       │   │   │   │   │   │   ├── voice.types.ts [11]
│       │   │   │   │   │   │   └── voiceRegistry.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── filesystem/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── web.adapter.ts [11]
│       │   │   │   │   │   ├── helpers/
│       │   │   │   │   │   │   └── download.helper.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── input/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── browser.adapter.ts [11]
│       │   │   │   │   │   ├── helpers/
│       │   │   │   │   │   │   └── pointerLock.helper.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── scheduler/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── browser.adapter.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── storage/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── web.adapter.ts [11]
│       │   │   │   │   │   ├── helpers/
│       │   │   │   │   │   │   └── browser-storage.helper.ts [11]
│       │   │   │   │   │   ├── indexedDb/
│       │   │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   │   ├── observeDatabaseLifecycle.ts [11]
│       │   │   │   │   │   │   ├── openDatabase.ts [11]
│       │   │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── system/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   └── browser.adapter.ts [11]
│       │   │   │   │   │   ├── index.ts [11]
│       │   │   │   │   │   ├── observePlatformLifecycle.ts [11/7]
│       │   │   │   │   │   ├── platformLifecycle.types.ts [11/7]
│       │   │   │   │   │   ├── tool.ts [11]
│       │   │   │   │   │   └── type.ts [11]
│       │   │   │   │   ├── transport/
│       │   │   │   │   │   ├── adapters/
│       │   │   │   │   │   │   ├── observeNativeTransport.ts [11/7]
│       │   │   │   │   │   │   ├── trystero.types.ts [11/7]
│       │   │   │   │   │   │   └── web.adapter.ts [11/7]
│       │   │   │   │   │   ├── diagnostics/
│       │   │   │   │   │   │   ├── getTransportMetrics.ts [11/7]
│       │   │   │   │   │   │   └── transportDiagnostic.types.ts [11/7]
│       │   │   │   │   │   ├── lifecycle/
│       │   │   │   │   │   │   ├── closeTransportGroup.ts [11/7]
│       │   │   │   │   │   │   ├── createTransportCustody.ts [11/7]
│       │   │   │   │   │   │   ├── observeTransportHealth.ts [11/7]
│       │   │   │   │   │   │   └── transportLifecycle.types.ts [11/7]
│       │   │   │   │   │   ├── local/
│       │   │   │   │   │   │   ├── createLocalTransportPair.ts [11/7]
│       │   │   │   │   │   │   ├── localEndpoint.ts [11/7]
│       │   │   │   │   │   │   └── localPairOwner.ts [11/7]
│       │   │   │   │   │   ├── queues/
│       │   │   │   │   │   │   ├── createByteQueue.ts [11/7]
│       │   │   │   │   │   │   ├── createSendTicket.ts [11/7]
│       │   │   │   │   │   │   ├── drainOwnedBytes.ts [11/7]
│       │   │   │   │   │   │   ├── reserveTransportCapacity.ts [11/7]
│       │   │   │   │   │   │   └── settleSendTicket.ts [11/7]
│       │   │   │   │   │   ├── remote/
│       │   │   │   │   │   │   ├── observeEndpointIdentity.ts [11/7]
│       │   │   │   │   │   │   ├── openRemoteTransportGroup.ts [11/7]
│       │   │   │   │   │   │   ├── remoteEndpoint.ts [11/7]
│       │   │   │   │   │   │   ├── remoteGroupOwner.ts [11/7]
│       │   │   │   │   │   │   └── remoteProfile.types.ts [11/7]
│       │   │   │   │   │   ├── index.ts [11/7]
│       │   │   │   │   │   ├── tool.ts [11/7]
│       │   │   │   │   │   ├── transportLimits.types.ts [11/7]
│       │   │   │   │   │   └── type.ts [11/7]
│       │   │   │   │   └── view/
│       │   │   │   │       ├── adapters/
│       │   │   │   │       │   └── browser.adapter.ts [11]
│       │   │   │   │       ├── index.ts [11]
│       │   │   │   │       ├── tool.ts [11]
│       │   │   │   │       └── type.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   └── type.ts [11]
│       │   │   ├── renderer/
│       │   │   │   ├── backend/
│       │   │   │   │   ├── createWebGLBackend.ts [11]
│       │   │   │   │   └── resolveGraphicsCapabilities.ts [11]
│       │   │   │   ├── camera/
│       │   │   │   │   └── createRenderCamera.ts [11]
│       │   │   │   ├── diagnostics/
│       │   │   │   │   └── getRenderMetrics.ts [11]
│       │   │   │   ├── instancing/
│       │   │   │   │   ├── createInstanceBatch.ts [11]
│       │   │   │   │   ├── instanceBatch.types.ts [11]
│       │   │   │   │   └── updateInstanceBatch.ts [11]
│       │   │   │   ├── objects/
│       │   │   │   │   ├── createRenderObject.ts [11]
│       │   │   │   │   ├── disposeRenderObject.ts [11]
│       │   │   │   │   ├── renderObject.types.ts [11]
│       │   │   │   │   └── renderObjectRegistry.ts [11]
│       │   │   │   ├── picking/
│       │   │   │   │   └── raycastRenderObjects.ts [11]
│       │   │   │   ├── resources/
│       │   │   │   │   ├── disposeRenderResource.ts [11]
│       │   │   │   │   ├── loadModelResource.ts [11]
│       │   │   │   │   ├── loadTextureResource.ts [11]
│       │   │   │   │   └── renderResource.types.ts [11]
│       │   │   │   ├── scene/
│       │   │   │   │   └── createRenderScene.ts [11]
│       │   │   │   ├── viewport/
│       │   │   │   │   ├── observeContextLifecycle.ts [11]
│       │   │   │   │   └── resizeRenderer.ts [11]
│       │   │   │   ├── index.ts [11]
│       │   │   │   ├── renderer.ts [11]
│       │   │   │   └── type.ts [11]
│       │   │   └── types/
│       │   │       └── status/
│       │   │           └── index.ts [11]
│       │   ├── match/
│       │   │   ├── authority/
│       │   │   │   ├── commands/
│       │   │   │   │   ├── admitCommand.ts [11/7]
│       │   │   │   │   ├── captureCommandResults.ts [11/7]
│       │   │   │   │   ├── commandLedger.types.ts [11/7]
│       │   │   │   │   ├── createCommandLedger.ts [11/7]
│       │   │   │   │   ├── handleCommandMessage.ts [11/7]
│       │   │   │   │   └── scheduleCommandBatch.ts [11/7]
│       │   │   │   ├── input/
│       │   │   │   │   ├── createInputLeaseController.ts [11/7]
│       │   │   │   │   ├── evaluateInputSafety.ts [11/7]
│       │   │   │   │   ├── handleHeldInput.ts [11/7]
│       │   │   │   │   └── inputLease.types.ts [11/7]
│       │   │   │   ├── authority.types.ts [11/7]
│       │   │   │   ├── createHostRuntime.ts [11/7]
│       │   │   │   ├── disposeHostRuntime.ts [11/7]
│       │   │   │   └── runAuthorityPump.ts [11/7]
│       │   │   ├── clock/
│       │   │   │   ├── clock.types.ts [11/7]
│       │   │   │   ├── createClockEstimator.ts [11/7]
│       │   │   │   ├── createTickMapping.ts [11/7]
│       │   │   │   └── handleTimeMessage.ts [11/7]
│       │   │   ├── contracts/
│       │   │   │   ├── identity.types.ts [11/7]
│       │   │   │   ├── matchPort.types.ts [11/7]
│       │   │   │   ├── operationRef.types.ts [11/7]
│       │   │   │   └── protocolContext.types.ts [11/7]
│       │   │   ├── diagnostics/
│       │   │   │   ├── createDiagnosticRing.ts [11/7]
│       │   │   │   ├── createNetworkMetrics.ts [11/7]
│       │   │   │   ├── getMatchMetrics.ts [11]
│       │   │   │   ├── matchDiagnostic.types.ts [11]
│       │   │   │   └── projectConnectionDiagnostics.ts [11/7]
│       │   │   ├── events/
│       │   │   │   ├── createMatchSubscriptions.ts [11]
│       │   │   │   └── matchEvent.types.ts [11]
│       │   │   ├── input/
│       │   │   │   ├── createMatchInputBridge.ts [11]
│       │   │   │   ├── flushPendingIntents.ts [11]
│       │   │   │   ├── mapSemanticIntent.ts [11]
│       │   │   │   ├── matchIntent.types.ts [11]
│       │   │   │   └── neutralizeMatchInput.ts [11]
│       │   │   ├── lifecycle/
│       │   │   │   ├── disposeMatch.ts [11]
│       │   │   │   ├── endSharedRun.ts [11/7]
│       │   │   │   ├── interruptSharedRun.ts [11/7]
│       │   │   │   ├── matchLifecycle.types.ts [11]
│       │   │   │   ├── observeMatchLifecycle.ts [11/7]
│       │   │   │   ├── pauseMatch.ts [11]
│       │   │   │   ├── prepareMatchResources.ts [11]
│       │   │   │   ├── replaceMatchState.ts [11]
│       │   │   │   ├── restartMatch.ts [11]
│       │   │   │   ├── resumeMatch.ts [11]
│       │   │   │   └── startSoloMatch.ts [11]
│       │   │   ├── player/
│       │   │   │   ├── commands/
│       │   │   │   │   ├── createPendingCommandLedger.ts [11/7]
│       │   │   │   │   ├── handleCommandResult.ts [11/7]
│       │   │   │   │   ├── handleInputStatus.ts [11/7]
│       │   │   │   │   └── submitPlayerIntent.ts [11/7]
│       │   │   │   ├── createPlayerMatch.ts [11/7]
│       │   │   │   ├── disposePlayerMatch.ts [11/7]
│       │   │   │   ├── player.types.ts [11/7]
│       │   │   │   └── runPlayerPump.ts [11/7]
│       │   │   ├── presentation/
│       │   │   │   ├── bindMatchPresentation.ts [11]
│       │   │   │   ├── presentationBinding.types.ts [11]
│       │   │   │   └── updateMatchPresentation.ts [11]
│       │   │   ├── protocol/
│       │   │   │   ├── codec/
│       │   │   │   │   ├── decodeFrame.ts [11/7]
│       │   │   │   │   ├── decodeFrameHeader.ts [11/7]
│       │   │   │   │   ├── decodeTransferChunk.ts [11/7]
│       │   │   │   │   ├── encodeFrame.ts [11/7]
│       │   │   │   │   ├── encodeTransferChunk.ts [11/7]
│       │   │   │   │   └── frame.types.ts [11/7]
│       │   │   │   ├── contracts/
│       │   │   │   │   ├── admission.types.ts [11/7]
│       │   │   │   │   ├── command.types.ts [11/7]
│       │   │   │   │   ├── commandResult.types.ts [11/7]
│       │   │   │   │   ├── event.types.ts [11/7]
│       │   │   │   │   ├── lifecycle.types.ts [11/7]
│       │   │   │   │   ├── lobby.types.ts [11/7]
│       │   │   │   │   ├── message.types.ts [11/7]
│       │   │   │   │   ├── recovery.types.ts [11/7]
│       │   │   │   │   ├── startup.types.ts [11/7]
│       │   │   │   │   ├── state.types.ts [11/7]
│       │   │   │   │   ├── time.types.ts [11/7]
│       │   │   │   │   └── transfer.types.ts [11/7]
│       │   │   │   ├── queues/
│       │   │   │   │   ├── createProtocolQueue.ts [11/7]
│       │   │   │   │   ├── createRateLimiter.ts [11/7]
│       │   │   │   │   ├── drainProtocolIngress.ts [11/7]
│       │   │   │   │   ├── drainProtocolOutbound.ts [11/7]
│       │   │   │   │   ├── protocolQueue.types.ts [11/7]
│       │   │   │   │   ├── selectEligibleOffer.ts [11/7]
│       │   │   │   │   └── updateBackpressure.ts [11/7]
│       │   │   │   ├── registry/
│       │   │   │   │   ├── createEnabledRegistry.ts [11/7]
│       │   │   │   │   ├── createProtocolManifest.ts [11/7]
│       │   │   │   │   ├── messageDescriptor.types.ts [11/7]
│       │   │   │   │   ├── messageIds.const.ts [11/7]
│       │   │   │   │   ├── messageRegistry.ts [11/7]
│       │   │   │   │   └── validateRegistry.ts [11/7]
│       │   │   │   ├── routing/
│       │   │   │   │   ├── binding.types.ts [11/7]
│       │   │   │   │   ├── createBindingTable.ts [11/7]
│       │   │   │   │   ├── createProtocolDispatcher.ts [11/7]
│       │   │   │   │   ├── createWireSequence.ts [11/7]
│       │   │   │   │   └── resolveObservedOrigin.ts [11/7]
│       │   │   │   ├── schemas/
│       │   │   │   │   ├── admission.schema.ts [11/7]
│       │   │   │   │   ├── command.schema.ts [11/7]
│       │   │   │   │   ├── commandResult.schema.ts [11/7]
│       │   │   │   │   ├── context.schema.ts [11/7]
│       │   │   │   │   ├── event.schema.ts [11/7]
│       │   │   │   │   ├── lifecycle.schema.ts [11/7]
│       │   │   │   │   ├── lobby.schema.ts [11/7]
│       │   │   │   │   ├── primitives.schema.ts [11/7]
│       │   │   │   │   ├── recovery.schema.ts [11/7]
│       │   │   │   │   ├── startup.schema.ts [11/7]
│       │   │   │   │   ├── state.schema.ts [11/7]
│       │   │   │   │   ├── time.schema.ts [11/7]
│       │   │   │   │   └── transfer.schema.ts [11/7]
│       │   │   │   ├── validation/
│       │   │   │   │   ├── protocolFault.types.ts [11/7]
│       │   │   │   │   ├── validateMessageContext.ts [11/7]
│       │   │   │   │   └── validateProtocolMessage.ts [11/7]
│       │   │   │   ├── createProtocolRuntime.ts [11/7]
│       │   │   │   └── protocol.types.ts [11/7]
│       │   │   ├── readModels/
│       │   │   │   ├── captureScopedSample.ts [11]
│       │   │   │   ├── matchReadModel.types.ts [11]
│       │   │   │   └── projectMatchReadModel.ts [11]
│       │   │   ├── runner/
│       │   │   │   ├── accumulator.ts [11]
│       │   │   │   ├── runMatchFrame.ts [11]
│       │   │   │   ├── runner.types.ts [11]
│       │   │   │   └── simulationRunner.ts [11]
│       │   │   ├── session/
│       │   │   │   ├── admission/
│       │   │   │   │   ├── admission.types.ts [11/7]
│       │   │   │   │   ├── createAdmissionController.ts [11/7]
│       │   │   │   │   └── handleAdmissionMessage.ts [11/7]
│       │   │   │   ├── compatibility/
│       │   │   │   │   ├── compareCompatibility.ts [11/7]
│       │   │   │   │   ├── compatibility.types.ts [11/7]
│       │   │   │   │   ├── createAgreementRef.ts [11/7]
│       │   │   │   │   └── createCompatibilityDescriptor.ts [11/7]
│       │   │   │   ├── invitation/
│       │   │   │   │   ├── consumeInvitationFragment.ts [11/7]
│       │   │   │   │   ├── createInvitation.ts [11/7]
│       │   │   │   │   ├── invitation.types.ts [11/7]
│       │   │   │   │   └── parseInvitation.ts [11/7]
│       │   │   │   ├── lobby/
│       │   │   │   │   ├── createLobbyController.ts [11/7]
│       │   │   │   │   ├── handleLobbyMessage.ts [11/7]
│       │   │   │   │   └── lobby.types.ts [11/7]
│       │   │   │   ├── recovery/
│       │   │   │   │   ├── createRecoveryController.ts [11/7]
│       │   │   │   │   ├── handleRecoveryMessage.ts [11/7]
│       │   │   │   │   ├── recovery.types.ts [11/7]
│       │   │   │   │   └── rotateResumeProof.ts [11/7]
│       │   │   │   ├── startup/
│       │   │   │   │   ├── createStartupController.ts [11/7]
│       │   │   │   │   ├── handleStartupMessage.ts [11/7]
│       │   │   │   │   └── startup.types.ts [11/7]
│       │   │   │   ├── closeSharedSession.ts [11/7]
│       │   │   │   ├── createSessionController.ts [11]
│       │   │   │   ├── createSharedSession.ts [11/7]
│       │   │   │   ├── handleLifecycleMessage.ts [11/7]
│       │   │   │   ├── joinSharedSession.ts [11/7]
│       │   │   │   ├── resolveSessionCapabilities.ts [11]
│       │   │   │   ├── session.types.ts [11]
│       │   │   │   ├── sessionLifecycle.ts [11]
│       │   │   │   └── validateSessionPreparation.ts [11]
│       │   │   ├── sync/
│       │   │   │   ├── authority/
│       │   │   │   │   ├── captureParticipantPublication.ts [11/7]
│       │   │   │   │   ├── createStatePublisher.ts [11/7]
│       │   │   │   │   ├── handleStateObserved.ts [11/7]
│       │   │   │   │   ├── handleStateResyncRequest.ts [11/7]
│       │   │   │   │   └── selectStatePublication.ts [11/7]
│       │   │   │   ├── delta/
│       │   │   │   │   ├── createBaselineStore.ts [11/7]
│       │   │   │   │   ├── createDeltaPublication.ts [11/7]
│       │   │   │   │   ├── delta.types.ts [11/7]
│       │   │   │   │   └── reconstructDeltaPublication.ts [11/7]
│       │   │   │   ├── events/
│       │   │   │   │   ├── createScopedEventPublisher.ts [11/7]
│       │   │   │   │   ├── createScopedEventReceiver.ts [11/7]
│       │   │   │   │   └── scopedEvent.types.ts [11/7]
│       │   │   │   ├── full/
│       │   │   │   │   ├── createFullPublication.ts [11/7]
│       │   │   │   │   ├── fullPublication.types.ts [11/7]
│       │   │   │   │   └── validateFullPublication.ts [11/7]
│       │   │   │   ├── player/
│       │   │   │   │   ├── applyScopedPublication.ts [11/7]
│       │   │   │   │   ├── createResyncController.ts [11/7]
│       │   │   │   │   ├── createStateReceiver.ts [11/7]
│       │   │   │   │   └── handleStatePublication.ts [11/7]
│       │   │   │   ├── stateIdentity.types.ts [11/7]
│       │   │   │   ├── sync.types.ts [11/7]
│       │   │   │   └── validatePublicationIdentity.ts [11/7]
│       │   │   ├── transfer/
│       │   │   │   ├── createTransferController.ts [11/7]
│       │   │   │   ├── handleTransferMessage.ts [11/7]
│       │   │   │   ├── receiveTransferChunk.ts [11/7]
│       │   │   │   ├── transfer.types.ts [11/7]
│       │   │   │   ├── validateTransferManifest.ts [11/7]
│       │   │   │   └── verifyTransferContent.ts [11/7]
│       │   │   ├── createMatchCoordinator.ts [11]
│       │   │   ├── index.ts [11]
│       │   │   └── match.types.ts [11]
│       │   ├── presentation/
│       │   │   ├── animation/
│       │   │   │   ├── characterAnimation.ts [11]
│       │   │   │   └── mechanismAnimation.ts [11]
│       │   │   ├── audio/
│       │   │   │   ├── applyAudioEvents.ts [11]
│       │   │   │   ├── audioPresentation.types.ts [11]
│       │   │   │   ├── createAudioPresentation.ts [11]
│       │   │   │   ├── reconcileAudioEmitters.ts [11]
│       │   │   │   ├── resolveListenerPose.ts [11]
│       │   │   │   ├── resolveSoundDefinition.ts [11]
│       │   │   │   └── selectAudibleEmitters.ts [11]
│       │   │   ├── camera/
│       │   │   │   ├── modes/
│       │   │   │   │   ├── firstPerson.ts [11]
│       │   │   │   │   ├── freeBuild.ts [11]
│       │   │   │   │   ├── machine.ts [11]
│       │   │   │   │   └── thirdPerson.ts [11]
│       │   │   │   ├── camera.types.ts [11]
│       │   │   │   ├── cameraController.ts [11]
│       │   │   │   ├── resolveCameraFrame.ts [11]
│       │   │   │   └── resolveCameraObstruction.ts [11]
│       │   │   ├── effects/
│       │   │   │   ├── applyVisualEvents.ts [11]
│       │   │   │   ├── effect.types.ts [11]
│       │   │   │   ├── effectRegistry.ts [11]
│       │   │   │   └── reconcilePersistentEffects.ts [11]
│       │   │   ├── environment/
│       │   │   │   ├── applyLightingPreset.ts [11]
│       │   │   │   └── createEnvironmentVisuals.ts [11]
│       │   │   ├── interpolation/
│       │   │   │   ├── interpolatePose.ts [11]
│       │   │   │   ├── interpolation.types.ts [11]
│       │   │   │   ├── poseBuffer.ts [11]
│       │   │   │   ├── resolveInterpolationContinuity.ts [11/7]
│       │   │   │   └── sampleVisualFrame.ts [11/7]
│       │   │   ├── overlays/
│       │   │   │   ├── connectionOverlay.ts [11]
│       │   │   │   ├── constructionPreview.ts [11]
│       │   │   │   └── selectionOverlay.ts [11]
│       │   │   ├── quality/
│       │   │   │   ├── applyGraphicsQuality.ts [11]
│       │   │   │   └── quality.types.ts [11]
│       │   │   ├── selection/
│       │   │   │   ├── resolveVisualHit.ts [11]
│       │   │   │   └── selection.types.ts [11]
│       │   │   ├── world/
│       │   │   │   ├── createEntityVisual.ts [11]
│       │   │   │   ├── disposeEntityVisual.ts [11]
│       │   │   │   ├── reconcileWorldVisuals.ts [11]
│       │   │   │   ├── resolveVisualDefinition.ts [11]
│       │   │   │   ├── visualEntity.types.ts [11]
│       │   │   │   └── visualEntityRegistry.ts [11]
│       │   │   ├── createPresentation.ts [11]
│       │   │   ├── index.ts [11]
│       │   │   └── presentation.types.ts [11]
│       │   ├── App.vue [11]
│       │   └── main.ts [11]
│       ├── tests/
│       │   ├── app/
│       │   │   ├── components.test.ts [11]
│       │   │   ├── domainMappings.test.ts [11]
│       │   │   └── stores.test.ts [11]
│       │   ├── core/
│       │   │   ├── input.test.ts [11]
│       │   │   ├── resourceLifecycle.test.ts [11]
│       │   │   ├── setupLifecycle.test.ts [11]
│       │   │   └── storageCodec.test.ts [11]
│       │   └── match/
│       │       ├── runner.test.ts [11]
│       │       └── sessionLifecycle.test.ts [11]
│       ├── AGENTS.md [10]
│       ├── index.html [9]
│       ├── tsconfig.app.json [9]
│       ├── tsconfig.test.json [9/11]
│       └── vite.config.ts [9]
├── docs/
│   ├── apps/
│   │   └── client/
│   │       ├── architecture/
│   │       │   ├── sections/
│   │       │   │   ├── app-flow.md [10]
│   │       │   │   ├── app-lifecycle.md [10]
│   │       │   │   ├── core-flow.md [10]
│   │       │   │   ├── input-flow.md [10]
│   │       │   │   ├── match-flow.md [10]
│   │       │   │   ├── presentation-flow.md [10]
│   │       │   │   └── storage-flow.md [10]
│   │       │   └── index.md [10]
│   │       ├── code/
│   │       │   ├── rules/
│   │       │   │   ├── codeStyle.md [10]
│   │       │   │   ├── componentProps.md [10]
│   │       │   │   └── cssStyle.md [10]
│   │       │   └── index.md [10]
│   │       ├── interface/
│   │       │   ├── sections/
│   │       │   │   ├── accessibility.md [10]
│   │       │   │   ├── design-system.md [10]
│   │       │   │   └── localization.md [10]
│   │       │   └── index.md [10]
│   │       └── projectSetup/
│   │           ├── sections/
│   │           │   └── verification.md [10]
│   │           └── index.md [10]
│   ├── engine/
│   │   ├── sections/
│   │   │   ├── ecs.md [10]
│   │   │   ├── engine-flow.md [10]
│   │   │   ├── mathematics.md [10]
│   │   │   ├── physics.md [10]
│   │   │   ├── time.md [10]
│   │   │   └── verification.md [10]
│   │   └── index.md [10]
│   ├── game/
│   │   ├── sections/
│   │   │   ├── blueprints.md [10]
│   │   │   ├── construction.md [10]
│   │   │   ├── damage-and-anomalies.md [10]
│   │   │   ├── game-flow.md [10]
│   │   │   ├── gameplay.md [10]
│   │   │   ├── machines-and-energy.md [10]
│   │   │   ├── modes-and-resources.md [10]
│   │   │   ├── participant-state.md [10]
│   │   │   ├── participants-and-commands.md [10]
│   │   │   ├── signals-and-automation.md [10]
│   │   │   ├── state-and-history.md [10]
│   │   │   ├── verification.md [10]
│   │   │   └── world-and-definitions.md [10]
│   │   └── index.md [10]
│   ├── project/
│   │   ├── agents/
│   │   │   ├── rules/
│   │   │   │   ├── agentRule.md [10]
│   │   │   │   └── skillRule.md [10]
│   │   │   └── index.md [10]
│   │   ├── architecture/
│   │   │   ├── sections/
│   │   │   │   ├── contracts-and-ownership.md [10]
│   │   │   │   ├── module-boundaries.md [10]
│   │   │   │   └── project-structure.md [10]
│   │   │   └── index.md [10]
│   │   ├── code/
│   │   │   ├── rules/
│   │   │   │   ├── codeFormatting.md [10]
│   │   │   │   ├── codeStyle.md [10]
│   │   │   │   └── codeVerification.md [10]
│   │   │   └── index.md [10]
│   │   └── workflow/
│   │       ├── rules/
│   │       │   ├── changeRule.md [10]
│   │       │   └── docsRule.md [10]
│   │       └── index.md [10]
│   └── stages/
│       ├── 02-game-design/
│       │   ├── 01-world-and-setting.md [existing]
│       │   ├── 02-character.md [existing]
│       │   ├── 03-world-interaction.md [existing]
│       │   ├── 04-construction-system.md [existing]
│       │   ├── 05-components-and-materials.md [existing]
│       │   ├── 06-physics-system.md [existing]
│       │   ├── 07-machines-and-transport.md [existing]
│       │   ├── 08-energy-system.md [existing]
│       │   ├── 09-logic-and-automation.md [existing]
│       │   ├── 10-combat-system.md [existing]
│       │   ├── 11-damage-and-destruction.md [existing]
│       │   ├── 12-anomalies.md [existing]
│       │   ├── 13-environment.md [existing]
│       │   ├── 14-game-modes.md [existing]
│       │   ├── 15-resources-and-progression.md [existing]
│       │   ├── 16-blueprints.md [existing]
│       │   ├── 17-mvp.md [existing]
│       │   ├── 18-final-game-name.md [existing]
│       │   └── 19-gdd-review.md [existing]
│       ├── 03-art-direction/
│       │   ├── 00-art-direction-plan.md [existing]
│       │   ├── 01-visual-style.md [existing]
│       │   ├── 02-visual-identity.md [existing]
│       │   ├── 03-color-palette.md [existing]
│       │   ├── 04-shape-language.md [existing]
│       │   ├── 05-character-design.md [existing]
│       │   ├── 06-component-design.md [existing]
│       │   ├── 07-machine-design.md [existing]
│       │   ├── 08-environment-design.md [existing]
│       │   ├── 09-materials-and-textures.md [existing]
│       │   ├── 10-lighting.md [existing]
│       │   ├── 11-visual-effects.md [existing]
│       │   ├── 12-damage-and-destruction-visuals.md [existing]
│       │   ├── 13-anomaly-visuals.md [existing]
│       │   ├── 14-animation-direction.md [existing]
│       │   ├── 15-logo-and-branding.md [existing]
│       │   └── 16-art-direction-review.md [existing]
│       ├── 04-ui-ux/
│       │   ├── 00-ui-ux-plan.md [existing]
│       │   ├── 01-ux-principles.md [existing]
│       │   ├── 02-user-flows.md [existing]
│       │   ├── 03-main-menu.md [existing]
│       │   ├── 04-session-and-lobby.md [existing]
│       │   ├── 05-input-and-camera.md [existing]
│       │   ├── 06-gameplay-hud.md [existing]
│       │   ├── 07-world-interaction.md [existing]
│       │   ├── 08-build-interface.md [existing]
│       │   ├── 09-component-catalog.md [existing]
│       │   ├── 10-inventory-and-equipment.md [existing]
│       │   ├── 11-configuration-and-diagnostics.md [existing]
│       │   ├── 12-blueprint-interface.md [existing]
│       │   ├── 13-game-mode-interfaces.md [existing]
│       │   ├── 14-settings-and-pause.md [existing]
│       │   ├── 15-feedback-and-system-states.md [existing]
│       │   ├── 16-ui-design-system.md [existing]
│       │   ├── 17-accessibility-and-localization.md [existing]
│       │   └── 18-ui-ux-review.md [existing]
│       ├── 05-tech-stack/
│       │   ├── 00-tech-stack-plan.md [existing]
│       │   ├── 01-technical-requirements.md [existing]
│       │   ├── 02-target-platform.md [existing]
│       │   ├── 03-programming-language.md [existing]
│       │   ├── 04-game-engine-strategy.md [existing]
│       │   ├── 05-rendering-engine.md [existing]
│       │   ├── 06-physics-engine.md [existing]
│       │   ├── 07-ecs-and-game-core-libraries.md [existing]
│       │   ├── 08-mathematics.md [existing]
│       │   ├── 09-simulation-technologies.md [existing]
│       │   ├── 10-frontend-framework.md [existing]
│       │   ├── 11-ui-and-styling.md [existing]
│       │   ├── 12-state-management.md [existing]
│       │   ├── 13-input-technologies.md [existing]
│       │   ├── 14-audio-technologies.md [existing]
│       │   ├── 15-assets-and-resource-pipeline.md [existing]
│       │   ├── 16-storage-and-serialization.md [existing]
│       │   ├── 17-networking-technologies.md [existing]
│       │   ├── 18-localization-and-accessibility.md [existing]
│       │   ├── 19-development-toolchain.md [existing]
│       │   ├── 20-testing-and-diagnostics.md [existing]
│       │   ├── 21-performance-and-deployment.md [existing]
│       │   └── 22-tech-stack-review.md [existing]
│       ├── 06-architecture/
│       │   ├── 00-architecture-plan.md [existing]
│       │   ├── 01-architecture-principles.md [existing]
│       │   ├── 02-repository-and-package-architecture.md [existing]
│       │   ├── 03-module-and-dependency-architecture.md [existing]
│       │   ├── 04-contracts-and-ownership.md [existing]
│       │   ├── 05-engine-core.md [existing]
│       │   ├── 06-mathematics-and-geometry.md [existing]
│       │   ├── 07-ecs-architecture.md [existing]
│       │   ├── 08-physics-architecture.md [existing]
│       │   ├── 09-time-and-simulation-infrastructure.md [existing]
│       │   ├── 10-game-core-and-public-api.md [existing]
│       │   ├── 11-game-world-and-entities.md [existing]
│       │   ├── 12-game-definitions-and-catalog.md [existing]
│       │   ├── 13-participants-commands-and-events.md [existing]
│       │   ├── 14-game-systems-and-execution.md [existing]
│       │   ├── 15-character-and-world-interaction.md [existing]
│       │   ├── 16-construction-architecture.md [existing]
│       │   ├── 17-structural-graph-and-assemblies.md [existing]
│       │   ├── 18-machines-and-mechanical-systems.md [existing]
│       │   ├── 19-energy-architecture.md [existing]
│       │   ├── 20-signals-and-automation.md [existing]
│       │   ├── 21-combat-damage-and-destruction.md [existing]
│       │   ├── 22-anomalies-and-field-systems.md [existing]
│       │   ├── 23-environment-modes-and-resources.md [existing]
│       │   ├── 24-blueprint-architecture.md [existing]
│       │   ├── 25-game-state-and-snapshots.md [existing]
│       │   ├── 26-state-history-and-recovery.md [existing]
│       │   ├── 27-participant-state-and-external-projections.md [existing]
│       │   ├── 28-client-core-and-platform.md [existing]
│       │   ├── 29-input-and-action-architecture.md [existing]
│       │   ├── 30-renderer-and-presentation.md [existing]
│       │   ├── 31-assets-resources-and-audio.md [existing]
│       │   ├── 32-storage-and-serialization.md [existing]
│       │   ├── 33-match-and-session-architecture.md [existing]
│       │   ├── 34-application-layers-and-domain.md [existing]
│       │   ├── 35-features-and-application-stores.md [existing]
│       │   ├── 36-shared-ui-and-design-system.md [existing]
│       │   ├── 37-application-lifecycle-and-setup.md [existing]
│       │   ├── 38-code-style-and-module-organization.md [existing]
│       │   ├── 39-testing-diagnostics-and-verification.md [existing]
│       │   ├── 40-documentation-and-ai-architecture.md [existing]
│       │   ├── 41-complete-project-structure.md [existing]
│       │   └── 42-architecture-review.md [existing]
│       ├── 07-networking/
│       │   ├── 00-networking-plan.md [existing]
│       │   ├── 01-networking-requirements.md [existing]
│       │   ├── 02-networking-architecture-principles.md [existing]
│       │   ├── 03-network-authority.md [existing]
│       │   ├── 04-trust-model-and-network-topology.md [existing]
│       │   ├── 05-network-execution-architecture.md [existing]
│       │   ├── 06-transport-abstraction.md [existing]
│       │   ├── 07-webrtc-architecture.md [existing]
│       │   ├── 08-trystero-integration.md [existing]
│       │   ├── 09-signaling-and-peer-discovery.md [existing]
│       │   ├── 10-ice-stun-and-turn.md [existing]
│       │   ├── 11-connection-lifecycle.md [existing]
│       │   ├── 12-transport-delivery-and-backpressure.md [existing]
│       │   ├── 13-network-identity.md [existing]
│       │   ├── 14-room-and-invitation-architecture.md [existing]
│       │   ├── 15-admission-and-handshake.md [existing]
│       │   ├── 16-compatibility-architecture.md [existing]
│       │   ├── 17-lobby-architecture.md [existing]
│       │   ├── 18-session-start-and-lifecycle.md [existing]
│       │   ├── 19-protocol-architecture.md [existing]
│       │   ├── 20-message-contracts-and-registry.md [existing]
│       │   ├── 21-serialization-and-runtime-validation.md [existing]
│       │   ├── 22-routing-sequencing-and-correlation.md [existing]
│       │   ├── 23-reliability-and-idempotency.md [existing]
│       │   ├── 24-protocol-queues-and-transfer-policies.md [existing]
│       │   ├── 25-network-time-architecture.md [existing]
│       │   ├── 26-clock-synchronization.md [existing]
│       │   ├── 27-command-routing-and-admission.md [existing]
│       │   ├── 28-command-scheduling-and-ordering.md [existing]
│       │   ├── 29-command-results-and-input-recovery.md [existing]
│       │   ├── 30-state-synchronization-architecture.md [existing]
│       │   ├── 31-participant-state-and-full-snapshot.md [existing]
│       │   ├── 32-delta-snapshot-and-baselines.md [existing]
│       │   ├── 33-entity-and-component-synchronization.md [existing]
│       │   ├── 34-structural-and-physics-synchronization.md [existing]
│       │   ├── 35-gameplay-state-and-event-synchronization.md [existing]
│       │   ├── 36-state-validation-and-resynchronization.md [existing]
│       │   ├── 37-latency-and-network-adaptation.md [existing]
│       │   ├── 38-snapshot-interpolation-and-extrapolation.md [existing]
│       │   ├── 39-client-prediction-and-reconciliation.md [existing]
│       │   ├── 40-lag-compensation-and-host-advantage.md [existing]
│       │   ├── 41-connection-failure-architecture.md [existing]
│       │   ├── 42-reconnection-and-session-recovery.md [existing]
│       │   ├── 43-match-interruption-and-host-failure.md [existing]
│       │   ├── 44-browser-lifecycle-and-network-cleanup.md [existing]
│       │   ├── 45-network-security-and-privacy.md [existing]
│       │   ├── 46-network-resource-protection-and-diagnostics.md [existing]
│       │   ├── 47-network-performance-and-infrastructure-budgets.md [existing]
│       │   ├── 48-complete-network-integration.md [existing]
│       │   ├── 49-complete-protocol-and-public-contracts.md [existing]
│       │   ├── 50-complete-networking-project-structure.md [7]
│       │   ├── 51-network-testing-architecture.md [7]
│       │   └── 52-networking-architecture-review.md [7]
│       ├── 00-project-plan.md [existing]
│       └── 01-concept-design.md [existing]
├── engine/
│   ├── src/
│   │   ├── ecs/
│   │   │   ├── backend/
│   │   │   │   ├── backend.types.ts [11]
│   │   │   │   └── bitecs.ts [11]
│   │   │   ├── component/
│   │   │   │   ├── component.types.ts [11]
│   │   │   │   └── componentRegistry.ts [11]
│   │   │   ├── entity/
│   │   │   │   ├── entity.types.ts [11]
│   │   │   │   └── entityRegistry.ts [11]
│   │   │   ├── query/
│   │   │   │   ├── query.ts [11]
│   │   │   │   └── query.types.ts [11]
│   │   │   ├── storage/
│   │   │   │   ├── capacity.ts [11]
│   │   │   │   ├── numericStorage.ts [11]
│   │   │   │   ├── objectStorage.ts [11]
│   │   │   │   └── storage.types.ts [11]
│   │   │   ├── world/
│   │   │   │   ├── createEcsWorld.ts [11]
│   │   │   │   ├── world.const.ts [11]
│   │   │   │   ├── world.types.ts [11]
│   │   │   │   └── worldMutation.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── math/
│   │   │   ├── geometry/
│   │   │   │   ├── aabb.ts [11]
│   │   │   │   ├── geometry.types.ts [11]
│   │   │   │   ├── projection.ts [11]
│   │   │   │   └── ray.ts [11]
│   │   │   ├── massProperties/
│   │   │   │   ├── centerOfMass.ts [11]
│   │   │   │   ├── inertia.ts [11]
│   │   │   │   ├── massProperties.types.ts [11]
│   │   │   │   └── pointVelocity.ts [11]
│   │   │   ├── matrix/
│   │   │   │   ├── matrix.types.ts [11]
│   │   │   │   ├── matrix3.ts [11]
│   │   │   │   └── matrix4.ts [11]
│   │   │   ├── quaternion/
│   │   │   │   ├── quaternion.ts [11]
│   │   │   │   └── quaternion.types.ts [11]
│   │   │   ├── scalar/
│   │   │   │   ├── scalar.ts [11]
│   │   │   │   └── scalar.types.ts [11]
│   │   │   ├── transform/
│   │   │   │   ├── rigidTransform.ts [11]
│   │   │   │   └── transform.types.ts [11]
│   │   │   ├── vector/
│   │   │   │   ├── vector.types.ts [11]
│   │   │   │   ├── vector2.ts [11]
│   │   │   │   └── vector3.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── physics/
│   │   │   ├── backend/
│   │   │   │   ├── backend.types.ts [11]
│   │   │   │   ├── rapier.ts [11]
│   │   │   │   └── rapierConversion.ts [11]
│   │   │   ├── body/
│   │   │   │   ├── body.ts [11]
│   │   │   │   ├── body.types.ts [11]
│   │   │   │   └── massProperties.ts [11]
│   │   │   ├── collider/
│   │   │   │   ├── collider.ts [11]
│   │   │   │   ├── collider.types.ts [11]
│   │   │   │   ├── shape.ts [11]
│   │   │   │   └── shape.types.ts [11]
│   │   │   ├── events/
│   │   │   │   ├── drainPhysicsEvents.ts [11]
│   │   │   │   └── events.types.ts [11]
│   │   │   ├── force/
│   │   │   │   ├── force.ts [11]
│   │   │   │   └── force.types.ts [11]
│   │   │   ├── handles/
│   │   │   │   ├── handleRegistry.ts [11]
│   │   │   │   └── handles.types.ts [11]
│   │   │   ├── joint/
│   │   │   │   ├── joint.ts [11]
│   │   │   │   ├── joint.types.ts [11]
│   │   │   │   └── motor.ts [11]
│   │   │   ├── query/
│   │   │   │   ├── intersections.ts [11]
│   │   │   │   ├── query.types.ts [11]
│   │   │   │   ├── rayCast.ts [11]
│   │   │   │   └── shapeCast.ts [11]
│   │   │   ├── runtime/
│   │   │   │   ├── preparePhysicsRuntime.ts [11]
│   │   │   │   └── runtime.types.ts [11]
│   │   │   ├── snapshot/
│   │   │   │   ├── capturePhysicsSnapshot.ts [11]
│   │   │   │   ├── restorePhysicsSnapshot.ts [11]
│   │   │   │   └── snapshot.types.ts [11]
│   │   │   ├── world/
│   │   │   │   ├── createPhysicsWorld.ts [11]
│   │   │   │   ├── disposePhysicsWorld.ts [11]
│   │   │   │   ├── physicsStep.ts [11]
│   │   │   │   └── world.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── time/
│   │   │   ├── step/
│   │   │   │   ├── fixedStep.ts [11]
│   │   │   │   └── step.types.ts [11]
│   │   │   ├── substep/
│   │   │   │   ├── substep.ts [11]
│   │   │   │   └── substep.types.ts [11]
│   │   │   ├── tick/
│   │   │   │   ├── tick.ts [11]
│   │   │   │   └── tick.types.ts [11]
│   │   │   └── index.ts [11]
│   │   └── index.ts [11]
│   ├── tests/
│   │   ├── ecs/
│   │   │   └── worldIsolation.test.ts [11]
│   │   ├── integration/ # conditional group, no named leaf
│   │   ├── math/
│   │   │   └── geometry.test.ts [11]
│   │   ├── physics/
│   │   │   ├── checkpoint.test.ts [11]
│   │   │   ├── compoundBody.test.ts [11]
│   │   │   ├── constraints.test.ts [11]
│   │   │   └── resourceLifecycle.test.ts [11]
│   │   └── time/ # conditional group, no named leaf
│   ├── AGENTS.md [10]
│   ├── tsconfig.json [9]
│   └── tsconfig.test.json [9/11]
├── game/
│   ├── src/
│   │   ├── anomalies/
│   │   │   ├── diagnostics/
│   │   │   │   ├── anomalyDiagnostic.types.ts [11]
│   │   │   │   └── getAnomalyDiagnostics.ts [11]
│   │   │   ├── effects/
│   │   │   │   ├── anomalyEffect.types.ts [11]
│   │   │   │   ├── collectAnomalyWork.ts [11]
│   │   │   │   └── invalidateAnomalyEffects.ts [11]
│   │   │   ├── gravity/
│   │   │   │   ├── gravityField.types.ts [11]
│   │   │   │   ├── prepareGravityEffects.ts [11]
│   │   │   │   ├── resolveEffectiveGravity.ts [11]
│   │   │   │   └── resolveGravitySamples.ts [11]
│   │   │   ├── modifiers/
│   │   │   │   ├── anomalyModifier.types.ts [11]
│   │   │   │   ├── resolveEffectiveModifiers.ts [11]
│   │   │   │   └── validateAnomalyModifier.ts [11]
│   │   │   ├── regions/
│   │   │   │   ├── containsFieldPoint.ts [11]
│   │   │   │   ├── fieldRegion.types.ts [11]
│   │   │   │   ├── resolveFieldFrame.ts [11]
│   │   │   │   └── resolveFieldWeight.ts [11]
│   │   │   ├── sampling/
│   │   │   │   ├── fieldSample.types.ts [11]
│   │   │   │   ├── findFieldCandidates.ts [11]
│   │   │   │   └── sampleActiveFields.ts [11]
│   │   │   ├── sources/
│   │   │   │   ├── anomalySource.types.ts [11]
│   │   │   │   ├── anomalySourceRegistry.ts [11]
│   │   │   │   ├── prepareAnomalyDemand.ts [11]
│   │   │   │   └── resolveAnomalyAvailability.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── automation/
│   │   │   ├── arbitration/
│   │   │   │   ├── controlRequest.types.ts [11]
│   │   │   │   ├── resolveControlArbitration.ts [11]
│   │   │   │   └── validateControlRequest.ts [11]
│   │   │   ├── controllers/
│   │   │   │   ├── controller.types.ts [11]
│   │   │   │   ├── controllerRegistry.ts [11]
│   │   │   │   ├── evaluateController.ts [11]
│   │   │   │   └── validateControllerConfig.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── automationDiagnostic.types.ts [11]
│   │   │   │   └── getAutomationDiagnostics.ts [11]
│   │   │   ├── execution/
│   │   │   │   ├── automationExecution.types.ts [11]
│   │   │   │   ├── commitAutomationState.ts [11]
│   │   │   │   ├── evaluateAutomation.ts [11]
│   │   │   │   └── prepareAutomationDemand.ts [11]
│   │   │   ├── mapping/
│   │   │   │   ├── controlMapping.types.ts [11]
│   │   │   │   ├── resolveControlMapping.ts [11]
│   │   │   │   └── validateControlMapping.ts [11]
│   │   │   ├── memory/
│   │   │   │   ├── logicMemory.types.ts [11]
│   │   │   │   └── logicMemoryRegistry.ts [11]
│   │   │   ├── sensors/
│   │   │   │   ├── prepareSensorOutput.ts [11]
│   │   │   │   ├── sampleSensor.ts [11]
│   │   │   │   └── sensor.types.ts [11]
│   │   │   ├── timers/
│   │   │   │   ├── advanceLogicTimer.ts [11]
│   │   │   │   └── logicTimer.types.ts [11]
│   │   │   ├── triggers/
│   │   │   │   ├── evaluateTrigger.ts [11]
│   │   │   │   └── trigger.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── blueprints/
│   │   │   ├── capture/
│   │   │   │   ├── blueprintCapture.types.ts [11]
│   │   │   │   ├── captureBlueprint.ts [11]
│   │   │   │   ├── captureBlueprintConnections.ts [11]
│   │   │   │   ├── captureBlueprintParts.ts [11]
│   │   │   │   └── resolveCaptureSelection.ts [11]
│   │   │   ├── compatibility/
│   │   │   │   ├── blueprintCompatibility.types.ts [11]
│   │   │   │   ├── resolveBlueprintCompatibility.ts [11]
│   │   │   │   └── resolveBlueprintDefinitions.ts [11]
│   │   │   ├── description/
│   │   │   │   ├── blueprint.types.ts [11]
│   │   │   │   ├── blueprintConnection.types.ts [11]
│   │   │   │   ├── blueprintFrame.types.ts [11]
│   │   │   │   ├── blueprintIdentity.types.ts [11]
│   │   │   │   └── blueprintPart.types.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── blueprintDiagnostic.types.ts [11]
│   │   │   │   └── getBlueprintDiagnostics.ts [11]
│   │   │   ├── placement/
│   │   │   │   ├── blueprintPlacement.types.ts [11]
│   │   │   │   ├── expandBlueprint.ts [11]
│   │   │   │   ├── prepareBlueprintPlacement.ts [11]
│   │   │   │   ├── previewBlueprintPlacement.ts [11]
│   │   │   │   └── resolveBlueprintTransforms.ts [11]
│   │   │   ├── validation/
│   │   │   │   ├── blueprintValidation.types.ts [11]
│   │   │   │   ├── validateBlueprintConfiguration.ts [11]
│   │   │   │   ├── validateBlueprintDescription.ts [11]
│   │   │   │   ├── validateBlueprintReferences.ts [11]
│   │   │   │   └── validateBlueprintShape.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── character/
│   │   │   ├── condition/
│   │   │   │   ├── applyCharacterCondition.ts [11]
│   │   │   │   ├── condition.types.ts [11]
│   │   │   │   └── resolvePhysicalTransition.ts [11]
│   │   │   ├── definition/
│   │   │   │   ├── characterDefinition.types.ts [11]
│   │   │   │   └── resolveCharacterAttributes.ts [11]
│   │   │   ├── entity/
│   │   │   │   ├── character.component.ts [11]
│   │   │   │   ├── character.types.ts [11]
│   │   │   │   └── createCharacter.ts [11]
│   │   │   ├── equipment/
│   │   │   │   ├── equipment.types.ts [11]
│   │   │   │   └── validateEquipment.ts [11]
│   │   │   ├── locomotion/
│   │   │   │   ├── applyMovement.ts [11]
│   │   │   │   ├── locomotion.types.ts [11]
│   │   │   │   ├── movementFrame.ts [11]
│   │   │   │   ├── prepareJump.ts [11]
│   │   │   │   ├── prepareMovement.ts [11]
│   │   │   │   └── resolveSupport.ts [11]
│   │   │   ├── seat/
│   │   │   │   ├── enterSeat.ts [11]
│   │   │   │   ├── exitSeat.ts [11]
│   │   │   │   └── seatAttachment.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── combat/
│   │   │   ├── activation/
│   │   │   │   ├── combatAction.types.ts [11]
│   │   │   │   ├── combatActionRegistry.ts [11]
│   │   │   │   ├── prepareCombatAction.ts [11]
│   │   │   │   ├── prepareCombatDemand.ts [11]
│   │   │   │   └── resolveCombatActivation.ts [11]
│   │   │   ├── capabilities/
│   │   │   │   ├── combatCapability.types.ts [11]
│   │   │   │   └── resolveCombatAvailability.ts [11]
│   │   │   ├── defense/
│   │   │   │   ├── defense.types.ts [11]
│   │   │   │   └── prepareDefenseDemand.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── combatDiagnostic.types.ts [11]
│   │   │   │   └── getCombatDiagnostics.ts [11]
│   │   │   ├── effects/
│   │   │   │   ├── combatEffect.types.ts [11]
│   │   │   │   └── prepareCombatEffects.ts [11]
│   │   │   ├── hits/
│   │   │   │   ├── hitEvidence.types.ts [11]
│   │   │   │   ├── resolveAreaTargets.ts [11]
│   │   │   │   ├── resolveContactHit.ts [11]
│   │   │   │   └── resolveQueryHit.ts [11]
│   │   │   ├── projectiles/
│   │   │   │   ├── advanceProjectile.ts [11]
│   │   │   │   ├── projectile.types.ts [11]
│   │   │   │   └── projectileRegistry.ts [11]
│   │   │   ├── targeting/
│   │   │   │   ├── combatTarget.types.ts [11]
│   │   │   │   └── resolveCombatTarget.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── commands/
│   │   │   ├── intents/
│   │   │   │   ├── characterCommand.types.ts [11]
│   │   │   │   ├── constructionCommand.types.ts [11]
│   │   │   │   ├── controlCommand.types.ts [11]
│   │   │   │   ├── functionalCommand.types.ts [11]
│   │   │   │   └── interactionCommand.types.ts [11]
│   │   │   ├── admitCommand.ts [11]
│   │   │   ├── command.types.ts [11]
│   │   │   ├── commandContext.types.ts [11]
│   │   │   ├── commandId.ts [11]
│   │   │   ├── commandQueue.ts [11]
│   │   │   ├── commandResult.types.ts [11]
│   │   │   ├── index.ts [11]
│   │   │   └── validateCommand.ts [11]
│   │   ├── construction/
│   │   │   ├── assemblies/
│   │   │   │   ├── applyAssemblyRebuild.ts [11]
│   │   │   │   ├── assembly.types.ts [11]
│   │   │   │   ├── assemblyRebuild.types.ts [11]
│   │   │   │   ├── captureAssemblyMotion.ts [11]
│   │   │   │   ├── prepareAssemblyRebuild.ts [11]
│   │   │   │   ├── prepareJointRemapping.ts [11]
│   │   │   │   ├── resolveGroupFrame.ts [11]
│   │   │   │   ├── resolveGroupMass.ts [11]
│   │   │   │   ├── resolveMergeMotion.ts [11]
│   │   │   │   ├── resolveSplitMotion.ts [11]
│   │   │   │   ├── rigidGroupId.ts [11]
│   │   │   │   ├── rigidGroupRegistry.ts [11]
│   │   │   │   └── validateAssemblyMapping.ts [11]
│   │   │   ├── connections/
│   │   │   │   ├── connection.types.ts [11]
│   │   │   │   ├── connectionId.ts [11]
│   │   │   │   ├── prepareConnect.ts [11]
│   │   │   │   ├── prepareDisconnect.ts [11]
│   │   │   │   └── validateConnection.ts [11]
│   │   │   ├── editing/
│   │   │   │   ├── edit.types.ts [11]
│   │   │   │   ├── prepareReconfiguration.ts [11]
│   │   │   │   ├── prepareRemoval.ts [11]
│   │   │   │   └── prepareTransform.ts [11]
│   │   │   ├── graph/
│   │   │   │   ├── buildArticulatedGraph.ts [11]
│   │   │   │   ├── findAffectedParts.ts [11]
│   │   │   │   ├── findRigidComponents.ts [11]
│   │   │   │   ├── graphChange.types.ts [11]
│   │   │   │   ├── prepareGraphChange.ts [11]
│   │   │   │   ├── structuralGraph.ts [11]
│   │   │   │   ├── structuralGraph.types.ts [11]
│   │   │   │   └── validateStructuralGraph.ts [11]
│   │   │   ├── loads/
│   │   │   │   ├── collectLoadEvidence.ts [11]
│   │   │   │   ├── evaluateStructuralLoads.ts [11]
│   │   │   │   ├── resolveCyclicLoads.ts [11]
│   │   │   │   ├── resolveTreeLoads.ts [11]
│   │   │   │   └── structuralLoad.types.ts [11]
│   │   │   ├── operations/
│   │   │   │   ├── applyConstructionOperation.ts [11]
│   │   │   │   ├── constructionPlan.types.ts [11]
│   │   │   │   ├── prepareBatchOperation.ts [11]
│   │   │   │   └── prepareConstructionOperation.ts [11]
│   │   │   ├── parts/
│   │   │   │   ├── createPart.ts [11]
│   │   │   │   ├── part.component.ts [11]
│   │   │   │   └── part.types.ts [11]
│   │   │   ├── placement/
│   │   │   │   ├── placement.types.ts [11]
│   │   │   │   ├── preparePlacement.ts [11]
│   │   │   │   └── previewPlacement.ts [11]
│   │   │   ├── spatial/
│   │   │   │   ├── alignMounts.ts [11]
│   │   │   │   ├── constructionFrame.types.ts [11]
│   │   │   │   ├── resolveConstructionFrame.ts [11]
│   │   │   │   ├── resolvePlacementPose.ts [11]
│   │   │   │   └── snapToGrid.ts [11]
│   │   │   ├── validation/
│   │   │   │   ├── constructionDiagnostic.types.ts [11]
│   │   │   │   ├── validateConstructionOperation.ts [11]
│   │   │   │   └── validatePlacementGeometry.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── damage/
│   │   │   ├── condition/
│   │   │   │   ├── connectionConditionRegistry.ts [11]
│   │   │   │   ├── damageCondition.types.ts [11]
│   │   │   │   ├── damageConditionRegistry.ts [11]
│   │   │   │   └── resolveEffectiveCondition.ts [11]
│   │   │   ├── consequences/
│   │   │   │   ├── commitDamageCondition.ts [11]
│   │   │   │   ├── destructionPlan.types.ts [11]
│   │   │   │   ├── pendingConsequenceRegistry.ts [11]
│   │   │   │   └── prepareDestructionPlan.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── damageDiagnostic.types.ts [11]
│   │   │   │   └── getDamageDiagnostics.ts [11]
│   │   │   ├── evaluation/
│   │   │   │   ├── damagePlan.types.ts [11]
│   │   │   │   ├── evaluateDamage.ts [11]
│   │   │   │   ├── prepareDamagePlan.ts [11]
│   │   │   │   └── resolveDefenseResponse.ts [11]
│   │   │   ├── evidence/
│   │   │   │   ├── adaptStructuralLoadEvidence.ts [11]
│   │   │   │   ├── collectCollisionEvidence.ts [11]
│   │   │   │   ├── damageEvidence.types.ts [11]
│   │   │   │   ├── impactEpisodeRegistry.ts [11]
│   │   │   │   └── resolveCausalDamage.ts [11]
│   │   │   ├── failure/
│   │   │   │   ├── evaluateConnectionFailure.ts [11]
│   │   │   │   ├── failure.types.ts [11]
│   │   │   │   └── resolveFunctionalFailure.ts [11]
│   │   │   ├── materials/
│   │   │   │   ├── materialResponse.types.ts [11]
│   │   │   │   └── resolveMaterialResistance.ts [11]
│   │   │   ├── repair/
│   │   │   │   ├── prepareRepair.ts [11]
│   │   │   │   └── repair.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── definitions/
│   │   │   ├── capabilities/
│   │   │   │   ├── capability.types.ts [11]
│   │   │   │   └── capabilityDefinition.types.ts [11]
│   │   │   ├── catalog/
│   │   │   │   ├── catalog.types.ts [11]
│   │   │   │   ├── catalogEntry.types.ts [11]
│   │   │   │   ├── catalogManifest.ts [11]
│   │   │   │   ├── coreCatalog.ts [11]
│   │   │   │   └── createCatalog.ts [11]
│   │   │   ├── connections/
│   │   │   │   ├── connectionDefinition.types.ts [11]
│   │   │   │   └── connectionDefinitions.ts [11]
│   │   │   ├── geometry/
│   │   │   │   ├── geometry.types.ts [11]
│   │   │   │   └── resolveGeometry.ts [11]
│   │   │   ├── identity/
│   │   │   │   ├── definitionId.types.ts [11]
│   │   │   │   ├── definitionRef.types.ts [11]
│   │   │   │   └── validateDefinitionId.ts [11]
│   │   │   ├── materials/
│   │   │   │   ├── material.types.ts [11]
│   │   │   │   ├── materialDefinitions.ts [11]
│   │   │   │   └── materialSlot.types.ts [11]
│   │   │   ├── mounts/
│   │   │   │   ├── mount.types.ts [11]
│   │   │   │   └── resolveMounts.ts [11]
│   │   │   ├── parameters/
│   │   │   │   ├── parameter.types.ts [11]
│   │   │   │   └── resolveParameters.ts [11]
│   │   │   ├── parts/
│   │   │   │   ├── content/
│   │   │   │   │   ├── anomalous.definitions.ts [11]
│   │   │   │   │   ├── control.definitions.ts [11]
│   │   │   │   │   ├── energy.definitions.ts [11]
│   │   │   │   │   ├── interaction.definitions.ts [11]
│   │   │   │   │   ├── mechanical.definitions.ts [11]
│   │   │   │   │   ├── mobility.definitions.ts [11]
│   │   │   │   │   └── structural.definitions.ts [11]
│   │   │   │   ├── partDefinition.types.ts [11]
│   │   │   │   ├── resolvedPart.types.ts [11]
│   │   │   │   └── resolvePartDefinition.ts [11]
│   │   │   ├── ports/
│   │   │   │   ├── port.types.ts [11]
│   │   │   │   └── resolvePorts.ts [11]
│   │   │   ├── validation/
│   │   │   │   ├── definitionDiagnostic.types.ts [11]
│   │   │   │   ├── validateCatalog.ts [11]
│   │   │   │   └── validateDefinition.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── energy/
│   │   │   ├── allocation/
│   │   │   │   ├── allocateEnergy.ts [11]
│   │   │   │   ├── allocatePriorityClass.ts [11]
│   │   │   │   ├── allocateStorageCharge.ts [11]
│   │   │   │   ├── allocation.types.ts [11]
│   │   │   │   └── resolveRouteCosts.ts [11]
│   │   │   ├── conversion/
│   │   │   │   ├── energyConversion.types.ts [11]
│   │   │   │   ├── generationBuffer.ts [11]
│   │   │   │   └── settleConversion.ts [11]
│   │   │   ├── demand/
│   │   │   │   ├── energyDemand.types.ts [11]
│   │   │   │   └── validateEnergyDemand.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── energyDiagnostic.types.ts [11]
│   │   │   │   └── getEnergyDiagnostics.ts [11]
│   │   │   ├── ledger/
│   │   │   │   ├── energyGrant.types.ts [11]
│   │   │   │   ├── energyLedger.types.ts [11]
│   │   │   │   ├── reserveEnergy.ts [11]
│   │   │   │   ├── settleEnergy.ts [11]
│   │   │   │   └── validateEnergyBalance.ts [11]
│   │   │   ├── network/
│   │   │   │   ├── energyLink.types.ts [11]
│   │   │   │   ├── energyNetwork.ts [11]
│   │   │   │   ├── findEnergyRoutes.ts [11]
│   │   │   │   ├── prepareEnergyNetworkChange.ts [11]
│   │   │   │   └── validateEnergyLink.ts [11]
│   │   │   ├── ports/
│   │   │   │   ├── energyPort.types.ts [11]
│   │   │   │   └── resolveEnergyPort.ts [11]
│   │   │   ├── protection/
│   │   │   │   ├── energyProtection.types.ts [11]
│   │   │   │   └── resolveProtection.ts [11]
│   │   │   ├── sources/
│   │   │   │   ├── energySource.types.ts [11]
│   │   │   │   ├── prepareSourceOffers.ts [11]
│   │   │   │   └── settleSourceDraw.ts [11]
│   │   │   ├── storage/
│   │   │   │   ├── energyStorage.types.ts [11]
│   │   │   │   ├── resolveStorageLimits.ts [11]
│   │   │   │   ├── settleStorage.ts [11]
│   │   │   │   └── storageRegistry.ts [11]
│   │   │   ├── thermal/
│   │   │   │   ├── settleHeat.ts [11]
│   │   │   │   ├── thermal.types.ts [11]
│   │   │   │   └── thermalRegistry.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── environment/
│   │   │   ├── boundaries/
│   │   │   │   ├── evaluateWorldBounds.ts [11]
│   │   │   │   ├── validateWorldPlacement.ts [11]
│   │   │   │   └── worldBoundary.types.ts [11]
│   │   │   ├── conditions/
│   │   │   │   ├── environmentCondition.types.ts [11]
│   │   │   │   └── resolveBaseConditions.ts [11]
│   │   │   ├── objects/
│   │   │   │   ├── environmentObject.types.ts [11]
│   │   │   │   └── prepareEnvironmentObjects.ts [11]
│   │   │   ├── spawns/
│   │   │   │   ├── findSpawnCandidates.ts [11]
│   │   │   │   └── spawnAnchor.types.ts [11]
│   │   │   ├── terrain/
│   │   │   │   ├── prepareTerrainGeometry.ts [11]
│   │   │   │   └── terrain.types.ts [11]
│   │   │   ├── world/
│   │   │   │   ├── prepareEnvironment.ts [11]
│   │   │   │   ├── validateWorldDefinition.ts [11]
│   │   │   │   └── worldDefinition.types.ts [11]
│   │   │   ├── zones/
│   │   │   │   ├── environmentZone.types.ts [11]
│   │   │   │   └── resolveEnvironmentZones.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── events/
│   │   │   ├── facts/
│   │   │   │   ├── constructionEvent.types.ts [11]
│   │   │   │   ├── functionalEvent.types.ts [11]
│   │   │   │   ├── modeEvent.types.ts [11]
│   │   │   │   ├── participantEvent.types.ts [11]
│   │   │   │   └── worldEvent.types.ts [11]
│   │   │   ├── event.types.ts [11]
│   │   │   ├── eventBatch.types.ts [11]
│   │   │   ├── eventBuffer.ts [11]
│   │   │   ├── eventSubscription.ts [11]
│   │   │   ├── index.ts [11]
│   │   │   └── projectParticipantEvents.ts [11]
│   │   ├── game/
│   │   │   ├── createGame.ts [11]
│   │   │   ├── createGameFromParticipantState.ts [11]
│   │   │   ├── createGameFromSnapshot.ts [11]
│   │   │   ├── game.types.ts [11]
│   │   │   ├── gameConfig.types.ts [11]
│   │   │   ├── gameContext.types.ts [11]
│   │   │   ├── gameInstance.ts [11]
│   │   │   ├── gameLifecycle.ts [11]
│   │   │   ├── gameLifecycle.types.ts [11]
│   │   │   ├── gameStep.ts [11]
│   │   │   └── validateGameConfig.ts [11]
│   │   ├── history/
│   │   │   ├── branching/
│   │   │   │   ├── commitHistoryTransition.ts [11]
│   │   │   │   ├── historyTransition.types.ts [11]
│   │   │   │   └── prepareHistoryTransition.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── historyDiagnostic.types.ts [11]
│   │   │   │   └── resolveHistoryDiagnostics.ts [11]
│   │   │   ├── entries/
│   │   │   │   ├── createHistoryEntry.ts [11]
│   │   │   │   └── historyEntry.types.ts [11]
│   │   │   ├── policy/
│   │   │   │   ├── historyPolicy.types.ts [11]
│   │   │   │   └── validateHistoryPolicy.ts [11]
│   │   │   ├── queries/
│   │   │   │   ├── getHistoryInfo.ts [11]
│   │   │   │   ├── getHistorySnapshot.ts [11]
│   │   │   │   └── historyQuery.types.ts [11]
│   │   │   ├── retention/
│   │   │   │   ├── clearHistory.ts [11]
│   │   │   │   ├── commitHistoryInsertion.ts [11]
│   │   │   │   ├── createHistoryBuffer.ts [11]
│   │   │   │   ├── historyRetention.types.ts [11]
│   │   │   │   └── prepareHistoryInsertion.ts [11]
│   │   │   ├── schedule/
│   │   │   │   ├── recordHistoryCaptureResult.ts [11]
│   │   │   │   └── shouldCaptureHistory.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── interaction/
│   │   │   ├── actions/
│   │   │   │   ├── getAvailableActions.ts [11]
│   │   │   │   ├── interaction.types.ts [11]
│   │   │   │   └── validateInteraction.ts [11]
│   │   │   ├── items/
│   │   │   │   ├── item.types.ts [11]
│   │   │   │   ├── itemLocation.types.ts [11]
│   │   │   │   ├── itemRegistry.ts [11]
│   │   │   │   └── transferItem.ts [11]
│   │   │   ├── manipulation/
│   │   │   │   ├── beginManipulation.ts [11]
│   │   │   │   ├── endManipulation.ts [11]
│   │   │   │   ├── manipulation.types.ts [11]
│   │   │   │   ├── manipulationRegistry.ts [11]
│   │   │   │   ├── prepareManipulationEffects.ts [11]
│   │   │   │   └── updateManipulation.ts [11]
│   │   │   ├── storage/
│   │   │   │   ├── resolveStoredMass.ts [11]
│   │   │   │   ├── storage.types.ts [11]
│   │   │   │   └── validateStorageTransfer.ts [11]
│   │   │   ├── targeting/
│   │   │   │   ├── resolveInteractionTarget.ts [11]
│   │   │   │   └── target.types.ts [11]
│   │   │   ├── tools/
│   │   │   │   ├── prepareToolDemand.ts [11]
│   │   │   │   ├── tool.types.ts [11]
│   │   │   │   └── validateToolAction.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── machines/
│   │   │   ├── actuation/
│   │   │   │   ├── actuator.types.ts [11]
│   │   │   │   ├── boundMechanicalWork.ts [11]
│   │   │   │   ├── collectMechanicalWork.ts [11]
│   │   │   │   ├── prepareActuatorDemand.ts [11]
│   │   │   │   ├── prepareLinearDrive.ts [11]
│   │   │   │   ├── preparePassiveSpring.ts [11]
│   │   │   │   ├── prepareRotaryDrive.ts [11]
│   │   │   │   ├── prepareSteeringServo.ts [11]
│   │   │   │   ├── resolveActuatorEffort.ts [11]
│   │   │   │   └── resolveActuatorTarget.ts [11]
│   │   │   ├── control/
│   │   │   │   ├── machineControl.types.ts [11]
│   │   │   │   ├── resolveControlInterface.ts [11]
│   │   │   │   └── validateDeviceControlTarget.ts [11]
│   │   │   ├── devices/
│   │   │   │   ├── device.types.ts [11]
│   │   │   │   ├── deviceRegistry.ts [11]
│   │   │   │   └── resolveDeviceAvailability.ts [11]
│   │   │   ├── diagnostics/
│   │   │   │   ├── getMachineDiagnostics.ts [11]
│   │   │   │   └── machineDiagnostic.types.ts [11]
│   │   │   ├── mechanical/
│   │   │   │   ├── mechanicalPort.types.ts [11]
│   │   │   │   ├── resolveMechanicalBinding.ts [11]
│   │   │   │   └── sampleMechanicalCoordinate.ts [11]
│   │   │   ├── mobility/
│   │   │   │   └── ground/
│   │   │   │       ├── prepareSuspension.ts [11]
│   │   │   │       ├── resolveWheelBinding.ts [11]
│   │   │   │       ├── sampleWheelContact.ts [11]
│   │   │   │       └── wheel.types.ts [11]
│   │   │   ├── seats/
│   │   │   │   ├── resolveSeatInterface.ts [11]
│   │   │   │   └── seat.types.ts [11]
│   │   │   ├── transmission/
│   │   │   │   ├── mechanicalNetwork.ts [11]
│   │   │   │   ├── resolveTransmission.ts [11]
│   │   │   │   ├── transmission.types.ts [11]
│   │   │   │   └── validateTransmission.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── modes/
│   │   │   ├── battleArena/
│   │   │   │   └── battleArenaMode.ts [11]
│   │   │   ├── definition/
│   │   │   │   ├── modeDefinition.types.ts [11]
│   │   │   │   └── validateModeConfig.ts [11]
│   │   │   ├── lifecycle/
│   │   │   │   ├── modeState.types.ts [11]
│   │   │   │   ├── prepareModeState.ts [11]
│   │   │   │   ├── prepareSpawn.ts [11]
│   │   │   │   └── resolvePhaseTransition.ts [11]
│   │   │   ├── objectives/
│   │   │   │   ├── evaluateObjectives.ts [11]
│   │   │   │   └── objective.types.ts [11]
│   │   │   ├── resources/
│   │   │   │   ├── account/
│   │   │   │   │   ├── resourceAccount.types.ts [11]
│   │   │   │   │   └── resourceAccountRegistry.ts [11]
│   │   │   │   ├── cost/
│   │   │   │   │   ├── resolveOperationCost.ts [11]
│   │   │   │   │   └── resourceCost.types.ts [11]
│   │   │   │   ├── diagnostics/
│   │   │   │   │   └── getResourceAvailability.ts [11]
│   │   │   │   ├── operations/
│   │   │   │   │   ├── prepareResourcePlan.ts [11]
│   │   │   │   │   ├── reserveResources.ts [11]
│   │   │   │   │   ├── resourcePlan.types.ts [11]
│   │   │   │   │   └── settleResources.ts [11]
│   │   │   │   └── index.ts [11]
│   │   │   ├── results/
│   │   │   │   ├── collectMatchStatistics.ts [11]
│   │   │   │   ├── matchResult.types.ts [11]
│   │   │   │   └── resolveMatchResult.ts [11]
│   │   │   ├── rules/
│   │   │   │   ├── modePermission.types.ts [11]
│   │   │   │   ├── resolveComponentAvailability.ts [11]
│   │   │   │   └── resolveModePermission.ts [11]
│   │   │   ├── sandbox/
│   │   │   │   └── sandboxMode.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── participants/
│   │   │   ├── control/
│   │   │   │   ├── controlBinding.types.ts [11]
│   │   │   │   ├── controlRegistry.ts [11]
│   │   │   │   ├── controlState.types.ts [11]
│   │   │   │   └── revokeControl.ts [11]
│   │   │   ├── identity/
│   │   │   │   ├── participantId.types.ts [11]
│   │   │   │   └── validateParticipantId.ts [11]
│   │   │   ├── participant/
│   │   │   │   ├── participant.types.ts [11]
│   │   │   │   └── participantRegistry.ts [11]
│   │   │   ├── permissions/
│   │   │   │   ├── evaluatePermission.ts [11]
│   │   │   │   └── permission.types.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── signals/
│   │   │   ├── delivery/
│   │   │   │   ├── invalidateSignalSamples.ts [11]
│   │   │   │   └── resolveSignalInput.ts [11]
│   │   │   ├── network/
│   │   │   │   ├── prepareSignalNetworkChange.ts [11]
│   │   │   │   ├── signalLink.types.ts [11]
│   │   │   │   ├── signalNetwork.ts [11]
│   │   │   │   └── validateSignalLink.ts [11]
│   │   │   ├── ports/
│   │   │   │   ├── resolveSignalPort.ts [11]
│   │   │   │   └── signalPort.types.ts [11]
│   │   │   ├── samples/
│   │   │   │   ├── commitSignalOutputs.ts [11]
│   │   │   │   ├── signalSample.types.ts [11]
│   │   │   │   ├── signalSampleRegistry.ts [11]
│   │   │   │   └── stageSignalOutputs.ts [11]
│   │   │   ├── value/
│   │   │   │   ├── signalValue.types.ts [11]
│   │   │   │   └── validateSignalValue.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── state/
│   │   │   ├── capture/
│   │   │   │   ├── captureGameSnapshot.ts [11]
│   │   │   │   ├── captureGameState.ts [11]
│   │   │   │   ├── captureOwnerSections.ts [11]
│   │   │   │   └── createSnapshotHandle.ts [11]
│   │   │   ├── compatibility/
│   │   │   │   ├── resolveSnapshotCompatibility.ts [11]
│   │   │   │   ├── snapshotCompatibility.types.ts [11]
│   │   │   │   └── validateSnapshotCompatibility.ts [11]
│   │   │   ├── contracts/
│   │   │   │   ├── gameSnapshot.types.ts [11]
│   │   │   │   ├── gameState.types.ts [11]
│   │   │   │   ├── snapshotContinuation.types.ts [11]
│   │   │   │   ├── snapshotMetadata.types.ts [11]
│   │   │   │   └── snapshotResult.types.ts [11]
│   │   │   ├── participant/
│   │   │   │   ├── apply/
│   │   │   │   │   ├── applyParticipantState.ts [11]
│   │   │   │   │   ├── disposeParticipantStateCandidate.ts [11]
│   │   │   │   │   ├── participantStateCandidate.types.ts [11]
│   │   │   │   │   ├── prepareParticipantStateCandidate.ts [11]
│   │   │   │   │   └── resolveAvailabilityChanges.ts [11]
│   │   │   │   ├── availability/
│   │   │   │   │   ├── resolveAvailability.ts [11]
│   │   │   │   │   └── resolveReferenceAvailability.ts [11]
│   │   │   │   ├── contracts/
│   │   │   │   │   ├── availabilityScope.types.ts [11]
│   │   │   │   │   ├── availableFact.types.ts [11]
│   │   │   │   │   ├── participantState.types.ts [11]
│   │   │   │   │   └── participantStateResult.types.ts [11]
│   │   │   │   ├── projection/
│   │   │   │   │   ├── projectAvailableEntities.ts [11]
│   │   │   │   │   ├── projectAvailableRelations.ts [11]
│   │   │   │   │   └── projectParticipantState.ts [11]
│   │   │   │   ├── validation/
│   │   │   │   │   ├── resolveCalculationSufficiency.ts [11]
│   │   │   │   │   ├── validateAvailableReferences.ts [11]
│   │   │   │   │   └── validateParticipantState.ts [11]
│   │   │   │   └── index.ts [11]
│   │   │   ├── physics/
│   │   │   │   ├── capturePhysicsAssociation.ts [11]
│   │   │   │   ├── physicsAssociation.types.ts [11]
│   │   │   │   ├── restorePhysicsAssociation.ts [11]
│   │   │   │   └── validatePhysicsAssociation.ts [11]
│   │   │   ├── readModels/
│   │   │   │   ├── entityReadModel.types.ts [11]
│   │   │   │   ├── projectEntityReadModel.ts [11]
│   │   │   │   ├── projectWorldReadModel.ts [11]
│   │   │   │   └── worldReadModel.types.ts [11]
│   │   │   ├── restore/
│   │   │   │   ├── disposeSnapshotCandidate.ts [11]
│   │   │   │   ├── hydrateOwnerSections.ts [11]
│   │   │   │   ├── prepareSnapshotCandidate.ts [11]
│   │   │   │   ├── replaceGameState.ts [11]
│   │   │   │   ├── restoreCandidate.types.ts [11]
│   │   │   │   └── validateSnapshotCandidate.ts [11]
│   │   │   ├── validation/
│   │   │   │   ├── snapshotDiagnostic.types.ts [11]
│   │   │   │   ├── validateSnapshotBounds.ts [11]
│   │   │   │   ├── validateSnapshotReferences.ts [11]
│   │   │   │   └── validateSnapshotSections.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── systems/
│   │   │   ├── changes/
│   │   │   │   ├── applyWorldChanges.ts [11]
│   │   │   │   └── worldChange.types.ts [11]
│   │   │   ├── effects/
│   │   │   │   ├── applyPhysicalEffects.ts [11]
│   │   │   │   ├── collectPhysicalEffects.ts [11]
│   │   │   │   └── physicalEffect.types.ts [11]
│   │   │   ├── execution/
│   │   │   │   ├── executeGameSystems.ts [11]
│   │   │   │   ├── execution.types.ts [11]
│   │   │   │   ├── executionPhase.types.ts [11]
│   │   │   │   ├── phaseGuard.ts [11]
│   │   │   │   └── tickContext.types.ts [11]
│   │   │   ├── phases/
│   │   │   │   ├── allocateFunctionalBudget.ts [11]
│   │   │   │   ├── applyBoundaryTransitions.ts [11]
│   │   │   │   ├── applyWorldConsequences.ts [11]
│   │   │   │   ├── executePendingCommands.ts [11]
│   │   │   │   ├── executePhysicsSubsteps.ts [11]
│   │   │   │   ├── finalizeModeAndWorld.ts [11]
│   │   │   │   ├── prepareControlAndSensors.ts [11]
│   │   │   │   ├── prepareFunctionalDemand.ts [11]
│   │   │   │   ├── prepareTickCommit.ts [11]
│   │   │   │   ├── resolveDamageAndLoads.ts [11]
│   │   │   │   └── settleFunctionalEffects.ts [11]
│   │   │   └── index.ts [11]
│   │   ├── world/
│   │   │   ├── component/
│   │   │   │   ├── component.types.ts [11]
│   │   │   │   └── registerWorldComponents.ts [11]
│   │   │   ├── entity/
│   │   │   │   ├── entity.types.ts [11]
│   │   │   │   ├── entityLookup.ts [11]
│   │   │   │   └── entityRegistry.ts [11]
│   │   │   ├── identity/
│   │   │   │   ├── entityId.ts [11]
│   │   │   │   ├── entityIdAllocator.ts [11]
│   │   │   │   ├── identity.types.ts [11]
│   │   │   │   └── worldIncarnation.ts [11]
│   │   │   ├── physicsMapping/
│   │   │   │   ├── physicalEntityMap.ts [11]
│   │   │   │   ├── physicsMapping.types.ts [11]
│   │   │   │   └── resolvePhysicalHit.ts [11]
│   │   │   ├── spatial/
│   │   │   │   ├── resolveEntityPose.ts [11]
│   │   │   │   └── spatial.types.ts [11]
│   │   │   ├── world/
│   │   │   │   ├── createGameWorld.ts [11]
│   │   │   │   ├── createWorldEntity.ts [11]
│   │   │   │   ├── disposeGameWorld.ts [11]
│   │   │   │   ├── removeWorldEntity.ts [11]
│   │   │   │   ├── validateWorldInvariants.ts [11]
│   │   │   │   └── world.types.ts [11]
│   │   │   └── index.ts [11]
│   │   └── index.ts [11]
│   ├── tests/
│   │   ├── anomalies/
│   │   │   └── localGravity.test.ts [11]
│   │   ├── automation/
│   │   │   └── signalDelay.test.ts [11]
│   │   ├── blueprints/
│   │   │   └── blueprintRoundTrip.test.ts [11]
│   │   ├── commands/
│   │   │   └── admission.test.ts [11]
│   │   ├── construction/
│   │   │   └── structuralGraph.test.ts [11]
│   │   ├── damage/
│   │   │   └── destruction.test.ts [11]
│   │   ├── energy/
│   │   │   └── energyAccounting.test.ts [11]
│   │   ├── fixtures/
│   │   │   └── createGameScenario.ts [11]
│   │   ├── game/
│   │   │   └── publicApi.test.ts [11]
│   │   ├── machines/
│   │   │   └── mechanicalWork.test.ts [11]
│   │   ├── modes/
│   │   │   └── modeRules.test.ts [11]
│   │   ├── properties/
│   │   │   └── gameInvariants.property.test.ts [11]
│   │   └── state/
│   │       ├── historyRetention.test.ts [11]
│   │       ├── participantScope.test.ts [11]
│   │       └── snapshotContinuation.test.ts [11]
│   ├── AGENTS.md [10]
│   ├── tsconfig.json [9]
│   └── tsconfig.test.json [9/11]
├── tests/
│   ├── architecture/
│   │   ├── fixtures/
│   │   │   └── README.md [9/11]
│   │   ├── helpers/
│   │   │   ├── checkDependencyGraph.ts [9/11]
│   │   │   ├── checkEnvironmentClosure.ts [9/11]
│   │   │   ├── collectSourceEdges.ts [9/11]
│   │   │   └── resolveSourceTarget.ts [9/11]
│   │   └── architecture.test.ts [9/11]
│   └── e2e/
│       ├── accessibility.spec.ts [11]
│       ├── blueprints.spec.ts [11]
│       ├── bootstrap.spec.ts [11]
│       ├── browserCapabilities.spec.ts [11]
│       ├── settings.spec.ts [11]
│       └── soloGameplay.spec.ts [11]
├── .editorconfig [9]
├── .gitignore [9]
├── .prettierignore [9]
├── AGENTS.md [10]
├── CONTRIBUTING.md [10]
├── eslint.config.mjs [9]
├── package-lock.json [9]
├── package.json [9]
├── playwright.config.ts [9]
├── prettier.config.mjs [9]
├── README.md [existing]
├── tsconfig.base.json [9]
├── tsconfig.json [9]
├── tsconfig.node.json [9]
└── vitest.config.ts [9]
```

## 10. Inventory and static verification

| Item | Count |
| --- | ---: |
| Stage6 unique paths | 1322 |
| Actual pinned blobs | 174 |
| New actual blobs outside6.41 | 50 |
| Current and remaining stage7 docs | 3 |
| New candidate source paths | 188 |
| Existing candidate paths refined | 42 |
| Merged named paths | 1563 |
| Group graph nodes | 51 |
| Group graph edges | 143 |
| Wire IDs | 72 |
| Static design checks | 17 |

- 1322 baseline paths: PASS (design only)
- All baseline paths retained: PASS (design only)
- All actual blobs included: PASS (design only)
- No file-directory collision: PASS (design only)
- No casefold collision: PASS (design only)
- New paths unique: PASS (design only)
- No Engine/Game additions: PASS (design only)
- Existing refinements present: PASS (design only)
- 72 unique registry IDs: PASS (design only)
- 11 contract/schema pairs: PASS (design only)
- Handler targets exist: PASS (design only)
- All graph targets exist: PASS (design only)
- Grouped DAG: PASS (design only)
- Core no cross-area imports: PASS (design only)
- Protocol no feature imports: PASS (design only)
- App Match public only: PASS (design only)
- No actual source: PASS (design only)

No actual source graph, build, lint, runtime, provider or performance tests. Next7.51 Network Testing Architecture.

## 11. Risk register

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-TREER01 | Stage6 path omitted | Critical | Exact merge preservation | 7.52 |
| NET-TREER02 | Actual vs candidate confused | Critical | Pinned tree and tags | 7.52 |
| NET-TREER03 | New root network area | Critical | Core/Match only | 7.50 |
| NET-TREER04 | Game/Engine imports transport | Critical | Unchanged root DAG | 7.51 |
| NET-TREER05 | Trystero outside web adapter | Critical | Private adapter allowlist | 7.51 |
| NET-TREER06 | Core imports Config/Match | Critical | Injected options | 7.51 |
| NET-TREER07 | Registry imports feature handlers | Critical | Typed injection | 7.51 |
| NET-TREER08 | Unresolved leaf dispatched | Critical | Enabled registry gate | 7.51 |
| NET-TREER09 | Internal owner cycle | Critical | Grouped and actual graph checks | 7.51 |
| NET-TREER10 | Barrel bypass | Critical | Named public exports | 7.51 |
| NET-TREER11 | App gets secret or Full handle | Critical | Narrow facade | 7.51 |
| NET-TREER12 | Router receives invite secret | Critical | Pre-router private intake | 7.51 |
| NET-TREER13 | Startup implicitly acquires RTC | Critical | Explicit lazy factory | 7.51 |
| NET-TREER14 | Second authority runner | Critical | Reuse existing runner | 7.51 |
| NET-TREER15 | Host local bypasses wire | Critical | Same protocol | 7.51 |
| NET-TREER16 | Full/Limited share mutable state | Critical | Separate owners | 7.51 |
| NET-TREER17 | Sync directly mutates canonical world | Critical | Controlled semantic API | 7.51 |
| NET-TREER18 | Transfer general upload | Critical | Purpose gate | 7.51 |
| NET-TREER19 | Presentation imports Match | Critical | Source-neutral visual samples | 7.51 |
| NET-TREER20 | Early actual resource release | Critical | Custody and quarantine | 7.51 |
| NET-TREER21 | Duplicate ledger/state owners | Critical | Unique responsibility | 7.51 |
| NET-TREER22 | Old budget in config | Critical | 7.47 latest | 7.52 |
| NET-TREER23 | Unapproved remote activation | Critical | Default deny | 7.52 |
| NET-TREER24 | File explosion per message | High | Family grouping | 11 |
| NET-TREER25 | Grouped graph mistaken for actual imports | High | Design only | 7.52 |
| NET-TREER26 | Naming drift | High | Retain stage6 leaves | 11 |
| NET-TREER27 | Test scaffold conflated with source | High | 7.51 design | 7.51 |
| NET-TREER28 | Private types leak via export | High | Declaration closure | 7.51 |
| NET-TREER29 | Merged tree difficult to maintain | High | One inventory plus delta | 7.52 |
| NET-TREER30 | Path count implies implementation | High | Explicit tags | 7.52 |

All risks open. No implementation, dependency, provider or Blind changes. Next7.51 then7.52 audit.
