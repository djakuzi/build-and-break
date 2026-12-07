# Rivet Paradox — Networking Architecture Principles

## 7.2 — Networking Architecture Principles

**Дата:** 2026-12-07.  
**Статус:** принятые архитектурные инварианты; design only, runtime evidence open.  
**Baseline:** djakuzi/build-and-break, main, 84e10975fb41717261f93083feabae987fb603ea.  
**Plan:** [00-networking-plan.md](00-networking-plan.md); [7.1 Networking Requirements](01-networking-requirements.md).  
**Blind:** feature/engine-math, a82b73ed1be0b34e2282e6b9719ec0ddbba34796, read-only.

## 1. Sources and method

Read exact baseline [6.1 Principles](../06-architecture/01-architecture-principles.md), [6.3 Dependency Architecture](../06-architecture/03-module-and-dependency-architecture.md), [6.4 Ownership](../06-architecture/04-contracts-and-ownership.md), [6.10 Game API](../06-architecture/10-game-core-and-public-api.md), [6.25 State](../06-architecture/25-game-state-and-snapshots.md), [6.26 History](../06-architecture/26-state-history-and-recovery.md), [6.27 Projections](../06-architecture/27-participant-state-and-external-projections.md), [6.28 Core](../06-architecture/28-client-core-and-platform.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), [6.41 Structure](../06-architecture/41-complete-project-structure.md), [6.42 Review](../06-architecture/42-architecture-review.md), [5.17 Networking](../05-tech-stack/17-networking-technologies.md). Explicit 6.42 refinements govern conflicts. Read Blind [Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md), [Game flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/game/architecture/sections/game-flow.md), [Core flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/core-flow.md), [Match skill](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/.ai-core/client/skills/match-architecture/SKILL.md), actual Lobby.service.ts (unavailable) and Core platform index. Match/Host remain target architecture. Pinned Trystero [types](https://github.com/dmotz/trystero/blob/0.27.0/packages/core/src/types.ts) and prior peer.ts source finding used only to justify SDK isolation; full audit later. No new dependencies or external service claims.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-PR01 | Requirements first | Network as integration, not new gameplay |
| NET-PR02 | Game isolation | Game unaware of origin and network |
| NET-PR03 | Engine isolation | Headless technical mechanisms |
| NET-PR04 | Authority and ownership | Authority is external; ownership is local |
| NET-PR05 | Module placement | Extend Match and Core |
| NET-PR06 | Dependency graph | Default deny, existing matrix unchanged |
| NET-PR07 | Contract ownership | Provider semantics and caller ports |
| NET-PR08 | Composition | Explicit factories and lazy acquisition |
| NET-PR09 | Solo route | Direct semantic Game path |
| NET-PR10 | Session context | Separate session/match/mode/connection |
| NET-PR11 | Identity domains | Independent identifiers and contextual freshness |
| NET-PR12 | Trust boundaries | Structural, contextual, semantic checks |
| NET-PR13 | Command flow | Intent not arbitrary state mutation |
| NET-PR14 | Commit boundary | Publication from coherent Game boundaries |
| NET-PR15 | Outcome semantics | Distinct stages and exactly-once effect intent |
| NET-PR16 | Information availability | Project at source, not filter in renderer |
| NET-PR17 | State capability | Full vs limited and controlled replacement |
| NET-PR18 | History and presentation | Separate retention, time and visual truth |
| NET-PR19 | Time separation | External schedule vs logical time |
| NET-PR20 | Transport isolation | SDK details stay behind neutral capability |
| NET-PR21 | Resources | Bounded owned queues and data |
| NET-PR22 | Failure and cleanup | Generation-scoped lifecycle, no fake recovery |
| NET-PR23 | Diagnostics and evidence | Privacy-safe factual observability |
| NET-PR24 | Evolution | Minimal architecture and explicit supersession |

## 3. Decisions

### 7.2.1. Requirements first (NET-PR01)

Alternatives: Generic networking framework; copy Blind; requirements-driven integration.

**Принято:** Choose the third. Preserve NET-REQ01–24 and stage6 invariants. Network exists to deliver two-player engineering Sandbox and Arena, not to introduce an independent gameplay model. Any new transport capability must be traceable to required message semantics or evidence. No mandatory backend, account, paid service or scope reduction. Later refinements cite old ID, new ID, rationale and affected contracts.

Основания: ARCH-PR01/02/18; ARCH-REV02/03/07; NET-REQ01/04/24.

Verification gate: 7.52 requirement trace; verify no source/infrastructure diff.

### 7.2.2. Game isolation (NET-PR02)

Alternatives: Network-aware Game; generic network hooks in Game; public semantic capabilities.

**Принято:** Choose public semantic capabilities. Game knows participants, semantic commands, permissions, state, time, events, recovery and history, but not Host/Client, session, peer, packet, ACK, transport, network clocks, prediction, reconciliation or source. No network role flags, callback for outgoing messages, or protocol DTO in Game even as type-only dependencies. Same semantic command from test, Solo or remote uses same rule path.

Основания: ARCH-PR03; ARCH-GAME01/03; ARCH-MD03; NET-REQ05/11.

Verification gate: 7.48/50 and 9/12: AST/declaration/runtime negative fixture, headless Game test.

### 7.2.3. Engine isolation (NET-PR03)

Alternatives: Expose solver handles to Match; reuse Engine directly in client; keep public Game seam.

**Принято:** Choose Game seam. Engine owns technical math, ECS, physics and time, no networking, application or gameplay rules. Match cannot import Engine or Rapier/bitECS internal handles, including for interpolation or compression. Presentation can implement justified local interpolation using approved existing public types/technical adapters, not direct @engine edge. If future reuse requires new edge, explicit architecture review rather than silently violating 6.3.

Основания: ARCH-MD02/06/07; ARCH-PR04/05; ARCH-REV02; NET-REQ05.

Verification gate: 7.38/48/50: negative import and native-handle leakage tests.

### 7.2.4. Authority and ownership (NET-PR04)

Alternatives: Game instance implies authority; use initiator as authority; distinct roles.

**Принято:** Choose distinct roles. Each Game instance owns its own semantic facts; which committed output is accepted across a session is an external authority policy. Session initiator, endpoint, user, participant, local view and authority are independent identities/capabilities even if same physical device. No authority decision in this substep. Exactly one accountable commit decision for a contested logical operation under selected model; do not infer distributed or single-host topology here.

Основания: ARCH-CO01; ARCH-MATCH02/17; NET-REQ07/08.

Verification gate: 7.3/4/13: compare authority and conflicting command scenario.

### 7.2.5. Module placement (NET-PR05)

Alternatives: New root Network package; put protocol in Core; extend existing owners.

**Принято:** Choose extension of existing owners. Match coordinates session, game-related protocol, authority policy, sync and recovery; Core owns neutral connection, discovery, transport and technical diagnosis. App consumes public read models/intents, Presentation consumes approved observations. No new top-level layer, no separate server app, no new npm workspace. Exact placement within Core (network vs platform tool) and Match children later; this is allocation of responsibility, not frozen tree.

Основания: ARCH-RP baseline; ARCH-MD06–10; ARCH-MATCH21; NET-REQ06.

Verification gate: 7.6/48/50: owner-path trace and merged tree checks.

### 7.2.6. Dependency graph (NET-PR06)

Alternatives: Add reverse callbacks by imports; global network contracts; inject narrow ports.

**Принято:** Choose existing allowed matrix. Import, reexport, type-only and dynamic import count. Callbacks/data flow in opposite direction are not import edges. Core may not import Config or Assets; pass neutral parameters from composition/Match. App cannot import Presentation or Game mutation; Match cannot import App, raw SDK or Engine; Presentation cannot import Match. No new inter-area edge; internal subgraphs checked as design develops.

Основания: ARCH-MD01/04–09/15–18; ARCH-REV06; NET-REQ05/06.

Verification gate: 7.50 and 9/12: explicit matrix and transitive closure, negative fixtures.

### 7.2.7. Contract ownership (NET-PR07)

Alternatives: Shared giant network.types; duplicate domain schema; owner-defined leaf contract.

**Принято:** Choose owner-defined narrow contracts. Game semantic types from @game only; Core exports neutral transport operations/data/status and adapter capabilities; Match owns message envelopes, payload mapping, session generation and protocol errors. App/Presentation consume their allowed public ports. Lower modules never import caller definitions. If a consumer needs abstract dependency, define minimal caller-owned port and inject adapter from composition or allowed dependency; no reverse import. No global mutable context or generic manager.

Основания: ARCH-CO02–04; ARCH-MD04/12; ARCH-PR16; NET-REQ06/10.

Verification gate: 7.6/20/49/50: contract placement and no barrel cycle.

### 7.2.8. Composition (NET-PR08)

Alternatives: Import starts room; global singleton transport; explicit session-owned factories.

**Принято:** Choose explicit composition. Bootstrap/app setup provides factories/config, not live connections. Match acquires connection only on multiplayer intent; no side effects on import. Per-session mutable resources isolated, immutable definitions may be shared if safe. Explicit owner of subscription, timer, queue and connection; no DI framework or service locator. SDK object confined to Core adapter unless narrow technical exception documented without changing Match boundary.

Основания: ARCH-MD05; ARCH-CORE03–08; ARCH-MATCH05; NET-REQ03/06/20.

Verification gate: 7.5/11/48: import spy, cancel before/after acquire and release counts.

### 7.2.9. Solo route (NET-PR09)

Alternatives: Mandatory common wire protocol; fake offline room; direct standalone.

**Принято:** Choose direct standalone. Match starts Full Game with semantic config and direct submit/step; no room, protocol codec, peer, signaling, ICE, mandatory loopback or network lifecycle. Shared reusable game orchestration may be called directly; common semantic rules do not imply identical I/O pipelines. Solo remains possible after multiplayer failure and cleanup. Cold-cache offline startup remains outside guarantee.

Основания: ARCH-MATCH03; TS-NT04; NET-REQ03.

Verification gate: 7.5/48/51: Solo with transport factory deliberately throwing if invoked.

### 7.2.10. Session context (NET-PR10)

Alternatives: One connected/playing flag; game-owned lobby; independent state owners.

**Принято:** Choose separate state machines. Match/session owns external room/roster/readiness/lifecycle; Match gameplay lifecycle owns current run and capabilities; Game owns lifecycle and semantic mode/phase; Core owns connection state; App owns UI navigation/menu. A connection-open event cannot mark ready or active. Lobby ready is not Arena preparation ready. Cross-state transitions are explicitly coordinated, not mirrored by shared mutable boolean. Session owns at most one published active Match; internal execution model 7.5.

Основания: ARCH-MATCH02/04–06; UX-SL08–14; NET-REQ08/09/20.

Verification gate: 7.11/17/18/41: open-but-unadmitted and changed readiness revision.

### 7.2.11. Identity domains (NET-PR11)

Alternatives: PeerId as ParticipantId; tick as universal identity; separated mapping.

**Принято:** Choose separation. Game IDs belong to logical world timeline, not transport. Match binds admitted external endpoint to semantic participant and checks current session/run/connection context before routing; local generation and wire generation need not be same value. Numeric Game IDs and tick may repeat across replacement/restore; external freshness needs contextual identity and explicit rebase, never global hidden allocator/revision disclosure. Exact identity format and rollover deferred 7.13/22.

Основания: ARCH-PR09; ARCH-CO06; ARCH-PROJ07/11; NET-REQ08/10.

Verification gate: 7.13/15/22/36: reused IDs, stale callbacks and generation mismatch.

### 7.2.12. Trust boundaries (NET-PR12)

Alternatives: Trust DTLS; trust peer participant field; layered validation.

**Принято:** Choose layered validation. Core validates technical frame/transfer bounds and reports actual endpoint; Match validates application envelope/schema, negotiated version, role/admission, freshness, sequence and rate before routing; Game validates semantic action/scope/permissions in actual context. Structural schemas in Match are wire contracts, not duplicate Game rules; Game may independently validate domain DTO. Rejection at one layer cannot be bypassed by another. Encryption protects transit, not honesty; no full anti-cheat or trusted rank.

Основания: ARCH-PR15; ARCH-CO07; TS-NT13/15; NET-REQ11/21.

Verification gate: 7.15/21/27/45/46: spoof, invalid finite value, unauthorized valid action and hostile host limitations.

### 7.2.13. Command flow (NET-PR13)

Alternatives: Remote writes transform/ECS; UI calls Game directly; semantic routing.

**Принято:** Choose semantic routing. App submits intent via Match; Match owns mapping and pending external requests; Game alone admits and executes commands, decides construction/cost/control/combat rules. Transport completion is not acceptance. Validate before queueing and revalidate at Game's selected execution phase. Local and remote gameplay paths share semantic rule and permission checks; common protocol/Local Transport for multiplayer symmetry evaluated 7.5, not a requirement for Solo. No direct SDK callback steps Game.

Основания: ARCH-MATCH07–10; ARCH-GAME10; NET-REQ11/12.

Verification gate: 7.27–29: concurrent edits and permission change after external receipt.

### 7.2.14. Commit boundary (NET-PR14)

Alternatives: Send from arbitrary callback; publish partial topology; committed scoped sample.

**Принято:** Choose coherent observation at completed P11 tick, including allowed boundary-only facts when source contract explicitly exposes them. Preserve P0–P11 incl P5b and P10/P11 distinction; no network callback interleaves a protected phase. Tick success and postcommit publishing error separate. A graph change, group bindings and dependent permitted facts must be consistent. One tick may have distinct scoped boundary reads; do not leak full continuationRevision or use tick alone for external freshness.

Основания: ARCH-REV05; ARCH-PROJ05/11; ARCH-CO10; NET-REQ13/15.

Verification gate: 7.25/31/34/36: split/merge coherent sample, delayed send and fault after commit.

### 7.2.15. Outcome semantics (NET-PR15)

Alternatives: ACK as success; resend new ID on timeout; correlated explicit outcome.

**Принято:** Choose distinct outcomes. Match tracks local intent, queued/send completion, remote receive/validation, Game admission and committed result separately. Transport or protocol ACK cannot prove Game commit. Duplicates must not cause repeated effects within accepted context; do not promise exactly-once network delivery. Unknown outcome is explicit, never automatically reissue with new identity; recovery may reconcile state/result according to protocol. Game does not own ACK/sequence or delivery dedup.

Основания: ARCH-CO11/12; ARCH-MATCH09/15/18; NET-REQ12.

Verification gate: 7.22/23/29: duplicates and failure before/after P11.

### 7.2.16. Information availability (NET-PR16)

Alternatives: Send all then hide; Match recreates availability; Game-owned scoped projection.

**Принято:** Choose Game-owned scope. Only approved per-participant fields, relations and events may leave domain boundary; Match binds recipient, selects correct public projection and encodes without widening. No hidden world, native bytes, global allocator, pending FIFO, continuationRevision or forbidden metadata/counts. Availability differs from interaction permission, visibility, ownership and technical relevance. Fail closed on projection failure. No side-channel-free or modified-host guarantee.

Основания: ARCH-PROJ02–08/14–16; ARCH-REV04; NET-REQ14/21.

Verification gate: 7.31/33/35/45: hidden relationship, unknown vs zero, recipient mix-up and metadata inspection.

### 7.2.17. State capability (NET-PR17)

Alternatives: Full game clone on all clients; apply arbitrary delta in Game; scoped DTO replacement.

**Принято:** Choose controlled scoped apply. Full Game supports trusted checkpoint/history maintenance, Limited Game supports safe available reads, bound scope and controlled apply. Limited submit/step not baseline; prove closure before optional execution. Network Full Snapshot is full for recipient scope; Delta if chosen reconstructed and validated outside Game, then applyParticipantState. No arbitrary remote native restore, generic setter or invented missing data. Authority choice does not modify Game capability vocabulary.

Основания: ARCH-GAME06/07/13–16; ARCH-PROJ09–13/18; ARCH-REV04; NET-REQ14/17/18.

Verification gate: 7.30–36/39: old/invalid update, missing base, no unsafe limited execution.

### 7.2.18. History and presentation (NET-PR18)

Alternatives: One universal history; render correction mutates physics; owner-specific history.

**Принято:** Choose separate stores by owner/purpose: Game History of trusted complete checkpoints, network baseline/command histories if required in Match, interpolation buffer in Match coordination or Presentation according to 7.38, presentation state in Presentation, Blueprint library in App. Do not retain native checkpoint or hidden full state in network history. Visual smoothing/camera/local preview cannot change domain truth; on replacement invalidate stale views/effects and rebase external buffers. No mandatory prediction or rollback.

Основания: ARCH-CO17/18; ARCH-PROJ11/20; ARCH-REV04; NET-REQ17/18.

Verification gate: 7.32/38/39/42: separate memory accounting, stale effects after replacement.

### 7.2.19. Time separation (NET-PR19)

Alternatives: Network clock drives physics; frame determines tick; explicit time mapping.

**Принято:** Choose separate Game fixed logical step, external monotonic time/debt, transport arrival time, mapped peer time and render time. Match schedules; Core offers technical monotonic clock and delivery timestamps as needed. Network rates independent of simulation; no direct subtraction of clocks with different origins. No retroactive mutation or invented elapsed ticks. Delay compensation evaluated only outside Game using allowed capabilities.

Основания: ARCH-PR10; ARCH-REV05; ARCH-MATCH11–14; NET-REQ13.

Verification gate: 7.25/26/37/40: clock skew, jitter, debt and boundary order.

### 7.2.20. Transport isolation (NET-PR20)

Alternatives: Expose Trystero Room through Match; common generic manager; capability-based neutral port.

**Принято:** Choose narrow neutral transport. Core adapter translates real endpoint identity, bytes, delivery status, technical errors and cleanup into its own contract. Match chooses protocol policy using explicitly advertised capabilities; no guarantee per-action QoS. Pinned Trystero creates default data channel, so makeAction is not independently ordered/unreliable. Do not force all transports into fictional semantics or fallback silently; 7.6–12 define actual API and 7.47 rechecks adequacy.

Основания: ARCH-CORE17/19; ARCH-MD06/09; TS-NT11/12; NET-REQ19.

Verification gate: 7.6/8/12/47: unsupported QoS and backpressure failure visible.

### 7.2.21. Resources (NET-PR21)

Alternatives: Unbounded retry buffers; share mutable buffer everywhere; bounded ownership.

**Принято:** Choose bounded resources at every asynchronous boundary. Separate pending app payload, native buffered bytes, transfer reassembly, decode/validation staging, retained history and presentation buffers; explicit charge and limits before allocation, no silent critical-message drop. Transfer owns data or documented immutable borrowed lifetime; cannot mutate queued buffer. Backpressure must propagate typed outcome/cancellation to caller; obsolete replaceable samples may coalesce only per message policy. Quantitative limits remain 7.24/46/47.

Основания: ARCH-CO07/08/16; TS-NT14; NET-REQ19/22.

Verification gate: 7.24/46/47: queue flood, cancellation, retained copies and unknown outcome.

### 7.2.22. Failure and cleanup (NET-PR22)

Alternatives: Infinite retry; stale callback mutates replacement; explicit cancellation.

**Принято:** Choose owner-scoped state transitions and disposal. Invalidate admission/generation, stop producer, cancel pending tasks, detach listeners, release owned resources in dependency-safe order. Local control neutralization distinct from actual remote receipt; authority input expiry required policy. Expected rejection, transport failure, protocol violation, Game fault, unknown commit and postcommit delivery issue separate. Reconnect cannot fabricate result or restore dead authority; no automatic migration/replay choice here.

Основания: ARCH-CO11–16; ARCH-MATCH05/18/19; NET-REQ20/23.

Verification gate: 7.11/41–44: late acquisition, repeated dispose, lost result and host failure.

### 7.2.23. Diagnostics and evidence (NET-PR23)

Alternatives: Global telemetry; log raw packets; owner metrics and test evidence.

**Принято:** Choose per-owner diagnostic read models: Core technical route/channel/queue facts, Match protocol/session/sync/command timing, Game semantic outcome/commit without network labels, Presentation frame data, App localized status. No secrets, SDP, raw private state or unnecessary IP in default logs; unknown metric not zero. Test public boundaries and actual SDK/network separately. Local transport tests don't prove real P2P. No runtime tests in design stage.

Основания: ARCH-CORE07; ARCH-MATCH22; TS-NT17/19; NET-REQ23/24.

Verification gate: 7.46/51/52 and 11/13: redaction, real devices, independent contexts and fault injection.

### 7.2.24. Evolution (NET-PR24)

Alternatives: Freeze all candidates now; silently revise earlier docs; staged decisions.

**Принято:** Choose staged refinement. No new source paths mandatory until 7.50; preserve 6.41 existing owners and 6.42 clarifications. Separate requirements, candidates, decisions, calculated estimates, verified implementation and open risks. 7.3 decides authority; 7.5 instance/execution model; 7.6–47 detailed contracts; 7.48–52 integrated graph and review. Delegated decisions avoid repetitive approvals but do not authorize deployment, paid infrastructure or removing required multiplayer. Record conflicts with earlier IDs and evidence gates.

Основания: ARCH-PR18; ARCH-MD20; ARCH-REV09–12; NET-REQ24.

Verification gate: 7.52: unique IDs, all paths and dependencies, explicit unresolved feasibility.

## 4. Normative boundary and dependency matrix

```mermaid
flowchart TD
 Bootstrap --> App
 Bootstrap --> Match
 Bootstrap --> Presentation
 Bootstrap --> Core
 Bootstrap --> Game
 Bootstrap --> Config
 Bootstrap --> Assets
 App --> Match
 App --> Core
 App -. "types / approved pure API" .-> Game
 App --> Config
 App --> Assets
 Match --> Presentation
 Match --> Core
 Match --> Game
 Match --> Config
 Presentation -. "types only" .-> Game
 Presentation --> Core
 Presentation --> Config
 Presentation --> Assets
 Game --> Engine
```

Rows import columns; + allowed public capability subject to owner constraints; T type-only; T/P type-only or explicitly approved pure getter; × forbidden; — self. Identical area-level matrix to 6.3. Network adds no area edge.

| From / To | Bootstrap | App | Match | Presentation | Core | Game | Engine | Config | Assets |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bootstrap | — | + | + | + | + | + | × | + | + |
| App | × | — | + | × | + | T/P | × | + | + |
| Match | × | × | — | + | + | + | × | + | × |
| Presentation | × | × | × | — | + | T | × | + | + |
| Core | × | × | × | × | — | × | × | × | × |
| Game | × | × | × | × | × | — | + | × | × |
| Engine | × | × | × | × | × | × | — | × | × |
| Config | × | × | × | × | × | × | × | — | × |
| Assets | × | × | × | × | × | × | × | × | — |

Design graph check: 9 nodes, 21 directed edges (including restricted type/pure edges), no cycle by DFS active-stack detection. One valid topological order (consumer before provider): Bootstrap → App → Match → Presentation → Assets → Config → Game → Engine → Core. This is the explicitly listed group graph, not real source closure. External SDK allowlist from stage5/6 remains; Trystero/RTC browser objects only Core technical adapter. Config values pass by injection; Core imports no Config. App may use approved neutral Core tools but must not bypass Match to open a gameplay room. Presentation must not use Core transport to run synchronization.

### 4.1 Candidate internal Match design graph

This is responsibility-level dependency hypothesis, not final filesystem or permission to create new files. GamePort/TransportPort denote permitted public capabilities or locally owned injected interface; leaf contracts not common global package. Runtime flow may be bidirectional through calls/subscriptions without reverse imports. Coordinator is composition owner, not all state owner.

```mermaid
flowchart TD
 Coordinator --> Session
 Coordinator --> GameplayLifecycle
 Coordinator --> Protocol
 Coordinator --> Sync
 Coordinator --> Input
 Coordinator --> PresentationBinding
 Coordinator --> Diagnostics
 Session --> Protocol
 Session --> SessionContracts
 GameplayLifecycle --> GamePort
 GameplayLifecycle --> Input
 GameplayLifecycle --> Sync
 GameplayLifecycle --> PresentationBinding
 Protocol --> TransportPort
 Protocol --> SessionContracts
 Sync --> GamePort
 Sync --> ProtocolContracts
 Input --> GamePort
 Input --> ProtocolContracts
 PresentationBinding --> ScopedReadContracts
 Diagnostics --> DiagnosticContracts
```

Candidate grouped graph: 14 nodes, 21 edges, no cycle by same DFS; order Coordinator → Diagnostics → DiagnosticContracts → GameplayLifecycle → PresentationBinding → ScopedReadContracts → Sync → Input → ProtocolContracts → GamePort → Session → Protocol → SessionContracts → TransportPort. Do not interpret as approval of concrete imports. In particular ProtocolContracts are leaf types, not Protocol runtime/barrel; SessionContracts are data-only, no dependency on Session controller; Sync and Input do not import Coordinator. Final owner ports and actual graph 7.48–50. Core graph follows tool/adapter dependency direction of 6.28; no Match import.

## 5. Ownership matrix

| Fact / resource | Canonical owner | External consumer / permitted operation | Prohibited |
| --- | --- | --- | --- |
| Game participant, permissions, control binding | Game domain | Match passes authorized semantic participant and command | Peer ID or external seat is Game identity |
| Entity/connection/group, damage, resource, energy/signal | Game owner domains per 6.42 | Scoped projection or public operation | Network writes ECS or recreates gameplay rules |
| Technical body/constraint state | Engine under Game lifetime | Game technical public contract | Match imports solver |
| Logical tick and commit | Game | Match requests explicit step if supported | Network callback changes tick |
| Full checkpoint, Game History | Game; retained external trusted handle owner if acquired | Eligible maintenance capability | Remote native bytes or history as protocol buffer |
| Available-state projection and allowed event facts | Game | Match obtains recipient-scoped owned DTO | Renderer hides secret fields |
| External acceptance authority | Match policy | Session/runner coordination | Full Game implies authority |
| External session / roster / readiness / config revision | Match session | App reads and requests | Store as independent authority |
| Current run, lifecycle, generation, runner debt | Match lifecycle/runner | App status and actions | Connection owns game phase |
| Endpoint/RTC/relay/technical buffers | Core transport adapter | Match via neutral port | SDK exposed to App/Game |
| Endpoint-to-participant binding, negotiated compatibility | Match session/protocol | Router validates current context | Trust participantId from peer |
| Envelope/sequence/ACK/request and dedup | Match protocol | Command and sync coordination via narrow port | Game ACK field |
| Pending external intent/results | Match input/protocol owner split later | App observes status | Recreate new command on unknown result |
| Network snapshot baseline/history | Match sync (if selected) | Reconstruct validated scoped DTO | Native full checkpoint or hidden data |
| Interpolation samples | Match coordination / Presentation split in 7.38 | Read-only visual sample | Write authoritative transform |
| Visual pose, camera, effects | Presentation | Match binds and App reads approved feedback | Simulate damage or cost |
| UI menu, local draft, preferences and Blueprint library | App | Match consumes permitted requests/config | UI readiness or draft authoritative |
| Defaults/limits | Config passive values | Composition supplies copied validated params | Mutable room/queue global config |
| Resource composition | Bootstrap and explicit resource owner | Inject factories/ports | Service locator or import-time acquisition |

Single writer is scoped to a fact within one instance/lifetime. A copied read model is not a second canonical writer; stale retained values must not authorize later operations. Full/limited scope and external authority are orthogonal. Final subdivision of pending results/interpolation buffers is intentionally deferred, not two owners simultaneously.

## 6. Contract and data boundaries

Conceptual TypeScript only (illustrates direction and ownership, not final names, wire schemas, complete operations or source additions):

```ts
// Core-owned neutral types, no @game import.
type tDeliveryStatus =
  | { kind: 'queued' }
  | { kind: 'localComplete' }
  | { kind: 'rejected'; reason: string };

interface iTransportSample {
  readonly endpoint: string; // technical endpoint key, not participant ID
  readonly bytes: Uint8Array;
}

interface iTransportPort {
  send(endpoint: string, ownedBytes: Uint8Array): Promise<tDeliveryStatus>;
  subscribe(listener: (sample: iTransportSample) => void): () => void;
  dispose(): Promise<void>;
}

// Match-owned concept, not a wire envelope or SDK type.
interface iAdmittedContext {
  readonly sessionGeneration: string;
  readonly connectionGeneration: string;
  readonly participant: import('@game').tParticipantId;
}

// Match must validate before choosing a public Game semantic operation.
// Do not pass iAdmittedContext into Game.
```

The example endpoint/generation strings are illustrative only; actual identifier types, status transitions, cancellation, delivery capabilities and receive-buffer custody set in 7.6/13/19–24. TypeScript readonly does not make Uint8Array contents immutable; explicit custody/copy rules required. tParticipantId is candidate stage6 public semantic ID, not asserted implemented export. Core does not use this Match context. No new Game method proposed here.

### 6.1 Public boundaries and validation

| Boundary | Accepts | Checks | Outputs |
| --- | --- | --- | --- |
| Core adapter ingress | Untrusted frame/transfer + technical endpoint | Limits, native errors, transfer integrity | Bounded data/technical context |
| Match protocol ingress | Unknown decoded envelope / bytes | Version, type, shape, endpoint, generation, state, sequence, limits | Validated external intent/state candidate |
| Game admission | Semantic command + domain context | Participant, rule/target/permission, queue/context | Domain admission, not receipt ACK |
| Game commit | Sealed domain operations | P0–P11, revalidation, invariants | Committed facts or explicit reject/fault |
| Match sync apply | Authorized reconstructed scoped DTO | Freshness, compatibility, scope candidate and safe public apply | Coherent local read or recovery |
| Presentation/App | Approved read models/events | View lifetime, stale effects, UI status | Visual/UI result, never domain write |

```mermaid
sequenceDiagram
 participant C as Core transport
 participant P as Match protocol
 participant R as Match runner
 participant G as Game
 participant V as Presentation/App
 C->>P: bounded incoming sample
 P->>P: validate external context and schema
 P->>R: eligible semantic intent
 R->>G: public admission
 G-->>R: admission result
 R->>G: explicit step at valid boundary
 G-->>R: committed outcome / rejection / fault
 R->>P: permitted outcome and sample
 P-->>C: encode and send (if applicable)
 R-->>V: scoped read/event
```

This shows information flow, not import edges or final timing. No synchronous receive handler directly enters protected Game phase. A send completion is not domain commit. In Solo the Core transport and protocol path are absent. An unexpected precommit fault stops unsafe use; after commit, send failure does not invalidate Game facts.

## 7. Lifecycle and cancellation principles

Per attempt, external generation is checked at acquire completion, callback routing, queue acceptance and delivery/apply boundary. Acquisition has explicit owner even before publication. A stale completion is disposed by acquiring owner, not attached to replacement. Cleanup stops new intents first, neutralizes local control while old capability is usable, invalidates affected contexts, stops producers/runner, detaches subscriptions, cancels transfers/timers and releases owned Game, Presentation and transport resources according to actual dependencies. Exact ordering and failure policy 7.11/18/44. Do not claim remote neutralization from local cancellation; design expiry on authority. Cleanup idempotent, collect diagnostics; no guaranteed asynchronous unload delivery.

```mermaid
stateDiagram-v2
 [*] --> Acquiring
 Acquiring --> Ready: required resources + current context
 Acquiring --> Closing: cancel / stale / failure
 Ready --> Closing: leave / invalidate / fault
 Closing --> Released: owned cleanup completed or recorded failure
 Released --> [*]
```

Generic resource-owner lifecycle, not final connection/session/game state machine. A recoverable interruption can retain explicitly owned session resources under later policy, but cannot reuse obsolete connection context.

## 8. State category separation

| Category | Owner and role | External transmission |
| --- | --- | --- |
| Full Game State | Game full semantic read | Not default recipient payload |
| Participant State | Game permitted semantic DTO | Allowed for bound scope |
| Game Snapshot | Game opaque trusted checkpoint | Never arbitrary remote native bytes |
| Full Network Snapshot | Match protocol representation of complete recipient scope | Candidate |
| Delta Network Snapshot | Match changes relative to confirmed base | Optional; reconstruct before Game apply |
| Game History | Game bounded checkpoints | Not protocol |
| Network History | Match baseline/state transfer retention | Scoped and bounded if needed |
| Command History | Match external correlation/dedup/replay policy | Bounded; no hidden Game FIFO |
| Interpolation Buffer | external visual coordination owner to finalize | Scoped samples |
| Prediction History | Match, only if prediction selected/proven | Optional, not full hidden simulation |
| Presentation State | Presentation visual resource/read state | Not authority |
| Blueprint | Game portable semantic description; App local library custody | Explicit approved transfer/placement only |

Same tick may have different allowed boundary facts; do not expose hidden continuationRevision as wire freshness. Network uses own contextual revision/order. Unknown ≠ zero; loss of availability ≠ destruction. Application of a new scoped state renews limited incarnation as 6.27; invalidate stale views and rebind where required. No historical event replay automatically from replacement.

## 9. Blind transfer and adaptations

| Evidence at pinned Blind revision | Classification | RP application |
| --- | --- | --- |
| Match flow: App -> Match -> Game, transport through Core | Target design | Preserve logical division, RP Presentation sibling |
| Game flow: source-independent commands and full/limited APIs | Target design | Preserve, limited execution stricter pending proof |
| Match skill: same host/guest path and Local Transport | Target design | Evaluate execution in 7.5; Solo direct mandatory |
| Core flow: tool owns adapter, state and API | Target design plus existing platform tooling | Neutral transport contract, exact folder later |
| Lobby.service.ts returns unavailable | Stub | No inference of working lobby/network |
| Core platform index exports actual tool APIs | Actual code | Follow public entrypoint style, not native platform scope |
| Blind Host / Full+Delta / prediction / compensation | Target design | Separate authority choice and engineering budget, no automatic adoption |
| Blind Engine renderer/math and package structure | Different project | RP no direct Client -> Engine; one root npm ESM |

No Blind mutation or automatic import of Bluetooth, Online server, native platforms or matchmaking. Actual transport feasibility and provider terms remain conditional.

## 10. Candidate placement and negative boundaries

Existing 6.41 paths to retain: apps/client/src/match/index.ts, createMatchCoordinator.ts, match.types.ts; session/createSessionController.ts, lifecycle/startSoloMatch.ts, input/createMatchInputBridge.ts, runner/simulationRunner.ts, readModels/captureScopedSample.ts, presentation/bindMatchPresentation.ts, events/createMatchSubscriptions.ts, diagnostics/getMatchMetrics.ts. These are designed paths, not claimed implemented. New session/protocol/sync/authority/recovery responsibilities extend Match, neutral transport/discovery/connection/diagnostics extend Core. Precise names, files and dependencies 7.50. No empty scaffolding.

| Example | Design verdict |
| --- | --- |
| Match imports Core transport public entry | Allowed if selected |
| Core adapter imports Trystero | Allowed conditional pin / adapter only |
| Core imports Config network values | Forbidden; inject |
| Core imports @game even type-only | Forbidden |
| Match imports App lobby store | Forbidden |
| App directly opens gameplay RTC room via Core | Forbidden by operation ownership even if general App -> Core edge allowed |
| Match imports @engine for prediction or math | Forbidden |
| Presentation imports public Game projection type | Allowed |
| Presentation imports Match protocol or Game create/step | Forbidden |
| Game imports network snapshot type or ACK callback | Forbidden |
| Game uses @engine technical operation | Allowed through public boundary |
| Game receives semantic command from external consumer | Allowed |
| Match applies validated Participant State through public API | Allowed subject to capability |
| Remote binary data passed to Rapier restore | Forbidden |

Actual AST checks must resolve aliases, relative imports, barrel reexports, dynamic literal imports, type imports and transitive closure; test negative fixture per forbidden edge. No actual source graph yet. Grouped DAG counts are not file-level proof.

## 11. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-PRR01 | Network-specific type or callback enters Game | Critical | 7.48/50;9/12 | actual headless closure incl type/reexport/dynamic |
| NET-PRR02 | Engine directly imported by Match/Presentation for math or handles | Critical | 7.38/50;9/12 | negative import fixture |
| NET-PRR03 | Authority inferred from Full Game or creator role | Critical | 7.3/4/13;11/13 | separate identity and capability matrix |
| NET-PRR04 | Core imports Match protocol or Config | Critical | 7.6/50;9/12 | actual dependency closure and injected settings |
| NET-PRR05 | New root Network or global contracts bypass ownership | High | 7.48/50;12 | path/owner and public contract review |
| NET-PRR06 | Type-only/barrel cycle hides forbidden dependency | Critical | 7.50;9/12 | resolver negative tests and actual DAG |
| NET-PRR07 | Import-time connection or global mutable session | Critical | 7.5/11/48;11/13 | no side effect on import, isolated instances |
| NET-PRR08 | Solo forced through wire or loopback | Critical | 7.5/48;11/13 | throwing transport factory not called |
| NET-PRR09 | Connection readiness conflated with Game phase | Critical | 7.17/18;11/13 | independent state machines and config revision |
| NET-PRR10 | Stale endpoint or repeated Game ID accepted as current | Critical | 7.13/22/36;11/13 | context/generation replacement fixture |
| NET-PRR11 | Transport identity or schema substitutes for Game authorization | Critical | 7.15/21/27/45;11/13 | valid payload unauthorized action denied |
| NET-PRR12 | External callback mutates protected Game tick or ECS | Critical | 7.27/34;11/12 | boundary/reentrancy and forbidden access |
| NET-PRR13 | Partial topology or hidden revision published | Critical | 7.31/34/36;11/13 | coherent split/merge and scope review |
| NET-PRR14 | ACK mistaken for commit or replay duplicates effects | Critical | 7.23/29;11/13 | lost result, duplicate and ambiguous outcome |
| NET-PRR15 | Recipient or metadata leak despite scoped entity data | Critical | 7.31/35/45;11/13 | per-field/relationship/meta redaction tests |
| NET-PRR16 | Limited step or arbitrary native restore accepted | Critical | 7.36/39;11/13 | capability and trusted provenance checks |
| NET-PRR17 | Network history coupled to Game history or render truth | Critical | 7.32/38/39;11/13 | owner separation and stale correction test |
| NET-PRR18 | Wall clock/debt changes logical simulation rules | Critical | 7.25/26;11/13 | fixed-step and external clocks |
| NET-PRR19 | Transport adapter claims unsupported QoS or bypasses bounds | Critical | 7.8/12/47;11/13 | tagged source plus real loss/HOL tests |
| NET-PRR20 | Mutable queued buffer aliased or memory accounting incomplete | Critical | 7.24/46/47;11/13 | copy/transfer lifetime and peak memory |
| NET-PRR21 | Obsolete acquisition/subscription survives dispose | Critical | 7.11/44;11/13 | late resolve, repeated leave and cleanup |
| NET-PRR22 | Diagnostics leak secrets or report false success | High | 7.46/48;11/13 | redaction and error taxonomy |
| NET-PRR23 | Design DAG or mock success claimed as runtime evidence | High | 7.51/52;12/13 | actual file graph and physical networks |
| NET-PRR24 | Earlier architecture silently superseded by later candidate | High | 7.48/50/52;8 | explicit ID and contract impact review |

All risks open; inherited ARCH-MDR, ARCH-COR, ARCH-PROJR, ARCH-MATCHR and TS-NTR source risks remain intact, not deduplicated or closed. NET-REQR baseline preserved. 7.51 maps risk IDs to scenarios/oracles, 7.52 checks coverage. No runtime pass implied.

## 12. Completion and handoff

24 decisions, 24 risk records (20 Critical, 4 High). Existing area matrix unchanged. Two grouped design graphs checked acyclic, no file-level/runtime claim. Source signatures, exact Core folder, local execution topology, local view instance count, protocol, transport selection and recovery policy intentionally unresolved. Owner delegated design decisions; no repeated confirmation needed within scope. No code, installs, services or Blind changes. Next 7.3 — Network Authority: compare host, distributed, object ownership, lockstep, snapshot-based and hybrid models for both modes and select a justified direction. Completion requires saved-content and diff verification.
