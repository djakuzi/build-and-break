# Rivet Paradox — Architecture Document (Master Index & Review)

## 6.42 — Architecture Review

**Дата:** 2026-12-07.  
**Репозиторий:** djakuzi/build-and-break, main.  
**Статус:** заключительный документ этапа 6, архитектурное проектирование; documentary completion only after saved-content and diff verification. No runtime or release acceptance.  
**Pre-review revision:** 41740b5e0c765a2403b2cf4dd2a2fcfbdc199764.  
**Stage5 baseline:** 37c7e5c3c8cb4fe9ee9e52b9722bc157c93b24a4.  
**Blind reference:** djakuzi/blind, feature/engine-math, 3e3d64f432d3e6e10d171dac9931103df0db9dd5, read-only.  
**Основания:** [Project Plan](../00-project-plan.md), [Concept](../01-concept-design.md), [GDD](../02-game-design/19-gdd-review.md), [MVP](../02-game-design/17-mvp.md), [ADD](../03-art-direction/16-art-direction-review.md), [UX](../04-ui-ux/18-ui-ux-review.md), [TS](../05-tech-stack/22-tech-stack-review.md), [Architecture Plan](00-architecture-plan.md), [Complete Project Structure](41-complete-project-structure.md).

## 1. Executive architecture

Rivet Paradox: small desktop-browser 3D engineering sandbox, Build–Test–Use–Break–Improve, Solo Sandbox, shared Sandbox and Battle Arena 1v1. Engine is technical, Game owns all semantic simulation rules and state, Match is external orchestration, Presentation is graphic/audio representation, Core is technical client infrastructure, App is UI and application state. All are logical areas of one private root npm ESM project, not independent deployable packages. Headless Engine/Game never depend on network, browser, input devices, UI, renderer, storage or external clock. Game knows multiple participants without knowing sources of their data. No new game mechanic, network authority/protocol, implementation, dependency, config or infrastructure is introduced here.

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
 Match --> Game
 Match --> Presentation
 Match --> Core
 Match --> Config
 Presentation -. "types only" .-> Game
 Presentation --> Core
 Presentation --> Config
 Presentation --> Assets
 Game --> Engine
```

All omitted cross-area edges forbidden by default; type-only, reexport, dynamic and transitive closure included. App.vue Root is not main.ts Bootstrap. Intra-area owner and public contract constraints remain (6.3/6.41).

## 2. Documentary audit method and inventory

Fetched all 42 pre-review architecture files (plan + 41 substeps) at exact revision. Parsed numbered decision headings and matching register entries, consecutive risk IDs/priority rows, nonempty gate references. All source decision families are distinct; repeated references are not new definitions. 6.1 has 19 accepted markers, 18 numbered IDs (one unnumbered overall alternative). Relative Markdown filename links checked against actual baseline tree, no missing target in checked documents. Anchor/external link or every abbreviated ID reference not comprehensively verified. Checked prior explicit path trees against consolidated 6.41; no missing concrete leaves in checked trees. Reparsed 6.41: 1,322 named leaves, no duplicate including case-insensitive comparison, no file/directory collision. All 123 actual pre-review files present. Independent baseline tree comparison: 81 old blobs unchanged, 42 new files all in Stage6. Git compare reports 42 commits/42 added files, no other changes; aggregate line stats incomplete after 6.21 (reported +11078), actual fetched contents total 21,604 lines. Use actual file content for line counts, not incomplete aggregate compare. Stage6 source documents are design evidence only.

| Substep / document | Decision family | Decisions | Risk records | Critical rows | Lines |
| --- | --- | ---: | ---: | ---: | ---: |
| [Plan](00-architecture-plan.md) | — | 0 | 0 | 0 | 122 |
| [6.1 architecture-principles](01-architecture-principles.md) | ARCH-PR | 18 | 14 | 8 | 352 |
| [6.2 repository-and-package-architecture](02-repository-and-package-architecture.md) | ARCH-RP | 16 | 12 | 4 | 404 |
| [6.3 module-and-dependency-architecture](03-module-and-dependency-architecture.md) | ARCH-MD | 20 | 14 | 7 | 498 |
| [6.4 contracts-and-ownership](04-contracts-and-ownership.md) | ARCH-CO | 20 | 16 | 10 | 475 |
| [6.5 engine-core](05-engine-core.md) | ARCH-ENG | 18 | 14 | 9 | 427 |
| [6.6 mathematics-and-geometry](06-mathematics-and-geometry.md) | ARCH-MATH | 20 | 16 | 8 | 504 |
| [6.7 ecs-architecture](07-ecs-architecture.md) | ARCH-ECS | 22 | 18 | 11 | 553 |
| [6.8 physics-architecture](08-physics-architecture.md) | ARCH-PHY | 26 | 24 | 15 | 618 |
| [6.9 time-and-simulation-infrastructure](09-time-and-simulation-infrastructure.md) | ARCH-TIME | 21 | 18 | 9 | 531 |
| [6.10 game-core-and-public-api](10-game-core-and-public-api.md) | ARCH-GAME | 24 | 22 | 14 | 591 |
| [6.11 game-world-and-entities](11-game-world-and-entities.md) | ARCH-WORLD | 22 | 20 | 13 | 543 |
| [6.12 game-definitions-and-catalog](12-game-definitions-and-catalog.md) | ARCH-DEF | 22 | 20 | 11 | 550 |
| [6.13 participants-commands-and-events](13-participants-commands-and-events.md) | ARCH-PCE | 25 | 22 | 15 | 602 |
| [6.14 game-systems-and-execution](14-game-systems-and-execution.md) | ARCH-SYS | 24 | 24 | 17 | 572 |
| [6.15 character-and-world-interaction](15-character-and-world-interaction.md) | ARCH-CHAR | 26 | 24 | 16 | 613 |
| [6.16 construction-architecture](16-construction-architecture.md) | ARCH-BUILD | 25 | 24 | 17 | 518 |
| [6.17 structural-graph-and-assemblies](17-structural-graph-and-assemblies.md) | ARCH-STRUCT | 26 | 28 | 22 | 526 |
| [6.18 machines-and-mechanical-systems](18-machines-and-mechanical-systems.md) | ARCH-MACH | 25 | 26 | 20 | 491 |
| [6.19 energy-architecture](19-energy-architecture.md) | ARCH-ENER | 25 | 28 | 20 | 508 |
| [6.20 signals-and-automation](20-signals-and-automation.md) | ARCH-AUTO | 25 | 26 | 20 | 524 |
| [6.21 combat-damage-and-destruction](21-combat-damage-and-destruction.md) | ARCH-DMG | 25 | 28 | 22 | 556 |
| [6.22 anomalies-and-field-systems](22-anomalies-and-field-systems.md) | ARCH-ANOM | 23 | 25 | 19 | 476 |
| [6.23 environment-modes-and-resources](23-environment-modes-and-resources.md) | ARCH-MODE | 25 | 27 | 21 | 541 |
| [6.24 blueprint-architecture](24-blueprint-architecture.md) | ARCH-BP | 25 | 26 | 20 | 492 |
| [6.25 game-state-and-snapshots](25-game-state-and-snapshots.md) | ARCH-STATE | 23 | 28 | 22 | 475 |
| [6.26 state-history-and-recovery](26-state-history-and-recovery.md) | ARCH-HIST | 22 | 24 | 17 | 425 |
| [6.27 participant-state-and-external-projections](27-participant-state-and-external-projections.md) | ARCH-PROJ | 22 | 25 | 19 | 451 |
| [6.28 client-core-and-platform](28-client-core-and-platform.md) | ARCH-CORE | 20 | 20 | 12 | 396 |
| [6.29 input-and-action-architecture](29-input-and-action-architecture.md) | ARCH-INPUT | 23 | 26 | 21 | 432 |
| [6.30 renderer-and-presentation](30-renderer-and-presentation.md) | ARCH-RENDER | 23 | 25 | 17 | 443 |
| [6.31 assets-resources-and-audio](31-assets-resources-and-audio.md) | ARCH-MEDIA | 23 | 25 | 19 | 459 |
| [6.32 storage-and-serialization](32-storage-and-serialization.md) | ARCH-STORE | 22 | 26 | 20 | 430 |
| [6.33 match-and-session-architecture](33-match-and-session-architecture.md) | ARCH-MATCH | 22 | 25 | 19 | 411 |
| [6.34 application-layers-and-domain](34-application-layers-and-domain.md) | ARCH-APP | 20 | 21 | 16 | 387 |
| [6.35 features-and-application-stores](35-features-and-application-stores.md) | ARCH-FEAT | 21 | 25 | 20 | 467 |
| [6.36 shared-ui-and-design-system](36-shared-ui-and-design-system.md) | ARCH-UI | 20 | 22 | 15 | 441 |
| [6.37 application-lifecycle-and-setup](37-application-lifecycle-and-setup.md) | ARCH-SETUP | 19 | 24 | 19 | 374 |
| [6.38 code-style-and-module-organization](38-code-style-and-module-organization.md) | ARCH-STYLE | 19 | 21 | 12 | 356 |
| [6.39 testing-diagnostics-and-verification](39-testing-diagnostics-and-verification.md) | ARCH-TEST | 22 | 28 | 21 | 399 |
| [6.40 documentation-and-ai-architecture](40-documentation-and-ai-architecture.md) | ARCH-DOC | 20 | 23 | 14 | 389 |
| [6.41 complete-project-structure](41-complete-project-structure.md) | ARCH-TREE | 11 | 15 | 10 | 2282 |
| Pre-review total | 41 decision families | 900 | 919 | 641 | 21604 |

Risk priorities counted from actual register columns, not from prose or previous chat summaries. 278 noncritical rows, including two medium rows in 6.2; repeated failure modes across documents remain distinct records. Historical 6.38 prose count (12 critical / 9 high) must be read against actual severity rows: 12 critical / 9 high. 6.5 actual critical IDs 02–09,12 (9). All source records retained; no empirical closure asserted. 
## 3. Final decisions

| ID | Direction |
| --- | --- |
| ARCH-REV01 | Audit method and baseline |
| ARCH-REV02 | Canonical architecture and invariants |
| ARCH-REV03 | Scope traceability |
| ARCH-REV04 | Ownership and contract reconciliation |
| ARCH-REV05 | Execution and time reconciliation |
| ARCH-REV06 | Complete structure and dependency audit |
| ARCH-REV07 | Technology and conditional feasibility |
| ARCH-REV08 | Lifecycle and errors |
| ARCH-REV09 | Risk handoff and evidence gates |
| ARCH-REV10 | Project plan and timing correction |
| ARCH-REV11 | Documentation and reference integrity |
| ARCH-REV12 | Documentary closure and transition |

### 6.42.1. Audit method and baseline (ARCH-REV01)

Alternative rejected: Treat previous chat counts as evidence.

**Принято:** Re-read all 42 existing Stage6 files at exact pre-review SHA; count decision sections, severity rows and relative Markdown file targets; verify consecutive unique IDs, matching register entries and nonempty risk gates. Compare actual Git tree blobs against stage5 baseline; historic files unchanged. Aggregate compare endpoint truncates numerical stats (later files zero additions despite contents), so use content line counts. External links, anchor correctness, all historical abbreviated cross-reference tokens and runtime behavior are not certified. No new code.

Основания: 00 plan; ARCH-PR18; ARCH-TEST20/21.

### 6.42.2. Canonical architecture and invariants (ARCH-REV02)

Alternative rejected: Copy Blind wholesale or merge UI and simulation.

**Принято:** Preserve directed Engine/Game/Client boundaries, explicit public capabilities, single owner and source-independent Game. Blind structure is reference, not implementation evidence; one root npm ESM, no separate local packages, headless math/ECS/physics/time, Presentation external, Match external and no network initialization in Solo. Preserve App layer and Shared style. No authority/network model decided in 6.

Основания: ARCH-PR; ARCH-RP; ARCH-MD; ARCH-ENG; ARCH-GAME; ARCH-MATCH.

### 6.42.3. Scope traceability (ARCH-REV03)

Alternative rejected: Turn all conceptual GDD/ADD/UX capabilities into mandatory implementation.

**Принято:** Map all 18 MVP decisions, 14 acceptance criteria, 22 included features and 24 candidate catalog entries to architecture and future evidence. Preserve 15 deferred and five excluded requirements. ADD and UX priorities mapped to owner modules, not new gameplay. Candidate mechanics, definitions, costs and profiles require Roadmap and actual validation; substantive scope reductions/expansions require owner decision.

Основания: GD-MVP01–18; GDD/ADD/UX reviews; TS-RV.

### 6.42.4. Ownership and contract reconciliation (ARCH-REV04)

Alternative rejected: Let different documents define two health writers or generic limited step.

**Принято:** Apply explicit later refinements, not date alone. ARCH-DMG canonical per-entity/connection condition supersedes older Character canonical health wording for damage/health facts; Character owns locomotion, physical transitions and derived impairment. 6.27 limited getState available-read DTO, getParticipantState bound scope, applyParticipantState; full getState full DTO, full-only maintenance/event access; limited submit/step unsupported baseline until verified closure. 6.41 shorthand cannot suppress limited safe reads. Separate capture/restore/history/Blueprint, no hidden native payload or generic state setter. Exact signatures/schema and explicit health mapping still implementation gates.

Основания: ARCH-CHAR; ARCH-DMG; ARCH-PROJ; ARCH-TREE05/09.

### 6.42.5. Execution and time reconciliation (ARCH-REV05)

Alternative rejected: Omit phases not named in file tree.

**Принято:** Canonical P0 preflight/seal, P1 boundary mode/timer, P2 FIFO/revalidated topology, P3 observations, P4 demand/control, P5 grant, P5b powered logic for next tick, P6 explicit substeps, P7 settlement/damage/load, P8 consequences, P9 mode, P10 validate/prepare, P11 commit/publication. Game tick advances once at P11, postcommit failure cannot relabel successful tick. 6.41 abbreviated phase table does not remove P0 or P5b or split P10/P11 contract. No claim exact cross-platform determinism or universal rollback. Match wall time external.

Основания: ARCH-SYS; ARCH-TIME; ARCH-AUTO; ARCH-MATCH.

### 6.42.6. Complete structure and dependency audit (ARCH-REV06)

Alternative rejected: Equate proposed paths or group graph with implementation.

**Принято:** Reparse 6.41 tree: 1,322 named leaves, distinct even case-insensitive, no directory/file collision, all 123 pre-review Git blobs present, current review path reserved. Compare concrete path leaves from prior project trees 6.2, 6.5–37, 6.39–40 (slash notation normalized); no missing leaves in checked trees. 6.38 examples excluded. 1,198 future paths remain after this review, plus 124 actual files; actual asset/CI/plugin leaf inventory open. Check four explicit grouped graphs for cycles. Same-owner and concrete Game peer imports are not yet a full source DAG; owner-specific port contracts and actual source graph must be checked, default deny unapproved edge. No direct Client→Engine.

Основания: ARCH-TREE; ARCH-MD16–18; ARCH-TEST04/05.

### 6.42.7. Technology and conditional feasibility (ARCH-REV07)

Alternative rejected: Treat historical candidate versions as installed or silently substitute.

**Принято:** Canonical stack is 5.22; preserve exact candidate pins and TS6.0.3 supersession of TS7. Rapier/bitECS/Trystero conditional; no latest-version claims, installation, new library or license certification here. Vue Router hash history candidate from 6.34, not newly approved mandatory dependency. Explicit source gates for structural solver, continuation, actuator work, P2P connectivity/terms, browser capability and performance. If blocked revise architecture or scope with owner, not silently relax invariants. glMatrix private math, no SDK public leakage.

Основания: TS-RV02–10; ARCH-PHY; ARCH-ECS; ARCH-APP03; ARCH-TEST.

### 6.42.8. Lifecycle and errors (ARCH-REV08)

Alternative rejected: Declare successful partial operations or automatically restore external side effects.

**Принято:** Preserve instance-owned resources, narrow acquisition/release, validated coherent boundaries, ordinary expected reject unchanged, unexpected technical fault stops unsafe use, postcommit diagnostics distinct, stale context rejection. State candidate restore and history branch controlled; full/limited vs Blueprint vs local editor undo distinct. Match/App lifecycles independent, one setup attempt, cleanup/cancel scoped. No automatic replay of accepted effects or guarantee asynchronous unload save.

Основания: ARCH-CO; ARCH-GAME; ARCH-STATE/HIST/PROJ; ARCH-STORE; ARCH-MATCH; ARCH-SETUP.

### 6.42.9. Risk handoff and evidence gates (ARCH-REV09)

Alternative rejected: Close risks because architecture document exists.

**Принято:** All prior risk records preserved and open for practical evidence; count unique record IDs rather than independent failure modes. Map every Stage6 critical risk ID by source family to explicit verification objective and future stage gates; individual source rows retain detailed gate and meaning. 39 Stage5 critical IDs rechecked from source and mapped as in 5.22. No test case execution or measured feasibility; Roadmap8 prioritizes detailed per-risk scenario/oracle/evidence plan; actual tests in authorized production/audit stages. Critical risks may block release; if a risk is inapplicable or changes, document approved disposition, not fake pass.

Основания: ARCH-TEST; TS-RV11; source risk tables.

### 6.42.10. Project plan and timing correction (ARCH-REV10)

Alternative rejected: Rename Stage8 to Technical Feasibility and Stage12 to Integration.

**Принято:** Canonical project plan is 00-project-plan.md §5/5.1. Stage7 Networking; 8 Roadmap (prioritize risks, test scenarios and feasibility gates, not blanket permission to implement prototypes); 9 Foundation; 10 Documentation & AI Agents; 11 Production incl risk-first technical checks/prototypes after authorization; 12 Code Quality Audit; 13 Testing & Audit; 14 CI/CD; 15 Release after permission; 16 Final Documentation. Earlier shorthand '8 feasibility' means planning/checkpoint for that risk, not stage renaming or permission. Foundation may include base CI per plan; final automation stage14. No source or infrastructure now.

Основания: Project Plan §5, §6; ARCH-TREE10; TS-RV11/12.

### 6.42.11. Documentation and reference integrity (ARCH-REV11)

Alternative rejected: Overwrite historic records to fix every wording and count.

**Принято:** Keep history. Final review provides explicit clarifications and status index. 6.1 extra unnumbered acceptance marker is overall alternative, not a nineteenth decision. 6.38 risk severity counted from actual rows, not prose summary; 6.5 count verified from actual priority column. TS-EC17 license, TS-EC15 history, TS-SM03 ownership and TS-SM04 independence; 6.7 ambiguous slash citation clarified as stage15 release where applicable, no new license conclusion. Historical numeric/version candidates retained unless explicit approved supersession. Future topical docs in10 derive from reviewed stage records, not copied blindly. AGENTS/Skills optional plugin integration not installed.

Основания: ARCH-DOC; ARCH-STYLE; TS-RV08; 6.1/6.7/6.38.

### 6.42.12. Documentary closure and transition (ARCH-REV12)

Alternative rejected: Automatically start Networking or mark MVP complete.

**Принято:** Conclude the delegated architecture design only after final document saved/reread and diff verified. Completion criteria are document presence, IDs, path and owner/contract design, grouped graph checks, requirement/risk trace and open issue record. No actual source graph/runtime proof possible yet. No substantive new gameplay/network policy; exact signatures and feasibility remain gates. Propose separate Stage7 plan and wait for owner authorization before starting. Stage6 42/42, Stage0–6 document milestones 7/17 by count, not production progress.

Основания: 00 architecture plan DoD; Project Plan §6; ARCH-DOC20; ARCH-TREE11.

## 4. Canonical responsibility and contract index

| Area / owner | Responsibility and public surface | Evidence source |
| --- | --- | --- |
| Engine/math | Own finite numeric values, RH +Y up, +Z forward/-X right world, SI, XYZW Hamilton active; geometry/mass transforms | 6.6 |
| Engine/ecs | Technical world-local storage/query/membership; private bitECS candidate, no semantic identity | 6.7 |
| Engine/physics | Explicit native runtime/world, body/collider/joint, force/step/query/events, technical capture/release; private Rapier candidate | 6.8 |
| Engine/time | Fixed-step/tick/substep primitives, no wall time | 6.9 |
| Game/game | createGame/createGameFromSnapshot/createGameFromParticipantState; lifecycle/status, step/commit | 6.10 |
| Game/world/definitions | Stable semantic IDs/incarnation, native mapping, immutable versioned catalog/config | 6.11–12 |
| Game/participants/commands/events | Permissions/bindings, context-aware submitCommand, bounded FIFO, scoped postcommit events | 6.13 |
| Game/systems | Explicit ordered phase orchestration, no generic scheduler | 6.14 |
| Game/character/interaction | Movement/seat/equipment interface, manipulation and unique item custody | 6.15 |
| Game/construction | Placement/connection/edit plan, structural graph, rigid groups/joints, physical rebuild/load approximation | 6.16–17 |
| Game/machines/energy | Actual actuator capability and work evidence; operational power allocation/grants/settlement/storage | 6.18–19 |
| Game/signals/automation | Typed delivery and next-tick outputs, sensor/controller memory and arbitration | 6.20 |
| Game/combat/damage | Activation and hit evidence; canonical per-entity/edge condition and failure plan | 6.21 |
| Game/anomalies/environment/modes | Effective fields, authored world/base conditions, phase/result/permissions and construction budget | 6.22–23 |
| Game/blueprints | Independent versioned description, scoped capture/validation/preview, recreate via P2 command | 6.24 |
| Game/state/history | Full read/snapshot/restore, scoped participant projection/apply, bounded retained complete checkpoints | 6.25–27 |
| Client/core | Neutral browser/platform/input/media/renderer/clock/storage/setup tools; owned effects | 6.28–32/37 |
| Client/presentation | Visual objects, camera, interpolation, audio and effects using permitted projections | 6.30–31 |
| Client/match | createMatchCoordinator, startSolo, read/session/intent/viewport/preferences/lifecycle, external scheduling and shared integration seam | 6.33 |
| Client/app | Composition, View/Feature/Store/Domain/Shared; read slices/local drafts/settings/library; native/Reka control semantics | 6.34–37 |
| Engineering | Style, independent test contexts, canonical import checker, docs and agent routing | 6.38–40 |

Game full factory and maintenance API: getStatus/getConfig/getTime, step, submitCommand(command, context), getState/getParticipantState, subscribeEvents/subscribeParticipantEvents, pause/resume/dispose, captureSnapshot/restoreSnapshot, getHistoryInfo/getHistorySnapshot/clearHistory. Scoped preview/capture/validateBlueprintDescription/previewBlueprintPlacement are read/advisory or pure validation; semantic recreate via command. Limited factory/apply has safe read capability but cannot admit executable commands or perform a full local tick in baseline. Exact type signatures candidate, not present source. No generic setState, no raw SDK handles. Full and limited share applicable capability semantics, not an identical capability set. No source/Host/Client/network mode flags. Public root aliases @engine and @game exact entries, Client @/ only. External participant identity/authorization proof remains stage7, not a TS type or runtime role in Game.

### Coherent simulation boundary

```text
P0 preflight/seal
P1 boundary transitions
P2 FIFO commands + revalidated structural/semantic operations
P3 coherent observations and direct held control
P4 functional demand/control
P5 energy reservation/grants
P5b powered logic and staged next-tick outputs
P6 bounded technical substeps, one owner per physical effect
P7 settle work/energy, evaluate damage and loads
P8 controlled consequences/topology/control invalidation
P9 mode objectives and terminal result
P10 validate required invariants and prepare artifacts
P11 commit once and publish independent results
```

Full Game steps fixed logical ticks (60 Hz initial candidate, N=1 substep candidate), no elapsed time. Match external scheduler/debt/RAF. No generic rollback promise: normal command rejection leaves affected facts unchanged, uncertain precommit technical failure faults; postcommit subscriber/history failure diagnostic only. At restore candidate full state includes native technical continuation and semantic associations; incompatible/unsafe inputs reject, old context invalidated on committed replacement. Scope projection is not full state; absence not proof of death/removal. Blueprint has new instance identity and current mode cost, no copied live state. History is bounded (30 ticks/20 entries/32 MiB logical candidate, actual memory and timing measured later). App state not a second Game state, high-frequency transforms bypass Pinia. Lifecycle: explicit creation, ready or degraded status, scoped attempts, cancel/cleanup and safe fault; no imported mutable singleton.

## 5. GDD/MVP traceability

All 18 approved MVP decision directions mapped. Canonical [MVP](../02-game-design/17-mvp.md), all numerical oracles and actual acceptance still future. Architecture is not authorization to expand mechanics.

| Decision | Requirement | Architecture sections | Future evidence |
| --- | --- | --- | --- |
| GD-MVP01 | Playable Engineering Sandbox | 6.10–24, 6.33–36 | Complete integrated small browser game, not an engine demo |
| GD-MVP02 | Build–Test–Use–Break–Improve | 6.16–21, 6.24, 6.35, 6.39 | Build and drive, break, repair/revise, reuse in integrated scenario |
| GD-MVP03 | Basic Controllable Character | 6.15, 6.22, 6.29–30 | Locomotion, camera-independent intent, grounding and seat transitions |
| GD-MVP04 | Basic Physical & Construction Interaction | 6.15–16, 6.29, 6.35 | Scoped targets, manipulation, item/tool and rejection |
| GD-MVP05 | Component Placement, Connection & Editing | 6.12, 6.16–17, 6.23–24 | Preview advisory, atomic P2 plan, edit, topology and cost |
| GD-MVP06 | Minimal Functional Catalog | 6.12, 6.18–24, 6.35 | 24 candidate positions exact definition/connection types; verify useful scope |
| GD-MVP07 | Rigid Bodies, Collisions & Constraints | 6.6–9, 6.17–18 | Actual Rapier, compound, joints, collisions and load feasibility |
| GD-MVP08 | User-built Ground Vehicles | 6.15–18, 6.20, 6.30 | Machine built from components, wheel/drive/seat/control |
| GD-MVP09 | Basic Electrical Energy & Mechanical Drive | 6.18–19, 6.23 | Power routing, grants, real work bound, settlement and losses |
| GD-MVP10 | Basic Signals & Control Mapping | 6.13, 6.20, 6.35 | Typed registered signals, mapping, arbitration, power denial |
| GD-MVP11 | Basic Character & Machine Combat | 6.15, 6.21, 6.23 | Activation/hit/condition/permissions, actual causal evidence |
| GD-MVP12 | Component Damage & Breakable Connections | 6.17, 6.21 | Individual integrity, load break, physical split, preserved identity |
| GD-MVP13 | One Basic Anomalous Field | 6.22–23 | One local gravity mechanic, explicit energy/exceptions, no temporal effects |
| GD-MVP14 | One Testing Facility | 6.23, 6.30–31 | RP-01 one authored map/geometry; actual assets and layout later |
| GD-MVP15 | Sandbox & Simple Battle Arena | 6.23, 6.33–35 | Solo/shared Sandbox; 1v1 Arena phases/budget/result; shared route stage7 |
| GD-MVP16 | Unlimited Resources & Construction Budget | 6.16, 6.23–24 | Unlimited construction != infinite power; finite cumulative budget |
| GD-MVP17 | Save, Import & Recreate | 6.24, 6.32, 6.35 | Versioned Blueprint JSON/library, actual transactions, new IDs and normal cost |
| GD-MVP18 | Verifiable MVP Acceptance Criteria | 6.39, 6.41–42 | All 14 criteria mapped below, unverified |

MVP 22 included functionality items (source §22): character/control (6.15/29), first/third-person and free build camera (6.30), placement/connection/editing (6.16), rigid bodies (6.8), breakable connections and individual damage (6.17/21), ground transport (6.18), electrical energy (6.19), signals (6.20), basic combat (6.21), local gravity (6.22), one testing facility (6.23), Sandbox/Arena (6.23), offline Solo gameplay (6.33/37), P2P two players and code/link (6.33 external boundary, design 7), construction budget (6.23), save/import Blueprint (6.24/32), controlled state retrieval/restore (6.25–27). Camera variants are presentation capabilities and never grant new semantic actions.

24 candidate catalog positions remain from GD-MVP06: Structural (5: block, beam, panel, wedge, platform); Mechanical (4: rigid link, hinge, spring, sliding guide); Mobility/Actuation (4: wheel, motor, steering drive, linear drive); Energy (3: battery, source, cable); Control/Logic (4: controller, switch, signal cable, distance sensor); Interaction/Combat (3: control seat, attacking device, protective panel); Anomalous (1: gravity field generator). Connections/cables may be relations, not physical parts. Definitions/configurations and numerical balance not finalized. Do not equate 24 entries to 24 different rigid bodies.

15 deferred source items unchanged: flight, water transport, walking robots, full visual automation, user text programming, industrial production chains, procedural fragmentation, physical deformation, portals, temporal anomalies, dynamic weather, map editor, advanced engineering trials, bots, tech tree. Deferred not promised. Five excluded requirements: mandatory registration, own backend, server DB, mandatory paid infrastructure, mandatory grind. No mandatory external service for Solo once app/resources delivered. Code/link and cross-network P2P design remain stage7.

### All 14 MVP acceptance criteria

| ID (audit index) | Source criterion | Architecture | Future gate | Required evidence |
| --- | --- | --- | --- | --- |
| MVP-AC01 | Desktop browser launch | 6.28–37/39 | 9/11/13 | Actual static build, supported desktop browser and device; **not run** |
| MVP-AC02 | Published on GitHub Pages | 6.2/31/39 | 14/15 | Actual HTTPS static dist deployment, base paths and permission; **not run** |
| MVP-AC03 | Solo no network init or second participant | 6.10/33/37 | 11/13 | After app/assets available, no RTC/relay; offline delivery separately unresolved; **not run** |
| MVP-AC04 | Two players connect from different computers under supported conditions | 6.27/33/39 | 7/8/11/13 | Actual machines/networks and supported connection; no NAT guarantee; **not run** |
| MVP-AC05 | Both interact with shared world | 6.13/27/33 | 7/11/13 | Authorized intentions/observations and coherent results via chosen external policy; **not run** |
| MVP-AC06 | Build controllable machine from scratch | 6.12/15–18/35 | 11/13 | Integrated normal user scenario with actual physics; **not run** |
| MVP-AC07 | Machine uses energy and control signals | 6.18–20 | 11/13 | Measured work, grants, actual control signal latency; **not run** |
| MVP-AC08 | Parts and links can be damaged | 6.17/21 | 11/13 | Per-part and edge condition, causal evidence; **not run** |
| MVP-AC09 | Structure physically splits | 6.8/17/21 | 11/13 | Real compound rebuild and relevant continuity; **not run** |
| MVP-AC10 | Blueprint saved and recreated | 6.24/32/35 | 11/13 | Actual IDB/file roundtrip, cost and new IDs; **not run** |
| MVP-AC11 | Controlled Game state retrieval and restore | 6.25–27 | 11/13 | Trusted checkpoint, failed candidate unchanged, continuation/next-step; **not run** |
| MVP-AC12 | Battle Arena terminates correctly | 6.23 | 11/13 | Build/test/combat phases, draw/defeat/deadline priority; **not run** |
| MVP-AC13 | Game independent of network implementation | 6.1–5/10/33/39 | 9/12/13 | Actual source, declaration and runtime dependency checks; **not run** |
| MVP-AC14 | No mandatory registration or paid infrastructure | 6.2/33/37 | 7/13/15 | Supported no-account setup, terms/cost evidence and explicit connectivity limit; **not run** |

No criterion is marked implemented or passed.

## 6. ADD, UX and Tech Stack traceability

| Source direction | Architecture mapping | Gate / limitation |
| --- | --- | --- |
| ADD 3.1–4 Experimental Industrial, palette/shape/identity | 6.12 definitions semantic roles, 6.30–31 visual mapping, 6.36 tokens | Art remains separate, actual contrast/recognition tests 11/13 |
| ADD 3.5–8 operator, components, machines, facility RP-01 | 6.15–18/23/30–31 | Actual models/maps and arbitrary composition later; no vehicle class |
| ADD 3.9–11 materials, lighting and VFX | 6.12/21/30–31 | Physical vs visual material distinct; no quality-dependent physics |
| ADD 3.12–14 destruction, anomalies, animation | 6.17/21/22/30–31 | Actual semantic split/status, no stale effect after restore, no deformation/time anomaly |
| ADD 3.15–16 branding/review | 6.31/36/40 | Asset provenance/name/license and final visual quality 11/15 |
| UX 4.1–4 menu, flows, lobby | 6.33–35/37 | Actual navigation/ready/result; stage7 session protocol |
| UX 4.5–7 input/camera/HUD/interaction | 6.15/27/29–30/35 | Scoped reads, Action-based Input, no extra authority |
| UX 4.8–11 build/catalog/inventory/configuration | 6.12/15–20/23/35 | Local drafts vs canonical facts, explicit actual operation status |
| UX 4.12–15 Blueprint/modes/settings/feedback | 6.23–27/32–35/37 | Persisted vs effective vs desired, preview vs committed, local pause not shared pause |
| UX 4.16–18 shared system/accessibility/localization | 6.36/38–39 | Semantic tokens/native controls, noncolor cues, actual audit not compliance claim |
| TS 5.1–4 requirements/platform/language/engine strategy | 6.1–5/10/28/38 | Root ESM, independent Game, separate environment checks |
| TS 5.5–9 render/physics/ECS/math/simulation | 6.5–9/14/17–22/25–26/30/33 | Actual conditional physics/ECS/WASM/geometry/time and GPU gates |
| TS 5.10–14 frontend/UI/state/input/audio | 6.28–31/34–37 | Real browser capability, no SDK objects in Pinia |
| TS 5.15–18 assets/storage/network/localization | 6.24–27/29–33/36 | External IO, no native bytes from untrusted input, network policy 7 |
| TS 5.19–22 tools/testing/performance/review | 6.2/38–41/42 | Actual install/tests/measurement/license and CI later |

Canonical [TS 5.22](../05-tech-stack/22-tech-stack-review.md): TypeScript 6.0.3 (supersedes TS7); Node24.23.0/npm11.21.3; Vue3.5.47/Vite8.4.1/Three0.187.0; Rapier3D-compat0.21.0 conditional, bitECS0.4.0 conditional, glMatrix3.4.4; Pinia4.1.0 and required devtools-api8.2.1; native CSS/Reka2.12.0/Lucide Vue1.88.0; browser input/Web Audio; GLB/glTF/Blender; LocalStorage preferences/IndexedDB idb8.0.4/Zod4.6.7; Trystero0.27.0 + RTCDataChannel conditional, Nostr signaling/STUN candidate; Vue I18n11.4.25 + Intl/Inter4.1; Vitest5.1.0, fast-check4.10.2, VTU2.6.0/jsdom31.0.1, Playwright1.65.2, coverage-v8 and axe adapter candidates, ESLint10.16.0/Prettier3.10.2. Exact full package/peer/license inventory in 5.22, not installed or re-researched. Vue Router hash history candidate from 6.34 not a verified dependency/version or new mandatory requirement. GitHub Pages static HTTPS. No paid TURN or backend mandated; explicit supported network conditions, no universal direct connectivity guarantee. Verify actual pins, peer constraints, WASM/CSP, transitive licenses/notices and actual browser build at authorized gates. License review not legal certification.

Performance candidates from 5.21/6.39: W1 100 parts/25 dynamic bodies/12 active joints (Low 30 FPS/720p), W2 300/75/40 (Target 60 FPS/1080p, two participants), W3 600/150/80 exploratory, not caps. Game tick p95 <=5ms Target / <=8ms Low including physics; p95 physics <=3/5ms subset; frame p95 <=20/37ms; input-to-visible p95 <=50/100ms. CPU-side attributable live data <=512/256 MiB, estimated GPU <=256/128 MiB, menu <=2MiB, first Solo cumulative <=20MiB, dist <=100MiB candidates. Actual hardware, resource costs, workload design and pass/fail thresholds prioritized in Roadmap and measured during authorized implementation/audit; no performance proof. No general cross-platform deterministic guarantee.

## 7. Consolidated structure, ownership and graph verification

[6.41 complete tree](41-complete-project-structure.md) is canonical projected file inventory (historical stages unchanged), 1,322 named paths, 124 actual after final review and 1,198 future candidates. Includes 79 Engine source paths, 546 Game, 444 Client source/assets, 42 tests/fixture paths, 53 thematic docs, four AGENTS, nine skills, existing stage records and config/other. Exact number not work estimate. Unnamed asset/CI/plugin paths not invented. Root manifest/lock only, source root entries not existing production code. Stage9 actual foundation, stage10 docs/AI, stage11 incremental production. No placeholder creation.

| Grouped graph | Nodes | Edges | Acyclic |
| --- | ---: | ---: | --- |
| top | 9 | 21 | yes |
| app | 11 | 34 | yes |
| shared | 6 | 13 | yes |
| engine | 4 | 1 | yes |

Verified four project graph allowlists reconstructed from 6.3/6.41. Grouped graphs exclude self-tier acyclic edges. Source file/type/runtime graph not present and cannot be certified. Intra-Game source graph: Game composition owns factories and injects narrow owner capabilities; systems orchestrate owner functions and phase contract leaves; owner-specific domain graphs are data/port flows, not permission to import peers arbitrarily. State candidate and history are coordinated by Game, no reverse import of aggregate coordinator; owner modules do not import Game root barrel/systems aggregate. Shared facts/contracts at actual semantic owner, pure contract types may be explicitly consumed only if allowed and acyclic. No new universal shared-contract package. At implementation classify each actual edge against owner-specific docs and top-level allowlist, fail unknown edges and resolve any required new edge explicitly; AST negative fixtures and headless tests per 6.39. No direct App→Engine/Presentation, Core→Game or Feature→Feature. Native SDK declarations and actual runtime closure separate.

## 8. Reconciliation and open issues

| Finding | Final interpretation / disposition | Next gate |
| --- | --- | --- |
| Character condition vs Damage | 6.21 explicitly refines earlier 6.15: one Damage-owned canonical health/integrity condition, Character derived impairment/locomotion and physical transition; no duplicate mutable HP | 11 actual field schema, integration and 12 audit |
| Full getState shorthand in 6.41 vs 6.27 | Full getState gives full DTO; limited safe available read allowed, bound participant only; full-only maintenance, limited apply; default unsupported submit/step | 7/11 |
| P0, P5b, P10/P11 file descriptions | All explicit phase semantics retained, not one-file-per-phase requirement | 11 |
| 6.41 stage8 "feasibility" and stage12 "integration" labels | Correct per project plan: Stage8 Roadmap; Stage11 starts authorized practical risk checks; Stage12 Code Quality Audit; 13 Testing & Audit. No authorization to prototype by calling it Roadmap | 8/11/12 |
| 6.38 severity prose vs rows | Actual severity rows 12 critical, 9 high; historical prose not rewritten | Current audit |
| 6.1 markers vs numbered IDs | One overall accepted architecture alternative before 18 numbered decisions, count 18 | Current audit |
| 6.7 "TS-EC17/15 release" | TS-EC17 license/version; TS-EC15 history; release gate stage15. TS-SM03 ownership, SM04 independence. Not proof license compliance | 9/15 |
| Earlier candidate version/count/path descriptions | 5.22 canonical stack; 6.41 normalized unique file count; explicit future paths not existing; no hardcoded asset/config leaves or mandated count | 8/9/10/11 |
| 6.41 public Match names, Game exact optionality | Public capability groups are design contracts; implementation name/signature and typed scope consistency still checked against owner documents. No new unapproved owner/API semantics | 7/9/11 |
| Structural load, work bound, solver snapshot | Most important technical feasibility blockers; no exact weld-force or conservation proof, no unsafe remote native restore, no silent downgrade of overload mechanic | 8 risk plan; 11 actual risk checks |
| Network design and safe state interchange | Remain wholly external stage7; no authority, role mapping, delivery, Full/Delta, cadence, prediction/rollback or rejoin chosen | 7 |
| Actual target devices/asset pipeline/limits/locale/legal | Candidate values, workload measurement, translations, license evidence and resource ownership not yet validated | 8/9/11/13/15 |
| Link and Git compare limits | Relative file targets checked; external links/anchors, every abbreviated citation and package freshness not comprehensive. Aggregate compare numerical truncation documented; blob diff and exact content line count used | 10/12 |

No material scope or gameplay requirement silently changed. Reconciliation uses explicit earlier design refinement and actual project plan; historical source retained, later approved change must cite supersession. Remaining practical issues are open gates, not proof of architectural success or a blanket permission to implement.

## 9. Critical risk traceability — Stage6

This is a lossless ID coverage index at risk-family level, not a test execution or one-to-one implemented test case catalog. Prefix ARCH-`<family>R` + listed two-digit numbers enumerates exact source critical IDs. Original source rows contain risk statement, priority and individual gate; those remain authoritative. Each family below adds concrete shared evidence objective, future test location/gate and retains all individual source gates. At Roadmap8 expand each applicable risk to explicit scenario/preconditions/action sequence/oracle/tolerance/owner/evidence status; no critical risk counted passed by group membership. Actual practical gates during authorized 9/11/12/13/14/15 as applicable. All critical IDs open, including overlapping failure modes.

| Source | Critical IDs (prefix + suffix list) | Count | Verification objective / evidence | Gate |
| --- | --- | ---: | --- | --- |
| [6.1](01-architecture-principles.md) | ARCH-PRR: 01, 04–08, 10–11 | 8 | GDD/TS invariants; independence, single writer, boundary mutation, provenance, scope | 13,12; 6.39 AST and public API/ownership review |
| [6.2](02-repository-and-package-architecture.md) | ARCH-RPR: 01, 03, 05, 10 | 4 | Root install; separate TS contexts, resolution, headless closure, version/peer checks | 9/12; clean install and independent checks |
| [6.3](03-module-and-dependency-architecture.md) | ARCH-MDR: 01–03, 05, 09, 11, 14 | 7 | Allowed edge fixtures, type/reexport/dynamic/SFC closure; actual headless and consumer build | 9/11/12; architecture.test.ts |
| [6.4](04-contracts-and-ownership.md) | ARCH-COR: 01–08, 11–12 | 10 | Owner writers; retained input/output isolation, stale handles, rejection/fault, cleanup and disclosure | 11/12/13; per-owner integration and API review |
| [6.5](05-engine-core.md) | ARCH-ENGR: 02–09, 12 | 9 | Technical DAG, actual SDK init/handle isolation, partial failure, trusted capture; structural feasibility | 8 plan / 9 / 11 / 13; Engine tests |
| [6.6](06-mathematics-and-geometry.md) | ARCH-MATHR: 01–07, 10 | 8 | Golden RH/Y-up/SI/XYZW, transforms, mass/inertia, alias and finite checks, real conversions | 11/13; math/geometry.test.ts |
| [6.7](07-ecs-architecture.md) | ARCH-ECSR: 01–09, 12, 14 | 11 | Actual bitECS isolation, membership/query mutation, stable semantic ID mapping, restore/cleanup | 9/11/13; ecs/worldIsolation.test.ts |
| [6.8](08-physics-architecture.md) | ARCH-PHYR: 01–15 | 15 | Real Rapier compound mass, load approximation, motor/work, constraints, mapping, substeps, snapshot and failure | 8 plan / 11 / 13; physics suite and Game structural/work tests |
| [6.9](09-time-and-simulation-infrastructure.md) | ARCH-TIMER: 01–02, 04–05, 08–11, 15 | 9 | Fixed tick, elapsed/debt outside Game, discrete once, pause, restore, substep/commit invariants | 11/13; time tests and match/runner.test.ts |
| [6.10](10-game-core-and-public-api.md) | ARCH-GAMER: 01–14 | 14 | Same API source-independent, two worlds, full/limited guards, queue/step/fault, no alias or unowned resource | 11/12/13; game/publicApi.test.ts |
| [6.11](11-game-world-and-entities.md) | ARCH-WORLDR: 01–13 | 13 | Stable entity/connection associations, handle scope, compounds, incarnation, create/remove/restore and custody cleanup | 11/13; publicApi/structuralGraph/snapshotContinuation |
| [6.12](12-game-definitions-and-catalog.md) | ARCH-DEFR: 01–10, 16 | 11 | Immutable versioned definitions, catalog/schema exact resolution, bounded parameters, materials/geometry/ports and config checks | 9/11/13; definition validation and blueprintRoundTrip |
| [6.13](13-participants-commands-and-events.md) | ARCH-PCER: 01–13, 18, 20 | 15 | Admission context, FIFO, held/discrete, permissions, causal correlation, scoped events and reentrancy | 7/11/13; commands/admission.test.ts and participantScope |
| [6.14](14-game-systems-and-execution.md) | ARCH-SYSR: 01–09, 11–12, 14–17, 19, 23 | 17 | P0–P11 ordering, same/next boundary signal, one force owner, settlement, fault before commit vs delivery after | 11/13; phase fixtures + Game integration |
| [6.15](15-character-and-world-interaction.md) | ARCH-CHARR: 01–16 | 16 | Local gravity/up, support/jump, unique custody, mass once, seat/binding, manipulation, condition and lifecycle | 11/13; character/custody and localGravity fixtures |
| [6.16](16-construction-architecture.md) | ARCH-BUILDR: 01–16, 24 | 17 | Scoped advisory preview, current permissions/geometry, atomic expected reject, exact debit, no ID reuse and plan bounds | 11/13; construction/structuralGraph.test.ts + operations |
| [6.17](17-structural-graph-and-assemblies.md) | ARCH-STRUCTR: 01–19, 22–23, 26 | 22 | Rigid components/joint graphs, cyclic load evidence, split/merge COM/inertia/point momentum, identity preservation | 8 plan / 11 / 13; real physics and structural graph |
| [6.18](18-machines-and-mechanical-systems.md) | ARCH-MACHR: 01–20 | 20 | Mechanical bindings, actuation/limits/work evidence, passive vs driven, seat and controls, one effect owner | 8 plan / 11 / 13; machines/mechanicalWork.test.ts |
| [6.19](19-energy-architecture.md) | ARCH-ENERR: 01–20 | 20 | Typed routing, offers/grants/settlement, charge and conversion losses, work bound, no repeated grant or hidden supply | 8 plan / 11 / 13; energyAccounting + mechanicalWork |
| [6.20](20-signals-and-automation.md) | ARCH-AUTOR: 01–20 | 20 | Typed/unknown signals, one-tick registered outputs, power denial, invalidation, arbitration/memory/timer provenance | 11/13; automation/signalDelay.test.ts |
| [6.21](21-combat-damage-and-destruction.md) | ARCH-DMGR: 01–22 | 22 | Activation/hit/effect distinction, causal dedup, damage condition owner, load-driven break, topology/repair and P8 consequences | 11/13; damage/destruction.test.ts |
| [6.22](22-anomalies-and-field-systems.md) | ARCH-ANOMR: 01–19 | 19 | Effective local gravity and force/torque, sample coherence, no double base/payload, work/energy and invalidation | 8 plan / 11 / 13; anomalies/localGravity.test.ts |
| [6.23](23-environment-modes-and-resources.md) | ARCH-MODER: 01–21 | 21 | Mode phases/permission, environment bounds/spawns, defeat/draw, finite resource account, exact cumulative debit | 11/13; modes/modeRules.test.ts and construction |
| [6.24](24-blueprint-architecture.md) | ARCH-BPR: 01–20 | 20 | Closed local refs and transforms, validation/version, new IDs, no live state/authority/charge copy, bounded atomic creation | 11/13; blueprints/blueprintRoundTrip.test.ts |
| [6.25](25-game-state-and-snapshots.md) | ARCH-STATER: 01–22 | 22 | Trusted full checkpoint continuation, native association, candidate validation, commit/swap and failure preservation | 8 plan / 11 / 13; state/snapshotContinuation.test.ts |
| [6.26](26-state-history-and-recovery.md) | ARCH-HISTR: 01–17 | 17 | Retention cadence/count/bytes, independent handles, branching/eviction, failed restore and postcommit errors | 11/13; state/historyRetention.test.ts |
| [6.27](27-participant-state-and-external-projections.md) | ARCH-PROJR: 01–19 | 19 | Field-group/relations scope and nondisclosure, unknown, limited apply, old context/subscriber invalidation, no unsafe execution | 7/11/13; state/participantScope.test.ts |
| [6.28](28-client-core-and-platform.md) | ARCH-CORER: 01–12 | 12 | Neutral tool boundary, browser capabilities, explicit ownership, listener/async cleanup, no App or Game imports | 9/11/12/13; Core lifecycle and AST |
| [6.29](29-input-and-action-architecture.md) | ARCH-INPUTR: 01–21 | 21 | Actual native input, context/layer/target, focus/blur/lock, single consumption, stale callbacks and no double activation | 11/13; core/input.test.ts + browserCapabilities |
| [6.30](30-renderer-and-presentation.md) | ARCH-RENDERR: 01–17 | 17 | Actual WebGL, visual projection mapping/identity, stale effect/restore, interpolation, picking advisory, resource release | 11/13; browser + W workloads |
| [6.31](31-assets-resources-and-audio.md) | ARCH-MEDIAR: 01–19 | 19 | Manifest/transform compatibility, bounded load and shared leases, cancellation/disposal, voices, actual activation | 11/13/15; core/resourceLifecycle and browser |
| [6.32](32-storage-and-serialization.md) | ARCH-STORER: 01–20 | 20 | Bounded JSON structural checks, versions, IndexedDB transactions/conflicts/abort, safe prefs, actual download distinction | 11/13; core/storageCodec + browser blueprints/settings |
| [6.33](33-match-and-session-architecture.md) | ARCH-MATCHR: 01–19 | 19 | Solo direct Game, runner debt/input/outcomes, scoped reads, session/restore/leave and no replay; shared seam only | 7/11/13; match/runner and sessionLifecycle |
| [6.34](34-application-layers-and-domain.md) | ARCH-APPR: 01–16 | 16 | App layer allowlist, navigation not Game authority, pure domain, providers and stable viewport; no hidden technical state | 9/11/12; architecture and UI/route tests |
| [6.35](35-features-and-application-stores.md) | ARCH-FEATR: 01–20 | 20 | Isolated features, actual Pinia owner/read model, stale generations, workspace preview, custody/settings/overlay outcomes | 11/13; app/stores and components tests |
| [6.36](36-shared-ui-and-design-system.md) | ARCH-UIR: 01–15 | 15 | Native/Reka behavior, portal/focus/scope, typed tokens, locale parser, contrast/essential cues, untrusted text | 9/11/13; components/browser/accessibility |
| [6.37](37-application-lifecycle-and-setup.md) | ARCH-SETUPR: 01–19 | 19 | Task graph/gates, per-app owner, no premature ready/network, retries/cancellation and reverse cleanup | 11/13; core/setupLifecycle and bootstrap |
| [6.38](38-code-style-and-module-organization.md) | ARCH-STYLER: 02–10, 13–14, 17 | 12 | Named exports, type/alias closure, owned data/expected errors, async cleanup, actual TS/SFC and lint compatibility | 9/11/12; architecture + typecheck and owner tests |
| [6.39](39-testing-diagnostics-and-verification.md) | ARCH-TESTR: 01–21 | 21 | Independent test contexts, resolver negative fixtures, real SDK/browser, physical oracles, reproducibility/privacy and evidence | 9/11/12/13/14; architecture and complete QA plan |
| [6.40](40-documentation-and-ai-architecture.md) | ARCH-DOCR: 01–14 | 14 | Provenance/status/supersession, agent scope, real paths, skills and source/verification evidence, no secret or stale reference | 10/12/14; docs/agent review and architecture checks |
| [6.41](41-complete-project-structure.md) | ARCH-TREER: 01–10 | 10 | Canonical paths/ownership, no peer cycles, one Damage writer, limited closure, stage scope | 9/10/11/12; merged-tree review and source graph |
| Prior total | 641 unique critical IDs | 641 | All original detailed source gates retained | Open |

### Stage5 critical handoff cross-check

Re-read severity rows of all 21 prior technical substeps; source critical set matches 39 unique IDs in 5.22 (TS-DTR02 and TS-TDR02 are different). No stage5 risk closure is inferred from this architecture review. All 225 prior risk records remain separately tracked; 39 critical ID groups below not counted again in Stage6 total.

| Family | Critical TS IDs | Architecture / evidence route |
| --- | --- | --- |
| Mechanics/load | TS-PER01, TS-PER03, TS-ECR04, TS-MAR03, TS-PDR02 | 6.8/17–19/21/39; real compound/load/work oracles |
| Recovery | TS-PER05, TS-ECR03, TS-STR05, TS-SSR03, TS-SSR04, TS-TDR02 | 6.25–27/39; failed restore, mapping, continuation |
| Performance | TS-PER12, TS-STR01, TS-PDR01, TS-PDR03 | 6.9/30/31/39; actual W profiles, inclusive tick and frame metrics |
| Step/input | TS-STR03, TS-STR04, TS-INR01, TS-INR02 | 6.9/13/29/33/39; discrete once, ordered intent and focus |
| Core/presentation | TS-SMR01, TS-SMR02, TS-APR02, TS-NTR04, TS-LAR01, TS-DTR03, TS-TDR04 | 6.3/10/30–36/39; headless, no proxies/rules/locale leak |
| Data/asset validity | TS-APR01, TS-SSR01, TS-SSR02, TS-NTR05, TS-LAR02 | 6.24/27/30–32/36/39; transforms, bounded parse and validation |
| P2P/discovery | TS-NTR01, TS-NTR02, TS-DTR11, TS-TDR03 | 6.33/39 external seam, 7 design and actual device/network evidence 11/13 |
| Delivery/load | TS-NTR03, TS-PDR04 | 6.33/39 seam; 7 delivery requirements before selection, 11/13 real path |
| Test fidelity | TS-DTR02, TS-TDR01 | 6.38–39 separate SFC/core and actual SDK behavior |

Highest-priority practical questions for Roadmap (not approved implementation order): real compound/split/joint loads and approximate stress model; actuator work and energy bound over motion; compatible full checkpoint/next step and safe limited projection; actual direct P2P/delivery/terms; measured actual workloads; clean install/SDK declaration/runtime closure; browser UI/storage/audio/input and scoped lifecycle. If failure blocks required MVP, obtain explicit owner decision rather than relaxing rules or adding infrastructure without approval. Use 6.39 grouped scenarios and original risk row gates. 
## 10. Blind adaptation and intentional differences

| Retained from reference | RP adaptation / reason |
| --- | --- |
| Engine/Game independent public API, technical vs semantic rules | Actual Blind Engine index empty and Game exports mode types only. RP design adds required construction/energy/state ownership without claiming reference implementation |
| Headless Game commands, available state, controlled full recovery and bounded history | RP full vs limited capability explicit; no reference network authority or speculative execution inherited |
| Client app/core, isolated Features, Stores, View/Provider/Overlay, Shared tiers | Add Match/Presentation siblings, setup/store read-only scoped contracts, native/Reka controls, no raw SDK in UI |
| Platform tool adapters, setup registry, pre/postMount, lifecycle | Browser only, injected per-app capability, cancellation/cleanup, no Capacitor/native environment or automatic network/audio start |
| Naming, i/t, component Props, CSS token contracts/presets, docs/AGENTS/skills | Root single npm, printWidth100 selected prior, pure/strict boundaries, Setup Stores, manual token contracts, optional provider integrations only after verified |
| Reference local packages and separate docs application | Not copied: one npm package, Markdown docs; no mandatory separate npm/workspaces, backend or Docusaurus |

Blind reference is read-only and actual tree/source examined throughout; its documentation may describe target not working API. No wholesale copying of reference mechanics, Host roles, native support or toolchain versions.

## 11. New review risks

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| ARCH-REVR01 | Final handoff mistaken for runtime or release acceptance | Critical | 8/11/13/15 | Review status, actual test evidence, no premature approval |
| ARCH-REVR02 | Stage7 network authority or native payload leaks into Game | Critical | 7/9/12 | Separate role/transport policy and actual AST/headless checks |
| ARCH-REVR03 | Owner reconciliation not reflected in actual Damage/Character and scoped read API | Critical | 11/12/13 | One writer, limited/full type/runtime guard and integration |
| ARCH-REVR04 | Risk family mapping used to omit individual critical scenario/oracle | Critical | 8/13 | Per-ID evidence ledger, explicit open/blocked state |
| ARCH-REVR05 | Grouped DAG claimed to prove all actual file and SDK dependencies | Critical | 9/11/12 | Canonical resolver, negative fixtures, real source/runtime closure |
| ARCH-REVR06 | Project plan stage shorthand treated as authorization for prototypes | High | 8/9/10/11 | Stage authorization and exact project plan review |
| ARCH-REVR07 | Historical link/anchor/abbreviated cross-reference drift or candidate version mistaken for actual | High | 9/10 | Verify current exact paths, IDs and installed manifests |
| ARCH-REVR08 | Final inventory/count treated as mandatory file count or work estimate | High | 8/9/11 | Incremental implementation, no unused placeholders |

All 8 new audit records open, 5 critical and 3 high. Stage6 total after this document: 912 numbered decisions, 927 risk records, 646 critical severity rows; no empirical closure claimed. Stage5 separately 225 records including 39 critical.

## 12. Stage6 acceptance and handoff

| Definition of Done from plan | Documentary result |
| --- | --- |
| 42 substeps + plan | 43 planned files, final saved/reread/diff required |
| Unique decisions and trace | 900 prior ID definitions + 12 review; risk IDs distinct, all source gates preserved |
| Complete named path inventory | 6.41 independently re-parsed, 1,322 named paths, no duplicate/missing checked leaf or collision |
| Ownership/public contract index | 6.41 + this review; explicit Damage/Character and limited scope refinements |
| Acyclic design | Four grouped explicit DAGs checked; file-level/type/runtime graph requires real code |
| Engine/Game independence | Documented invariant verified against design and dependency matrices; actual runtime not run |
| GDD/MVP/ADD/UX/TS trace | 18 MVP decisions, 14 criteria, 22 included/15 deferred/5 excluded and thematic mapping; practical checks open |
| Critical risk linkage | All 641 prior Stage6 critical IDs indexed with source gate and verification family + 5 review critical + separate 39 TS critical; individual runnable scenario evidence future |
| Scope discipline | Baseline blob diff only Stage6 markdown; no code/config/dependencies/CI, no Blind changes |

Final design index references actual prior stage documents. All previous requirements remain normative until explicit approved change. Completion is documentary only, with practical gates outstanding; owner requested sequential delegation, not separate signoff on every candidate or automatic authorization for next stage. Actual source graph, exact signatures, runtime tests, performance, license and network feasibility remain unverified.

### Stage7 Networking — proposed scope only (not started)

1. Define actual shared session requirements, no-account code/link, supported connectivity/failure cases and authority alternatives; choose with owner.
2. Decide peer/participant mapping, admission/authorization, transport/session lifetime and safe validation, external to Game.
3. Define state/command/result representation, freshness/delivery/queue/rate and bandwidth; never expose hidden state or arbitrary native snapshot bytes.
4. Evaluate full/delta alternatives, prediction/reconciliation/rollback if justified, disconnect/rejoin and shared pause/restart. No automatic adoption from Blind.
5. Define real network evidence plan, public relay/STUN terms and restrictive NAT cases, explicit unsupported path. No mandatory paid service or backend without owner approval.
6. Confirm Solo remains direct, Game APIs source-agnostic and independent, use Match external seam and scoped Game outputs; no implementation until later authorized stage.

After Stage7 design: Stage8 Roadmap including risk-first gates and milestones, Stage9 foundation, Stage10 docs/AI, Stage11 authorized practical checks/production, Stage12 code quality audit, Stage13 testing/audit, Stage14 CI/CD, Stage15 release with approval, Stage16 final docs. Stage0–6 documentary milestones 7/17 by count, not implementation percent. Stage6 design 42/42 when this document verified. Do not start Stage7 without explicit authorization.
