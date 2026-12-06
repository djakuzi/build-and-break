# 6.5 — Engine Core

**Проект:** Rivet Paradox.
**Блок:** Engine Architecture, 1/5.
**Дата:** 2026-12-06.
**Статус:** проектная архитектура технического ядра. Не готовый SDK.
**План:** [Architecture Plan](00-architecture-plan.md).
**Foundation:** [Principles](01-architecture-principles.md), [Repository & Package](02-repository-and-package-architecture.md), [Module & Dependency](03-module-and-dependency-architecture.md), [Contracts & Ownership](04-contracts-and-ownership.md).
**Референс:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.
**Основания:** [Engine Strategy](../05-tech-stack/04-game-engine-strategy.md), [Physics](../05-tech-stack/06-physics-engine.md), [ECS](../05-tech-stack/07-ecs-and-game-core-libraries.md), [Mathematics](../05-tech-stack/08-mathematics.md), [Simulation](../05-tech-stack/09-simulation-technologies.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md).

## 1. Назначение

Определить Engine как технический headless модуль: внутренние области, dependency direction, public boundary, instance composition, lifecycle, ownership and failure semantics. Детальные математические форматы, ECS storage/query schema, Rapier operations и time algorithms остаются 6.6–6.9. Game rules and API 6.10–6.27. Не вводим universal framework, новый npm package или source scaffold.

## 2. Blind: evidence and adaptation

| Источник (fixed revision) | Факт | Решение Rivet Paradox |
| --- | --- | --- |
| [engine/AGENTS.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/AGENTS.md) | Engine independent, public index, separate renderer target, no unnecessary abstractions | Сохраняем принципы и структуру, renderer вне headless |
| [engine/src/index.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/src/index.ts) | Фактический исходник: export {}; | Нет готового API или подтверждённой реализации; проектируем под RP |
| [engine/package.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/package.json) | Локальный package @blind/engine, Three.js dependency | Единый npm проект по TS-DT13; Three исключён из Engine headless |
| [engine/tsconfig.json](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/engine/tsconfig.json) | ES2022 lib, types [], strict; skipLibCheck | Сохраняем отдельный context; skipLibCheck only justified |
| [docs/engine/sections/engine-flow.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/engine-flow.md) | Целевые math, ECS, time, physics and separate renderer; ECS implementation undecided, own physics initial | Сохраняем ответственность; glMatrix/bitECS/Rapier по согласованному TS |
| [.ai-core/engine/skills/engine-architecture/SKILL.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/engine/skills/engine-architecture/SKILL.md) | Minimal technical contracts, fixed step, no rules, numerical cases and measured verification | Следуем подходу, но не переносим выбранное там использование Three math |
| [docs/engine/sections/verification.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/engine/sections/verification.md) | Separate npm ci and typecheck/lint/format; no test suite yet | Root install and independent Engine checks, add test design 6.39 |
| [docs/project/code/rules/codeStyle.md](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/project/code/rules/codeStyle.md) | camelCase, i/t, public entry, local types | Сохранить conventions; детализация 6.38 |

Blind reference is a target architecture, not proof of running simulation. Its stable technical Entity wording is adapted: Rivet Game owns durable domain identity; bitECS eid is a reusable local technical handle. The approved TS-GE04/TS-MA02 allow use of technical libraries, refined by ARCH-MD03: direct SDK use inside owner Engine modules, Game uses their public contracts. No change to selected dependencies or earlier TS decisions. Blind initially proposes own physics and Three math; RP mechanics require the conditional Rapier and bitECS candidates and glMatrix chosen in stage 5.

## 3. Architecture alternatives

| Option | Benefit | Limitation |
| --- | --- | --- |
| A. Universal engine facade / central Engine class | One access point | Unnecessary coupling, global lifecycle, risk of hidden ownership |
| B. SDK imports directly from all Game systems | Low initial wrapper cost | Library types/handles spread across Game, violates ARCH-MD03 |
| C. Own ECS and physics from scratch | Full implementation control | Unjustified scope and risk; contradicts chosen candidates |
| D. Modular headless technical facilities | Independent tests and lifetimes, explicit technical boundaries | Requires precise small contracts and Game coordination |

**Selected:** D. Engine is a source module, not necessarily a runtime object. No mandatory Engine singleton or createEngine facade. No universal plugin framework or own ECS/solver replacement without evidence.

## 4. Decision register

| ID | Direction |
| --- | --- |
| ARCH-ENG01 | Technical Engine Scope |
| ARCH-ENG02 | Independent Technical Modules |
| ARCH-ENG03 | Source Layout & Local Ownership |
| ARCH-ENG04 | Internal Dependency Graph |
| ARCH-ENG05 | Public Headless Entry |
| ARCH-ENG06 | Semantic Technical Contracts |
| ARCH-ENG07 | Mathematics Module Responsibility |
| ARCH-ENG08 | ECS Module Responsibility |
| ARCH-ENG09 | Physics Module Responsibility |
| ARCH-ENG10 | Time Module Responsibility |
| ARCH-ENG11 | Initialization & Runtime Prerequisites |
| ARCH-ENG12 | Technical Instance Ownership |
| ARCH-ENG13 | Controlled Technical Mutation |
| ARCH-ENG14 | State Capture & Technical Recovery |
| ARCH-ENG15 | Technical Failure & Disposal |
| ARCH-ENG16 | Performance & Allocation Policy |
| ARCH-ENG17 | Verification & Future Extension |
| ARCH-ENG18 | Game Integration Composition |

### 6.5.1. Technical Engine Scope (ARCH-ENG01)

Альтернативы: Universal engine framework; gameplay inside Engine; direct SDK use in every Game system.

**Принято:** Engine — самостоятельный headless технический модуль, развиваемый для реальных потребностей Rivet Paradox. Содержит math, ecs, physics и time, но не каталог, персонажей, машины, энергию, damage, правила, участников, game modes или историю Game. Engine не знает ни Game, ни Match, ни сетевые роли. Rendering не входит в headless graph; точное размещение 6.30. Не добавлять scene graph, asset manager, input, audio или editor в Engine по аналогии с полноценными движками.

Основания: TS-GE01–06/12; ARCH-PR03/04/16; ARCH-MD02; Blind engine-flow.

Проверка: 6.41 scope audit, 9/11 headless tests.

### 6.5.2. Independent Technical Modules (ARCH-ENG02)

Альтернативы: Monolithic class Engine; mandatory central EngineContext; unrelated utility folders.

**Принято:** Четыре самостоятельные технические области: math/, ecs/, physics/, time/. Game явно выбирает, создаёт и координирует нужные stateful instances, а не обязан создавать один объект Engine. Чистые функции math не требуют instance или init. ECS и physics world создаются независимо, time — нейтральные fixed-step примитивы и при необходимости отдельное состояние. Не создавать engine/core/, services/, managers/, shared/ или общий registry без конкретного владельца. Если позже нужен удобный composition helper, он не становится обязательной точкой истины и не принимает предметные правила.

Основания: ARCH-PR04/16; ARCH-CO01/05; TS-GE02/12; Blind engine-flow.

Проверка: 6.6–6.10 validate composition; no god object.

### 6.5.3. Source Layout & Local Ownership (ARCH-ENG03)

Альтернативы: Flat src; directories by file kind; mirror unrelated Blind client hierarchy.

**Принято:** Размещение по ответственности engine/src/{math,ecs,physics,time}/, root index.ts. Каждый модуль имеет явную public index.ts для межмодульного доступа и внутренние файлы по назначению; внутри leaf scope относительные прямые импорты без self barrel. Общие типы располагаются у владельца, не в глобальном types/. Папки adapters/helpers только при реальной потребности. Naming Blind camelCase, i/t, .types.ts, .const.ts и смысловые имена; 6.38 уточняет. Дерево §6 — целевые границы; внутренние листья определяются 6.6–6.9, не создаются сейчас.

Основания: ARCH-RP01/04/05; ARCH-MD04; ARCH-CO02/19; Blind codeStyle.

Проверка: 6.41 file ownership; 6.38 style review.

### 6.5.4. Internal Dependency Graph (ARCH-ENG04)

Альтернативы: ECS knows physics; physics writes ECS; math imports world; time runs gameplay systems.

**Принято:** Внутренний DAG: physics → math (только public technical math); ecs, math, time не импортируют остальные sibling modules. Root index.ts явно реэкспортирует public API, ни одна реализация не импортирует root barrel. ECS generic stores могут содержать переданные Game данные, но не знают physics contract или domain semantics. Physics не получает ECS world, не выбирает entities и не обновляет Game stores. Time не импортирует ECS/physics, не запускает системы. Game composition координирует вызовы. Новые межмодульные ребра требуют обоснования и проверки 6.41; не строить искусственные зависимости.

Основания: ARCH-PR05; ARCH-MD01/14; TS-EC02; TS-ST08/10.

Проверка: Abstract DAG checked; actual file graph 9/12.

### 6.5.5. Public Headless Entry (ARCH-ENG05)

Альтернативы: Wildcard barrel; multiple fictitious npm packages; deep imports.

**Принято:** @engine resolves engine/src/index.ts per ARCH-RP05. Public export only technical operations/types needed by Game, explicitly named value/type exports from submodule public contracts; no wildcard export whole src, no @engine/*, no reexport raw SDK. Internal submodule API may be wider than root API. No auto initialization, allocated world, timer, DOM/Three imports or runtime side effect under project control on import. Upstream package evaluation and WASM loading behavior verified at 9/11; if problematic, isolate explicit init/lazy load with same contract. No mandatory separate package or dist for Engine.

Основания: ARCH-RP02/04/05; ARCH-MD04; TS-DT11/13; Blind engine/AGENTS.

Проверка: 6.39/9 entrypoint import and type/runtime closure.

### 6.5.6. Semantic Technical Contracts (ARCH-ENG06)

Альтернативы: Expose raw Rapier/bitecs/glMatrix types; abstract every SDK function; expose universal mutable world.

**Принято:** Engine API uses own semantic value types and minimal world-scoped capabilities. Technical descriptors specify units, coordinate frames, supported operations, valid lifetime and failures. glMatrix/Rapier/bitECS stay within corresponding module implementation. Wrap only operations/ownership boundaries needed by actual consumers, not every library method. Typed handles are technical and scoped; no Game stable IDs in Engine. A specialized operation may expose capabilities of selected solver without pretending portable identical semantics across solvers. Replacement is a re-evaluation, not plug-and-play promise.

Основания: TS-GE12/15; TS-MA02; TS-PE03; ARCH-CO03/04/06; ARCH-MD03.

Проверка: 6.6–6.8 contract review, no SDK type leakage.

### 6.5.7. Mathematics Module Responsibility (ARCH-ENG07)

Альтернативы: Use Three math in headless; math facade for all numeric JS; physics owns common vectors.

**Принято:** math/ owns neutral geometric values/operations, coordinate/rotation conventions, transforms, finite validation, numeric helpers required by technical consumers. gl-matrix@3.4.4 selected, direct calls inside math only per ARCH-MD03. Right-handed Y-up, SI, XYZW, reference frames from TS-MA03–08. Stateless functions where possible; explicit caller-owned output/scratch when measured; no mutable global numeric configuration or shared scratch. Game uses semantic operations through public API and retains gameplay-specific geometry decisions. Exact layouts and tolerances 6.6.

Основания: TS-MA01–12/18/19; ARCH-MD03; ARCH-CO04/05/08.

Проверка: 6.6 numeric, frame and alias tests.

### 6.5.8. ECS Module Responsibility (ARCH-ENG08)

Альтернативы: ECS owns gameplay; one global entity pool; expose bitECS as domain API.

**Принято:** ecs/ owns world-local technical entity registration, component composition/storage infrastructure and queries needed by Game. bitECS 0.4.0 conditional candidate. Game defines component semantics, stores/field ownership, stable domain IDs, system ordering and structural rules. Engine technical entity handle never substitutes domain ID. Generic data access can permit Game to mutate its own domain storage using technical operations under its write policy; no arbitrary external mutable Game world exposure. No scheduler, gameplay observers or mandatory custom ECS duplication. Exact storage/query/registration contracts 6.7.

Основания: TS-EC01–08/12/13; ARCH-PR07/09; ARCH-CO01/06.

Проверка: 6.7 world-local stores, handle reuse, query mutation tests.

### 6.5.9. Physics Module Responsibility (ARCH-ENG09)

Альтернативы: Physics owns gameplay entities and damage; integrate Three scene as world; universal multi-solver interface.

**Принято:** physics/ owns Rapier initialization, technical world, bodies/colliders/joints, forces/constraints, queries, contact/event extraction, technical snapshot support and release. @dimforge/rapier3d-compat@0.21.0 remains conditional. Game decides what to create, filtering policy, structural loads/break decisions, gravity/anomaly effects, resource budget and graph/mapping coordination. Physics receives neutral parameters, never participant/part/weapon definitions. No direct raw Rapier import outside physics. Character-specific gameplay remains Game; technical movement/query support if needed 6.8/6.15. Exact joint capabilities and merge/split feasibility open.

Основания: TS-PE01–24; TS-GE03/06; ARCH-MD02/03; ARCH-CO01.

Проверка: 6.8 real solver verification, graph and next-step tests later.

### 6.5.10. Time Module Responsibility (ARCH-ENG10)

Альтернативы: Engine starts RAF/timer; time imports systems; floating frame delta controls rules.

**Принято:** time/ provides neutral fixed-step duration/tick representation, validation and arithmetic plus bounded accumulator mechanism if reused by external scheduling via a permitted public contract. It accepts explicit elapsed values; no wall-clock, browser timers, Date.now, performance.now, auto loop, or Game system execution. Game owns completed tick and execution ordering; external scheduler owns actual elapsed time and backlog. 60 Hz remains candidate not hardcoded engine law. Exact accumulator location and external consumer permission 6.9/6.33; current graph does not authorize Client @engine import. Game can step with no real-time scheduler.

Основания: TS-ST01–10/14/19; ARCH-PR10; ARCH-CO01/13; ARCH-MD01.

Проверка: 6.9 tick and accumulator design; no clock dependency.

### 6.5.11. Initialization & Runtime Prerequisites (ARCH-ENG11)

Альтернативы: All Engine must init before math; implicit init in barrel; one global World.

**Принято:** Only modules with real prerequisites require init; physics WASM preparation must succeed before creating physics world. Math, ECS and pure time operations need no physics readiness. Technical initialization scoped to runtime execution context; shared module readiness/promise may deduplicate concurrent calls if supported, never share mutable solver worlds. Failure has explicit state and documented retry policy; no automatic indefinite retry or cached false-ready. Do not promise exact Rapier init signature/reinitialization before pinned API verification. Game composition handles readiness and partial acquisition.

Основания: TS-PE02/23; ARCH-CO05/13/14/16; TS-GE13.

Проверка: 6.8/6.10/9 init success/failure/concurrency, Node and browser.

### 6.5.12. Technical Instance Ownership (ARCH-ENG12)

Альтернативы: Global ECS and physics pools; Engine singleton owns all games; share handles across worlds.

**Принято:** Each ECS/physics instance owns its internal resources and belongs to one creating Game or standalone technical consumer. Game aggregate controls lifetime and public operations; Engine validates technical ownership/handle scope. Per-world mutable stores, caches, scratch and event buffers; optional shared immutable definitions/stateless functions or runtime initialization only. No cross-world handles or mutable library global settings changed by world creation without review. Dispose one world must not affect another. Technical handle remapping after replace/restore defined 6.7/6.8, Game mapping 6.11/6.26.

Основания: TS-EC03/04; TS-PE23; ARCH-CO01/05/06/14.

Проверка: Two ECS/physics worlds, dispose one, stale handle negative tests.

### 6.5.13. Controlled Technical Mutation (ARCH-ENG13)

Альтернативы: Hidden ECS observers execute rules; automatic physics step; query mutates body.

**Принято:** Technical operations synchronous where appropriate and explicitly invoked by consumer. Document mutation phases, invalidation, borrow lifetime, error semantics. Physics step operates solver only for configured substep; Game chooses when, with what forces and when to read results. ECS query/composition semantics defined independently, no implicit gameplay execution. No arbitrary external callback during protected mutation (especially solver callbacks); narrow technical filter callbacks only if verified, read-only/reentrancy constraints. On unexpected failure, return/throw according to technical contract and let owning Game stop unsafe continuation; no false successful result.

Основания: TS-EC08/13; TS-ST08–12; ARCH-CO09/10/15.

Проверка: 6.7/6.8/6.14 phase and mutation failure injection.

### 6.5.14. State Capture & Technical Recovery (ARCH-ENG14)

Альтернативы: Engine snapshot equals Game snapshot; engine owns gameplay history; restore by raw handle reuse.

**Принято:** ECS/physics may expose necessary technical capture/restore operations under explicit compatibility and ownership contracts. Engine technical snapshot not a complete Game checkpoint; Game composes domain data, mappings, tick, pending state and required solver data. Engine owns no Game history or playback intent. Native physics bytes opaque, exact compatible build/config, trusted provenance; no arbitrary external parser use. New technical world on restore candidate if required, invalidate old handles/borrowed views, cleanup old/failed resources by explicit transfer. No promise of deterministic cross-platform state or rollback model.

Основания: TS-EC14/15; TS-PE21/22; TS-SS16/17; ARCH-CO17.

Проверка: 6.7/6.8/6.25/6.26; next-step restore tests.

### 6.5.15. Technical Failure & Disposal (ARCH-ENG15)

Альтернативы: GC-only native cleanup; silent boolean; dispose twice calls free twice.

**Принято:** Module-local typed expected failures where useful, explicit invalid inputs/invalid handles/lifecycle failures; unexpected SDK faults not disguised as valid results. Engine never translates user errors or logs network/UI context. Stateful world public disposal safe to repeat without double-free, actual failure reported. Track acquired resources and release in dependency order (reverse acquisition where valid); partial init/factory failure cleanup. Caller owns instance after successful creation/explicit transfer; no central Engine owner of all instances. SDK free semantics verified before specifying concrete method names.

Основания: ARCH-CO11–14; TS-PE23; TS-GE13; TS-TR15.

Проверка: 6.8/6.39 cleanup, invalid calls, throwing SDK tests.

### 6.5.16. Performance & Allocation Policy (ARCH-ENG16)

Альтернативы: Every vector allocates object; all buffers global; optimize before measure.

**Принято:** Use measured local storage/typed arrays/output parameters as needed; independent retained results or explicitly scoped borrowed views, no mutable scratch escaping. No mandatory clone of physics/ECS each tick; extraction scoped to needed fields. Preserve precision and numeric validity; do not change solver dt/quality silently for performance. Candidate W1–W3 and tick budgets from TS, not caps or measured results. Diagnostics counters or explicit timing inputs if useful, actual wall-time profiling outside Engine; no built-in telemetry SDK. 6.6–6.9 decide hot paths and memory lifetimes.

Основания: TS-MA10–12; TS-EC05; TS-RV09; ARCH-CO08; ARCH-PR17.

Проверка: 6.39/8/11/13 profiling, allocation and ownership tests.

### 6.5.17. Verification & Future Extension (ARCH-ENG17)

Альтернативы: Only mock solver; only client build; plugin architecture for hypothetical use.

**Принято:** Separate Engine tests (math properties, ECS lifecycle and queries, real Rapier integration, time arithmetic), headless entrypoint test, two-world tests, negative dependency fixtures. Reuse TS/Vitest chosen stack, no new test dependency. 6.6–6.9 specify details, 6.39 cross-module verification, install and runtime gates later. If physics/ECS candidate fails, investigate evidence and seek explicit revision, not silently add alternative libraries or universal interfaces. Add technical modules only for real shared responsibility not accommodated by current four.

Основания: TS-GE16; TS-EC18; TS-PE24; ARCH-PR17/18; ARCH-MD17–20.

Проверка: 9/11/12/13 actual verification; 6.42 traceability.

### 6.5.18. Game Integration Composition (ARCH-ENG18)

Альтернативы: Engine orchestrates Game tick; Match reads raw solver; external app creates technical resources for Game without ownership.

**Принято:** Game is the composition root for its simulation resources: validated config → acquire necessary technical modules → establish mappings and domain stores → ready; controlled Game tick calls technical operations in domain-defined order; Game disposes own resources. Standalone technical tests can use Engine directly. Client/Match obtain gameplay state only via Game API, no direct solver access. No shared Engine instance required for Math/time. Actual Game factory and API 6.10, system sequencing 6.14, lifecycle 6.26/6.33. This is a responsibility sequence, not final implementation or tick order.

Основания: ARCH-PR03/04/07/10; ARCH-CO01/03/14; ARCH-MD02–08; TS-GE08/09.

Проверка: 6.10/6.14/6.41 ownership, headless Game scenarios.

## 5. Internal dependency graph

Arrow = consumer imports provider, not runtime data flow.

```mermaid
flowchart TD
    G["Game"] --> E["@engine / src/index.ts"]
    E --> M["math public API"]
    E --> C["ecs public API"]
    E --> P["physics public API"]
    E --> T["time public API"]
    P --> M
    M --> GL["gl-matrix"]
    C --> B["bitecs"]
    P --> R["@dimforge/rapier3d-compat"]
```

| Importer / Provider | Root entry | math | ecs | physics | time |
| --- | --- | --- | --- | --- | --- |
| Root index.ts | — | + | + | + | + |
| math | × | — | × | × | × |
| ecs | × | × | — | × | × |
| physics | × | + | × | — | × |
| time | × | × | × | × | — |

+ public API only, × forbidden, — own responsibility with acyclic local files. External dependency allowlist: math→gl-matrix, ecs→bitecs, physics→Rapier; time ES-only. No direct third-party imports from root entrypoint except explicit approved future refinement. A physics operation may use math internal values only through public math contract. No ECS↔physics import to synchronize state; Game orchestrates. External clients cannot import @engine unless explicitly approved in later dependency refinement (current 6.3 disallows direct Client access). Renderer position remains open at 6.30; never imported from headless entry.

## 6. Projected file structure

```text
engine/
├── src/
│   ├── math/
│   │   └── index.ts        # module public entry; detailed files in 6.6
│   ├── ecs/
│   │   └── index.ts        # world/storage/query boundary; 6.7
│   ├── physics/
│   │   └── index.ts        # world/solver technical boundary; 6.8
│   ├── time/
│   │   └── index.ts        # fixed-step technical primitives; 6.9
│   └── index.ts            # explicit exports via @engine
├── tests/
│   ├── math/               # numerical properties and geometry
│   ├── ecs/                # isolation, composition, queries
│   ├── physics/            # real Rapier technical integration
│   ├── time/               # fixed-step arithmetic
│   └── integration/        # entrypoint / cross-technical boundaries, if needed
├── tsconfig.json           # existing design 6.2, not created
└── AGENTS.md               # future documentation/agent rules
```

Directory names and module boundaries approved at design level. Leaf-level files (e.g. vector helpers, world factory, body/query/constraint operations, tick arithmetic) intentionally not finalized before corresponding module design. No empty files or source folders created on 6. Test directories appear with actual tests, not scaffold. root package.json/package-lock.json only; no engine/package.json per 6.2. No Engine renderer dir in this headless structure. No mandatory generic core/, types/, managers/, services/, adapters/ hierarchy; placement local to owner. Module index is a boundary, not every subfolder needs a barrel.

## 7. Public API inventory (semantic, not final signatures)

| Area | Contract group | Input/Output | Effects / lifetime |
| --- | --- | --- | --- |
| math | Numeric/vector/rotation/transform operations | Own semantic values, explicit frames and units | Pure or explicit caller-owned out; no world initialization |
| math | Geometry and validation primitives | Shape/math data, finite values | Pure; no gameplay placement decision |
| ecs | World creation/release | Technical configuration → owned ECS instance | Own registry/stores and local handles |
| ecs | Registration, membership and queries | World-local entity/component identifiers or typed contracts | Technical mutations / scoped query views; domain data semantics Game |
| physics | Runtime readiness | Technical init parameters only if needed → readiness/failure | Async prerequisite; no world creation implied |
| physics | World create/release | Neutral gravity/config → owned physics world | Technical lifecycle, no visual scene |
| physics | Body/collider/joint operations | Own descriptors and scoped handles → result | Solver mutation at allowed phase |
| physics | Force/step/query/event data | Technical vectors, shapes, dt, filters → technical result | Step explicit, no damage rules; result lifetime documented |
| physics | Technical capture/restore | Compatible trusted opaque data → candidate world/result | No Game snapshot equivalence; cleanup and mapping needed |
| time | Fixed-step/tick primitives | Explicit duration/index → validated values | Pure or instance-local; no wall clock |
| time | Accumulator mechanism (candidate) | Explicit elapsed / bounded policy → planned steps/remainder | External scheduling ownership; placement/consumer access 6.9 |

Actual exported names and exact method signatures determined in 6.6–6.9, consolidated 6.41. No mandatory universal iEngine object. Shape of consumption below illustrative (symbols are placeholders):

```ts
import { createEcsWorld, createPhysicsWorld } from '@engine';
import type { iPhysicsWorld, iEcsWorld } from '@engine';
```

No code is being added; signatures, async factory readiness and handle types not yet specified. Game uses module contracts rather than raw SDK types. Public technical world interfaces are capabilities for the technical owner, never exposed through Game's UI-facing API.

## 8. Ownership and instances

| Resource | Owner | Caller / consumer | Lifetime rule |
| --- | --- | --- | --- |
| Math functions | math module | Game / physics | Stateless; no init/dispose |
| Explicit math scratch/output | Caller or owning instance per contract | Local operation | No cross-instance mutable alias |
| ECS world/registry | Engine ECS instance owned by creating consumer | Game | Local handles; release/invalidate with owner |
| Game component semantic values | Game domain owner | ECS stores as technical facility | Game controls field writes and meaning |
| Physics runtime readiness | Physics implementation, scoped execution context | Creating consumer | May deduplicate init; not a shared simulation |
| Physics world / solver buffers | Engine Physics instance | Game | Explicit lifecycle, no cross-world handles |
| Bodies/colliders/joints | Their physics world | Game technical operations | World-scoped, invalidated on release/replace |
| Fixed-step tick data | Consumer (Game owns game tick) | Time technical functions | Explicit values; no autonomous advance |
| Wall-time/backlog | External scheduler | Game via explicit step calls | No browser clock in Engine/Game |
| Stable IDs and physical mapping | Game | Technical handles mapped at boundary | Rebuild/remap on restore; no Engine knowledge of game IDs |
| Game history/checkpoint | Game | Technical capture helpers as needed | No Engine-owned gameplay history |

Stateful technical modules can also be created directly in their standalone tests. An ECS world and a physics world are distinct resources; they do not own one another or mutate each other. Shared WASM code/readiness is not a shared mutable world. Game may use Engine technical stores, but there must be one semantic writer per field per phase.

## 9. Initialization and lifetime

Conceptual sequence, not approved factory names or execution schedule:

```mermaid
sequenceDiagram
    participant G as Game composition
    participant E as ECS
    participant P as Physics
    G->>P: Prepare required technical runtime
    P-->>G: Ready or failure
    G->>E: Create owned ECS world
    G->>P: Create owned physics world
    G->>G: Initialize domain stores and mapping
    G->>G: Publish ready Game
    Note over G,P: Explicit technical calls during Game operation
    G->>P: Release physics resources
    G->>E: Release ECS resources
```

Sequence is one feasible acquisition order, not a requirement that ECS waits for WASM. Actual dependency acquisition can be optimized if safe. Pure math/time functions need no initialization. In case of error: don't publish ready Game; release acquired resources according to their actual dependency order; report expected failure or unexpected fault; no leaked partially constructed world. If physics init is shared, concurrent callers can share readiness outcome only, not mutable world. Retry policy and actual SDK lifecycle verified in 6.8/9/11.

A technical resource has states conceptually creating/ready/faulted/disposed when relevant; don't impose on stateless functions. No automatic tick loop. A world may reject invalid mutation phase/handle. No double-free on repeat release. Failed disposal status visible. Late async creation after owner cancellation must release resulting resource, not attach it to a new Game. Game lifecycle details 6.10.

## 10. Execution, state and technical boundaries

Game is the sole gameplay orchestrator. It may query ECS, apply domain operations, request physics technical operations, read technical results, apply graph/damage consequences and publish coherent Game output. Order here illustrates responsibilities only; exact stages and frequencies 6.14. Engine does not call back into Game rule systems or manage participants, simulation scheduling, network state or game events. Technical contact/event data is not a final gameplay event. Technical callbacks, if required by actual library, are limited in scope and cannot mutate Game reentrantly.

Technical failure: validate descriptors, finite values, handle ownership and operation state at appropriate boundary; expected refusal explicitly represented, unexpected SDK/invariant failure reported without pretending solver state is unchanged. Game decides controlled fault handling and recovery. Engine cannot promise transactional compound-body changes until real tests. Technical checkpoint capture alone is incomplete; Game stores domain state and mappings, uses exact compatible solver representation, checks candidate and restores at safe boundary. No external native-byte parsing by default, no networking semantics.

## 11. Module design handoff

| Next substage | Required detail | Inputs from 6.5 |
| --- | --- | --- |
| 6.6 Mathematics & Geometry | Concrete type formats, vector/quaternion/matrix/transform operations, units, frames, precision, robust geometry, paths, outputs | math standalone; only physics imports math; no third-party public types |
| 6.7 ECS Architecture | World creation, handle identity, generic storage/membership/query, write rules, capacity, snapshots, paths | ecs standalone, world-local, Game semantic ownership |
| 6.8 Physics Architecture | Runtime init, worlds, shapes/bodies/joints, step, query/filter/events, mappings, snapshots, release, paths | physics→math, no ECS/Game import; conditional Rapier |
| 6.9 Time & Simulation Infrastructure | Tick/dt, fixed-step arithmetic, accumulator, overload, pause/clock boundary, paths | time standalone, no scheduler globals; consumer permissions reviewed |
| 6.10 Game Core & Public API | Composition of Game resources and user-facing capabilities, lifecycle | No mandatory Engine facade; Game owns technical instances |
| 6.14 Game Systems & Execution | Ordered systems and phase/write policies | Engine technical effects explicit |
| 6.25/6.26 State & Recovery | Full checkpoint, candidate/replace, mapping, bounded history | Technical snapshot not whole game |
| 6.39 Verification | Real technical integration and quality gates | Separate contexts, no extra dependency |
| 6.41/6.42 | Final tree/graph/contract audit | Aggregate decisions, prove no contradiction |

## 12. Verification plan

| Future scenario | Expected property |
| --- | --- |
| Import @engine in Node test environment | No DOM/Three/Vue/transport or auto world/loop; verify actual third-party module side effects |
| Math calls before physics init | Independent readiness, correct numeric values |
| Create two ECS worlds | Component storage and handles remain isolated |
| Create two physics worlds and release one | Other world remains functional |
| Use wrong-world or stale technical handle | Explicit failure, not mutation of unrelated object |
| Fail physics initialization / creation | No false ready state, acquired resources released |
| Release technical world twice | No duplicate native free; explicit status if release failed |
| Physics query and explicit step | No hidden ECS mutation or Game rules |
| Technical capture/restore and next step | Compatible state and handles per contract; test with real solver |
| Fixed-step arithmetic with different elapsed sequences | Same explicit time arithmetic for equivalent inputs, no implicit wall clock |
| Forbidden direct import from sibling/root/SDK | Boundary check rejects |
| Profile reference workloads | Actual time/allocation measured, no claim before tests |

Abstract internal dependency graph checked during document generation; actual source/runtime/type graph not testable until implementation. No benchmark, package install or API compatibility claim.

## 13. Risk register

| ID | Risk | Priority | Related | Gate |
| --- | --- | --- | --- | --- |
| ARCH-ENGR01 | Universal Engine facade or hidden global runtime ownership | High | ARCH-PRR02/04 | 6.10/6.41 |
| ARCH-ENGR02 | Physics imports ECS or technical module embeds Game rules | Critical | ARCH-MDR05/08 | 6.7/6.8/6.14 |
| ARCH-ENGR03 | Public SDK types/handles or graphics transitively enter headless entry | Critical | ARCH-COR11, ARCH-PRR01 | 6.6–6.8/9/12 |
| ARCH-ENGR04 | Shared mutable world stores/scratch across instances | Critical | ARCH-COR08, TS-EC04 | 6.6–6.8/11/13 |
| ARCH-ENGR05 | WASM readiness race or partial initialization leak | Critical | ARCH-COR07/09, TS-PE02/23 | 6.8/9/11 |
| ARCH-ENGR06 | Wrong-world or stale technical handle mutates wrong object | Critical | ARCH-COR03 | 6.7/6.8/6.11 |
| ARCH-ENGR07 | Technical failure leaves partial world published as coherent | Critical | ARCH-COR04 | 6.8/6.14/6.26 |
| ARCH-ENGR08 | Solver capture mistaken for complete checkpoint | Critical | ARCH-COR05, TS-SS16 | 6.8/6.25/6.26 |
| ARCH-ENGR09 | Incompatible SDK declarations/runtime require forbidden environment | Critical | ARCH-MDR09 | 9/11 |
| ARCH-ENGR10 | Wrapper allocation overhead or leaked borrowed buffers | High | ARCH-PRR14, ARCH-COR02 | 6.6/6.7/6.8/6.39 |
| ARCH-ENGR11 | Time module becomes automatic wall-clock/game scheduler | High | ARCH-PR10, TS-ST01/02 | 6.9/6.14 |
| ARCH-ENGR12 | Unsupported structural capabilities hidden by generic abstraction | Critical | TS-RV04, TS-PER01/03 | 6.8/6.17/11 |
| ARCH-ENGR13 | Renderer separation accidentally relaxed at later placement decision | High | ARCH-PRR01, ARCH-MDR12 | 6.30/6.42 |
| ARCH-ENGR14 | Technical tests mocked or falsely treated as feasibility evidence | High | ARCH-PRR12, TS-TDR01 | 6.39/11/13 |

14 risk records, 9 critical, 5 high, all open. Related risks remain open; overlapping failure modes are not distinct verified defects.

## 14. Result

18 decisions ARCH-ENG01–ARCH-ENG18. Chosen four independent technical modules, explicit public @engine and intra-module API boundaries, no mandatory Engine object, only physics→math among sibling technical modules. Game owns technical instances and coordinates domain execution. Logical math/time/ECS/physics roles adopted from Blind; exact directory leaves, signatures, numeric and lifecycle contracts refined in 6.6–6.9. Renderer placement unresolved; direct Client @engine access not approved. Candidate libraries unchanged, no production source, empty scaffolds, dependencies, configs or tests created. Blind consulted only as read-only reference. No complete audit of every Blind source file or validation of installed SDK APIs. Next: 6.6 Mathematics & Geometry.
