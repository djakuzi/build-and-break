# 6.25 — Game State & Snapshots

**Проект:** Rivet Paradox.
**Блок:** Game State & Recovery, 1/3.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Native checkpoint and continuation feasibility remain open.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Game Core](10-game-core-and-public-api.md), [World](11-game-world-and-entities.md), [Contracts](04-contracts-and-ownership.md), [ECS](07-ecs-architecture.md), [Physics](08-physics-architecture.md), [Time](09-time-and-simulation-infrastructure.md), [Participants](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md), [Storage tech stack](../05-tech-stack/16-storage-and-serialization.md), gameplay owner decisions 6.15–24.
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) distinguishes full simulation state, participant available state and controlled restoration, requires all next-tick facts and excludes graphics/UI/network state. History optional, bounded and independent. This is target architecture, not evidence of implemented Rivet checkpoint runtime. TS-SS16 selects domain checkpoint plus candidate native physics bytes; TS-SS17 version-bound validated restore, no arbitrary untrusted WASM bytes; TS-SS18 bounded internal history. ARCH-ECS19, ARCH-PHY23/24, ARCH-WORLD18, ARCH-PCE23 and ARCH-GAME13–16 establish semantic remapping and candidate restore. This step defines full continuation composition and controlled restore boundary. Retention/branch/replay policy 6.26, scoped projections/apply 6.27, network 7, external serialization 6.32.

Alternatives: raw ECS dump, solver-only snapshot, transform recreation, whole runtime object graph, or explicit owner continuation plus opaque compatible Physics payload. Select last. No implementation or native API verification in this step.

## 2. Invariants

Full snapshot != ordinary state view != participant state != Blueprint != history. Capture coherent boundary only; owned independent data, no mutable aliases or native World lifetime. Stable semantic IDs plus snapshot-local technical associations, never old runtime refs. Complete continuation, not just visible facts. Exact verified compatibility, genuine trusted in-process handle, no raw untrusted binary. Candidate restore then validated swap, failure/cleanup distinguished. Logical tick and continuation revision separate, new incarnation on replacement. No UI/transport/wall time/external storage/network roles.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-STATE01 | Continuation boundary |
| ARCH-STATE02 | Canonical ownership and composition |
| ARCH-STATE03 | Committed capture boundaries |
| ARCH-STATE04 | Tick and boundary revision |
| ARCH-STATE05 | Opaque checkpoint ownership |
| ARCH-STATE06 | Compatibility manifest |
| ARCH-STATE07 | World identity and allocators |
| ARCH-STATE08 | ECS capture and hydration |
| ARCH-STATE09 | Physics payload and association |
| ARCH-STATE10 | Technical boundary state |
| ARCH-STATE11 | Participants and admitted commands |
| ARCH-STATE12 | Domain continuation inventory |
| ARCH-STATE13 | Logical time, RNG and ordering |
| ARCH-STATE14 | Serializable semantic data |
| ARCH-STATE15 | Validation and resource bounds |
| ARCH-STATE16 | Capture pipeline and independence |
| ARCH-STATE17 | Restore candidate preparation |
| ARCH-STATE18 | Atomic publication and lifecycle |
| ARCH-STATE19 | Public API and scope |
| ARCH-STATE20 | Events, replay and boundary discontinuity |
| ARCH-STATE21 | Memory accounting and lifetime |
| ARCH-STATE22 | File organization and dependencies |
| ARCH-STATE23 | Verification and feasibility |

### 6.25.1. Continuation boundary (ARCH-STATE01)

Alternatives: Serialize whole runtime; transforms only; native solver bytes only.

**Принято:** Full snapshot is owned coherent semantic continuation plus trusted opaque Physics checkpoint and association data. Owner domains keep canonical live facts; state coordinator collects and hydrates, not a second world model. Ordinary read state is a copied semantic view, participant state scoped and separately applicable (6.27), Blueprint portable creation description, history bounded snapshot retention (6.26). Blind game-flow explicitly separates full restore from limited-state apply and requires timers/effects/IDs/RNG and pending calculations. No source-specific state or network protocol.

Основания: ARCH-GAME13–17; TS-SS16–18; Blind game-flow.

### 6.25.2. Canonical ownership and composition (ARCH-STATE02)

Alternatives: Global GameState store duplicates ECS and domain registries.

**Принято:** Explicit fixed owner sections, each owner captures only canonical facts and necessary continuation; references use semantic IDs across sections, not duplicate mutable health/charge/pose/membership. Definitions immutable exact compatible catalog and world/mode definitions referenced by manifest, not deep copied every snapshot. Physics owns actual body pose/velocity/mass and native continuation; World owns semantic association, Construction authored configuration/local frames. Damage canonical character/part/edge condition (ARCH-DMG10). Rebuild derived adjacency, query and projection indexes; if a cache/history-dependent value influences next tick and cannot be rebuilt equivalently, classify as continuation, not disposable cache. No dynamic all-state registry or generic recursive object serializer.

Основания: ARCH-CO01/17; ARCH-ECS19; ARCH-WORLD18; ARCH-DMG10; ARCH-DEF17.

### 6.25.3. Committed capture boundaries (ARCH-STATE03)

Alternatives: Capture during physics callback; capture while partial mutation; only tick number identifies state.

**Принято:** Capture synchronously from full ready/paused Game at safe idle boundary after complete initialization or P11 and between admitted commands, including pending queue as it exists at capture. No capture during step, restore, disposal or protected mutation; baseline also reject capture during subscriber delivery to keep lifecycle simple (ordinary coherent reads still allowed). Internal scheduled history capture uses designated postcommit point before external callbacks, see 6.26. Faulted Game may expose safe status and already independent retained checkpoint via authorized history policy, never capture uncertain live state. No unresolved P2/P5/P6/P7 transient reservations/evidence at boundary; explicitly supported long processes persist own state. Capture failure read-only; fault only if actual integrity uncertain.

Основания: ARCH-SYS21/22; ARCH-GAME08/13/22; ARCH-PCE21; ARCH-PHY23.

### 6.25.4. Tick and boundary revision (ARCH-STATE04)

Alternatives: Tick is globally unique; increment tick on admission; wall-clock timestamp identifies snapshot.

**Принято:** Persist completedTick and positive/nonnegative safe integer continuationRevision candidate, initial 0. Revision advances once on successful admission (pending/counter change), committed tick (including processed queue retirement), and any other explicitly allowed independent boundary mutation of continuation. Rejected operation, pure reads/capture, history bookkeeping and external scheduling pause/resume do not advance it. Preflight overflow before mutation, including step; never wrap. Snapshot coordinates (completedTick, continuationRevision) identify logical boundary within one timeline, not global content ID or authentication. Tick k can have several revisions; restore preserves saved tick/revision and new runtime incarnation; independent instances/forks may repeat numbers. History lookup policy 6.26; participant projection must not reveal hidden global revision increments by default. Revision not transport sequence.

Основания: ARCH-TIME04/18; ARCH-PCE10/22/23; ARCH-SYS22; ARCH-WORLD05.

### 6.25.5. Opaque checkpoint ownership (ARCH-STATE05)

Alternatives: Public mutable Uint8Array; JSON object with forged trusted flag; retain live references.

**Принято:** Candidate public iGameSnapshot is opaque in-process capability/value handle with independent immutable safe full-maintenance metadata; module-private WeakMap or equivalent private closure stores owned canonical sections and Physics payload, no mutable byte/record exposure. Runtime membership/provenance check, not TS brand alone, and no public constructor from raw bytes. Same loaded compatible module may restore a legitimately captured handle into independent compatible Game; no dependency on originating live instance remaining alive. Capture owns deep copies of mutable data; immutable compatible definitions may be shared if no mutable alias. History retrieval may share same immutable handle safely, internal accounting counts retained payload; external references can extend lifetime beyond history eviction/dispose, no claim forced memory reclaim. GC-owned data, no native world resources retained by snapshot; measure external retained refs separately. Not a security sandbox against arbitrary same-process code.

Основания: ARCH-CO07/08/17; ARCH-GAME13/23; TS-SS16/17; ARCH-PHY23.

### 6.25.6. Compatibility manifest (ARCH-STATE06)

Alternatives: Accept semver range; checksum proves trust; implicit snapshot migration.

**Принято:** Validate checkpoint schema version, exact simulation rules/build compatibility identifier, catalog ID/revision manifest, exact world/mode definitions/config, time/substep parameters, owner component schema versions and actual Physics backend/build/config compatibility token. Exact compatible build/profile verified; same package version alone insufficient. Runtime module provenance separate from compatibility. No default cross-version migration or persistence format; reject unsupported version/config before native parse. Existing Game restore requires compatible immutable configuration (history/runner policy separate), factory resolves exact compatible definitions and saved config. No catalog hot-swap. Optional diagnostic hash only if canonicalization designed; not authentication or determinism proof.

Основания: ARCH-DEF17; ARCH-PHY23/24; ARCH-GAME04/14; TS-SS17/19.

### 6.25.7. World identity and allocators (ARCH-STATE07)

Alternatives: Infer next ID from live max; serialize backend IDs; ordinary spawn on restore.

**Принято:** Persist stable entity kind/id/definition/config association, local frames and all semantic allocator positions/exhausted states (entity, physical/functional edges, groups if persistent, commands, correlations, causal/effect/resource IDs where allocated). Validate uniqueness, bounds, membership and counters relative to retained live/pending identities, do not infer from max because deleted IDs matter. Restore-only creation path preserves saved identities without resource acquisition/spawn rules, rebinds new technical refs. New ordinary operations after restored branch follow saved allocators; abandoned future numbers may recur, guarded by new incarnation. No old runtime guard in snapshot; semantic IDs scoped by world/timeline.

Основания: ARCH-WORLD03–06/18; ARCH-STRUCT02/24; ARCH-PCE10/22/23.

### 6.25.8. ECS capture and hydration (ARCH-STATE08)

Alternatives: bitECS storage dump is whole snapshot; restore native eid/slot.

**Принято:** Owner-specific typed data extractors copy registered canonical semantic component values and membership via technical traversal. ECS backend tokens/storage layout/slots not persisted. Candidate fresh ECS world, explicit same compatible component registration, allocate preserved semantic IDs then hydrate values and resolve references in separate passes; no duplicate normal initialization of live owner data. Rebuild and validate indexes/queries. Exact registration order only where backend/continuation requires; no assumed bitECS serialization utility compatibility. World-local independent stores, no mutable global state. ECS is technical storage, Game owns checkpoint schema.

Основания: ARCH-ECS06/19; ARCH-ENG14; ARCH-WORLD18; TS-EC14/15.

### 6.25.9. Physics payload and association (ARCH-STATE09)

Alternatives: Native snapshot alone sufficient; assume handles preserved; reconstruct pose as equivalent.

**Принято:** Physics adapter captures actual native world state using selected candidate API only after real feasibility verification, owned opaque bytes plus technical continuation missing from native payload and snapshot-local association keys. Map stable semantic parts/group/role/connection/character/static geometry to snapshot-local body/collider/joint keys; multiple part contributors per body, one reverse owner/role per collider, explicit nonaddressable geometry. Do not expose native numeric handles as durable IDs; adapter verifies reliable handle preservation or remapping after candidate native restore. Validate all required/extra technical object relations, actual config/mass/COM/finite poses, joints and shape role mapping against domain records. Restore technical event/query/controller resources; if required solver caches/events/CCD/force state absent or cannot reconstruct next-step behavior, full restore gate fails or capability explicitly unsupported, not pose-only fake checkpoint.

Основания: ARCH-PHY23/24/25; ARCH-WORLD10/11/18; ARCH-STRUCT15/16/24; TS-PE21; TS-SS16.

### 6.25.10. Technical boundary state (ARCH-STATE10)

Alternatives: Always clear all native state; replay contact queue; assume capture nonmutating.

**Принято:** Complete drain of technical observations required at committed boundary, owner evidence already consumed or explicitly retained as causal continuation. No replay of drained collision events on restore. Do not reset physical forces, motor references, sleeping or accumulated solver internals unless exact supported boundary convention guarantees equivalent next step; persist necessary technical state not present in payload. Verify native capture is nonmutating or observationally equivalent; query refresh not arbitrary extra physics step. Recreate event queue/controllers with required state, no old subscriptions. Actual native API and first/subsequent-step equivalence remain critical gates; no guarantee exact cross-platform behavior.

Основания: ARCH-PHY09/10/14/23/24; ARCH-DMG12/13; ARCH-SYS15/22.

### 6.25.11. Participants and admitted commands (ARCH-STATE11)

Alternatives: Save only last input; save context token; replay admitted commands via submitCommand.

**Принято:** Persist roster/affiliation, grants/binding revision, held intents, pending FIFO semantic payloads with eligibility tick and internal IDs, allocators and participant-local correlation counters, relevant command process continuation. Own normalized payload incl full bounded Blueprint description, not external library key. Do not resubmit pending queue as fresh commands (would allocate IDs or change order); hydrate validated internal queue and rebind candidate runtime context. Validate queue bounds, IDs, accepted logical time, participant relationships; a legitimately admitted command may now fail gameplay revalidation at its due tick, not automatically invalidate entire checkpoint. Preserve supported semantic stale-binding rejection state where prior rules permit; distinguish invalid dangling structural invariant from valid expected pending rejection. No external request IDs, tokens, delivery acknowledgments or subscriber registry.

Основания: ARCH-PCE08–16/22/23; ARCH-BP23; ARCH-SYS07/22.

### 6.25.12. Domain continuation inventory (ARCH-STATE12)

Alternatives: Generic component snapshot catches everything; reset timers or machine memory.

**Принято:** Explicit section inventory below covers every prior domain, including mode pending transition, character support/attachment, custody/manipulation, graph reference coordinate, actuator/servo state, energy storage/thermal/generation buffer, signal validity/provenance and Automation memory/timers, Combat cooldown/projectile, Damage impact episodes/causal queue, Anomalies reservoir/hysteresis. No duplicate canonical facts across sections. Each owner must document required fields, optional conditional state and derived rebuild, cross references and validation/cleanup. Do not serialize speculative unsupported capabilities as empty mandatory schemas. Actual per-capability field completeness gate before implementation release.

Основания: ARCH-CHAR; ARCH-BUILD; ARCH-STRUCT; ARCH-MACH; ARCH-ENER23; ARCH-AUTO23; ARCH-DMG23; ARCH-ANOM21; ARCH-MODE23.

### 6.25.13. Logical time, RNG and ordering (ARCH-STATE13)

Alternatives: Date.now; Math.random; initialize seed on restore; rely on Map insertion order.

**Принято:** Persist validated fixed-step config, completedTick/revision, all owner logical timer/deadline/cooldown/progress state and, only if randomness affects rules, exact owned RNG algorithm/version/state and stream/consumption position. Initial seed alone not sufficient mid-run; no Math.random/ambient wall-time for rule continuation. Stable semantic iteration order where meaningful; if order itself influences future and not derivable from facts, persist explicit order (FIFO, pending occurrences, noncommutative operations). Rebuild indexes without altering outcome order. Do not promise bitwise determinism from fixed steps or saved seed. No external accumulator/rAF/clock/debt or renderer interpolation persisted.

Основания: ARCH-TIME03–08/18/19; ARCH-SYS20/22; ARCH-AUTO18; ARCH-MODE11.

### 6.25.14. Serializable semantic data (ARCH-STATE14)

Alternatives: JSON.stringify live Game, arbitrary Map/class/closure; native bytes in Blueprint.

**Принято:** Owner DTOs bounded data-only discriminated schemas, finite numbers/safe integer IDs/ticks, explicit supported null/optional semantics and ordered arrays for records/references. No functions, mutable aliases, SDK refs, cyclic object graphs, external library handles or DOM/Node. Semantic graph cycles represented by IDs, not recursive object references. Internal binary Physics payload separate opaque technical section. Canonical order for validation/tests, not promise public JSON format. Serialization-ready domain data does not authorize file/network export or untrusted native restore. No compression/digest/persistence implementation selected in 6.25; 6.32/7 separate external decisions.

Основания: TS-SS06/16/17/19; ARCH-CO07/17; ARCH-GAME23.

### 6.25.15. Validation and resource bounds (ARCH-STATE15)

Alternatives: Trust captured object forever; allocate native world before checking size; hash as security proof.

**Принято:** Check operation guard/full scope, genuine handle/provenance, metadata/schema/build/catalog/config, bounded owned section counts/bytes, local values/IDs and cross-owner semantic invariants before native restore. Validate actual candidate technical mappings/finite state after native restore, then final owner invariants. Input limits include pending payloads, graph edges, technical bytes/association cardinality and aggregate allocations; checked arithmetic. Exact numeric snapshot/candidate limits require measurement; history 32 MiB candidate is retention budget not native parsing safety bound. No arbitrary untrusted binary API. Validate trusted handle data despite provenance; provenance is not proof of correct continuation. Expected incompatibility/limit rejection leaves original unchanged.

Основания: ARCH-CO10/17; ARCH-GAME13/14/23; ARCH-PHY23/24; TS-SS17/18.

### 6.25.16. Capture pipeline and independence (ARCH-STATE16)

Alternatives: Pause solver by external clock; return scratch arrays; capture each frame.

**Принято:** Guard safe boundary and capture policy; preflight known bounds, capture canonical owner DTOs from same logical boundary, copy Physics opaque payload/association, validate metadata/required cross-references, finalize private immutable handle; no external callbacks mid-capture and no mutations of queue/tick/allocators. If size or allocation failure, release temporary owned data, report capture failure without publishing partial handle. Manual capture not automatically added to history; 6.26 owns cadence. Capture may fail independently of committed tick; postcommit history failure not rollback. Record logical metadata and measured retained bytes estimate, no wall clock in Game.

Основания: ARCH-SYS21/22; ARCH-GAME13/16; ARCH-CO08/17; TS-SS18.

### 6.25.17. Restore candidate preparation (ARCH-STATE17)

Alternatives: Hydrate live Game piecewise; call normal createGame spawning defaults before replacing.

**Принято:** Controlled maintenance operation on full ready/paused instance; validate handle/config first, build independent candidate resource graph without running ordinary initial scenario/spawning/debit/events or stepping time. Explicit stages: resolve immutable context, allocate ECS/owner stores and preserved semantic identities, hydrate local data, restore compatible native Physics through private adapter, resolve cross-owner refs and snapshot-local associations, rebuild derived indexes and controller resources, validate required continuation. Order can adapt actual SDK dependencies without circular imports; all owner resources tracked for reverse cleanup. Factory createGameFromSnapshot uses same candidate preparation and transfers ownership to new Game, no original required. Candidate allocation may be async only if explicit guarded factory/lifecycle contract, not within sync step. Existing restore baseline synchronous once technical backend prepared; reject busy/reentrant.

Основания: ARCH-GAME05/14; ARCH-ECS19; ARCH-PHY24/25; ARCH-CO13/14.

### 6.25.18. Atomic publication and lifecycle (ARCH-STATE18)

Alternatives: Free old state first; restore paused status from snapshot and auto-resume; mutate history on failed validation.

**Принято:** Retain original coherent state until candidate fully verified; preallocate required replacement metadata/context, then guarded state-root ownership swap at one safe publication boundary. Preserve current ready/paused scheduling permission on existing restore; not snapshot of wall-time runner. Factory candidate ready by default unless explicit supported initialization scheduling option. Set saved tick/revision, renew opaque incarnation, invalidate old technical refs, admission/read context and subscriptions per PCE21/23; old consumer must rebind, even if numeric ID/tick unchanged. No old event replay; maintenance result communicates replacement, not historical gameplay events. Dispose old resources after commit; postcommit cleanup failure report separately and never pretend restore rejected or retry blindly; if new integrity uncertain fault. Failed candidate before swap release resources and preserve original, if original integrity uncertain fault. Faulted instance not in-place restored baseline; replacement factory from independent trusted snapshot. History branch policy 6.26, no network rollback.

Основания: ARCH-GAME14/22; ARCH-WORLD05; ARCH-PCE21/23; ARCH-CO10/14/17; ARCH-TIME18.

### 6.25.19. Public API and scope (ARCH-STATE19)

Alternatives: Expose writable state object; limited Game captures full snapshot; bare ID authenticates.

**Принято:** Keep 6.10 public candidates captureSnapshot(), restoreSnapshot(snapshot), createGameFromSnapshot(snapshot, compatible context as needed), getState() ordinary scope-safe semantic read. Full snapshot only full maintenance capability and genuine full state, not participant projections. Result discriminants distinguish capture failure, rejected unchanged, restored with cleanup diagnostic, faulted; exact names/signatures 6.41. No public raw bytes, mutable registry, arbitrary patch, native handle or generic trust flag. Full snapshot metadata revision not exposed in participant reads by default; 6.27 defines available scope. Capability contract not authentication or security sandbox. No direct SDK types through @game.

Основания: ARCH-GAME03/07/11/13–15/23; ARCH-PCE17/22; ARCH-CO03/09.

### 6.25.20. Events, replay and boundary discontinuity (ARCH-STATE20)

Alternatives: Re-deliver old events; preserve old subscribers; exact replay guarantee.

**Принято:** Public delivery queues/subscribers and external side effects excluded. Any internal prior committed event facts needed for next tick belong explicit bounded owner continuation, not historical callback replay. Restore itself does not emit historical damage/resource/score events, new incarnation can generate new future events on re-execution. External consumers rebase scheduling/presentation and rebind subscriptions; no Game wall-clock call or implicit dedup of external reward/audio. A retained read remains independent old value, not valid new context. Pending accepted outcomes may be regenerated when due under restored timeline, no cross-incarnation correlation guarantee. Exact replay, command log and branch semantics 6.26, networking 7.

Основания: ARCH-PCE19–23; ARCH-SYS22; ARCH-TIME18; ARCH-MODE16.

### 6.25.21. Memory accounting and lifetime (ARCH-STATE21)

Alternatives: 32 MiB means whole process cap; GC frees WASM immediately; snapshots retain native worlds.

**Принято:** Snapshot owned data includes domain sections, technical bytes, mapping/metadata and pending commands. Measure logical retained bytes with explicit counting policy, JS allocation overhead/GC and native heap high-water separately; history budget 6.26 not hard process cap. Capture temporary copies and candidate restore may coexist with original + retained snapshots; preflight known bounds and measure worst supported workload. Never retain live native World just to preserve snapshot. External handles can outlive Game/history, retention not controlled by history eviction; no forced GC guarantee. Candidate failure and old resource disposal tracked explicitly. No speculative compression/delta snapshot optimization before evidence.

Основания: ARCH-PHY25; ARCH-GAME16/22; TS-SS18/19; ARCH-PR17.

### 6.25.22. File organization and dependencies (ARCH-STATE22)

Alternatives: Every domain imports root snapshot schema; state layer owns all writes; History imports Game and reverse.

**Принято:** state/{contracts,capture,validation,restore,compatibility,physics} coordinator and owner-local section contracts/adapters; owner modules do not import aggregate state/index or Game context, state coordinator imports owner operations through narrow ports and leaf contracts. Core composes capture/restore, History may retain opaque handle/metadata via leaf or supplied operations, state does not import History runtime. Physics adapter only through @engine public technical API, no Rapier import in Game. Participant projections 6.27 separate responsibility; no file/encoding/native parser in state. Abstract DAG below, actual file closure 6.41. No mandatory generic serialization framework or duplicate runtime components.

Основания: ARCH-MD14/18; ARCH-GAME19/20; ARCH-SYS23; ARCH-PHY23.

### 6.25.23. Verification and feasibility (ARCH-STATE23)

Alternatives: Round-trip pose equals full correctness; analytical test implies solver support.

**Принято:** Gate real capture->mutate->restore independence, same-configuration new instance, stale refs/contexts, exact allocator/queue/timer/memory preservation, compound body/shape/joint association, invalid trusted-handle provenance, incompatibility before native allocation, failed candidate cleanup, repeated restore disposal, and next-step/multi-step comparison using same inputs under pinned actual runtime. Compare semantic discrete facts exactly; physical values per justified tolerances and explicit divergence diagnostics, no silent tolerance for wrong graph/outcome. Need actual native API and continuation/cache evidence, not assumed deterministic; if unsupported snapshot capability fails gate rather than substitute approximate recreation. Stage 8/9/11/13 evidence, 6.26 history, 6.27 available state, 6.39/41/42 review. No runtime tests/install/source changes.

Основания: TS-SS16/17; TS-TD07; ARCH-PHY23/24; ARCH-PR17/18.

## 4. File layout and dependencies

Projected paths, no source scaffolding.

```text
game/src/state/
├── contracts/
│   ├── gameState.types.ts
│   ├── gameSnapshot.types.ts
│   ├── snapshotMetadata.types.ts
│   ├── snapshotContinuation.types.ts
│   └── snapshotResult.types.ts
├── capture/
│   ├── captureGameState.ts
│   ├── captureGameSnapshot.ts
│   ├── captureOwnerSections.ts
│   └── createSnapshotHandle.ts
├── compatibility/
│   ├── snapshotCompatibility.types.ts
│   ├── resolveSnapshotCompatibility.ts
│   └── validateSnapshotCompatibility.ts
├── validation/
│   ├── snapshotDiagnostic.types.ts
│   ├── validateSnapshotSections.ts
│   ├── validateSnapshotReferences.ts
│   └── validateSnapshotBounds.ts
├── physics/
│   ├── physicsAssociation.types.ts
│   ├── capturePhysicsAssociation.ts
│   ├── restorePhysicsAssociation.ts
│   └── validatePhysicsAssociation.ts
├── restore/
│   ├── restoreCandidate.types.ts
│   ├── prepareSnapshotCandidate.ts
│   ├── hydrateOwnerSections.ts
│   ├── validateSnapshotCandidate.ts
│   ├── replaceGameState.ts
│   └── disposeSnapshotCandidate.ts
└── index.ts
```

27 candidate TS paths. captureGameState ordinary full-maintenance semantic read composition, not full checkpoint and not participant projection implementation. snapshot handle creation plus private payload access in one owner-local module (name may be refined in 6.41); no exported raw data API. State replaceGameState owns candidate handoff operation, Core retains lifecycle/admission guards and owns active root. Owner-specific capture/hydration adapters and leaf section contracts colocated with existing domains only as required; not another aggregate registry. Owner modules never import snapshotContinuation.types.ts aggregate. Physics module here coordinates semantic associations; technical native capture/restore stays Engine/Physics. History retains genuine handle via leaf contracts or supplied operations; no reverse state→history runtime import. Participant scope separate 6.27. No file parsing or storage.

```mermaid
flowchart TD
 I[State index] --> C[Capture]
 I --> R[Restore]
 I --> V[Validation]
 I --> K[Compatibility]
 C --> V
 C --> P[Physics association]
 C --> L[State contracts]
 R --> V
 R --> K
 R --> P
 R --> L
 V --> K
 V --> L
 K --> L
 P --> O[Owner leaf contracts / narrow ports / Engine]
 L --> O
 C --> O
 R --> O
```

Abstract DAG, not blanket permission for sibling runtime import. Composition explicitly supplies owner ports, not a global service locator. Core→state; state does not import Core implementation. History may import handle leaf; state does not own retention policy. Actual file/type closure 6.41.

## 5. Snapshot composition and ownership

Illustrative public shape (opaque handle, not wire format):
```ts
interface iSnapshotMetadata {
  readonly completedTick: number;
  readonly continuationRevision: number;
  readonly schemaVersion: number;
  readonly retainedBytesEstimate: number;
}
interface iGameSnapshot {
  readonly metadata: iSnapshotMetadata;
  // Opaque runtime provenance; private owned payload, not exposed bytes.
}
```

TS interface alone is not trust proof; runtime checks genuine privately registered handle. Payload independent of active Game; exact compatible module factory may consume after source disposal. Private WeakMap/closure candidate, no public raw constructor, structuredClone/JSON copy of handle does not become valid snapshot. Metadata copy cannot mutate payload. Snapshot no native world ownership, external retention can outlive history/Game. Scope full maintenance only. Internal data shape below is conceptual, not final TypeScript serialization format.

| Section | Required continuation (where capability implemented) | Owner |
| --- | --- | --- |
| Identity/config/time | Exact compatible manifest, immutable configuration, completedTick, continuationRevision, all relevant allocator positions/exhaustion | Game / respective owners |
| World | Entity kind/id, definition/config association, local frames, semantic technical association keys | World |
| ECS canonical values | Component membership and semantic values through owner schemas; no backend IDs | Domain owners via ECS |
| Participants | Roster, side/membership, control grants/revisions, held intent | Participants |
| Commands | Owned normalized pending FIFO payload, due/accepted tick, logical IDs, next counters and participant correlations | Commands |
| Environment | Definition/revision, live environmental conditions, object/zone availability and source facts | Environment |
| Mode/resources | Phase entry/deadline/ready/pending transition, objectives/result/stats/respawn, account limit/spent/revision, resource continuation | Modes / resources |
| Character/interaction | Actor association, required support/locomotion state, equipment/item custody, manipulation/session anchors, active tool/timers, seat relation | Character / Interaction |
| Construction | Part config, canonical edges/anchors, allocator, persistent group association/revisions, required reference frames and load-process facts | Construction |
| Machines | Device config/enabled state, mechanical interface, servo/reference coordinate, multi-turn count if used, process state | Machines |
| Energy | Storage, source continuation, generation buffer, link/config/switch/protection, temperature and necessary settled process facts | Energy |
| Signals | Canonical links and allocators, committed samples, validity/provenance | Signals |
| Automation | Config, memory, timers, trigger baseline and required pending occurrence state | Automation |
| Combat | Activation/cooldown/process/projectile semantic continuation | Combat |
| Damage | Canonical character/part/connection condition, required impact episodes/dedup, pending secondary consequences and causal identity | Damage |
| Anomalies | Source/config/activation/duration, reservoir/hysteresis if authored | Anomalies |
| Physics | Trusted opaque native payload, required extra technical continuation, snapshot-local association | Engine Physics + World mapping |
| RNG / explicit ordering | Exact algorithm/version/state/stream when used; required order not derivable from IDs | Game / owning domain |
| Blueprint | No live library; owned normalized description only if pending command needs it | Commands |

One canonical owner per fact. Character does not duplicate Damage health; Machines does not duplicate Energy charge or Automation memory; Physics owns actual native pose and mass; Construction stores authored local frames and topology, not competing live pose. Exact per-capability field inventory/hydration validation needed before implementation. No required empty sections for unimplemented future features except explicitly versioned absent representation. No open tick-local grants, pending output buffers, prepared plans or unconsumed observations at baseline boundary. Long process explicitly persists necessary state if implemented. Derived indexes/routes/field membership/queries rebuilt only if equivalent; history-dependent cache that affects future is continuation.

Excluded: renderer meshes/textures/cameras, UI stores/editor selection, input device state, audio, external session/transport state, wall-clock/accumulator, raw ECS tokens/native wrapper references, subscriptions/delivery diagnostics, library records/history ring itself. Immutable catalog definitions referenced by exact compatible context; no deep copy per snapshot.

## 6. Boundary identity and command admission

| Operation | Completed tick | Continuation revision |
| --- | --- | --- |
| Initialized coherent Game | 0 | 0 |
| Successful command admission | unchanged | +1 |
| Expected rejected command | unchanged | unchanged |
| Successful step P11 | +1 | +1 |
| Other explicitly supported independent continuation mutation | as contract | +1 |
| Pure read / capture / history bookkeeping | unchanged | unchanged |
| Pause / resume scheduling permission | unchanged | unchanged |
| Restore | saved value | saved value, new incarnation |

Safe integer overflow checked before mutation. Example tick 120, revision 180: capture A; admit command -> revision 181 at tick 120, capture B; step -> tick 121/revision 182, capture C. A and B differ in pending queue/counters despite same tick. Restore A may return tick 120/revision 180, new incarnation; same numbers may recur in new future. No global unique identity claim or content-addressed hash. Public participant projection must not leak hidden admission count via revision. History tick lookup and same-tick retention 6.26. Runtime guard not persisted. Restored pending queue internally rebinds and preserves IDs/order, not resubmitted as new intents; valid stale authorization can reject at execution, structural corruption cannot pass restore. Blueprint payload owned, no external library lookup.

## 7. Physics and association

```mermaid
flowchart LR
 S[Stable semantic IDs / roles] --> K[Snapshot-local association keys]
 K --> B[Private Physics payload and mapping]
 B --> N[Restored native world / new refs]
 K --> N
```

World and Construction association: group body key, part/collider shape role and local transform, physical connection/joint key, character/static geometry mapping; many parts may contribute to one body, unique collider owner/role or explicit nonaddressable geometry. Technical association key is opaque snapshot-local, not live public handle. Physics adapter must verify actual native object identity or reliable remap; no assumption native IDs preserved. Capture actual native world candidate API from TS-SS16 (takeSnapshot/restoreSnapshot), actual package/build/support not tested. No native parser reachable from arbitrary DTO bytes or Blueprint. Rebuild controller/event/query resources with required continuation, preserve physical solver state where supported; no old wrappers, no extra step, no repeated old contact event. Validate actual mass/COM/pose, body/collider/joint relationship and configuration against canonical domain mapping, finite values and required association coverage. Unknown required internal state is feasibility blocker, not silent shape-only fallback. Exact physical equivalence and peak native allocation need actual tests.

## 8. Capture and validation

```mermaid
flowchart TD
 A[Full ready / paused safe boundary] --> B[Guard and known bounds]
 B --> C[Copy owner sections]
 C --> D[Capture trusted technical checkpoint]
 D --> E[Validate association and continuation metadata]
 E --> F[Finalize independent opaque handle]
 E -->|failure| X[Discard temporary data]
```

Read-only capture; no tick/revision/queue mutation, no external callback. Faulted/limited/busy/disposed instances cannot capture full live state. Subscriber callback capture baseline rejected to avoid reentrant maintenance; ordinary coherent reads remain. Internal history capture designated postcommit before external delivery, 6.26. Failure to capture optional postcommit history does not undo completed tick. Validate genuine provenance at restore, supported schema and exact build/profile/catalog/world/mode/config, owner schema compatibility and actual solver build/config token; then size/count/units/IDs/references. Candidate technical validation after native restore. No semver guess or arbitrary cross-version migration. Bounds include payload, section counts, pending commands, mapping and temporary allocations; exact values to be measured. History budget distinct from input/restore feasibility. Hash/checksum if later used not trust proof.

## 9. Controlled restore

```mermaid
flowchart TD
 A[Existing coherent Game + trusted checkpoint] --> B[Validate compatibility and semantic sections]
 B --> C[Prepare independent candidate]
 C --> D[Hydrate owners and ECS identities]
 D --> E[Restore native Physics and rebind]
 E --> F[Rebuild indexes / validate candidate]
 F --> G[Guarded ownership swap]
 G --> H[New incarnation / saved tick and revision]
 H --> I[Dispose old resources]
 B -->|expected rejection| X[Original unchanged]
 C -->|failure| Y[Dispose candidate]
 F -->|failure| Y
 Y --> X
```

Sequence illustrates dependencies, actual acquisition ordering follows verified SDK contract. Prepare independent candidate with preserved stable IDs via restore-only path, not normal spawn, resource debit or mode initialization. Hydrate local records and cross refs in passes. No simulation step, no old events. Preallocate replacement metadata/context and validate final invariants before swap. Existing ready/paused scheduling permission preserved, no auto-resume; new factory default ready unless explicit option. Old world kept until successful commit; candidate released on precommit failure, preserve original where integrity guaranteed. If integrity uncertain fault. After successful swap invalidate old admission contexts, technical refs and subscriptions; maintenance result signals replacement, no replay of public historical events. Old cleanup failure diagnostic separate from restored result, new integrity uncertain -> fault. No false rejection/retry after commit. Faulted instance not restored in-place baseline; create replacement from independent trusted checkpoint. Same candidate preparation reused by factory. History branch rules 6.26; no network rollback or external clock inside Game.

| Outcome | Meaning |
| --- | --- |
| Rejected unchanged | No candidate publication, original coherent |
| Restored | Candidate committed, new incarnation |
| Restored with cleanup diagnostic | New coherent candidate committed, old cleanup issue reported separately |
| Faulted | Integrity cannot be guaranteed; stop simulation |

Illustrative result discriminants, exact signatures 6.41. Full maintenance captureSnapshot, restoreSnapshot, createGameFromSnapshot; getState ordinary semantic read. Limited instances never produce full snapshot or raw native bytes. Opaque handle not portable JSON or trust token. Restore rebind externally, runner rebases own clock. Retained old views stay independent and stale.

## 10. Memory and verification

Count retained domain data, Physics payload, association/metadata, pending payloads; estimate JS size policy explicitly, measure actual heap/GC/native high-water and temporaries separately. Candidate restore may coexist with original and retained snapshots; budget preflight and measure W1–W3, no promise GC/native pages shrink. External handle lifetime beyond retention explicit; 6.26 history budget not whole-process bound. No compression/delta implementation selected.

| Planned test | Expected result |
| --- | --- |
| Capture then mutate live state | Retained data independent |
| Same tick before/after command admission | Different revision and pending continuation |
| Restore after source disposal / independent instance | Valid compatible handle works, no source native resource retained |
| Forged handle / copied metadata / incompatible build | Reject before native parsing |
| Entity/edge/command allocators with deleted high IDs | Saved allocator preserved, no max-live inference |
| Held input and pending FIFO/Blueprint | Exact logical payload/order/counters, no external I/O |
| Compound/character/seat/joint mappings | New technical refs with correct semantic association |
| Controller references, energy, samples, timers, mode state | Complete owner continuation, no duplicate default initialization |
| Pending impact episodes and secondary failure | No duplicated/missing effect |
| Same checkpoint + same next input and step | Exact discrete facts, justified physical tolerance, explicit divergence |
| Multi-step continuation including rebuild/contacts | No stale caches or fake event replay |
| Fault injection at each candidate acquisition/validation | Original preserved or explicit fault, resources cleaned |
| Restore paused/ready and stale contexts | Preserve scheduling permission, invalidate old incarnation |
| Repeated restore/dispose and peak workload | Measured JS/native resource lifetime and memory |
| Limited instance and public exports | No full checkpoint or raw native bytes, no forbidden imports |

Planned only. Real native APIs and continuation, association remap, solver/cache state, capture independence, physical tolerances, memory and owner schema completeness unverified. Stage 8/9/11/13 gates; 6.26 history/branch/replay; 6.27 available state; 6.32 storage; 6.39/41/42 verification. No source/config/dependency/install/tests/Blind changes.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-STATER01 | Read/participant/Blueprint data treated as complete checkpoint | Critical | 6.27/11 |
| ARCH-STATER02 | Owner state duplicated or omitted | Critical | 6.41/11 |
| ARCH-STATER03 | Capture during partial mutation or unresolved grant | Critical | 11 |
| ARCH-STATER04 | Same tick admissions lost or revision ambiguous | Critical | 6.26/11 |
| ARCH-STATER05 | Mutable alias corrupts retained state | Critical | 11 |
| ARCH-STATER06 | Forged handle or arbitrary binary reaches native parser | Critical | 6.32/12 |
| ARCH-STATER07 | Incompatible exact build/config accepted | Critical | 9/11 |
| ARCH-STATER08 | Allocator rebuilt from maximum live ID | Critical | 11 |
| ARCH-STATER09 | Old ECS/native refs survive remapping | Critical | 11 |
| ARCH-STATER10 | Physics native snapshot lacks required continuation | Critical | 8/9/11 |
| ARCH-STATER11 | Snapshot-local association not reliably reconstructed | Critical | 8/11 |
| ARCH-STATER12 | Unconsumed technical observations replay or disappear | Critical | 11 |
| ARCH-STATER13 | Pending commands resubmitted with new IDs or missing payload | Critical | 11 |
| ARCH-STATER14 | Owner timers/RNG/order reset on hydration | Critical | 11 |
| ARCH-STATER15 | Duplicate initial scenario effects/resources on restore | Critical | 11 |
| ARCH-STATER16 | Candidate partial failure modifies original | Critical | 11 |
| ARCH-STATER17 | Old resources freed before safe replacement | Critical | 11 |
| ARCH-STATER18 | Cleanup failure mislabeled as rejected restore | Critical | 11 |
| ARCH-STATER19 | Stale context/subscription accepted after replacement | Critical | 6.26/11 |
| ARCH-STATER20 | Limited scope or global revision leaks hidden state | Critical | 6.27/7 |
| ARCH-STATER21 | Unbounded snapshot or candidate allocation | Critical | 8/13 |
| ARCH-STATER22 | Next-step physical/gameplay divergence hidden by tolerance | Critical | 8/11 |
| ARCH-STATER23 | Snapshot retention confused with actual process memory cap | High | 6.26/13 |
| ARCH-STATER24 | External retained handles extend lifetime unexpectedly | High | 6.26/13 |
| ARCH-STATER25 | Owner adapter or aggregate contract import cycles | High | 6.41/12 |
| ARCH-STATER26 | Unnecessary generic serialization framework | High | 6.42 |
| ARCH-STATER27 | Compatibility fingerprint/canonical format treated as security proof | High | 6.32/12 |
| ARCH-STATER28 | Analytical design mistaken for native restore implementation | High | 9/11 |

28 records, 22 critical and 6 high, all open; overlaps prior design risks possible.

## 12. Result

23 decisions ARCH-STATE01–23. Independent choices: explicit owner section composition, continuationRevision separate from tick, genuine in-process opaque handle/private owned payload, exact compatibility manifest, full candidate hydration and guarded ownership swap, distinct cleanup result, no old event/subscriber replay. Public snapshot not external serialization format; history retained bytes and branch policy next. Actual native capture/restore continuation, mappings, exact schemas/limits, resource lifetime and next-step equivalence remain open. No implementation or practical tests. Next: 6.26 State History & Recovery.
