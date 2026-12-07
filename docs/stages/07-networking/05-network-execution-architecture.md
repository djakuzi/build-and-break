# Rivet Paradox — Network Execution Architecture

## 7.5 — Network Execution Architecture

**Дата:** 2026-12-07.  
**Статус:** execution architecture selected; design only, practical gates open.  
**Baseline:** djakuzi/build-and-break, main, 7ee74c8ff76ac38ec5df63cffc84b3e70733e3ee.  
**Plan:** [Networking plan](00-networking-plan.md); [Requirements](01-networking-requirements.md); [Principles](02-networking-architecture-principles.md); [Authority](03-network-authority.md); [Trust & Topology](04-trust-model-and-network-topology.md).  
**Blind:** feature/engine-math @ a82b73ed1be0b34e2282e6b9719ec0ddbba34796, read-only.

## 1. Sources and method

Re-read [6.10 Game API](../06-architecture/10-game-core-and-public-api.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), [6.41 Structure](../06-architecture/41-complete-project-structure.md), [6.42 Review](../06-architecture/42-architecture-review.md), [5.21 Performance](../05-tech-stack/21-performance-and-deployment.md), and 7.1–7.4. Explicit 6.42 refinements govern limited capability and P0–P11. Read pinned Blind [Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md), [Game flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/game/architecture/sections/game-flow.md), [Match skill](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/.ai-core/client/skills/match-architecture/SKILL.md), actual Lobby.service.ts and game/src/index.ts. Blind Match and Host remain target architecture; lobby service returns unavailable and Game entry exports game-mode types, not implemented execution. No new technology claim or dependency; WebRTC/Trystero conditional selection from 5.17, audit 7.6–12. Worker reserve from 6.33, not new browser support guarantee.

## 2. Alternatives and selected instance model

| Model | Host device | Guest device | Tradeoff | Decision |
| --- | --- | --- | --- | --- |
| DTO only / host direct view | Full | no Game | less retained data; separate client reads and potential duplicate semantic projection logic | reject baseline |
| Asymmetric scoped host | Full + scoped read adapter | Limited | lower host copy/apply cost; asymmetric view path, need equivalence evidence | optimization reserve |
| Symmetric player view | Full + Limited | Limited | shared client read/apply path, explicit extra representation/codec cost | SELECT |
| Full simulation on both | Full | Full | hidden data, second solver, divergence and authority confusion | reject |

Select symmetric scoped client architecture from Blind, adapted to RP read/apply-only limited capability. Exactly three logical Game instances across active shared run, only one complete simulation and no baseline limited physical ticks. Limited instance may not need native physics world at all. Count is logical published baseline, not maximum transient allocation during candidate apply/restore; bounded staging explicitly measured. Host local transport uses common encoded protocol baseline; no local wire transmission. If actual performance fails, evaluate asymmetric scoped host adapter with equivalent permission, scope, command and result semantics; record supersession of NET-EXEC02/05 if appropriate. No automatic fallback or hidden policy change. Solo deliberately one Full Game with direct API, not Blind multiplayer loopback.

## 3. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-EXEC01 | Execution model | Separate Solo, authority runtime and player Match |
| NET-EXEC02 | Instance strategy | Three Game instances across shared run, one full |
| NET-EXEC03 | Authority runtime ownership | One writer, one full runner |
| NET-EXEC04 | Player Match | One shared client coordination path |
| NET-EXEC05 | Local Transport | Symmetric multiplayer route |
| NET-EXEC06 | Remote transport | Neutral Core adapter, same protocol semantics |
| NET-EXEC07 | Solo direct path | No local transport, no protocol |
| NET-EXEC08 | Session composition | Single coordinator, nested run ownership |
| NET-EXEC09 | Capability factories | Full and Limited use existing Game APIs |
| NET-EXEC10 | Limited execution | Read/apply only baseline |
| NET-EXEC11 | Command routing | Common external admission before Game |
| NET-EXEC12 | Authority step loop | One main-thread fixed-step runner |
| NET-EXEC13 | Publication pipeline | Commit first, scoped projection next |
| NET-EXEC14 | Scoped state application | Validate, apply and renew local context |
| NET-EXEC15 | Presentation loop | One local render owner per device |
| NET-EXEC16 | Startup sequence | Prepare all roles before active |
| NET-EXEC17 | Lifecycle and generation | Distinguish local operation, run, connection, Game incarnation |
| NET-EXEC18 | Failure propagation | One owner reports fault, no fabricated result |
| NET-EXEC19 | Pause and input neutralization | External policy, not a local menu side effect |
| NET-EXEC20 | Disposal | Stop producers and release owned resources |
| NET-EXEC21 | Execution context | Main Thread baseline, whole Game worker reserve |
| NET-EXEC22 | Memory and performance | Measure extra limited representation explicitly |
| NET-EXEC23 | Dependency and contracts | Extend existing Match/Core, no new area edge |
| NET-EXEC24 | Evidence and alternatives | Symmetry verified before optimization |

## 4. Decisions

### 7.5.1. Execution model (NET-EXEC01)

Alternatives: A. one universal network loop; B. separate gameplay engines; C. role-specific external composition of one Game implementation.

**Принято:** Choose C. Solo directly owns Full Game through Match runner. Shared run on creator device has one Host Runtime owning Full Game and one local Player Match owning Limited Game; guest device has one Player Match owning Limited Game. Host Runtime and Player Match are internal roles within the existing Match area, not new top-level applications. Exactly one published user-facing Match per application, optional internal authority runtime in the same session. Game remains unaware of role.

Основания: NET-REQ03/05; NET-PR04/05/09; NET-AUTH02/06/08; ARCH-MATCH01–03/17.

Verification gate: 7.48/50: role/instance graph; 11/13: independent creation, one authority.

### 7.5.2. Instance strategy (NET-EXEC02)

Alternatives: A. guest view DTO only, host directly reads Full Game; B. host Full + guest Limited, host scoped adapter; C. Full + two independent Limited views; D. two full worlds.

**Принято:** Choose C as design baseline, conditional on measured resource feasibility. Host device: Full Game plus bound Limited Game for local participant. Guest: bound Limited Game only. Limited representations reuse semantic Game reads/apply, not full solver or hidden world. No requirement for a native physics world in Limited just for rendering. Compared with B, C provides same client-side apply/read/capability path, simpler protocol tests, prevents accidental normal UI access to Full Game. B is explicit optimization reserve if duplicated limited materialization fails measured budget; changing requires recorded supersession, not silent bypass. D rejected for scope and CPU.

Основания: NET-AUTH08/22; ARCH-PROJ09/10/12/18; ARCH-REV04; Blind match-flow.

Verification gate: 7.31/36/47/51: inclusive memory/copy/apply costs and identical scoped observations.

### 7.5.3. Authority runtime ownership (NET-EXEC03)

Alternatives: A. App calls full Game; B. each client runner steps full world; C. internal Host Runtime owner.

**Принято:** Choose C. Host Runtime owns full factory result, full step/admission/maintenance capabilities, external authoritative runner, accepted intent routing, permitted projections and committed results. Game owns gameplay state, order and rules. Host Runtime does not depend on rendering, local viewport or App; composition readiness can require host player view for start. No direct Engine import, no independent solver loop, no global state. Internal authority cannot be constructed by a player-facing command.

Основания: NET-AUTH02/07/11/24; NET-PR02/03/13; ARCH-MATCH11.

Verification gate: 7.27/48/50: narrow port and no duplicate runner; 11/13 actual single commit.

### 7.5.4. Player Match (NET-EXEC04)

Alternatives: A. host-only view branch; B. Guest receives SDK raw; C. same Player Match role on both devices.

**Принято:** Choose C. Player Match owns local participant-bound Limited Game, intent mapping and pending outcomes, receive/validation/sync, approved read models/events and Presentation binding. Transport is injected, role-specific setup supplies local or remote endpoint; runtime client path need not know physical route except neutral health/readiness observations. No full step/maintenance port. No second application-level coordinator or second UI. App consumes existing public Match read/intent APIs.

Основания: NET-AUTH08/09; NET-PR07/16/17; ARCH-MATCH07/15; Blind Match skill.

Verification gate: 7.27/31/48: same local and remote client scenario and forbidden capability.

### 7.5.5. Local Transport (NET-EXEC05)

Alternatives: A. direct function call bypass; B. synchronous event bus; C. bounded asynchronous in-process paired endpoint.

**Принято:** Choose C. Host Player Match uses Local Transport through the same neutral transport port and application protocol as Guest. Core owns generic local endpoint pair implementation; Match owns binding and route selection. Local transport has no RTC/relay/socket/network I/O and cannot create Game authority or participant identity. Use owned encoded message bytes and same protocol validation/dispatch for initial baseline; no special object reference shortcut. In-process send never directly invokes Game or peer callback in caller stack; scheduled delivery FIFO candidate for reliable ordered semantics, bounded and cancelable. Exact capabilities, API and queue scheduling 7.6/12/24; no claim it models native WebRTC loss. Optional future zero-copy only proven custody and equivalent checks.

Основания: NET-AUTH09; NET-TRUST23; NET-PR20/21; Blind match-flow.

Verification gate: 7.6/12/24/51: local/remote same contract suite, no reentrancy, close while queued.

### 7.5.6. Remote transport (NET-EXEC06)

Alternatives: A. Match uses Trystero Room; B. Guest custom messages; C. injected remote port.

**Принято:** Choose C. Remote endpoint via Core WebRTC/conditional Trystero adapter. Host and Guest use same envelope/codec/semantic dispatch rules as local pair, but different physical delivery/latency/backpressure. Runtime routes observed endpoint to admitted context; do not make local identity look like forged remote peer. Transport capability negotiation and QoS may differ; protocol must select feasible common semantics, not promise equivalent latency. No SDK object in Match or Game.

Основания: NET-TRUST03/04/13/16; NET-PR20; TS-NT01/11/12.

Verification gate: 7.6–12/19–24: contract and real adapter evidence.

### 7.5.7. Solo direct path (NET-EXEC07)

Alternatives: A. use local pair for every mode; B. fake room; C. direct Game.

**Принято:** Choose C. Match starts full instance, calls public submit/step and reads participant-scoped observations directly. Reuse semantic intent mapping, scheduler primitives, read-model/presentation and outcome taxonomy where applicable, not network lifecycle, byte codec, handshake, ACK/dedup/relay. No second Limited Game required in Solo. Bootstrap provides factories, does not acquire transport. Solo remains independently testable with transport factory unavailable or throwing.

Основания: NET-REQ03; NET-PR08/09; ARCH-MATCH03; TS-NT04.

Verification gate: 7.48/51: import/acquire spy, offline-ready play, restart and cleanup.

### 7.5.8. Session composition (NET-EXEC08)

Alternatives: A. global authority service; B. several unrelated Match stores; C. explicit nested ownership.

**Принято:** Choose C. Application owner composes Match coordinator; Session owns preparation/roster/admission and optional current Run. Run owns internal Host Runtime (creator only) and local Player Match, or Solo execution. Player Match owns presentation lifetime and local scope; Core endpoint leases acquired by session/run with explicit ownership transfer or retained lease, finalized once in reverse acquisition dependency order. A candidate may coexist only as bounded unpublished staging; one current run, one published player view. No shared global queue, no ownership inferred from callback closure.

Основания: NET-PR08/10/22; ARCH-MATCH05/19; ARCH-CO01/14/16.

Verification gate: 7.18/44/48: cancel/replace, ownership ledger, release count.

### 7.5.9. Capability factories (NET-EXEC09)

Alternatives: A. network-specific Game factory; B. create full then delete secret; C. existing semantic factories.

**Принято:** Choose C. Host and Solo use createGame(config) with validated semantic configuration and roster, ready tick0, no automatic step. Player Match uses createGameFromParticipantState(state,context) with compatible authorized config and one bound participant. Factory/apply only from coherent scoped state; no full native bytes, arbitrary ECS setters or fake default values for unknowns. Different participant or incompatible immutable config requires new instance. Names follow stage6 candidate API, no new Game signature selected. Runtime guards even if type casts bypassed.

Основания: ARCH-GAME05–07/15; ARCH-PROJ09/10/18; ARCH-REV04; NET-PR17.

Verification gate: 7.31/36/48: invalid scope/config, independent instances and failed candidate unchanged.

### 7.5.10. Limited execution (NET-EXEC10)

Alternatives: A. tick all clients for interpolation; B. predict without scope closure; C. no local Game step.

**Принято:** Choose C. Player Match never calls limited submitCommand/step in baseline; sends semantic intent through protocol. Limited Game provides safe scoped reads and controlled apply; presentation consumes copied approved values. No full physics runtime initialized for display unless actually required by verified capability. No local speculative resource debit, spawn, damage or victory. Future pure queries/prediction only explicit supported capability after 7.39 proof; preserve 6.42 correction.

Основания: ARCH-PROJ12/13/18; ARCH-REV04; NET-AUTH18; NET-REQ18.

Verification gate: 7.39/48/51: unsupportedScope and no limited scheduler.

### 7.5.11. Command routing (NET-EXEC11)

Alternatives: A. direct local call to authority Game; B. two independent queues; C. shared protocol ingress and authority admission.

**Принято:** Choose C. App/Input -> Player Match semantic mapping -> encoded request -> Local/Remote transport -> Host Runtime protocol validation/origin/context binding -> authority pending intent policy -> Game public admission -> Game tick/commit -> correlated scoped result. Local participant bound by trusted composition of paired endpoint, never payload claim. Remote admitted endpoint binding from session. Same limits/rules and outcome semantics per participant; no direct UI bypass, no guarantee fair arrival ordering. Exact scheduling/ordering/expiry 7.27–29.

Основания: NET-AUTH09/10; NET-TRUST13/15/16; NET-PR13/15; ARCH-MATCH08–10.

Verification gate: 7.27–29: equivalent invalid/valid commands, duplicates, concurrent edit.

### 7.5.12. Authority step loop (NET-EXEC12)

Alternatives: A. RTC callback steps Game; B. separate physics/render timers both step; C. one explicit authority runner.

**Принято:** Choose C. Existing simulationRunner semantics preserved: Core monotonic clock, external accumulator/debt, fixed Game config dt, bounded per-callback count, flush eligible intents before each step, one confirmed P11 commit consumes one dt. Candidate 60Hz, no variable dt, invented/skipped ticks or busy retry. Host scheduling independent of Guest input arrival and presentation; actual browser callback mechanism and hidden-tab policy 7.25/44. Solo one runner, Guest no Game step runner. Host view render callback may be coordinated in same main-thread pump but cannot step Game itself.

Основания: ARCH-MATCH11–13/20; ARCH-REV05; NET-AUTH17; TS-PD12.

Verification gate: 7.25/37/44: zero/multi steps, stall, failure and debt accounting.

### 7.5.13. Publication pipeline (NET-EXEC13)

Alternatives: A. send partial updates mid-tick; B. every render full world; C. explicit bounded projection/publication.

**Принято:** Choose C. After completed P11, authority captures permitted state/events for each recipient at coherent boundary, routes owned data via common protocol (Local and Remote). Publication cadence independent of Game tick; 6.33 adjacent sample requirement applies to Solo runner local samples, not mandate full network projection or local protocol snapshot every tick. Host Player Match receives same scoped representation policy as guest; exact rates and independent baselines later. Projection/send failure cannot undo commit; required result/event retention policy explicit. No network callback during P0–P11.

Основания: ARCH-MATCH12; ARCH-REV05; ARCH-PROJ05/15; NET-AUTH16.

Verification gate: 7.30–36/47: coherent topology, projection budget, postcommit failure.

### 7.5.14. Scoped state application (NET-EXEC14)

Alternatives: A. update ECS fields; B. forward Delta directly to Game; C. reconstruct complete scope and controlled apply.

**Принято:** Choose C. Player Match validates source/direction/current run/sequence and compatible data; if Delta chosen reconstruct complete scoped DTO outside Game against confirmed base, then applyParticipantState at safe idle boundary. Renew limited incarnation and stale semantic selection/request context per 6.27. Scope removal does not imply destruction. Expected apply rejection preserves prior coherent view and requests recovery; if integrity unknown fault. No automatic replay, no full restore. A network receipt does not mean apply succeeded; ACK semantics later.

Основания: ARCH-PROJ07–13; ARCH-MATCH16; NET-PR14/17; NET-AUTH08/16.

Verification gate: 7.32/36/39: old/wrong base, invalid apply, stale selection and recovery.

### 7.5.15. Presentation loop (NET-EXEC15)

Alternatives: A. Host Runtime renders full world; B. renderer consumes raw packets; C. scoped client Presentation.

**Принято:** Choose C. Player Match extracts approved read models and binds Presentation; App gets status and selective UI data. One presentation loop per active local view, no Headless Host renderer. Receive/apply occurs at controlled client boundary before relevant read, not during render or from SDK callback. Camera/preview/local effects remain visual; no interpolation across invalidated Game incarnations unless later 7.38 establishes compatible external samples independent of old Game refs. Baseline conservative snap on replacement; do not use previous read as current authorization. Solo existing adjacent samples preserved.

Основания: ARCH-MATCH12/15/16; ARCH-PR12; NET-PR18; NET-AUTH18.

Verification gate: 7.38/48/51: render and scope change, stale effects, no domain mutation.

### 7.5.16. Startup sequence (NET-EXEC16)

Alternatives: A. start when DataChannel opens; B. allocate multiple worlds before checks; C. bounded staged preparation.

**Принято:** Choose C. Session validates invitation/admission/roster/version/authority/config; cheap checks first. Host creates Full Game ready tick0, prepares neutral remote and local endpoint leases and local Player Match. Project initial permitted state for both; create each Limited Game and prepare local viewport/input/presentation; optional audio/storage degradation explicit. Both confirm required readiness and agreed start before authority runner activates. No gameplay intent admission or first step before agreed active boundary; exact start barriers/ACKs 7.18. Solo separate direct start. Failure/cancel disposes unpublished candidates and no fake active.

Основания: ARCH-GAME05; ARCH-MATCH04–06; NET-REQ09/10; NET-AUTH04.

Verification gate: 7.17/18/48: delayed resources, failed initial scope, cancellation and repeated start.

### 7.5.17. Lifecycle and generation (NET-EXEC17)

Alternatives: A. one connected flag; B. reuse stale async result; C. explicit contexts.

**Принято:** Choose C. Each acquisition, subscription, queue and callback bound to current local operation/run and endpoint context where applicable; Game incarnation checked for semantic views/operations. Wire generation not assumed equal to local cancellation generation. Connection renewal can keep surviving authority and same semantic participant; successful scoped apply renews limited incarnation without creating a new session. Run restart creates fresh context. Stale completion releases acquired resources; no late callback publish or old input replay. Detailed IDs 7.13/22/42.

Основания: NET-PR10/11/22; NET-AUTH05/20; ARCH-MATCH05/16.

Verification gate: 7.13/18/42/44: late factory, endpoint replacement and old incarnation.

### 7.5.18. Failure propagation (NET-EXEC18)

Alternatives: A. catch and continue; B. local state promoted; C. explicit role-specific fault.

**Принято:** Choose C. Full Game fault stops authority stepping/admission, records actual committed outcome if available and interrupts/terminates according to later policy. Player Limited Game/apply failure suspends local intent/read capability, reports resync need; does not itself mutate authority or declare winner. Local transport failure is explicit host-view path failure, not successful delivery. Remote loss no guest promotion; host surviving recovery policy 7.41–44. Presentation failure not Game rollback. Unknown command outcome distinct from reject; no reissue new ID blindly.

Основания: NET-AUTH15/20; NET-REQ12/20; ARCH-MATCH18; ARCH-REV05.

Verification gate: 7.36/41–44: faults at create/apply/commit/publication, no fake result.

### 7.5.19. Pause and input neutralization (NET-EXEC19)

Alternatives: A. pause full simulation from any UI; B. hold controls forever; C. role-aware neutralization.

**Принято:** Choose C. Local menu/focus loss disables local intent capture and neutralizes input while valid route available; receipt not guaranteed, authority held-action expiry independently required. Solo pause uses direct runner and existing neutralization contract. Shared global suspension/resume controlled by authority/session policy, never by Guest UI or arbitrary transport state. No hidden final tick or unapproved gameplay forfeit. Exact timeouts/paused Game behavior 7.29/41–44.

Основания: ARCH-MATCH10/14/18; NET-AUTH17/20; NET-PR22.

Verification gate: 7.29/43/44: focus loss, held action expiry and pause without extra tick.

### 7.5.20. Disposal (NET-EXEC20)

Alternatives: A. destroy Full Game while callback live; B. close all app resources; C. dependency-safe idempotent disposal.

**Принято:** Choose C. Freeze new intents, attempt policy-defined neutralization while eligible context remains, invalidate run/operation delivery context, stop authority runner and player pumps, cancel pending tasks/transfers, detach subscriptions, detach Presentation/viewport and release scoped leases, dispose Limited and Full Game owners, close local pair and remote session leases in dependency-safe order. Exact order depends on acquisition and shutdown signaling; no await on unbounded peer ACK or unload. Collect cleanup failures; late acquired handles disposed by acquiring owner. App-owned input/audio/media/storage remain. No automatic rematch or room reuse; 7.18/43/44 decide.

Основания: ARCH-MATCH19; ARCH-CO14/16; NET-PR22; NET-TRUST22.

Verification gate: 7.11/44/48: repeated close, partially acquired resources, late callback and no leaked loop.

### 7.5.21. Execution context (NET-EXEC21)

Alternatives: A. split ECS and physics across threads; B. worker mandatory; C. main-thread first.

**Принято:** Choose C. All current Game instances and Match orchestration main-thread baseline; Host Full step synchronous, Limited controlled apply at idle boundary. No mandatory Worker, SAB, Atomics, OffscreenCanvas or cross-origin isolation. If measured CPU contention requires, move whole Full Game owner (including Engine/domain/history) into one Dedicated Worker with narrow semantic request/result/scoped DTO port, bounded in-flight and owned transferable buffers. Worker never receives live WASM/ECS handles, never transfers authority to another device. Worker async completion changes scheduler contract; explicit redesign and evidence gate, not implemented now. Worker message transport distinct from network/local pair.

Основания: ARCH-MATCH20; 5.21; NET-AUTH22; NET-PR19/21.

Verification gate: 7.47/51; 8/11: inclusive CPU, async fault/cancel and transfer-copy tradeoff.

### 7.5.22. Memory and performance (NET-EXEC22)

Alternatives: A. three instances equals three full solvers; B. free local path; C. account actual retained and staged data.

**Принято:** Choose C. One full simulation across devices, two read/apply limited representations. Host pays full world + local scoped representation + projection for both + local codec/queue + remote codec/queue + rendering/UI; Guest pays limited + decode/apply + rendering/UI. No assumption of equal memory or CPU. Stage5 W2 tick p95 <=5ms and total frame targets unchanged. Local payload not counted as wire bytes but counted separately for CPU/memory/queue. Avoid duplicate full solver and unnecessary full per-tick projection. Evaluate host direct scoped adapter reserve if measured budget fails, preserving common authorization/protocol outcomes and explicit supersession.

Основания: TS-PD12; 5.21; NET-REQ22; NET-AUTH22; ARCH-PROJ09.

Verification gate: 7.47/51: W1/W2/W3, peak copies, local/remote processing and both roles.

### 7.5.23. Dependency and contracts (NET-EXEC23)

Alternatives: A. new server package; B. shared mutable manager; C. injected internal ports.

**Принято:** Choose C. Candidate responsibilities authority/, player/, protocol/, sync/ under Match alongside existing session/lifecycle/runner/input/readModels/presentation/events/diagnostics; exact paths 7.50. Core neutral paired local and remote adapters under selected transport tool, no Match/Game/Config imports. Player Match depends on leaf protocol contracts/ports, not authority runtime. Authority depends on Game and neutral transport ports, not Player Match. Session/composition connects both; App and Presentation receive narrow public contracts. No root package, reverse import or empty scaffolding.

Основания: NET-PR05–08/20; NET-AUTH24; ARCH-MATCH21; ARCH-MD06/09.

Verification gate: 7.6/48/50: final paths/contract/DAG and actual checks later.

### 7.5.24. Evidence and alternatives (NET-EXEC24)

Alternatives: A. local test proves RTC; B. copy Blind as implementation; C. separate evidence gates.

**Принято:** Choose C. Common contract tests use Local Transport with controlled faults, then real adapter/browser and physical computers. Compare host/guest protocol and semantic outcomes for same admissible input, not arrival timing; prove no full scope leak, no extra step, correct startup/cleanup and Solo no network. Profile cost of local encoding and duplicate Limited; optimization reserve requires evidence and owner/contract review. Blind architecture reference not code. No production code, runtime tests, dependency installation or infrastructure activation. Next 7.6 neutral Transport Abstraction.

Основания: NET-REQ24; NET-PR24; NET-AUTH25; TS-NT19; Blind match-flow.

Verification gate: 7.47/51/52; 8/11/12/13: scenario/oracle/evidence trace.

## 5. Execution layouts

### 5.1 Solo

```mermaid
flowchart TD
 A[App + Input] --> M[Match Solo execution]
 M --> R[Fixed-step runner]
 R --> G[Full Game]
 G --> E[Engine]
 G -->|permitted read and events| M
 M --> P[Presentation]
```

No Session room, transport factory, protocol codec, endpoint, ICE or signaling. Application coordinator and semantic intent/read API shared with multiplayer where meaningful, no requirement to pass through bytes. Full Game remains headless. Local read sample interpolation follows 6.33. No second Limited instance, no second participant.

### 5.2 Multiplayer

```mermaid
flowchart LR
 subgraph H[Creator device]
  HA[App / Input]
  HP[Player Match]
  HL[Limited Game A]
  HV[Presentation]
  LC[Local transport client endpoint]
  LH[Local transport authority endpoint]
  HR[Host Runtime]
  HF[Full Game]
  HE[Engine]
  RC[Remote transport authority endpoint]
  HA --> HP
  HP <--> HL
  HP --> HV
  HP <--> LC
  LC <--> LH
  LH <--> HR
  HR <--> HF
  HF --> HE
  HR <--> RC
 end
 subgraph G[Guest device]
  GA[App / Input]
  GP[Player Match]
  GL[Limited Game B]
  GV[Presentation]
  RG[Remote transport guest endpoint]
  GA --> GP
  GP <--> GL
  GP --> GV
  GP <--> RG
 end
 RC <-->|WebRTC data path| RG
```

Runtime flow, not import graph. Both Player Matches share implementation, different bound participant and transport endpoint. Host Runtime belongs to same application/Match area; not separate server app. Local Transport is paired in-process Core endpoint, not socket. Both client paths use same protocol dispatch and semantic validation, not identical latency. Session/composition and external signaling omitted. No headless authority renderer, no player full mutable Game access.

| Execution resource | Solo device | Multiplayer Host device | Multiplayer Guest device |
| --- | ---: | ---: | ---: |
| Public current Match | 1 | 1 | 1 |
| External private Session | 0 | 1 | 1 local representation |
| Host Runtime | 0 | 1 | 0 |
| Full Game | 1 | 1 | 0 |
| Limited Game | 0 | 1 | 1 |
| Full fixed-step runner | 1 | 1 | 0 |
| Limited Game fixed-step runner | 0 | 0 | 0 |
| Local Transport endpoint | 0 | 2 in one pair | 0 |
| Remote admitted logical endpoint | 0 | 1 | 1 |
| Local Presentation | 1 | 1 | 1 |

Endpoint count is logical admitted baseline; discovery can temporarily create bounded candidate connections. Session state is represented on each device, canonical authority policy external to Game. Actual view/resource acquisition can be delayed by readiness. No additional public Match for internal Host Runtime.

## 6. Ownership and capability ports

| Resource or fact | Owner | Consumer / operation |
| --- | --- | --- |
| Application-level current operation and public Match | Match coordinator | App via existing public API |
| Invitation, roster, readiness, external session/run context | Session | composition and protocol via narrow read/capability |
| Full Game, trusted maintenance and step lease | Solo execution or Host Runtime | eligible owner only |
| Authoritative Game semantic state/rules | Game | Host public admission, step and scoped read |
| Host pending eligible input routing | Host Runtime | validated protocol ingress, exact queue policy 7.28 |
| Participant-bound Limited Game | Player Match | available read/apply, no baseline submit/step |
| Local input capture/pending intent | Player Match input | App/Core semantic action bridge |
| Local pair and native remote endpoint | Core adapter; Session/Run owns acquired lease | injected neutral port |
| Protocol context and result correlation | Match protocol owner per endpoint/run | authority and player roles |
| Scoped state publication and baseline retention | authority-side Match sync | recipient-specific send |
| Scoped apply and received state history | player-side Match sync | limited public API |
| Presentation resource and view binding | Player Match or Solo presentation binding | approved read models |
| UI/store status | App | subscription/projection only |
| Immutable config/defaults/factories | Config / Bootstrap | explicit injection; no live mutable global state |

Conceptual TypeScript contracts only. Illustrate capability separation; names and final signatures 7.49, transport bytes and exact statuses 7.6, public Game API from stage6 candidate. Not production code.

```ts
// Existing public Game capabilities are narrowed by Match composition.
// No network types enter @game.
interface iAuthorityGamePort {
  submit: SemanticSubmitPort;
  step: FullStepPort;
  readParticipant: ScopedReadPort;
  dispose: DisposePort;
}
interface iPlayerGamePort {
  read: BoundScopedReadPort;
  apply: ParticipantStateApplyPort;
  dispose: DisposePort;
}
interface iPlayerMatchPort {
  submitIntent: LocalIntentPort;
  readStatus: ScopedMatchStatusPort;
  subscribe: ScopedMatchEventPort;
  dispose: DisposePort;
}
```

The placeholder type names stand for existing or later specified ports, not compilable source or proposed duplicate domain types. Full maintenance is separate internal eligible capability, not included in generic player/authority command port. Player Match can request application intent but cannot invoke full or limited Game step. Local transport paired endpoints may implement neutral send/subscribe/close contract later; no Game import, no role identity embedded in Core. Composition supplies local origin binding, remote observed endpoint binding established through admission.

## 7. Command execution and state publication

```mermaid
sequenceDiagram
 participant P as Player Match (host or guest)
 participant T as Local / Remote Transport
 participant A as Host Runtime
 participant G as Full Game
 participant L as Player Limited Game
 P->>T: encode and enqueue semantic request
 T-->>A: deferred bounded receive
 A->>A: schema, origin, context, role, rate and freshness
 A->>G: submit semantic command at eligible boundary
 G-->>A: Game admission result
 A->>G: step fixed tick
 G->>G: P0–P11 domain execution
 G-->>A: committed outcome / rejection / fault
 A->>G: recipient-approved state / event read
 G-->>A: scoped owned data
 A->>T: encode result / state per policy
 T-->>P: deferred receive
 P->>P: validate source / freshness / reconstruct scope
 P->>L: applyParticipantState at safe idle boundary
 L-->>P: coherent available read / explicit failure
 P->>P: update read models and Presentation
```

Not literal message registry, exact timing or same-tick snapshot requirement. Admission/terminal result can be separate from periodic state; order/correlation defined later. Local and remote receive use equivalent protocol semantics. Local enqueue completion cannot be treated as Game commit. All receive callbacks enqueue or record validated candidate work, not synchronous Game mutation during a protected step. Do not retain borrowed mutable byte buffers beyond their owner lifetime.

### 7.1 Authority main-thread pump

1. Check active run and current generation; sample monotonic clock/debt via Core.
2. Process bounded incoming protocol work; stage eligible semantic intents under authority policy.
3. For each eligible fixed tick up to cap, flush selected intents, call public synchronous step once, account debt only after confirmed completion.
4. Collect coherent committed results/events and schedule permitted recipient projection/publication by policy.
5. On fault stop unsafe runner; publication failure after P11 records delivery/projection issue without replaying tick.
6. Schedule next eligible callback; no hidden tick and no dependence on guest render loop.

### 7.2 Player main-thread pump

1. Check current run/endpoint/view context, process bounded local input and pending requests.
2. Send eligible encoded intents using neutral transport; record actual local delivery status, not game success.
3. Drain eligible receive messages in controlled client phase; validate source, state and freshness.
4. Build complete authorized state candidate (Delta reconstruction if later selected); apply at idle boundary. Limited Game does not run ticks.
5. Rebind scoped reads/subscriptions and invalidate stale Game incarnation context as required.
6. Deliver actual command outcomes and approved events, update read models/Presentation, render once per eligible local frame.

Scheduling may be one coordinated host main-thread callback or separately scheduled non-reentrant pumps; exact clock/rate 7.25. One writer to Full Game, one owner of each Limited apply. No direct SDK callback stepping or render-triggered step. For Solo keep existing 6.33 adjacent local committed samples at tick boundaries. Shared local publication cadence follows protocol, not requirement to serialize full scope each tick.

## 8. Startup and lifecycle

```mermaid
sequenceDiagram
 participant S as Session / composition
 participant A as Host Runtime
 participant H as Host Player Match
 participant G as Guest Player Match
 S->>S: admit roster, agree authority/config/version
 S->>A: create Full Game, ready tick 0
 S->>S: acquire local pair and remote endpoint leases
 A-->>H: initial approved scope via local protocol
 A-->>G: initial approved scope via remote protocol
 H->>H: create Limited, bind local resources
 G->>G: create Limited, bind local resources
 H-->>S: readiness of required resources
 G-->>S: readiness of required resources
 S->>S: agreed start barrier (7.18)
 S->>A: enable sole authority runner
 S->>H: activate local player
 S->>G: activate remote player
```

Conceptual, not a final start handshake or proof of synchronized activation. Prepare transport/compatibility before expensive resources where possible. Initial state cannot be sent before admission. Exact readiness ACKs, readiness revision, order and initial tick activation 7.18. Candidate creation cancellation disposes acquired handles even if promise resolves after context invalidation. Solo bypasses session path.

```mermaid
stateDiagram-v2
 [*] --> Preparing
 Preparing --> Ready: required owned resources
 Preparing --> Closing: failure / cancellation
 Ready --> Active: agreed start
 Ready --> Closing: cancel
 Active --> Interrupted: explicit failure policy
 Interrupted --> Active: surviving run and resync
 Active --> Closing: finish / leave / fault
 Interrupted --> Closing: recovery fails
 Closing --> Released: owned cleanup or recorded failure
 Released --> [*]
```

Generic run owner lifecycle, not final per-component states. Authority and Player Match may observe different interruption states; no shared global boolean or guarantee simultaneous transition. Reconnect surviving Full Game does not create second authority or automatically new Game instance; re-admission, full scope refresh and limited candidate replacement policy 7.42. Lost authority cannot be recovered from Guest Limited. New run uses new context. Distinguish Game lifecycle/mode, external session, transport, local operation and Game incarnation.

### 8.1 Disposal ledger

- Stop new local intent capture; policy-defined neutralization while old eligible capability exists, independent authority expiry for undelivered controls.
- Invalidate relevant run/operation/endpoint contexts and stop producers/runner, cancel pending tasks, detach subscriptions.
- Stop view/Presentation and release owned session media/viewport leases; preserve App-owned facilities.
- Dispose bound Limited instances and authority Full instance under their owners only after callbacks no longer mutate them.
- Close paired Local endpoints and native remote session resources in dependency-safe order; exact shutdown control/close protocol may require earlier bounded notification.
- Record cleanup failure and release candidate handles that arrive late; repeated dispose no duplicate release or new effects.

No unbounded await on remote acknowledgement, no guaranteed unload send, no extra final tick, no fabricated game result. Actual dependency-specific order finalized 7.11/18/44/48. No automatic rematch or host migration.

## 9. Execution context and performance model

Main thread baseline per 6.33.20. Host Runtime headless does not mean separate thread. Host and local Player Match execute on same event loop by default; local delivery deferred to avoid reentrancy, not parallelism. Guest does not step solver. Core clocks external. If measured inclusive load requires, move complete Full Game including Engine, state, history and domain scheduling to one Dedicated Worker; only semantic requests, results and owned scoped DTOs cross boundary. Worker owner reports readiness and completion; main-thread runner must account asynchronous outstanding step explicitly before next step. No split physics/ECS, live WASM/native handles, mandatory SAB/Atomics, OffscreenCanvas or cross-origin isolation. Not a current implementation or guaranteed performance optimization.

Memory planning decomposition (symbols, not measured bytes):

M_host = M_full + M_limitedA + M_projectionA + M_projectionB + M_localQueues + M_remoteQueues + M_decodeApplyStagingA + M_presentationA + M_sharedOwnedResources.

M_guest = M_limitedB + M_remoteQueues + M_decodeApplyStagingB + M_presentationB + M_sharedOwnedResources.

Account each retained allocation once; shared immutable definitions/asset copies not double counted; include actual peaks from simultaneous candidate and old representation and transfer/codec copies. Full Game History independent from protocol baselines. Local encoded bytes count toward CPU/memory/queue, not remote wire bytes. Host projection may be different for each participant even same tick.

Stage5 candidate one-tick Target 16.67 ms frame: Game 5 ms, render prep/submission 4 ms, input/UI 2 ms, other app work 2 ms, reserve 3.67 ms. Existing 2 ms other and reserve are not newly allocated entirely to networking; inclusive measurement required, p95 sums not predicted p95. Illustrative W2 partial snapshot 19 KiB at 10Hz from 7.1 means 190 KiB/s per recipient in that hypothetical representation. Two recipient publications could materialize 380 KiB/s aggregate application payload before copies if same size/rate, but only remote stream crosses network; no adopted rate/representation or measured throughput. Actual local and remote sizes may differ. W2 steady remote 64 KiB/s direction/peer candidate remains; 7.47 evaluates feasibility and host view optimization. No degradation of required facts or rules to meet number.

## 10. Candidate placement and design dependency graph

Preserve existing paths in 6.41:
- apps/client/src/match/createMatchCoordinator.ts, index.ts, match.types.ts.
- match/session/createSessionController.ts and existing session lifecycle/validation.
- match/lifecycle/startSoloMatch.ts, prepareMatchResources.ts, disposeMatch.ts, replaceMatchState.ts.
- match/runner/simulationRunner.ts, accumulator.ts, runMatchFrame.ts.
- match/input/createMatchInputBridge.ts, flushPendingIntents.ts, neutralizeMatchInput.ts.
- match/readModels/captureScopedSample.ts, projectMatchReadModel.ts; match/presentation/bindMatchPresentation.ts; events and diagnostics.

Candidate extensions within match/authority/, match/player/, match/protocol/, match/sync/; no path freeze or file creation now. Neutral paired Local and Remote transport adapters under Core selected tool structure in 7.6. Reuse runner, lifecycle and read-model responsibilities rather than duplicate semantic mechanics; exact names/contracts/ownership and integrated tree 7.48–50. App and Presentation use existing public Match/approved Game type boundaries; Match no Engine/SDK imports; Core no Config/Game/Match imports. No new inter-area edge.

```mermaid
flowchart TD
 RunComposition --> SoloRuntime
 RunComposition --> HostRuntime
 RunComposition --> PlayerMatch
 RunComposition --> TransportFactories
 SoloRuntime --> Runner
 SoloRuntime --> GameFullPort
 SoloRuntime --> ReadModels
 SoloRuntime --> PresentationBinding
 HostRuntime --> Runner
 HostRuntime --> GameFullPort
 HostRuntime --> ProtocolPort
 HostRuntime --> ScopePublisher
 PlayerMatch --> ProtocolPort
 PlayerMatch --> GameLimitedPort
 PlayerMatch --> ReadModels
 PlayerMatch --> PresentationBinding
 Runner --> GameStepPort
 ScopePublisher --> GameScopedReadPort
 ScopePublisher --> ProtocolPort
 ReadModels --> GameScopedReadPort
 PresentationBinding --> PresentationPort
 TransportFactories --> TransportPort
 ProtocolPort --> TransportPort
```

Grouped candidate import/port-dependency graph: 16 nodes, 23 edges, DFS active-stack cycle check passed. Consumer-before-provider order: RunComposition → TransportFactories → PlayerMatch → GameLimitedPort → HostRuntime → ScopePublisher → ProtocolPort → TransportPort → SoloRuntime → PresentationBinding → PresentationPort → ReadModels → GameScopedReadPort → GameFullPort → Runner → GameStepPort. Port nodes represent owner public or local leaf injected capabilities, not global package or actual imports. No PlayerMatch -> HostRuntime or reverse edge; composition injects transport and ports. This is not a real source graph or runtime test. Existing 7.2 area matrix unchanged. Final actual file/type DAG 7.50 and implementation audit 9/12.

## 11. Blind adaptation and verification

| Blind evidence | RP selection |
| --- | --- |
| Local Host + each player Match | Adopt for shared run, no separate server app |
| Local Transport same protocol | Adopt paired bounded encoded local path for multiplayer only |
| Limited client Game | Adopt both views, no full solver or baseline step |
| Full+Delta first sync | Not implied; 7.30–32 |
| Prediction / replay | Not baseline, prove sufficiency 7.39 |
| Lag compensation / Host history | External policy only, 7.40 |
| Network modes Bluetooth/LAN/Online | RP desktop browser direct P2P, no native/server |
| Game entry only mode types; lobby unavailable | Actual source is not proof of working Match |

| Required assertion | Later oracle |
| --- | --- |
| 1 Full + 2 Limited shared, 1 Full Solo | instance acquisition/disposal ledger, no hidden extra solver |
| One authority tick writer | actual P11 counts, no render or SDK callback step |
| Same local/remote semantic route | protocol contract test and same accepted/rejected operation sequence |
| Limited read/apply only | unsupportedScope and no arbitrary state mutation |
| Independent scope | payload and view inspection, no hidden records |
| No Solo transport | no init/acquire/codec side effect under throwing factory |
| Safe readiness | fail/cancel initial scope, no active before agreement |
| Correct failure | before/after commit, stale connection, no fabricated result |
| Bounded cleanup | repeated start/leave, late handles and listener/queue counts |
| Feasible host/guest performance | W1/W2/W3 inclusive frame/tick, apply, queues, memory and wire |
| Real connection | separate browser and physical two-machine route tests |

No tests executed here. Local pair allows deterministic fault injection later; cannot establish real RTC delivery semantics, NAT or provider availability.

## 12. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-EXECR01 | Two full authoritative runners or double step in host frame | Critical | 7.25/48/51 (11/13 practical where applicable) | count P11 commits, no step from player view |
| NET-EXECR02 | Host UI directly receives full Game capability | Critical | 7.27/48/50 (11/13 practical where applicable) | negative port/import tests |
| NET-EXECR03 | Limited instance unexpectedly creates full solver/hidden data | Critical | 7.31/39/47 (11/13 practical where applicable) | factory scope and actual native allocation |
| NET-EXECR04 | Limited submit/step used for baseline prediction | Critical | 7.39/48 (11/13 practical where applicable) | unsupported capability and no runner |
| NET-EXECR05 | Three instances treated as three full simulations or cost ignored | High | 7.47/51 (11/13 practical where applicable) | measure actual allocations and inclusive CPU |
| NET-EXECR06 | Local Transport bypasses protocol validation or sender binding | Critical | 7.6/15/27 (11/13 practical where applicable) | same semantic rejection on local/remote |
| NET-EXECR07 | Local delivery synchronous reenters authority during tick | Critical | 7.6/12/25 (11/13 practical where applicable) | deferred delivery and protected P0–P11 |
| NET-EXECR08 | Local pair shares mutable buffer or unbounded queue | Critical | 7.6/24/46 (11/13 practical where applicable) | custody, backpressure and close tests |
| NET-EXECR09 | Local endpoint identity confused with SDK peer | Critical | 7.13/15/22 (11/13 practical where applicable) | separate origin/context binding |
| NET-EXECR10 | Solo initializes local pair/RTC/codec/session | Critical | 7.48/51 (11/13 practical where applicable) | throwing factory spy and direct game test |
| NET-EXECR11 | Host and Guest client paths diverge in rules or outcome | Critical | 7.27/29/48 (11/13 practical where applicable) | same valid/invalid semantic command fixtures |
| NET-EXECR12 | Guest steps authority or receives native checkpoint | Critical | 7.31/35/45 (11/13 practical where applicable) | direction/capability and payload tests |
| NET-EXECR13 | Host publishes inconsistent topology before commit | Critical | 7.34/36 (11/13 practical where applicable) | P11 boundary and reference closure |
| NET-EXECR14 | Send/projection error retries already committed step | Critical | 7.25/29/36 (11/13 practical where applicable) | postcommit fault and debt count |
| NET-EXECR15 | Full network snapshot confused with full Game restore | Critical | 7.31/36 (11/13 practical where applicable) | controlled scoped apply only |
| NET-EXECR16 | Stale limited incarnation authorizes old input | Critical | 7.33/36/39 (11/13 practical where applicable) | scope replacement and selected context invalidation |
| NET-EXECR17 | Interpolation retains invalid context or leaks hidden facts | Critical | 7.38/45 (11/13 practical where applicable) | stale sample and availability transition |
| NET-EXECR18 | Start published before both scoped views ready | Critical | 7.18/31/48 (11/13 practical where applicable) | delayed initial apply, failed readiness |
| NET-EXECR19 | Late async factory or endpoint publishes into new run | Critical | 7.18/42/44 (11/13 practical where applicable) | cancel and generation mismatch cleanup |
| NET-EXECR20 | Local menu or Guest disconnect silently pauses or wins match | Critical | 7.41/43/44 (11/13 practical where applicable) | role-specific interruption and no fake result |
| NET-EXECR21 | Held controls persist after local path/remote failure | Critical | 7.29/41/44 (11/13 practical where applicable) | neutralization and authority expiry |
| NET-EXECR22 | Resource disposal leaves callbacks, runner or transport alive | Critical | 7.11/44/48 (11/13 practical where applicable) | repeated leave, partial acquisition and leak checks |
| NET-EXECR23 | Worker change splits solver/domain or drops generation | Critical | 7.47/51;8/11 (11/13 practical where applicable) | whole-instance ownership, async completion contract |
| NET-EXECR24 | Main-thread host CPU/GC exceeds frame and tick targets | Critical | 7.47/51 (11/13 practical where applicable) | W2 inclusive tick/projection/local codec/render |
| NET-EXECR25 | Local protocol cost omitted from memory or measured wire | High | 7.47 (11/13 practical where applicable) | distinct local payload, remote bytes and copy peaks |
| NET-EXECR26 | Local mock success presented as actual WebRTC evidence | High | 7.51/52 (11/13 practical where applicable) | independent real adapter and physical route tests |
| NET-EXECR27 | Direct scoped host optimization silently bypasses common rules | High | 7.47/48/52 (11/13 practical where applicable) | explicit supersession, equivalence and scope review |
| NET-EXECR28 | Internal role/port imports create cycles or new root package | Critical | 7.48/50;9/12 (11/13 practical where applicable) | group/file graph and forbidden imports |

All records open. NET-REQR, NET-PRR, NET-AUTHR, NET-TRUSTR and inherited stage5/6 risks remain tracked; no closure or deduplication. 7.51 maps risk IDs to scenarios/oracles, 7.52 reviews completeness.

## 13. Networking Foundation closure and handoff

24 numbered decisions, 28 risk records (24 Critical, 4 High). 7.1–7.5 Foundation design complete on saved-content/diff verification: requirements, principles, Host authority, trust/topology and execution selection. No runtime evidence, actual code/import graph, provider approval, final transport API, wire schema, network cadence, concrete start/cleanup state machine or measured resource feasibility. Delegated choices: symmetric scoped views, paired Local Transport with same encoded protocol, direct Solo, main-thread baseline and evidence-gated asymmetric/worker reserves. Next 7.6 — Transport Abstraction, first step Connection & Transport: neutral endpoint, lifecycle, capabilities, delivery and errors. No Stage8, code, installs, prototypes, services, deployment or Blind writes.
