# 6.27 — Participant State & External Projections

**Проект:** Rivet Paradox.
**Блок:** Game State & Recovery, 3/3.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Limited read/apply baseline; local simulation sufficiency remains open.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Modules](03-module-and-dependency-architecture.md), [Contracts](04-contracts-and-ownership.md), [Game](10-game-core-and-public-api.md), [World](11-game-world-and-entities.md), [Participants](13-participants-commands-and-events.md), [Systems](14-game-systems-and-execution.md), [Modes](23-environment-modes-and-resources.md), [Blueprints](24-blueprint-architecture.md), [Snapshots](25-game-state-and-snapshots.md), [History](26-state-history-and-recovery.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) explicitly distinguishes full simulation state, participant available state, controlled full restore and limited-instance initialization/update, including appearance/update/revocation of entities. It requires reuse of shared mechanisms where sufficient data exists, forbids reconstructing unknown entities by assumption, and states loss of availability is not destruction. Exact limited calculation contract is open in Blind, not implemented reference code. ARCH-GAME06/07/15, ARCH-WORLD19 and ARCH-SYS05 adopt this design. ARCH-PCE22 requires scoped event/correlation privacy. ARCH-STATE19 and ARCH-HIST19 forbid full checkpoint/history in limited scope. This document refines them without selecting transport, authority topology, prediction, reconciliation or protocol (stage 7).

Alternatives: full world exposed then filtered by UI, distinct source-specific engines, arbitrary partial state patch, or one Game rule set with explicit available-state contract and capability checks. Select last. Baseline limited read/apply, pure shared calculations where sufficient; mutating local tick capability conditional on verified closure.

## 2. Invariants

Scope is data completeness and permitted operations, not technical role. Availability != ownership != control != geometry visibility != render visibility. Unknown != zero != destroyed. Projection only authorized fields and relations, coherent boundary, independent data. No hidden-world assumptions or global allocator in limited instance. Apply replaces available facts, not full checkpoint, and renews runtime context. No arbitrary ECS mutation or native bytes. No external freshness/authentication claim. No network/UI/DOM/Three/Pinia/Node dependency.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-PROJ01 | Scope, not technical role |
| ARCH-PROJ02 | Availability policy ownership |
| ARCH-PROJ03 | Per-fact availability |
| ARCH-PROJ04 | Participant DTO and version |
| ARCH-PROJ05 | Projection consistency and ownership |
| ARCH-PROJ06 | Reference closure |
| ARCH-PROJ07 | Visible identity and incarnation |
| ARCH-PROJ08 | Availability transitions |
| ARCH-PROJ09 | Limited factory |
| ARCH-PROJ10 | Controlled apply operation |
| ARCH-PROJ11 | Logical time and replacement order |
| ARCH-PROJ12 | Limited execution sufficiency |
| ARCH-PROJ13 | Intent, queues and apply invalidation |
| ARCH-PROJ14 | Availability vs operation permission |
| ARCH-PROJ15 | Event-time and boundary filtering |
| ARCH-PROJ16 | Event envelope and correlations |
| ARCH-PROJ17 | External semantic read models |
| ARCH-PROJ18 | Public capability matrix |
| ARCH-PROJ19 | Validation, compatibility and bounds |
| ARCH-PROJ20 | Failure, lifecycle and resource lifetime |
| ARCH-PROJ21 | File organization and dependency direction |
| ARCH-PROJ22 | Verification and handoff |

### 6.27.1. Scope, not technical role (ARCH-PROJ01)

Alternatives: Host/client variants; two rules engines.

**Принято:** Full and limited Game share semantic rules and owner contracts. Scope describes possessed facts and allowed capabilities, not source, authority, connection, device or location. Blind game-flow explicitly supports full state, participant available state, limited initialization/update and calculations only with sufficient facts. Full state and trusted checkpoint are separate; participant DTO never contains native checkpoint. No network role, prediction, reconciliation or protocol in Game.

Основания: ARCH-GAME06/07/15; ARCH-WORLD19; Blind game-flow.

### 6.27.2. Availability policy ownership (ARCH-PROJ02)

Alternatives: Renderer visibility defines information; ownership gives all facts.

**Принято:** Game resolves participant availability from mode rules, roster/side, access/custody/control and coherent domain facts. Geometric visibility, render culling, ownership, interaction permission and knowledge are independent. Candidate MVP explicit policy by known fact category; no mandatory fog-of-war, distance cutoff or hidden-world mechanic selected. Modes supplies policy and owner modules supply eligibility facts via narrow ports. Deny/omit by default for unspecified sensitive facts. External capability issuer authenticates caller outside Game; participant ID not authentication.

Основания: ARCH-PCE04/17/22; ARCH-MODE08/23; ARCH-GAME23.

### 6.27.3. Per-fact availability (ARCH-PROJ03)

Alternatives: One visible entity grants all components; null means zero.

**Принято:** Resolve permission per semantic record and field group, not just entity. A visible machine may expose pose/appearance and permitted public condition without exposing charge, logic memory, owner private config or inventory. Distinguish known value (including zero), not available and insufficient data; use discriminated fact when consumer needs distinction and disclosure itself allowed, otherwise omit field/record. Unknown reason must not reveal hidden existence/count. No universal optional field interpreted as default. Field-group schemas explicit; owner-validated semantic DTOs.

Основания: ARCH-GAME11/15; ARCH-STATE19; ARCH-PCE22; ARCH-ENER/ARCH-AUTO.

### 6.27.4. Participant DTO and version (ARCH-PROJ04)

Alternatives: Serialize full state then UI filters; expose internal revision.

**Принято:** Versioned semantic full available-state document for one participant, with completedTick, exact compatible public rules/catalog/world configuration references (only permitted facts), visible participant and entity records, approved physical/functional relations, scoped mode and resource facts and allowed local control data. Include only needed data for approved capabilities; no raw native/ECS handles, global allocators, full pending FIFO, continuationRevision, global command/event ordinal, source metadata or opaque full snapshot. Version compatibility independent of full checkpoint. No final wire layout or transport encoding. Public scope revision if needed is local runtime administrative context, not hidden full revision or transport sequence.

Основания: ARCH-STATE04/19; ARCH-PCE22; ARCH-GAME03/11/15.

### 6.27.5. Projection consistency and ownership (ARCH-PROJ05)

Alternatives: Filter live mutable stores at different times; return borrowed arrays.

**Принято:** Project from one coherent committed/idle boundary, including only permitted changes already admitted where explicitly exposed. Explicit owner-local projectors return copied/owned data; coordinator combines and checks reference closure and limits. Same full tick may have distinct scoped facts after boundary admissions; do not identify all state by tick alone. No mandatory full projection every tick or per frame; materialize on query or explicitly required publication, cache only if scope and boundary freshness proven. Failure never falls back to full unfiltered data. Read does not advance simulation or allocate gameplay IDs.

Основания: ARCH-CO07/08; ARCH-SYS22; ARCH-STATE03/04.

### 6.27.6. Reference closure (ARCH-PROJ06)

Alternatives: Visible edge reveals hidden endpoint ID; omit collider and pretend graph complete.

**Принято:** Only expose relation with endpoints and required attributes authorized for that view. Otherwise omit relation or represent an expressly permitted opaque boundary fact (e.g. unavailable dependency) without hidden ID/count/geometry unless itself authorized. A known part is not proof of complete assembly, mass properties, support, energy or signal graph. Completeness claims domain-specific, bounded and based on actual full-owner evaluation, never inferred from visible array size; omit claim when disclosure impermissible. Limited validation distinguishes required reference closure from permitted unknown boundary. No fabricated hidden placeholder entities.

Основания: ARCH-WORLD11/19; ARCH-STRUCT04; ARCH-BP08; ARCH-GAME15.

### 6.27.7. Visible identity and incarnation (ARCH-PROJ07)

Alternatives: Generate ID from projection array index; reuse old context after replacement.

**Принято:** Use stable semantic IDs when their disclosure is authorized; visible gaps in ordinary entity identifiers may carry information, so not promise anonymity or side-channel freedom; if policy requires hiding ID allocation patterns, separately design scoped aliases and explicit mapping (not MVP claim). Baseline no invented globally meaningful IDs in limited Game. Runtime admission context tied to instance and incarnation, not serializable DTO field. Every successful full available-state replacement renews limited incarnation conservatively, invalidating stale views, requests, subscriptions and old technical refs, even if numeric ID/tick unchanged. Reappearance preserves supplied semantic identity only within supplied interpretation, not resurrecting old runtime object.

Основания: ARCH-WORLD03–05/19; ARCH-PCE08/22; ARCH-STATE18.

### 6.27.8. Availability transitions (ARCH-PROJ08)

Alternatives: Missing entity = destroyed; retain stale collider as if current.

**Принято:** Full available-state replacement means only records actually available in new scope are retained as current facts. Appearance/update/revocation determined by comparing old and new authorized records, not global world lifecycle. Removed representation cleans local associations and dependents without claiming destruction, defeat, refund or resource release in full world. Confirmed destruction only when authorized explicit fact/event; missing alone means no longer available, not known dead. Last-known display data if desired is external stale presentation, not valid target or physics input. No hidden object tombstones or old control bindings retained.

Основания: ARCH-WORLD15/19; ARCH-DMG20/21; ARCH-MODE15; ARCH-PCE06.

### 6.27.9. Limited factory (ARCH-PROJ09)

Alternatives: Initialize full scenario then delete hidden entities; reconstruct native snapshot.

**Принято:** createGameFromParticipantState candidate consumes validated scope DTO and compatible authorized definitions/config, binds exactly one participant scope for lifetime (different participant requires new factory), creates independent semantic available-state representation without normal scenario spawning/debits/events. Reuse owner stores and functions where applicable; no full hidden ECS/Physics world guessed. Optional local technical representation only for explicitly supported calculations with sufficient inputs; do not create native bodies by default solely for rendering. Missing mandatory data for requested capability yields unsupported or rejection, not defaults. Candidate allocation/cleanup follows existing Game lifecycle.

Основания: ARCH-GAME05–07/15; ARCH-WORLD19; ARCH-STATE17.

### 6.27.10. Controlled apply operation (ARCH-PROJ10)

Alternatives: Patch arbitrary ECS fields; merge missing records from old view; apply transport deltas.

**Принято:** applyParticipantState candidate accepts complete replacement of available-state document (complete relative to its declared availability, not whole world). Same participant, compatible version/config and safe ready/paused idle boundary; validate owned DTO, build independent candidate, resolve authorized refs, derive local representation, verify invariants, then guarded swap. No per-field generic patch, merge old unknown facts, ordinary commands, spawn costs or implied damage events. Full instance rejects this operation. Existing state unchanged on expected rejection or candidate failure if integrity guaranteed; otherwise fault. Cleanup after commit separate. No implicit auto-resume.

Основания: ARCH-GAME15; ARCH-CO10/17; ARCH-STATE17/18.

### 6.27.11. Logical time and replacement order (ARCH-PROJ11)

Alternatives: Only accept greater ticks; infer latest by tick; increment tick on apply.

**Принято:** Set received completedTick on successful replacement; same or lower tick allowed in explicit maintenance apply (correction/reinitialization) without running missing ticks. Game validates scope/config and safe integer tick, not external freshness/ordering/authority. Caller selects desired replacement; stale transport handling deferred 7. Runtime context renews each apply; optional expected-current-context guard rejects locally stale invocation without making a network sequence. Local calculation time if supported is explicitly distinguished from last applied boundary; no hidden full revision exposed. Apply does not emit historical gameplay events or automatic replay. Preserve ready/paused permission.

Основания: ARCH-TIME04/18; ARCH-STATE04/18/20; ARCH-GAME15.

### 6.27.12. Limited execution sufficiency (ARCH-PROJ12)

Alternatives: Run full tick with missing obstacles; simulate hidden graphs as zero; fork separate game rules.

**Принято:** Baseline limited instance supports coherent read and apply; common step/submit capability returns explicit unsupportedScope when complete required continuation and safe execution closure cannot be established. No generic partial physical tick or speculative local creation in baseline. A future supported calculation must list inputs, domain closure (including collision candidates, compound mass/joints, fields, energy/control and causal work), required temporal/solver state, permitted outputs and bounds. Shared pure owner functions used when required facts known (e.g. definition cost or transform), never duplicate rules. Only a verified capability may enable local mutation/step under same P0–P11 contract; do not claim exact future full-world results. Dynamic sufficiency must hold over entire admitted operation, not just initial visible region. Unknown rejects pre-mutation; unexpected integrity loss faults.

Основания: ARCH-SYS05/21; ARCH-WORLD19; ARCH-GAME06/09/15; ARCH-PHY15/23.

### 6.27.13. Intent, queues and apply invalidation (ARCH-PROJ13)

Alternatives: Queue all limited commands and silently replay after replacement.

**Принято:** Limited scope is not a command forwarder. Baseline read/apply instance does not admit executable gameplay commands where step unsupported; external Match can form ordinary semantic intent and submit through appropriate Game capability, not invent new local authority. Future enabled limited execution maintains its own bounded queue only for supported operations; replacement invalidates pending/held/grants and local correlation observations not present in incoming scope. Do not retain/replay old pending commands or rebuild hidden full FIFO. If previously admitted local pending work is discarded by apply, lifecycle result signals cancellation/discontinuity, bounded scoped correlation facts only when available; no fabricated execution result. Old context rejected. Full snapshot restore pending preservation remains distinct.

Основания: ARCH-PCE08–16/23; ARCH-GAME07/10/15; ARCH-STATE11.

### 6.27.14. Availability vs operation permission (ARCH-PROJ14)

Alternatives: Click visible target means permitted; unknown target reason leaks existence.

**Принято:** Read availability is not authority to act. Full Game validates command with current participant, binding, mode, owner permissions/resources/geometry regardless projection or caller source. Limited reads/queries require enough facts and explicit permission, not optimistic success. Unknown/hidden target or blocker maps to generic scoped rejection where distinction leaks information; no full diagnostic stack or hidden blocker ID. Blueprint capture/preview follow 6.24 selection closure, never infer missing links or full budget. No direct UI access to mutable state.

Основания: ARCH-PCE04/17; ARCH-MODE08; ARCH-BP08/16/20.

### 6.27.15. Event-time and boundary filtering (ARCH-PROJ15)

Alternatives: Send full events and strip later; check only current visibility.

**Принято:** Full candidate event captures necessary authorized event-time eligibility facts before source removal/ownership changes (bounded, not full visibility history); at P10/P11 apply current committed-boundary authorization and per-kind policy. Baseline conservative intersection, omit or redact if either proof missing. Authorized own command terminal outcome can expose permitted result even if target revoked, without target ID/reason; explicit destruction event requires rule-approved event-time and boundary disclosure (boundary authorization can allow confirmed removed object, not require live presence). No replay merely on reappearance, no unauthorized earlier event when later visible. Prepare required scoped artifacts before commit when necessary; delivery isolated after commit.

Основания: ARCH-PCE18–22; ARCH-SYS21/22; ARCH-GAME12.

### 6.27.16. Event envelope and correlations (ARCH-PROJ16)

Alternatives: Global ordinal gaps; full commandId in participant outcome; expose empty batch.

**Принято:** Dense visible order per projected batch with completedTick and local scope context as needed. Only approved local correlation key from participant-local counter, no global event ordinal/command ID, hidden count or causal graph. Empty batch omitted baseline. Event DTO independent; typed payload redaction per kind, not generic object stripping. Listener registry/reentrancy/delivery exceptions follow PCE21; apply invalidates prior limited subscriptions, explicit rebind. No historical event synthesis from availability diff; maintenance replacement notification/result separate. Limited Game never widens information scope. Timing and allocation side channels not proven absent.

Основания: ARCH-PCE19–23; ARCH-STATE20; ARCH-GAME12.

### 6.27.17. External semantic read models (ARCH-PROJ17)

Alternatives: Game emits Three meshes and Vue store shape; renderer reads snapshot bytes.

**Принято:** Game returns domain values only (IDs, available transforms, definition/appearance selectors if permitted, condition/status, relation facts, logical tick/discontinuity). External Match/adapter composes read models and maps to presentation/app contracts; Presentation receives independent scoped data, type-only Game boundary, no live mutating Game or Engine refs. Client interpolation, animation, camera, LOD, selection, localization, screen widgets and derived visual effects external. Projection not authoritative collision or placement. No duplicate game rules in UI; UI estimates advisory, unknown distinct from zero. Exact render/app contracts 6.30/33/35.

Основания: ARCH-MD06–08; ARCH-CO18; ARCH-GAME03/11; TS-SM07/08.

### 6.27.18. Public capability matrix (ARCH-PROJ18)

Alternatives: One universal setState; full history in limited view.

**Принято:** Keep common status/config/time/read/lifecycle, submitCommand and step with explicit capability checks. Full-only getParticipantState(participant), full getState/maintenance snapshot/history and full event access. Limited getParticipantState() for bound participant (candidate overload or narrowed capability), scope-safe getState returns available read model not full DTO, applyParticipantState, own scoped subscription. Exact interface discriminants and names 6.41; no broad participant selector in limited instance, no full snapshot/history. Pure @game definition helpers allowed separately. Runtime guard even if TS bypass; not sandbox/authentication. A public DTO is semantic data, not proof of truth or caller authority.

Основания: ARCH-GAME03/07/11/13–16/23; ARCH-STATE19; ARCH-HIST19.

### 6.27.19. Validation, compatibility and bounds (ARCH-PROJ19)

Alternatives: Trust sender; use TS cast; native bytes; arbitrary unknown keys.

**Принято:** Validate supported schema version and exact compatible rules/catalog/authorized configuration references, scope identity, known keys, finite semantic values/units, safe IDs/ticks, uniqueness and reference closure, owner consistency, declared capability facts and size/work limits. Copy normalized owned plain data; reject executable/accessor/prototype and native payload. No silent defaults for hidden fields or automatic migration; explicit versioned adapter if later supported. Validate structural inputs and claims against possessed facts; cannot verify hidden-world truth from DTO, external trust/authentication 7. Count/byte limits for entities, edges, fields, events, queries and candidate peak memory, actual constants measured. Unknown facts cannot satisfy sufficiency via asserted flag alone.

Основания: ARCH-CO07/10; ARCH-DEF17/18; ARCH-GAME23; TS-SS08–10.

### 6.27.20. Failure, lifecycle and resource lifetime (ARCH-PROJ20)

Alternatives: Dispose original before validating; events on failed apply; retain stale caches.

**Принято:** Candidate preparation preflights bounds/compatibility, tracks all acquired stores/optional native resources for reverse cleanup. Publish coherent candidate only after validation; new incarnation and scoped views/contexts/subscriptions updated together. Failed candidate leaves original unchanged where integrity known; no external callbacks mid-apply. Old resource cleanup diagnostic separate from successful apply; fault if active integrity uncertain. No live reads on fault except safe status; dispose clears resources and subscriptions. Limited history absent baseline. Cache keys local boundary/context, no stale projection exposed as fresh; old owned DTO stays independent.

Основания: ARCH-CO10/14; ARCH-GAME22; ARCH-STATE18/21.

### 6.27.21. File organization and dependency direction (ARCH-PROJ21)

Alternatives: New top-level source role module; state imports Core; event module and projection cyclic.

**Принято:** Keep state/ as coordinator: add participant/{contracts,availability,projection,validation,apply} and readModels/ for shared semantic view leaves/owner read composition. No new top-level source-specific module. Scope policy contracts leaf, Modes provides facts/approved policy via composition. events/projectParticipantEvents.ts remains event filtering owner and consumes availability leaf/port, not aggregate state runtime; state participant projection does not import events runtime. Core composes factories/guard/step/apply. State owns candidate apply, World/domain owners build limited representation; no duplicate full snapshot hydrate path for unavailable fields. Explicit named @game public exports, actual combined file/type closure 6.41.

Основания: ARCH-MD14/18; ARCH-GAME19/20; ARCH-STATE22; ARCH-PCE24.

### 6.27.22. Verification and handoff (ARCH-PROJ22)

Alternatives: Treat type separation as security; claim prediction verified.

**Принято:** Test scoped field and relation omission, known-zero vs unavailable, non-disclosing reasons, two participant projections same boundary, apply appearance/revocation/destruction distinction, same/backward tick, context/subscription invalidation, no stale queue/allocator/native bytes, limited unsupported step unchanged, candidate failure cleanup, event-time/boundary eligibility and dense visible order, independent DTO and bounds. Full state restore/history unchanged. Scope policy exact per fact/mission, actual schema, sufficient local physical simulation, privacy side-channel assessment and performance remain open. No network model decision, no practical tests, no source/config/install/Blind changes. Completes planned Game State & Recovery block; next 6.28 Client Core & Platform.

Основания: ARCH-PR17/18; ARCH-GAME24; ARCH-SYS05/22; ARCH-STATE23.

## 4. File layout and dependencies

Add to existing state/ structure from 6.25; projected paths, not implementation.

```text
game/src/state/
├── participant/
│   ├── contracts/
│   │   ├── participantState.types.ts
│   │   ├── availableFact.types.ts
│   │   ├── availabilityScope.types.ts
│   │   └── participantStateResult.types.ts
│   ├── availability/
│   │   ├── resolveAvailability.ts
│   │   └── resolveReferenceAvailability.ts
│   ├── projection/
│   │   ├── projectParticipantState.ts
│   │   ├── projectAvailableEntities.ts
│   │   └── projectAvailableRelations.ts
│   ├── validation/
│   │   ├── validateParticipantState.ts
│   │   ├── validateAvailableReferences.ts
│   │   └── resolveCalculationSufficiency.ts
│   ├── apply/
│   │   ├── participantStateCandidate.types.ts
│   │   ├── prepareParticipantStateCandidate.ts
│   │   ├── resolveAvailabilityChanges.ts
│   │   ├── applyParticipantState.ts
│   │   └── disposeParticipantStateCandidate.ts
│   └── index.ts
└── readModels/
    ├── entityReadModel.types.ts
    ├── worldReadModel.types.ts
    ├── projectEntityReadModel.ts
    └── projectWorldReadModel.ts
```

22 additional projected TS paths; existing state/index.ts, game/createGameFromParticipantState.ts, events/projectParticipantEvents.ts, game/gameInstance.ts and game/gameStep.ts refined, not duplicated. Owner-specific field projection helpers colocated when needed, actual files in 6.41. No mandatory local speculative solver or source-specific modules. readModels are semantic values, not Client presentation models. game Core owns lifecycle and active root.

```mermaid
flowchart TD
 I[State participant index] --> P[Projection]
 I --> A[Apply]
 I --> V[Validation]
 P --> S[Availability]
 P --> R[Semantic read models]
 P --> L[Participant contract leaves]
 A --> V
 A --> L
 V --> L
 S --> L
 E[Event projection] --> L
 S --> O[Owner facts and narrow ports]
 R --> O
 L --> O
 A --> O
 V --> O
 E --> O
```

Abstract DAG. Core invokes state/ and events/ through explicit composition; state participant runtime never imports event projection runtime. events may consume pure availability contract leaf and supplied evaluator, not state aggregate. Modes provides policy facts via narrow ports; no reverse runtime import. Actual full file/type DAG 6.41. No Client dependency.

## 5. Data and reference model

Illustrative semantic contracts, not final TS/wire format:
```ts
type tAvailableFact<T> =
  | { readonly kind: 'known'; readonly value: T }
  | { readonly kind: 'unavailable' };

interface iParticipantState {
  readonly schemaVersion: number;
  readonly participantId: tParticipantId;
  readonly completedTick: number;
  readonly entities: readonly iAvailableEntity[];
  readonly relations: readonly tAvailableRelation[];
  // Explicit compatible public config and approved owner sections.
}
```

Unavailable tag only where fact category itself may be disclosed; otherwise omit. No universal required disclosure of unknown fact existence. Known zero is a value; unknown is not a default. Explicit per-domain completeness/eligibility facts when authorized and needed, not generic isComplete=true supplied by arbitrary caller. Full world truth cannot be proved from partial DTO. Actual schema names and field group coverage refine 6.41/7.

| Fact group | Candidate disclosure policy (not final game design) |
| --- | --- |
| Own identity, permitted bindings and intent outcomes | Own authorized facts, no hidden target reference |
| Entity identity/definition/pose | If entity and field allowed |
| Component condition and geometry | Only approved public/owned field group |
| Physical and functional relations | Both endpoints and relation fields permitted, otherwise omit or approved opaque boundary fact |
| Energy/logic/cooldown/internal process | Owner/permission-specific; visible object alone insufficient |
| Own/shared resource budget | Explicit account access only |
| Mode phase/time/result | Rules-approved participant facts |
| World geometry and fields | Approved geometry/zone/effect facts, no hidden source assumptions |
| Global allocators/full command FIFO/native solver state | Never in baseline participant DTO |
| Full continuationRevision, global event ordinal and commandId | Full maintenance only |

No new fog-of-war or sensor/visibility distances selected. Scope rules determine information, not Three frustum or camera. A missing edge does not establish no link, and visible subset of rigid group does not establish group mass/COM. Reject mandatory dangling refs; opaque boundary marker only where policy permits and without leaking hidden ID/count. Full participant projection generated from coherent owner facts; same tick can have different allowed state after admissions. Runtime context independent of serializable DTO. Stable semantic ID disclosure may reveal allocation gaps; scoped aliasing if required must be explicitly designed, no side-channel proof here.

## 6. Full and limited capability split

| Capability (candidate) | Full Game | Limited Game baseline |
| --- | --- | --- |
| getStatus / getTime / permitted getConfig | Yes | Yes |
| getState | Full semantic read under maintenance | Available semantic read |
| getParticipantState | Selected allowed participant | Bound participant only |
| submitCommand / step | Normal domain validation | Reject unsupportedScope before mutation unless verified capability |
| captureSnapshot / restoreSnapshot / full history | Full maintenance | Unsupported |
| applyParticipantState | Unsupported | Controlled full available-state replacement |
| subscribeEvents | Full maintenance | Unsupported full feed |
| subscribeParticipantEvents | Selected allowed participant | Bound participant only |
| capture/preview Blueprint | Scoped read with required facts | Only if sufficient authorized facts |
| pause/resume/dispose | Existing lifecycle | Existing lifecycle |

Factories: createGame(complete scenario), createGameFromSnapshot(genuine checkpoint), createGameFromParticipantState(compatible scoped semantic DTO). Limited binds one participant for lifetime; switching participant requires new factory. No ordinary full-world initialization followed by hiding entities; build only available representation and supported stores. Limited may have no native Physics world until justified calculation capability. Public type separation plus runtime checks, no security sandbox or authentication. Pure definition/Math-derived queries may be usable independently. Match external forms semantic intents and selects appropriate capability, limited Game not a transport proxy. Exact common interface names and overloads 6.41.

## 7. Apply available state

```mermaid
flowchart TD
 A[Compatible available-state DTO] --> B[Scope / context / version / bounds validation]
 B --> C[Owned normalized candidate]
 C --> D[Resolve visible records and relations]
 D --> E[Prepare supported owner representation]
 E --> F[Verify candidate]
 F --> G[Guarded replacement]
 G --> H[Renew incarnation and rebind consumers]
 H --> I[Dispose old representation]
 B -->|reject| X[Original unchanged]
 F -->|failure| Y[Cleanup candidate]
 Y --> X
```

Ready/paused idle only, same participant and compatible authorized rules/config. Optional expected-current-runtime-context guard, not transport sequence. Full available replacement means no merge of hidden or omitted fields; only current authorized facts retained. Set supplied completedTick, allow same/lower tick for explicit maintenance correction. No elapsed time simulation, no automatic freshness arbitration or replay. Every successful apply renews limited incarnation (conservative choice), invalidates old admissions/technical refs/subscriptions; consumers rebind using maintenance result. No historical event replay, no normal spawn/debit. Existing ready/paused permission preserved. Failed candidate preserves original where integrity known; cleanup failure after publication distinct diagnostic, fault if active integrity uncertain. All resources tracked, no old live references in DTO.

| Old and new fact | Limited representation |
| --- | --- |
| Absent → available | Create local representation with supplied semantic ID |
| Available → available | Replace allowed current record; omitted fields cease to be known |
| Available → absent | Revoke local availability and cleanup, no full-world destruction claim |
| Explicit authorized destruction | Represent confirmed semantic destruction only as allowed fact/event |
| Revoked → available | Recreate representation under new context, no stale runtime identity |

Example: old view contains 101,102 and energy link; new view contains 101,103 without link. Remove 102 and link from local representation, add 103, update 101; do not assert 102 destroyed or link physically broken. Last-known visual ghost external and explicitly stale, not current query input. No auto refund, defeat or health reset. Old view remains independent.

## 8. Calculation sufficiency and commands

Limited initial implementation read/apply, same pure rule functions when inputs known, no promised local full tick. For a future approved mutating calculation, preflight must prove complete necessary closure for the entire operation: relevant geometry/contact candidates and constraints, actual compound mass/COM, field forces, control and functional networks, resource reservations, timing/cooldowns, required causal and solver continuation, and effect bounds. Current visible region alone insufficient for subsequent contact. Unknown supply not zero, unknown obstacle not free space, unknown source not absent, unknown defeat not victory. No globally meaningful new entity IDs from unseen allocator. No universal ghost physics or duplicated game rules. If sufficient closure not established, reject before mutation; no step advancement or queue consumption. Actual local-physics feasibility unresolved; stage 7 decides external use, 8/9/11 verify capability.

Baseline limited submitCommand returns unsupportedScope for executable gameplay intents with no supported step; no admitted queue that cannot be executed. External Match can carry semantic command through appropriate capability without limited Game being a forwarding layer. Future supported local queue is bounded and owned; applying fresh available state cancels/invalidate previous local pending work and held/grant state not supplied. Return explicit maintenance discontinuity/cancellation (scoped correlations if known), no fabricated terminal execution outcome. No implicit command replay/reconciliation. Full checkpoint restore preserves its full saved pending queue as 6.25; distinct contract.

## 9. Scoped event publication

```mermaid
flowchart LR
 F[Domain fact] --> E[Event-time eligibility]
 E --> B[Committed-boundary policy]
 B --> P[Typed redaction / omission]
 P --> D[Dense visible batch]
```

Conservative intersection of authorized event-time and committed-boundary eligibility, per-kind rules. Capture only needed bounded event-time authorization facts, not full hidden visibility history. Confirmed destruction can be authorized at boundary even though entity no longer exists; boundary authorization not equivalent to current live presence. Required own command outcome may be delivered without hidden target/reason. No event replay on later appearance. Projected ordinals dense, empty batches omitted; use participant-local correlation key, never global commandId or ordinal gaps. No timing side-channel elimination claim. P10 required artifacts prepared where necessary; after P11 only scoped independent DTOs delivered, listener exception isolated. Never fall back to full batch. Apply/restore lifecycle result separate from gameplay events; no inferred damage/destruction events from availability diff. Subscription rebind and reentrancy rules ARCH-PCE21 apply.

## 10. External projections and Client boundary

Game exposes semantic read values (stable allowed IDs, pose, definition/appearance selectors, status/condition, relations, logical time). No renderer object or UI store shape. Match coordinates scope-safe data and intents; Client presentation maps permitted facts to geometry/animation/interpolation and external app read models. Presentation type-only Game dependencies, no live mutating instance, Engine handles or direct ECS. Derived visual selection/LOD not authority. Client consumes explicit discontinuity on replacement, no smoothing inside Game; exact presentation and Match boundaries 6.30/33/35. UI estimates advisory and actual operation validated in Game. No Game knowledge of how state arrived.

## 11. Validation and verification

Bound input sections, records, IDs, strings, graph refs, event/diagnostic count, query and candidate work/bytes; checked arithmetic and owned plain data normalization. Reject unsupported schema, incompatible authorized config/definition refs, malformed values, duplicate IDs and invalid mandatory ref closure. No arbitrary executable fields, native bytes or implicit migration. Semantic validation not external authentication, proof of hidden facts or same-process isolation. Exact limits, schemas and per-kind field permissions require subsequent review and tests.

| Planned test | Expected result |
| --- | --- |
| Two participants, same full boundary | Independent allowed projections |
| Visible entity, private field | No charge/memory/budget disclosure |
| Known zero vs absent | No inferred zero or hidden existence |
| Partial rigid/energy/signal graph | No unauthorized endpoint or completeness claim |
| Availability revoke/reappear | No destruction/refund/defeat, stale representation invalid |
| Explicit authorized destruction | Correct separate fact/event |
| Same tick / backward tick apply | Explicit replacement, no step or hidden sequence decision |
| Wrong scope/version/refs/limits | Reject unchanged |
| Candidate failure/cleanup | Old coherent state retained or explicit fault |
| Old admission context/subscription | Rejected/rebind after apply |
| Unsupported limited submit/step | No admission, queue or time mutation |
| Pending local operation invalidation (if supported) | Explicit discontinuity, no replay |
| Hidden obstacle/source/budget | Insufficient, no guessed facts |
| Event eligible only at one boundary | Omit/redact under conservative policy |
| Own outcome with revoked target | Scoped result without hidden reason |
| Dense events, local correlation | No global ordinal/counter leakage |
| Mutation of returned DTO | Independent retained data, live state safe |
| Full snapshot/history and static dependencies | No limited full payload or Client imports |
| W1/W2/W3 and repeated apply | Measured copy, projection, candidate peak and cleanup |

Planned only. No actual local-physics equivalence or privacy security proof. Scope-specific rules and fields, exact public DTOs, runtime sufficiency, bounds and performance open. Stage 7 external trust/ordering/transport and possible limited calculations; 8/9/11/13 feasibility; 6.30/33/35 Client adapters; 6.39/41/42 architecture verification.

## 12. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-PROJR01 | Source-specific technical roles enter Game | Critical | 6.41/7 |
| ARCH-PROJR02 | Projection leaks private field of visible entity | Critical | 7/11 |
| ARCH-PROJR03 | Hidden relationship endpoint or count disclosed | Critical | 7/11 |
| ARCH-PROJR04 | Unknown interpreted as zero/absence/defeat | Critical | 11 |
| ARCH-PROJR05 | Projection from inconsistent boundaries | Critical | 11 |
| ARCH-PROJR06 | Full snapshot/native refs/global allocator exposed | Critical | 7/11 |
| ARCH-PROJR07 | Revocation treated as destruction or refund | Critical | 11 |
| ARCH-PROJR08 | Old limited collider/permission survives replacement | Critical | 11 |
| ARCH-PROJR09 | Wrong participant or incompatible scope accepted | Critical | 11 |
| ARCH-PROJR10 | Apply partially mutates original or replays spawn effects | Critical | 11 |
| ARCH-PROJR11 | Same tick mistaken for identical state | Critical | 7/11 |
| ARCH-PROJR12 | Local step claims sufficiency from incomplete collision/graph facts | Critical | 8/11 |
| ARCH-PROJR13 | Unsupported limited admission silently accumulates queue | Critical | 11 |
| ARCH-PROJR14 | Old pending command replayed on replacement | Critical | 7/11 |
| ARCH-PROJR15 | Hidden rejection reason or correlation leak | Critical | 7/11 |
| ARCH-PROJR16 | Event-time and boundary eligibility incorrectly combined | Critical | 7/11 |
| ARCH-PROJR17 | Full event fallback after projection failure | Critical | 11 |
| ARCH-PROJR18 | External freshness/authentication inferred from DTO validation | Critical | 7 |
| ARCH-PROJR19 | Unbounded projection/candidate allocation | Critical | 8/13 |
| ARCH-PROJR20 | Entity ID gaps/timing side channels unassessed | High | 7 |
| ARCH-PROJR21 | Conservative scope invalidation costs excessive rebind | High | 13 |
| ARCH-PROJR22 | Candidate projection schemas duplicate owner state | High | 6.41/12 |
| ARCH-PROJR23 | Read models coupled to renderer/store | High | 6.30/35/41 |
| ARCH-PROJR24 | Limited simulation scope expands MVP without feasibility | High | 6.42/8 |
| ARCH-PROJR25 | Abstract policy/DAG mistaken for runtime proof | High | 9/11 |

25 records, 19 critical and 6 high, all open; overlaps prior design risks possible.

## 13. Result

22 decisions ARCH-PROJ01–22. Independent choices: per-field availability, conservative authorized reference closure, full available-state replacement, bound participant scope, renew limited incarnation on every apply, read/apply baseline and explicit insufficient-scope step/admission, conservative event-time/boundary intersection and dense correlation projection. No final fog-of-war policy, transport, external ordering, prediction or local physical execution guarantee. Actual schema/permissions/sufficiency/limits and runtime tests remain open. No source/config/dependency/install/tests/Blind changes. Game State & Recovery planned 3/3, internal Game architecture planned 27/42 overall; next 6.28 Client Core & Platform.
