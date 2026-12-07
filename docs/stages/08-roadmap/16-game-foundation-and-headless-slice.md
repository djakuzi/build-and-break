# Rivet Paradox — Game Foundation & Headless Slice

## 8.16 — Game Foundation & Headless Slice

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 283caec7b458b08403eeff9008f3f0219b703b31.  
**Status:** Production milestone planning only, S0/Q10 NOT_RUN; no code or test executed.  
**Sources:** [06-architecture/04-contracts-and-ownership.md](../06-architecture/04-contracts-and-ownership.md), [06-architecture/05-engine-core.md](../06-architecture/05-engine-core.md), [06-architecture/07-ecs-architecture.md](../06-architecture/07-ecs-architecture.md), [06-architecture/09-time-and-simulation-infrastructure.md](../06-architecture/09-time-and-simulation-infrastructure.md), [06-architecture/10-game-core-and-public-api.md](../06-architecture/10-game-core-and-public-api.md), [06-architecture/11-game-world-and-entities.md](../06-architecture/11-game-world-and-entities.md), [06-architecture/13-participants-commands-and-events.md](../06-architecture/13-participants-commands-and-events.md), [06-architecture/14-game-systems-and-execution.md](../06-architecture/14-game-systems-and-execution.md), [06-architecture/25-game-state-and-snapshots.md](../06-architecture/25-game-state-and-snapshots.md), [06-architecture/26-state-history-and-recovery.md](../06-architecture/26-state-history-and-recovery.md), [06-architecture/41-complete-project-structure.md](../06-architecture/41-complete-project-structure.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [02-delivery-strategy-and-milestone-model](02-delivery-strategy-and-milestone-model.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [10-foundation-and-toolchain-qualification-plan](10-foundation-and-toolchain-qualification-plan.md), [11-physics-and-structural-feasibility-plan](11-physics-and-structural-feasibility-plan.md), [12-gameplay-prototype-plan](12-gameplay-prototype-plan.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md).

## 1. Objective and milestone boundary

M04 Game Foundation follows M03 actual prototype disposition and stages9/10, M02 feasibility. Q10 has hard exits Q03,Q05,Q06,Q09 (and Q01 via prerequisites); M04 also follows M03 per8.2, not a change to Q graph. Q09 limited/apply technical seam and Q01 minimal real headless seam can be implemented earlier in authorized experiments; HF packages integrate and strengthen them, not require complete M04 as a prerequisite to themselves. S0 actual headless seam first, Q11 client foundation in8.17 completes M04 client portion. No new milestone or gate; G6-integration scoped evidence, not aggregate G6/G3/G5/G7 closure. All22 MVP-S,14 AC,24 catalog candidates retained. Stage8 plans only; no source/config/lock/CI, dependency install, provider or Blind mutation.

Alternatives: create entire projected tree first (reject); promote disposable prototype without review (reject); build isolated technical libraries without real semantic loop (insufficient); reuse qualified seams and grow one real end-to-end command/physics/commit/state loop (accept). No duplicate solver/ECS or speculative framework. M04 not full machine construction/energy/combat feature set; next M05 integrates those capabilities. Actual used leaves and physical operations must be qualified; unsupported leaves deny, not mock success.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-GFQ01 | Integrate qualified experiment seams |
| ROAD-GFQ02 | M04/S0 exit separate from M03 and Q11 |
| ROAD-GFQ03 | Four independent Engine modules |
| ROAD-GFQ04 | Minimal actual backend operations |
| ROAD-GFQ05 | Immutable versioned fixture definitions |
| ROAD-GFQ06 | Instance-owned lifecycle and mappings |
| ROAD-GFQ07 | Narrow capability-specific public API |
| ROAD-GFQ08 | World-local stable identity and incarnation |
| ROAD-GFQ09 | Semantic FIFO and exact admission context |
| ROAD-GFQ10 | Single synchronous P0–P11 coordinator |
| ROAD-GFQ11 | No unsupported phase effects |
| ROAD-GFQ12 | Actual P11 and postcommit isolation |
| ROAD-GFQ13 | Trusted checkpoint and controlled restore |
| ROAD-GFQ14 | Bounded optional history |
| ROAD-GFQ15 | Full/Limited capability separation |
| ROAD-GFQ16 | Headless integration and failure evidence |
| ROAD-GFQ17 | Minimal path growth and client handoff |

## 3. Production packages

HF01–HF12 are local plan IDs, final WPs later8.24/25/29. 12 nodes, 14 hard internal edges, acyclic. HF01 checks milestone prerequisites and actual reusable experiment artifacts; partial preparatory work separate, no premature exit. Every package records owner, actual allowed paths, source/risk refs, revision, positive/negative fixture, expected oracle, observed evidence and failure disposition. Failed mandatory check holds dependent exit; no unnecessary creation of projected paths. No estimate or calendar assumption.

| ID | Hard prerequisites | Owner | Output | Exit evidence |
| --- | --- | --- | --- | --- |
| HF01 | — | Architecture / Foundation | Freeze minimum supported fixture and public contract | Q01,Q03,Q04,Q05,Q06,Q09 evidence scoped and reused; approved manifest, actual paths and source graph |
| HF02 | HF01 | Engine Math / Time | Pure numeric primitives | Golden coordinate/finite/tick fixtures, no platform imports |
| HF03 | HF01 | Engine ECS | Private actual backend and independent worlds | Real bitECS isolation, token and membership/query tests |
| HF04 | HF02 | Engine Physics | Qualified actual physics seam | Reuse Q02/Q03 evidence, actual native init/body/query/step/free, no ECS dependency |
| HF05 | HF01 | Game Definitions / Modes | Owned config, definitions and minimum scenario | Exact supported definition revisions, participants/rules and invalid config rejects |
| HF06 | HF03,HF04,HF05 | Game World | Semantic identity, resource mapping and lifecycle | Independent world acquisition, coherent tick0, stale handles and partial-init cleanup |
| HF07 | HF06 | Game Participants / Commands | Semantic admissions, bindings and owned FIFO | Actual context/permission and accepted/rejected evidence; no mutation before P2 |
| HF08 | HF07 | Game Systems / Core | One synchronous P0–P11 tick | Actual supported command and physical effect, outcomes prepared before commit, exact once and failure distinction |
| HF09 | HF08 | Game State / History | Trusted checkpoint and bounded history | Pending FIFO, allocator and native continuation restored, fresh incarnation, branch/eviction evidence |
| HF10 | HF08 | Game Projection / Limited | Actual scoped factory and complete replacement | Reuse Q09 codec-independent seam; no hidden facts, guarded apply and capability rejection |
| HF11 | HF09,HF10 | Game / Verification | Headless end-to-end regression suite | Two independent actual games, controlled continuation, faults and disposal; architecture actual graph |
| HF12 | HF11 | Architecture / Client handoff | S0/Q10 dossier and stable narrow public seam | Required evidence current, documented unsupported paths, unblock Q11 only on scoped pass |

## 4. Engine technical foundation

Four independent technical areas under engine/src. Root index.ts explicit named exports of needed public leaf capabilities, no automatic init or side effect under project control, no raw library types. Internal DAG physics→math only; math,ecs,time have no sibling dependency; Game composes ECS and Physics, no direct link. No Engine universal object, renderer, game loop, scene graph, asset manager, gameplay rules or history.

| Area | Minimum M04 implementation scope | Qualification |
| --- | --- | --- |
| Math | Finite scalar/vector/quaternion/transform and required geometry/mass functions only; gl-matrix private | Independent RH,Y-up,SI,XYZW fixtures; transform order, sign-invariant rotation, alias/finite checks |
| ECS | Actual private bitECS candidate, per-world registered stores, membership, query and opaque token maps | Real independent worlds, attach/remove/destroy, stale/foreign token and query phase tests; no invented disposal API |
| Physics | Qualified private Rapier actual world, needed body/collider create/remove, queries, step, observations, trusted capture/free; reuse PH fixtures | Actual WASM runtime and compound/constraint subset only where used, no fake backend or native type public |
| Time | Validated logical tick and fixed-step duration, dt/N and safe tick arithmetic | 60Hz candidate, no elapsed argument or scheduler; finite/overflow/exact conversion oracle |

Game owns technical world acquisition and semantic association. Shared immutable definitions or actual module initialization state only under explicit owner policy, not shared mutable world. Dispose independent resources in reverse acquisition dependencies; continue independent release on error, quarantine/diagnose unknown custody, repeat dispose safe without double free. If backend fundamental failure, apply reviewed 8.10/11 alternative procedure, not silent replacement.

## 5. Game composition and minimum path growth

Core game/ assembles factories/lifecycle/capabilities and coordinates systems, not domain implementations. World owns live identity/mapping and technical resource associations; definitions own immutable validated config/catalog; participants/commands/events own semantic membership/admission/correlation; systems owns explicit phase coordination; domain modules own canonical mutations; state/history own capture/retention orchestration only. No global mutable registry, universal Result, giant store, generic managers or internal root barrel. ECS is technical storage, not substitute for structural multigraph or duplicate physical pose.

Candidate path groups from6.41, exact leaf set selected on actual Stage11 delta; paths listed are planned, not created or guaranteed all needed in HF packages:

| Package(s) | Allowed owner roots / known leaf examples |
| --- | --- |
| HF02 | engine/src/math/, engine/src/time/ (fixedStep.ts) |
| HF03 | engine/src/ecs/ (createEcsWorld.ts) |
| HF04 | engine/src/physics/ (createPhysicsWorld.ts), engine/src/index.ts explicit exports |
| HF05/06 | game/src/definitions/, game/src/world/ (createGameWorld.ts), game/src/modes/, game/src/environment/, game/src/game/ (createGame.ts, gameLifecycle.ts, game.types.ts) |
| HF07/08 | game/src/participants/, commands/, events/, systems/, relevant actual construction owner subset, game/src/game/gameStep.ts |
| HF09 | game/src/state/, history/, game/src/game/createGameFromSnapshot.ts |
| HF10 | game/src/state/, game/src/game/createGameFromParticipantState.ts, game/src/index.ts explicit exports |
| HF11/12 | canonical owner tests / tests/ as justified, no client implementation before Q11 work |

Known fixture names from6.41/42: worldIsolation.test.ts, publicApi.test.ts, admission.test.ts, snapshotContinuation.test.ts, historyRetention.test.ts, participantScope.test.ts. Exact directories resolved from actual tree before implementation, no speculative stubs. Root public API and TS/SFC boundary checker from Foundation applies to every actual delta. No @engine/* deep alias or raw ECS/Physics access by clients; use explicit owner-local exports and actual dependency graph.

## 6. Public capability and lifecycle contract

Names below are candidate from6.10/13/25/27, not final TypeScript signatures. Exact discriminants and leaf fields from Q05 and Q09 only. No new APIs for unsafe neutralization, transport, direct state patch or generic debug mutation.

| Capability | Full | Limited |
| --- | --- | --- |
| createGame (validated scenario) | yes | no |
| createGameFromSnapshot (trusted compatible handle) | yes | no |
| createGameFromParticipantState | no | yes |
| safe status / read / scoped subscriptions | approved scope | approved available facts only |
| submitCommand / step | eligible ready domain | only explicitly supported sufficient-data calculation/operation; no authority claim |
| pause / resume / dispose | explicit lifecycle | same capability guards |
| capture/restoreSnapshot | trusted complete state | reject |
| bounded full history | optional | no fabricated full history |
| applyParticipantState | reject | validated complete available-state replacement |

Creation validates immutable owned semantic config, exact mode/rule/environment/catalog/participant and rate/substep set before acquiring resources; no wall time, source, UI, device, storage or URL. Async factory may await actual native readiness; acquire independent resources, initial authorized scenario, mappings and invariants; publish coherent ready tick0 only on success. No autonomous step. Initializing factory-local; ready explicit step permitted, paused reject step/new command admission but safe read/capture/restore permitted, faulted safe status and cleanup only (authorized already retained checkpoint access separate), disposed terminal repeat cleanup safe. No in-place faulted recovery baseline; replacement trusted factory. External scheduling pause vs Game pause and mode phase independent. Late result/cancel owner disposal outside Game, no browser AbortSignal. No hidden init timers.

Semantic positive safe integer entity IDs,0 invalid; per logical timeline monotonically allocated, no recycling on deletion; allocator persisted including gaps/exhaustion, not max live ID. Separate connection/command/participant/definition namespaces. Private ECS/physics handles instance-scoped, not serialized. Mapping registry and actual owner memberships coherent. Ordinary topology rebuild retains surviving semantic IDs, retired technical refs invalid. Restore or Limited replacement renews incarnation; stale original admission context rejects even if numeric ID reused after fork. No global identity/authentication claim.

## 7. S0 reference fixture HF-S01

Minimal authored headless ground scene, one authorized participant, empty construction region and known exact supported block/beam definition from RP-P01. Actual qualified fixed ground, dynamic shape and native step, no prebuilt user machine, no render/network/input device. Test harness calls only approved public semantic capabilities for actions, not raw ECS/native/forced position. Setup fixture uses validated initial scenario for environment and operator; no debug placement as substitute. Required minimum command leaf: owner-approved valid placement and expected rejected conflicting placement; exact geometry/ports/reach/rule/quantity and actor facts fixed before run. If placement owner contract or native prerequisite missing, hold HF-S01; do not make up a generic spawn command. Full construction/camera/seat/energy/signals/combat later8.18/19, not claimed here. Use qualified structural seam where needed; no requirement to implement complete damage in S0. Select a falling/moving allowed dynamic part fixture with no initial overlap, measure actual motion against independent qualified PH oracle (initial pose/mass/dt/constraints frozen). If valid placement policy fixes parts initially, author separate valid dynamic initial scenario for physics proof, not bypass rules. No unsupported domain leaf enabled just to fill a phase.

### Acceptance trace (candidate expected, not observed)

| Boundary | Operation | Expected oracle |
| --- | --- | --- |
| B0 | create two compatible Full games A/B | ready tick0, independent worlds, same allowed immutable defs only |
| B1 | submit valid place to A with genuine current context | accepted ID1, eligible transition0→1, pending continuation changes; no placed fact or tick advance |
| B2 | submit second overlapping otherwise admissible placement | accepted ID2 if cheap admission permits; if admission rejects, use reviewed conflict fixture where both legitimately accepted |
| B3 | capture trusted checkpoint before step | tick0, pending IDs1/2, allocator and continuationRevision reflect actual admissions |
| B4 | step A once | P2 first apply, second expected execution rejection against fresh state; actual P6 native step, P11 tick1, exactly one placed fact and results |
| B5 | read and project A | authorized coherent tick1 only, B unchanged tick0, no mutable/native alias |
| B6 | restore checkpoint into compatible independent C | ready/paused as policy, tick0 pending exact, fresh incarnation; old A token rejects |
| B7 | step C using permitted scheduling | corresponding committed outcomes and qualified physical values at1/30/120 ticks under same recorded action schedule; no cross-world interference |
| B8 | create Limited from actual projection; apply newer permitted projection | same scope, atomic replacement, stale local contexts revoked; full checkpoint/unsupported operation rejects |
| B9 | dispose A, repeat dispose | no double free; B/C still independently operable; release remaining resources and track unknown custody |

B2 is deliberately conditional on actual admission contract; the two-accepted FIFO fixture must use a legitimately executable conflict pair, not weaken cheap validation. No exact ID/geometry guaranteed before manifest. Distinct test for expected admission rejection: no ID consumed, no queue or canonical gameplay mutation. Public result not inferred from visual movement. Fixture includes pause/read/restore/explicit resume and zero step (pending preserved), actual native N=1/2/4 where qualified, no duplicate command. Exact tolerance/physical schedule from8.11, no new physics threshold.

## 8. Logical tick and ownership

One synchronous step(), no elapsed parameter, no runner inside Game. Preflight positive safe next tick/revision, ready scope, batch/resource budget. Candidate60Hz dt=1/60s and N=1 baseline; N=2/4 only qualified, no change from render FPS. Step rejected before mutation leaves gameplay state/time unchanged. No promise arbitrary whole-tick rollback.

| Phase | Minimum S0 responsibility and future owner boundary |
| --- | --- |
| P0 | Lifecycle/next tick and bounded queue preflight, seal actual FIFO |
| P1 | Actual eligible boundary mode/timer rules for used scenario |
| P2 | FIFO per-command owner revalidation, coherent allowed placement/reject, later command sees preceding accepted-in-phase changes |
| P3 | Refresh affected derived topology/query/eligibility; sample approved held/sensor leaves only |
| P4 | Approved control/demand plan if supported; no invented actuator |
| P5/P5b | Approved grant and next-latched outputs when actual domain enabled; otherwise no applicable effect |
| P6 | Actual N native substeps dt/N, bounded technical requests and copied observations; discrete impulse once |
| P7 | Settle only actual supported grants, evaluate supported observations/conditions; no fake damage |
| P8 | Apply approved bounded consequences and cleanup; no structural mutation while native step |
| P9 | Mode outcomes and final freshness under actual supported rules |
| P10 | Validate coherence, prepare required result/event and continuation artifacts |
| P11 | Advance completedTick and revision once, retire sealed batch, optional history and guarded publication |

Canonical order6.14, not a requirement to create empty classes for every system. Inapplicable phase has explicit no applicable work in this fixture; must not produce synthetic grant/damage or pass unimplemented feature. Later domain systems enter existing phase ownership without hidden scheduler. World pose from native owner, derived local poses not duplicate writers. Admission validates current context/shape/member/cheap eligibility, copies command, assigns monotonic ID only on success, returns accepted not applied. P2 rechecks current owner permission/resources/reach/geometry/binding; normal execution reject does not fault tick. No external callbacks during protected phase. Semantic revocation affects only binding scope before next effect; pending possible activation follows Q06 fail-closed, no hidden safety tick or priority bypass. Game never sees lease/peer/source.

P10 required artifacts must be prepared before commit. Unexpected partial fault before P11 with uncertain integrity => faulted, no normal read/publication, no retry from partial state. P11 commit outcome remains actual even if optional history or subscriber delivery fails; separate bounded diagnostic, no relabel/repeat. Read-only subscriber after commit allowed per contract, mutation/reentrant step/admission/capture rejected during protected delivery. Copy retained results/events; scoped reasons/facts only. No artificial claim of all-or-nothing physical transaction.

## 9. Trusted controlled state and history

Checkpoint full opaque in-process capability, independent owner sections with private trusted native bytes, never arbitrary file/network parse. Exact build/config/definitions/owner schema/solver compatibility and provenance validated before native allocation; no cross-version migration assumed. Persist completedTick, continuationRevision (starts0, increments on successful admission and committed tick plus explicit independent continuation mutation; not read/history/pause), pending commands and IDs/allocators, mode/participant/owner graph/state, native association, supported RNG/timers/controllers. Capture safe idle ready/paused, including pending admission between ticks, no unresolved transient grant or protected callback. Actual state capture is not projection or Blueprint. Handle survives source disposal if compatible independent data, no live native world retained. Restore candidate independently, verify mappings and invariant, guarded swap; preserve prior ready/paused policy without auto resume, fresh incarnation; failed candidate old state remains only if proven, otherwise fault. Compare actual independent continuation at1/30/120 ticks under exact same supported schedule, discrete facts exact, numerical candidate tolerance from8.11; not cross-device deterministic claim.

History optional per instance, candidate30 ticks (0.5s at60Hz),20 snapshots,32MiB aggregate logical charge. At most one retained entry per tick baseline, genuine handle membership, no arbitrary lookup of nearest state. Exact tick/revision and runtime history context; manual captures not automatically retained. Reserve/account before eviction, oversized single capture rejects without evicting valid history; safe oldest eviction for count/bytes, overflow checked. Restoring retained ancestor retires abandoned future according to6.26; foreign/evicted handle not assumed known ancestor, branch rebase uses verified policy. External immutable handles may outlive eviction/disposal, actual heap measured separately. History bookkeeping not continuation mutation, failure after P11 not failed step. No disk, automatic rewind, network rollback or guaranteed each-tick recovery.

Limited factory from actual authorized compatible DTO (Q09), no spawn debit or guessed hidden entities/native solver; same owner rules when sufficient facts. Complete scoped replacement at safe boundary, independent candidate and guarded swap, new local incarnation, unavailable/omitted distinct; no generic patch or full checkpoint. Full rejects apply. Codec/network metadata stays outside Game. Scope shrink not destruction/refund, purge stale read/subscription capabilities. Actual insufficient-data negative fixture required.

## 10. Verification and evidence

20 candidate assertions, 76 distinct existing source risk IDs checked against8.4–6. All PARTIAL/NOT_RUN/BLOCKED; no risk disposition changes. Exact source document/fixture/WP revision later. One shared fixture may cover multiple requirements but each assertion result independent.

| Assertion | Package | Source risks | Action/oracle |
| --- | --- | --- | --- |
| HF-A01 | HF01/11 | ARCH-ENGR02,ARCH-ENGR03,ARCH-ECSR06,ARCH-GAMER01 | Real entry import/declaration closure and negative cross-import fixtures; no DOM/Node/network/renderer/raw SDK or sibling cycle |
| HF-A02 | HF02 | ARCH-MATHR01,ARCH-MATHR02,ARCH-TIMER01,ARCH-TIMER03 | Independent RH/Y-up/SI/XYZW golden transforms, finite/overflow and exact fixed dt arithmetic, no clock |
| HF-A03 | HF03 | ARCH-ECSR01,ARCH-ECSR02,ARCH-ECSR03,ARCH-ECSR04 | Two actual bitECS worlds; foreign/stale token, attach/remove payload and query mutation rules, independent stores |
| HF-A04 | HF04 | ARCH-ENGR05,ARCH-ENGR06,ARCH-PHYR07,ARCH-PHYR08 | Actual WASM init failure, separate native worlds, stale refs and disposal; Q02/Q03 fixtures still current |
| HF-A05 | HF05 | ARCH-DEFR01,ARCH-DEFR02,ARCH-DEFR03,ARCH-DEFR06 | Exact immutable definitions/config and known supported leaves; wrong revision/range/unknown config rejects before acquisition |
| HF-A06 | HF06 | ARCH-WORLDR01,ARCH-WORLDR03,ARCH-WORLDR04,ARCH-WORLDR05 | Actual semantic allocator/mappings independent of backend IDs; exhausted allocator, remove/recreate and world isolation |
| HF-A07 | HF06 | ARCH-GAMER06,ARCH-GAMER07,ARCH-COR07,ARCH-COR08 | Failure after each acquired resource, reverse cleanup and actual tick0; two independent worlds, dispose one, other remains ready |
| HF-A08 | HF07 | ARCH-PCER01,ARCH-PCER02,ARCH-PCER03,ARCH-PCER05 | Current opaque context and owner eligibility, wrong participant/binding/generation reject; accepted queue only, no world mutation |
| HF-A09 | HF07/08 | ARCH-PCER06,ARCH-SYSR03,ARCH-SYSR04 | Two conflicting placements accepted in FIFO, first actual apply and second execution reject against updated state; no extra debit |
| HF-A10 | HF08 | ARCH-TIMER02,ARCH-TIMER04,ARCH-PCER07,ARCH-SYSR08 | Zero steps and N=1/2/4 native substeps; discrete once, dt/N and completedTick only at actual P11 |
| HF-A11 | HF08 | ARCH-PCER04,ARCH-GAMER08,ARCH-SYSR02 | Binding revocation and pending active control, Q06 owner proof or nonadvancing stop; no hidden step or direct patch |
| HF-A12 | HF08 | ARCH-COR04,ARCH-PCER08,ARCH-ENGR07 | Expected rejection versus unexpected partial fault before P11; no successful outcome/normal read for uncertain state |
| HF-A13 | HF08 | ARCH-COR06,ARCH-HISTR02 | Throwing/reentrant subscriber after P11 and optional capture failure; committed tick/outcomes retained, no retry |
| HF-A14 | HF09 | ARCH-STATER01,ARCH-STATER02,ARCH-STATER03,ARCH-STATER04 | Trusted complete capture at safe ready/paused boundary incl pending FIFO and revision, reject unsafe capture and Limited/Blueprint substitution |
| HF-A15 | HF09 | ARCH-STATER05,ARCH-STATER06,ARCH-STATER07,ARCH-STATER08 | Independent snapshot handle, forged/incompatible reject before native parse; actual allocator persisted and no mutable alias |
| HF-A16 | HF09 | ARCH-COR05,ARCH-WORLDR02,ARCH-HISTR05,R-GDD05 | Restore independent actual native/domain continuation incl pending command and allocator; fresh context, compare next1/30/120 ticks |
| HF-A17 | HF09 | ARCH-HISTR01,ARCH-HISTR03,ARCH-HISTR04,ARCH-HISTR06,ARCH-HISTR07,ARCH-HISTR08 | History cadence/count/bytes, oversized capture preserves old entries, exact handle branch vs foreign/evicted, no abandoned future |
| HF-A18 | HF10 | ARCH-GAMER02,ARCH-GAMER03,ARCH-PROJR02,ARCH-PROJR08 | Actual Limited same owner rules, scoped unavailable and full replacement, stale refs reject; no invented full data or solver |
| HF-A19 | HF11 | ARCH-GAMER04,ARCH-GAMER05,ARCH-COR02,TS-NTR04 | Mutate caller input/retained output; no live alias, no raw technical references; same headless public API independent of source |
| HF-A20 | HF12 | ARCH-PRR11,ARCH-TESTR01,TS-NTR14 | Scoped actual S0 dossier, no fake native/production qualification; Solo transport-free proof at later actual composition |

Evidence A actual source/declaration graph, U/P pure math/time/graph properties, I actual native/Game integration, F injected fault and cleanup, B early resource/tick measurement only, E/N later browser/network. Record commit/lock/fixture/definition/build/solver/runtime/OS, command/action/expected actual results and phase/tick trace, native resource ownership counts and tolerance, observed statuses and sanitized evidence. Native mock tests can target orchestration but never certify actual bitECS/Rapier. Baseline small fixture does not pass W1/W2 or complete physics again by assumption; revalidate reused evidence on relevant changes. No full coverage claim.

## 11. S0/Q10 acceptance and handoff

DoR HF01: Stage9/10 done, authorized Stage11, M03 actual disposition meets gate, relevant Q03/Q05/Q06/Q09 and Q01 evidence current and exact supported leaves manifest. Q10 exit HF01–12 actual public headless imports with no forbidden source/declaration, two independent Full games, actual qualified native step and real command P11, valid rejects, independent trusted continuation and Limited scope, fault/reentrancy/disposal and no unsupported feature enabled. S0 qualifies scoped foundation only. M04 additionally requires Q11 client/presentation foundation, planned8.17. No transport activation in S0; actual Solo composition trap in8.21, shared local8.20, real remote8.20/22, full performance8.15/22, final evidence8.27. G6 aggregate NOT_RUN, G3/G4 BLOCKED, G5 NOT_RUN. Failure holds dependent Q11/M05 exit; independent allowed work remains, reviewed alternatives only. No mandatory MVP scope cut.

Handoff to8.17: actual narrow public status/read/intent contract and lifecycle semantics, coherent independent render facts, source-independent action and safe binding behavior, explicit unsupported operations, test fixtures and resource ownership. External browser scheduler/monotonic elapsed, input, renderer, storage, App/Match composition not in Game; 8.17 owns them. Preserve 6.41 target tree without bulk creation. Static validation 12 packages/14 known edges no cycle; 20 assertions/76 existing source IDs. Actual APIs, exact fixture geometry/leaves, backend compatibility, code/test paths, timing/heap and all execution evidence remain unresolved. No source/config/lock/Blind changes or tests at Stage8.

## 12. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-GFQR01 | Prototype shortcuts promoted into foundation | Critical | Reuse review, actual boundary/owner invariants |
| ROAD-GFQR02 | Full M04 required to run earlier experiments | Critical | Thin qualified seams first; no circular dependency |
| ROAD-GFQR03 | Universal Engine facade or global mutable cache | Critical | Independent module DAG and two worlds |
| ROAD-GFQR04 | Raw SDK types leak public API | Critical | Actual source/declaration closure |
| ROAD-GFQR05 | Unqualified bitECS substituted with mock | Critical | Actual supported backend or reviewed fallback |
| ROAD-GFQR06 | Partial native init publishes ready Game | Critical | Acquisition ledger and reverse cleanup |
| ROAD-GFQR07 | Entity ID coupled to recycled backend handle | Critical | Stable semantic ID and private mapping |
| ROAD-GFQR08 | Config silently accepts unsupported leaves | Critical | Exact revision and default deny |
| ROAD-GFQR09 | Pending command holds mutable caller data | Critical | Owned copy and alias negative test |
| ROAD-GFQR10 | Admission presented as execution | Critical | P2 validation and P11 result distinction |
| ROAD-GFQR11 | FIFO conflict validated against stale world | Critical | Sequential current owner predicates |
| ROAD-GFQR12 | No-op phase marked full domain implementation | Critical | Explicit unsupported profile and no fake effects |
| ROAD-GFQR13 | Tick/substep duplicates discrete effect | Critical | Seal batch and exact counters |
| ROAD-GFQR14 | Unexpected partial mutation reported as valid read | Critical | Fault and block normal reads |
| ROAD-GFQR15 | Subscriber/history error retries committed tick | Critical | Postcommit isolation and no replay |
| ROAD-GFQR16 | Checkpoint omits pending FIFO or allocator | Critical | Independent continuation oracle |
| ROAD-GFQR17 | Raw untrusted checkpoint reaches native parser | Critical | Opaque trusted capability and compatibility gate |
| ROAD-GFQR18 | Restore resurrects abandoned future targets | Critical | Fresh incarnation and exact history membership |
| ROAD-GFQR19 | History logical byte budget treated as heap cap | High | Measure native/temp/external retention separately |
| ROAD-GFQR20 | Limited scope treated as complete authority | Critical | Separate factory/capabilities and unknown facts |
| ROAD-GFQR21 | Projected tree precreated with empty modules | High | Minimal path manifest per WP |
| ROAD-GFQR22 | S0 pass claimed as full Solo/shared or W2 | Critical | Scoped G6 only and later actual gates |

All open. Next **8.17 — Client & Presentation Foundation**.
