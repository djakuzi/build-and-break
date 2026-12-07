# Rivet Paradox — Architecture Risk Backlog: Core & Game

## 8.5 — Core & Game (6.1–6.27)

**Date:** 2026-12-07  
**Pinned source revision:** djakuzi/build-and-break 1ef296dcf6993b989eb8f183cacaebb0375bef42.  
**Status:** source inventory complete, candidate assertion plans PARTIAL; no implementation, qualification or risk closure.  
**Sources:** [Roadmap](00-roadmap-plan.md), [Scope](01-scope-and-acceptance-baseline.md), [Delivery](02-delivery-strategy-and-milestone-model.md), [Risk model](03-risk-prioritization-and-evidence-model.md), [Design and technology risks](04-design-and-technology-risk-backlog.md), [Architecture review](../06-architecture/42-architecture-review.md), [Networking review](../07-networking/52-networking-architecture-review.md).

Source-key = pinned repository + original relative path + original ID; line locator at pinned revision. Preserve original statements, severity, related references and gate. Normalize Russian severity only in totals. No merging overlapping failure modes, no source edit. Each critical /A01 is a planning identifier qualified by source risk; oracle and action are individually specified, shared route provides owner, gate, step and candidate evidence tiers. Exact fixture, applicable tier(s), tolerance, package ID and authorization still need closure. If absent, PARTIAL remains, not PASS. No risk deemed mitigated. All practical work later authorized stage9/11/12/13; no external/provider activity. Failure holds dependent work, records evidence, owner reviews corrective package/alternative; no scope deletion.

## 1. Foundation, Engine and public Game API (6.1–6.10)

### [6.1 01-architecture-principles.md](../06-architecture/01-architecture-principles.md)

Owner / planning step / gate / candidate evidence tier: Architecture / Game · 8.10/16 · G6/G3 · A/I. Shared fixture and closure route: Actual import/declaration closure, independent Game instances, P11 and trusted-state fixtures; compare allowed boundaries and ownership. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-PRR01 | 331 | Headless boundary нарушена через re-export/type/dynamic dependency | Критический | TS-GER02, TS-DTR03, TS-TDR04 | 6.3/6.39; 9/12 | Seed forbidden type/reexport/dynamic import in headless entry; actual resolver rejects each and valid headless init/step works. |
| ARCH-PRR02 | 332 | Engine превращается в универсальный framework | Высокий | TS-GER01/07 | 6.5/6.38/6.41 | Family route; individual refinement pending |
| ARCH-PRR03 | 333 | Копирование Blind отменяет TS/MVP или принимает заготовку за API | Высокий | TS-RV02/04; GD-GDD05 | 6.2/6.42 | Family route; individual refinement pending |
| ARCH-PRR04 | 334 | Несогласованное владение state и mutable references | Критический | TS-SMR01/02 | 6.4/6.25/6.35 | Create two owners, retain read, mutate caller-owned copy; only designated writer changes live state and retained read unchanged. |
| ARCH-PRR05 | 335 | Ошибка graph/solver mapping и частичная топологическая мутация | Критический | TS-PER01/03, TS-ECR04, TS-MAR03 | 6.11/6.17; 11/13 | Remove last rigid link in actual assembly, inject native rebuild fault; correct connected components on success, no partial coherent publication on failure. |
| ARCH-PRR06 | 336 | Неверный порядок тика, двойное потребление команд | Критический | TS-STR03/04, TS-INR01/02 | 6.9/6.14/6.29 | Submit one discrete operation across zero and multiple due steps; one actual P11 effect and required phase order. |
| ARCH-PRR07 | 337 | Неполный checkpoint либо разрушительное восстановление | Критический | TS-PER05, TS-ECR03, TS-SSR03/04, TS-TDR02 | 6.25/6.26 | Capture trusted checkpoint including pending FIFO, fail staged restore then restore valid copy; live state unchanged on rejection and correct continuation on success. |
| ARCH-PRR08 | 338 | Независимый источник истины в renderer/Pinia | Критический | TS-SMR01/02, TS-APR02 | 6.27/6.30/6.35 | Mutate UI/read store in test and issue legal Game command; no second canonical writer, UI reflects committed result only. |
| ARCH-PRR09 | 339 | Утечки при ошибке init, повторной сессии или dispose | Высокий | TS-GER06, TS-PER09, TS-SMR06 | 6.4/6.37 | Family route; individual refinement pending |
| ARCH-PRR10 | 340 | Недоверенный Blueprint/state нарушает предметные правила | Критический | TS-SSR01/02 | 6.24/6.25/6.32 | Import illegal Blueprint and incompatible state through public seams; reject without cost, topology or live mutation. |
| ARCH-PRR11 | 341 | Сетевые роли или предположения о транспорте попадают в Game | Критический | TS-NTR04, TS-DTR03 | 6.3/6.33; 7/12 | Inspect actual public types/imports and run Solo with transport factory throwing on call; no network role/source dependency. |
| ARCH-PRR12 | 342 | Формальное соответствие architecture без практической пригодности | Высокий | TS-TDR01, TS-STR01, TS-PDR01/03 | 6.39/8/11/13 | Family route; individual refinement pending |
| ARCH-PRR13 | 343 | Расширение MVP и противоречивые изменения решений | Высокий | R-GDD01, GD-GDD05 | 6.42/8 | Family route; individual refinement pending |
| ARCH-PRR14 | 344 | Избыточное копирование state/history или аллокации | Высокий | TS-SSR08, TS-GER05 | 6.25/6.26/6.39 | Family route; individual refinement pending |

### [6.2 02-repository-and-package-architecture.md](../06-architecture/02-repository-and-package-architecture.md)

Owner / planning step / gate / candidate evidence tier: Foundation · 8.10 · G6/G10 · A/E. Shared fixture and closure route: Actual resolved single npm workspace, typecheck/lint, root/base/outDir, artifact inventory and headless build. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-RPR01 | 387 | Единый node_modules позволяет forbidden import | Критический | ARCH-PRR01, TS-DTR03 | 6.3/6.39/9/12 | Add forbidden import resolvable through shared node_modules; actual allowlist rejects despite TS resolution. |
| ARCH-RPR02 | 388 | TS/Vite/Vitest alias drift | Высокий | TS-DT13 | 9/12 | Family route; individual refinement pending |
| ARCH-RPR03 | 389 | Headless types загрязнены DOM/Node через transitive declarations | Критический | TS-TDR04, TS-DTR03 | 9/12 | Seed transitive DOM/Node type in core declaration; headless declaration closure/typecheck rejects. |
| ARCH-RPR04 | 390 | include/noEmit references скрывают непроверенный код | Высокий | TS-DTR02 | 9/13 | Family route; individual refinement pending |
| ARCH-RPR05 | 391 | Публичный barrel загружает browser side effects | Критический | ARCH-PRR01/11 | 6.3/6.5/6.10/12 | Import public barrel in headless runtime without browser globals; no browser side effect, actual core initialization succeeds. |
| ARCH-RPR06 | 392 | Неверный Vite root/base/outDir, потеря assets либо unsafe cleanup | Высокий | TS-DTR06 | 9/14 | Family route; individual refinement pending |
| ARCH-RPR07 | 393 | Копирование dependencies/платформ Blind расширяет MVP | Высокий | ARCH-PRR03 | 6.42/9 | Family route; individual refinement pending |
| ARCH-RPR08 | 394 | Tool/test helpers попадают в production graph | Высокий | TS-DTR07 | 6.3/6.39/12/15 | Family route; individual refinement pending |
| ARCH-RPR09 | 395 | Изменение npm-модели без согласования и проверки lock | Высокий | TS-DT13/20 | 8/9/11 | Family route; individual refinement pending |
| ARCH-RPR10 | 396 | dist содержит secrets, internal diagnostics или лишние ресурсы | Критический | TS-DTR07 | 9/12/15 | Build production fixture with synthetic forbidden secret/debug asset; artifact scan rejects release, valid artifact contains no disallowed path. |
| ARCH-RPR11 | 397 | Node-native tools пытаются использовать bundler-only aliases | Средний | TS-DT07/13 | 9 | Family route; individual refinement pending |
| ARCH-RPR12 | 398 | Отдельные npm-пакеты нужны позднее; стоимость миграции недооценена | Средний | ARCH-PR18 | 8/9/11 | Family route; individual refinement pending |

### [6.3 03-module-and-dependency-architecture.md](../06-architecture/03-module-and-dependency-architecture.md)

Owner / planning step / gate / candidate evidence tier: Architecture · 8.10/16/17 · G6 · A/I. Shared fixture and closure route: Actual resolved AST/SFC/type/runtime graph with forbidden-edge negative fixtures and owner API tests. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-MDR01 | 479 | Shared node_modules/alias bypass allowlist | Critical | ARCH-RPR01, ARCH-PRR01 | 9/12 | Resolve forbidden alias and bare dependency through actual shared npm graph; checker rejects both. |
| ARCH-MDR02 | 480 | Type-only dependency contaminates headless contracts | Critical | ARCH-RPR03 | 9/12 | Seed forbidden import type and transitive .d.ts; check actual public closure fails. |
| ARCH-MDR03 | 481 | Dynamic imports/globs/reexports bypass static rule | Critical | ARCH-PRR01 | 9/12 | Seed dynamic import, glob and reexport to forbidden area; actual resolver catches all supported forms or denies unresolved form. |
| ARCH-MDR04 | 482 | Barrel side effect or hidden internal cycle | High | ARCH-RPR05 | 6.38/9/12 | Family route; individual refinement pending |
| ARCH-MDR05 | 483 | Match/App/Presentation becomes second gameplay owner | Critical | ARCH-PRR04/08 | 6.4/6.33/6.35 | Drive App/Match/Presentation read models and attempt direct rule mutation; actual canonical state changes only through Game semantic API. |
| ARCH-MDR06 | 484 | Core absorbs game-specific behavior or reverse App imports | High | ARCH-PR05 | 6.28/6.39 | Family route; individual refinement pending |
| ARCH-MDR07 | 485 | Feature/store/shared boundaries erode via helpers | High | ARCH-PR05/16 | 6.34–6.36/12 | Family route; individual refinement pending |
| ARCH-MDR08 | 486 | Game subsystem cycles resolved by global shared bucket | High | ARCH-PR05/16 | 6.14/6.41 | Family route; individual refinement pending |
| ARCH-MDR09 | 487 | Third-party declaration/runtime incompatibility | Critical | ARCH-RPR03, TS-TDR04 | 9/11 | Install exact reviewed candidate in authorized stage; actual declarations/headless runtime pass without forbidden shim or block candidate. |
| ARCH-MDR10 | 488 | Graph checker misses SFC, alias or test paths | High | ARCH-RPR02/08 | 9/12 | Family route; individual refinement pending |
| ARCH-MDR11 | 489 | Public API leaks handles/mutable state | Critical | ARCH-PRR04/07 | 6.4/6.10/6.25 | Inspect exported types and mutate caller-owned returned value; no native handle or live mutable alias escapes. |
| ARCH-MDR12 | 490 | Premature network decisions or renderer placement invalidate graph | High | ARCH-PRR11 | 6.30/6.33/7 | Family route; individual refinement pending |
| ARCH-MDR13 | 491 | Boundary checks overengineered or silently suppressed | High | ARCH-PRR02/12 | 6.39/9 | Family route; individual refinement pending |
| ARCH-MDR14 | 492 | Architecture graph documented but runtime behavior differs | Critical | ARCH-PRR12 | 11/12/13 | Compare actual AST graph and real headless init/step/dispose; forbidden edges fail even if conceptual DAG passes. |

### [6.4 04-contracts-and-ownership.md](../06-architecture/04-contracts-and-ownership.md)

Owner / planning step / gate / candidate evidence tier: Game / Engine owners · 8.13/16 · G3/G6/G8 · I/F. Shared fixture and closure route: Independent owners, committed mutations, fault-injected acquisitions/restore, scoped read and disposal; exact ownership ledger. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-COR01 | 452 | Ambiguous writer / duplicate authoritative local state | Critical | ARCH-PRR04/08, TS-SMR01 | 6.14/6.35 | Exercise same command via UI and Game; actual designated owner alone commits, no duplicate truth. |
| ARCH-COR02 | 453 | Input/output mutable alias corrupts live state or history | Critical | ARCH-MDR11, TS-SMR02, TS-SSR03 | 6.13/6.25/26 | Retain input and output snapshots, mutate caller-owned copies after admission/capture; pending command/live/history unchanged. |
| ARCH-COR03 | 454 | Stale/reused ID or technical handle targets wrong entity | Critical | TS-ECR03/04 | 6.11/6.17/6.26 | Recycle entity/handle and send old or foreign token; rejects, new object untouched. |
| ARCH-COR04 | 455 | Partial topology mutation published as successful | Critical | ARCH-PRR05, TS-SSR04 | 6.14/6.17/6.26 | Inject native rebuild failure midway; no successful outcome/partial coherent read, actual owner enters declared fault state. |
| ARCH-COR05 | 456 | Full restore missing pending state or wrong version | Critical | ARCH-PRR07, TS-TDR02 | 6.25/6.26 | Capture with pending commands, try wrong version and valid trusted restore; rejection unchanged and continuation retains FIFO. |
| ARCH-COR06 | 457 | Reentrant or throwing subscriber corrupts execution | Critical | ARCH-PRR06, TS-STR03/04 | 6.13/6.14 | Subscriber attempts reentrant step and throws postcommit; reentry rejected, actual committed tick counted once. |
| ARCH-COR07 | 458 | Double free/leak of native/GPU resources | Critical | ARCH-PRR09, TS-PE23 | 6.8/6.30/6.37 | Fail acquisition at each owner boundary, dispose twice and track actual native/GPU releases; each acquired resource released once or explicitly unresolved. |
| ARCH-COR08 | 459 | Shared mutable global instance resources | Critical | ARCH-PR07, TS-SM04 | 6.5/6.7/6.10 | Create two isolated worlds; mutate and dispose one; other remains independent and usable. |
| ARCH-COR09 | 460 | Late async result updates replaced session | High | TS-SM12 | 6.31/6.33/6.37 | Family route; individual refinement pending |
| ARCH-COR10 | 461 | Expected rejection and technical fault indistinguishable | High | TS-PL13, TS-SM09 | 6.10/6.13 | Family route; individual refinement pending |
| ARCH-COR11 | 462 | Public contract exposes SDK/environment types | Critical | ARCH-MDR02/11 | 6.5/6.8/6.10 | Inspect actual public declarations and run without SDK/browser imports at prohibited boundary; no native/environment types escape. |
| ARCH-COR12 | 463 | Error/diagnostic leaks inaccessible state | Critical | ARCH-PR11/15, TS-TR16 | 6.27/6.35 | Use two unequal authorized scopes and fault on hidden entity; public reason/diagnostic has no hidden facts or identifiers. |
| ARCH-COR13 | 464 | Oversized state copies and unmanaged history | High | ARCH-PRR14, TS-SS18 | 6.25/26/6.39 | Family route; individual refinement pending |
| ARCH-COR14 | 465 | Generic contract framework or unnecessary abstractions | High | ARCH-PRR02, ARCH-PR16 | 6.38/6.41 | Family route; individual refinement pending |
| ARCH-COR15 | 466 | Contract change silently invalidates consumers or format | High | ARCH-PR18, TS-SS12 | 6.41/6.42 | Family route; individual refinement pending |
| ARCH-COR16 | 467 | Cancellation/retry repeats an already committed effect | High | TS-SM09/12, TS-ST11 | 6.13/6.32/6.33 | Family route; individual refinement pending |

### [6.5 05-engine-core.md](../06-architecture/05-engine-core.md)

Owner / planning step / gate / candidate evidence tier: Engine · 8.10/11/16 · G5/G6 · A/I/F. Shared fixture and closure route: Actual native initialization, two independent worlds, handle validation, disposal and headless boundary; measure costs later. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-ENGR01 | 408 | Universal Engine facade or hidden global runtime ownership | High | ARCH-PRR02/04 | 6.10/6.41 | Family route; individual refinement pending |
| ARCH-ENGR02 | 409 | Physics imports ECS or technical module embeds Game rules | Critical | ARCH-MDR05/08 | 6.7/6.8/6.14 | Seed Physics-to-ECS and Engine-to-Game-rule import fixture; actual technical dependency checker rejects. |
| ARCH-ENGR03 | 410 | Public SDK types/handles or graphics transitively enter headless entry | Critical | ARCH-COR11, ARCH-PRR01 | 6.6–6.8/9/12 | Inspect Engine public declarations and headless entry; native SDK handles and graphics types absent from prohibited API. |
| ARCH-ENGR04 | 411 | Shared mutable world stores/scratch across instances | Critical | ARCH-COR08, TS-EC04 | 6.6–6.8/11/13 | Step two independent worlds interleaved, mutate scratch and dispose one; no shared mutable state/corruption. |
| ARCH-ENGR05 | 412 | WASM readiness race or partial initialization leak | Critical | ARCH-COR07/09, TS-PE02/23 | 6.8/9/11 | Defer native init then cancel or fail partial acquisition; no partial publication, late resource released by original owner. |
| ARCH-ENGR06 | 413 | Wrong-world or stale technical handle mutates wrong object | Critical | ARCH-COR03 | 6.7/6.8/6.11 | Pass stale/foreign technical handle to operation; rejects before native mutation, other world untouched. |
| ARCH-ENGR07 | 414 | Technical failure leaves partial world published as coherent | Critical | ARCH-COR04 | 6.8/6.14/6.26 | Inject unexpected partial technical mutation; faulted world not published as coherent or stepped again. |
| ARCH-ENGR08 | 415 | Solver capture mistaken for complete checkpoint | Critical | ARCH-COR05, TS-SS16 | 6.8/6.25/6.26 | Restore solver-only capture with missing semantic continuation; cannot qualify as complete Game checkpoint. |
| ARCH-ENGR09 | 416 | Incompatible SDK declarations/runtime require forbidden environment | Critical | ARCH-MDR09 | 9/11 | Resolve actual pinned SDK declarations/runtime in headless context; incompatible forbidden environment blocks candidate. |
| ARCH-ENGR10 | 417 | Wrapper allocation overhead or leaked borrowed buffers | High | ARCH-PRR14, ARCH-COR02 | 6.6/6.7/6.8/6.39 | Family route; individual refinement pending |
| ARCH-ENGR11 | 418 | Time module becomes automatic wall-clock/game scheduler | High | ARCH-PR10, TS-ST01/02 | 6.9/6.14 | Family route; individual refinement pending |
| ARCH-ENGR12 | 419 | Unsupported structural capabilities hidden by generic abstraction | Critical | TS-RV04, TS-PER01/03 | 6.8/6.17/11 | Request unsupported native capability (joint/load/mass fixture); explicit unavailable/fail, no generic wrapper fake success. |
| ARCH-ENGR13 | 420 | Renderer separation accidentally relaxed at later placement decision | High | ARCH-PRR01, ARCH-MDR12 | 6.30/6.42 | Family route; individual refinement pending |
| ARCH-ENGR14 | 421 | Technical tests mocked or falsely treated as feasibility evidence | High | ARCH-PRR12, TS-TDR01 | 6.39/11/13 | Family route; individual refinement pending |

### [6.6 06-mathematics-and-geometry.md](../06-architecture/06-mathematics-and-geometry.md)

Owner / planning step / gate / candidate evidence tier: Engine Math · 8.11 · G5 · U/P/I. Shared fixture and closure route: Independent analytic frame/unit/mass oracle; actual native conversion; declared tolerances and invalid input. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-MATHR01 | 483 | Axis/handedness or local/world frame mismatch | Critical | TS-MA03/08, ARCH-PRR05 | 6.8/6.16/6.30 | Transform asymmetric points/vectors through known local/world frames; independent analytic expected axes and signs. |
| ARCH-MATHR02 | 484 | Quaternion order, sign or invalid normalization | Critical | TS-MA06/12 | 6.8/6.25/11 | Rotate known vectors with normalized quaternion and sign-equivalent q/-q; same orientation, invalid norms rejected. |
| ARCH-MATHR03 | 485 | Matrix storage or multiplication order mismatch | Critical | TS-MA07 | 6.8/6.17/6.30 | Compose noncommuting translate/rotate matrices; independent transformed point matches declared storage/order. |
| ARCH-MATHR04 | 486 | Float32 truncation or global glMatrix config changes behavior | Critical | TS-MA10/11, ARCH-COR08 | 9/11/13 | Exercise float precision boundary and separate module config; retained domain value and independent instances not silently altered. |
| ARCH-MATHR05 | 487 | NaN, overflow or singular values enter solver | Critical | TS-MA12, ARCH-COR04 | 6.8/11/13 | Submit NaN/overflow/singular values at conversion; reject before solver, no nonfinite publication. |
| ARCH-MATHR06 | 488 | Scratch/returned mutable aliases corrupt retained data | Critical | ARCH-COR02, TS-MA11 | 6.25/11/13 | Retain result then reuse scratch/mutate caller copy; retained value unchanged, no mutable alias. |
| ARCH-MATHR07 | 489 | Wrong COM/tensor frame/point velocity during merge/split | Critical | TS-MA14, TS-PE13 | 6.17/11 | Split asymmetric moving group with analytic COM/tensor and point velocity; correct frame and continuity within declared tolerances. |
| ARCH-MATHR08 | 490 | Inappropriate uniform tolerance masks physical or geometry error | High | TS-MA12/20 | 6.8/6.16/8 | Family route; individual refinement pending |
| ARCH-MATHR09 | 491 | Grid ties/socket orientation inconsistent across contexts | High | TS-MA13 | 6.16/11 | Family route; individual refinement pending |
| ARCH-MATHR10 | 492 | Math geometry substitutes solver clearance or gameplay validation | Critical | TS-MA15, ARCH-PR04 | 6.8/6.16 | Provide mathematically valid transform with actual collision/illegal placement; Game/native validation still rejects. |
| ARCH-MATHR11 | 493 | Public SDK types or unsupported tuple casts leak boundary | High | ARCH-ENGR03/09 | 9/12 | Family route; individual refinement pending |
| ARCH-MATHR12 | 494 | Unmeasured allocation or conversion overhead | High | ARCH-ENGR10, TS-MA11 | 6.39/11/13 | Family route; individual refinement pending |
| ARCH-MATHR13 | 495 | Incorrect assumption of bitwise cross-platform determinism | High | TS-MA17 | 7/11/13 | Family route; individual refinement pending |
| ARCH-MATHR14 | 496 | Visual interpolation mutates game pose or crosses discontinuity | High | TS-MA16, ARCH-PR12 | 6.30/11 | Family route; individual refinement pending |
| ARCH-MATHR15 | 497 | Portable state precision/schema changes without compatibility checks | High | TS-MA18, ARCH-COR15 | 6.24–26/15 | Family route; individual refinement pending |
| ARCH-MATHR16 | 498 | Premature broad math framework and unused APIs | High | TS-MA19, ARCH-PR16 | 6.41 | Family route; individual refinement pending |

### [6.7 07-ecs-architecture.md](../06-architecture/07-ecs-architecture.md)

Owner / planning step / gate / candidate evidence tier: Engine ECS / Game World · 8.10/16 · G3/G6 · A/I/P. Shared fixture and closure route: Actual ECS instances, recycled identities, graph and physics mappings, attachment, restore and owned copies. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-ECSR01 | 517 | Reused or foreign eid/token mutates wrong entity | Critical | TS-EC03, ARCH-COR03 | 9/11/13 | Destroy/recycle eid in world A and send stale or world B token; no mutation of new/foreign object. |
| ARCH-ECSR02 | 518 | Global component stores contaminate independent worlds | Critical | TS-EC04, ARCH-ENGR04 | 9/11 | Attach different component values to two worlds, dispose one; no shared storage. |
| ARCH-ECSR03 | 519 | Membership and payload diverge during attach/destroy | Critical | ARCH-COR04, TS-EC08 | 11/13 | Fail attach midway or destroy attached entity; membership/payload remain coherent or explicit fault, no orphan. |
| ARCH-ECSR04 | 520 | Query result invalidation/deferred commits missed | Critical | TS-EC07/08 | 9/11/6.14 | Capture query then mutate membership at legal phase; stale query cannot be used as current and deferred commit observed. |
| ARCH-ECSR05 | 521 | Stale component token after restore | Critical | ARCH-COR03/05 | 6.26/11 | Restore checkpoint then use pre-restore technical token; stale token rejected. |
| ARCH-ECSR06 | 522 | Raw SDK types/backend imports escape ECS | Critical | ARCH-ENGR03, ARCH-MDR09 | 9/12 | Inspect public declarations/backend import closure; only approved ECS adapter uses SDK internals. |
| ARCH-ECSR07 | 523 | ECS graph wrongly replaces cyclic domain multigraph | Critical | TS-EC09/11 | 6.17/6.19/6.20 | Build cycle and parallel rigid edges with functional relation; independent graph oracle not ECS query order. |
| ARCH-ECSR08 | 524 | Physics group mapping treated as entity identity | Critical | TS-EC10 | 6.8/6.11/6.17 | Split group sharing body; stable semantic entities unchanged while technical mapping updates. |
| ARCH-ECSR09 | 525 | Mutable stored/read value alias corrupts state | Critical | ARCH-COR02 | 6.11/11/13 | Mutate caller-owned stored/read value; actual ECS data unchanged except owner operation. |
| ARCH-ECSR10 | 526 | Unbounded sparse eid indexing/typed array growth | High | TS-EC05/18 | 9/11/13 | Family route; individual refinement pending |
| ARCH-ECSR11 | 527 | Token allocation, query materialization, sorting overhead | High | ARCH-ENGR10 | 6.39/11/13 | Family route; individual refinement pending |
| ARCH-ECSR12 | 528 | Backend observer reentrancy or stale event effects | Critical | TS-EC13, ARCH-COR06 | 6.14/11 | Trigger backend observer reentry/stale callback during owner mutation; no second mutation or stale event. |
| ARCH-ECSR13 | 529 | Implicit query order changes gameplay results | High | TS-EC07, TS-ST19 | 6.14/11 | Family route; individual refinement pending |
| ARCH-ECSR14 | 530 | Technical serialization assumed full Game checkpoint | Critical | TS-EC14/15, ARCH-ENGR08 | 6.25/6.26 | Capture ECS-only data lacking physics/pending state; deny complete Game restore qualification. |
| ARCH-ECSR15 | 531 | Pinned library API/types or license gate fails | High | TS-EC17/18 | 9/15 | Family route; individual refinement pending |
| ARCH-ECSR16 | 532 | Leaked stores/query caches or failed cleanup | High | ARCH-COR07, ARCH-ENGR04 | 11/13 | Family route; individual refinement pending |
| ARCH-ECSR17 | 533 | Wrapper evolves into duplicate ECS/scheduler | High | ARCH-PRR02, TS-EC02 | 6.41/12 | Family route; individual refinement pending |
| ARCH-ECSR18 | 534 | Synthetic benchmark hides real graph/solver cost | High | TS-EC18, ARCH-ENGR14 | 11/13 | Family route; individual refinement pending |

### [6.8 08-physics-architecture.md](../06-architecture/08-physics-architecture.md)

Owner / planning step / gate / candidate evidence tier: Engine Physics · 8.11/15 · G5/G3/G8 · I/F/B. Shared fixture and closure route: Actual native compound/constraint/contact/mass/topology/restore fixtures, scoped query and native custody, W1/W2. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-PHYR01 | 589 | Internal compound loads approximation inadequate | Critical | TS-PER01, GD-P10 | 6.17/8/11/13 | Apply known supported loads to cyclic compound fixture; distinguish approximate link criterion from unavailable true solver load, compare authored reference. |
| ARCH-PHYR02 | 590 | JS joint reaction/motor capability not established | Critical | TS-PER02, TS-PE10/11 | 9/11 | Exercise actual native joint/motor/feedback public API on small mechanism; verify supported output/limits or explicit unsupported. |
| ARCH-PHYR03 | 591 | Merge/split loses mass or momentum continuity | Critical | TS-PER03, ARCH-MATHR07 | 6.17/11 | Merge/split asymmetric moving bodies; mass, linear/angular momentum and point velocity within predeclared domain tolerance. |
| ARCH-PHYR04 | 592 | Partial native topology mutation corrupts coherent state | Critical | ARCH-COR04 | 6.17/6.26/11 | Fail native rebuild after partial acquisition; no coherent state publication, track actual cleanup. |
| ARCH-PHYR05 | 593 | Native snapshot insufficient for next-step behavior | Critical | TS-PER05, ARCH-ENGR08 | 6.25/26/11 | Compare actual native next-step continuation from valid snapshot and original under same input; record missing state and tolerance failure. |
| ARCH-PHYR06 | 594 | Restore cannot reconstruct technical associations | Critical | TS-PER06 | 9/11 | Restore trusted technical state with multiple colliders/joints; reconstruct correct semantic associations, stale handles rejected. |
| ARCH-PHYR07 | 595 | Wrong-world/stale handle or cascade invalidation missed | Critical | ARCH-COR03 | 9/11 | Use wrong-world/stale handle after cascade removal; reject without affecting surviving body. |
| ARCH-PHYR08 | 596 | WASM init/cleanup/double-free or leaked controller | Critical | TS-PER09, ARCH-COR07 | 9/11/13 | Cancel/init/fail/dispose native world and controller repeatedly; actual resources released once or explicit unresolved. |
| ARCH-PHYR09 | 597 | Invalid solver numeric output or frame/units mismatch | Critical | ARCH-MATHR01/05 | 9/11 | Feed invalid numeric input and inject invalid solver output via controlled seam; no nonfinite coherent Game publication. |
| ARCH-PHYR10 | 598 | Collider mass strategy double counts or wrong COM | Critical | TS-PE07 | 11 | Assemble asymmetric collider mass fixture incl cargo; analytic total mass/COM/tensor without double count. |
| ARCH-PHYR11 | 599 | Force accumulation or duplicated impulse under substeps | Critical | TS-PER07, TS-ST09 | 6.14/11 | Apply held force and one impulse across permitted substeps; actual impulse once and integrated force per dt. |
| ARCH-PHYR12 | 600 | Query stale after topology/pose mutation | Critical | TS-PE20 | 9/11 | Move/rebuild body then query; actual query at allowed current phase matches updated mapping, no stale hit. |
| ARCH-PHYR13 | 601 | Contact event misinterpreted as joint load or duplicate damage | Critical | TS-PER08 | 6.21/11 | Generate one collision event; damage only eligible owner once, contact not treated as native joint reaction. |
| ARCH-PHYR14 | 602 | Raw SDK/environment escapes technical API | Critical | ARCH-ENGR03/09 | 9/12 | Actual Engine public declarations and headless init; no prohibited native SDK or platform leak. |
| ARCH-PHYR15 | 603 | Inadequate compound/constraint performance | Critical | TS-PER12 | 8/11/13 | Measure W1/W2 actual dense compound/constraints/split workload; candidate CPU/tick/memory budgets, W3 exploratory. |
| ARCH-PHYR16 | 604 | Joint loops, mass ratios, long structures unstable | High | TS-PER04 | 11/13 | Family route; individual refinement pending |
| ARCH-PHYR17 | 605 | Incorrect mask, sensor, contact material semantics | High | TS-PE15 | 9/11 | Family route; individual refinement pending |
| ARCH-PHYR18 | 606 | Field force and wake policy incompatible with anomalies | High | TS-PER07/11 | 6.22/11 | Family route; individual refinement pending |
| ARCH-PHYR19 | 607 | Character/vehicle controller incompatible with mechanics | High | TS-PER11, TS-PE18 | 6.15/18/11 | Family route; individual refinement pending |
| ARCH-PHYR20 | 608 | Unbounded event buffers or native temporary references escape | High | ARCH-CO08/15 | 9/11 | Family route; individual refinement pending |
| ARCH-PHYR21 | 609 | Native snapshot memory or incompatible input | High | TS-PE22, TS-SS17 | 6.26/11 | Family route; individual refinement pending |
| ARCH-PHYR22 | 610 | False cross-platform determinism guarantee | High | TS-PER10 | 7/13 | Family route; individual refinement pending |
| ARCH-PHYR23 | 611 | Over-general solver wrapper obscures unsupported behavior | High | ARCH-PRR02, TS-GE12 | 6.41/12 | Family route; individual refinement pending |
| ARCH-PHYR24 | 612 | Visual quality alters solver behavior | High | GD-P15/16, ARCH-PR12 | 6.30/11 | Family route; individual refinement pending |

### [6.9 09-time-and-simulation-infrastructure.md](../06-architecture/09-time-and-simulation-infrastructure.md)

Owner / planning step / gate / candidate evidence tier: Game runner / Engine Time · 8.16/15 · G3/G5/G6 · I/F/B. Shared fixture and closure route: Manual external clock plus actual Game/native step; zero/multi-tick, overload, failure, restore and measured budgets. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-TIMER01 | 500 | Wall-time or platform clock enters Game rules | Critical | TS-ST01/02, ARCH-PRR01 | 6.10/12 | Run same commands with different external clocks but same explicit ticks; Game facts equal, no wall clock dependency. |
| ARCH-TIMER02 | 501 | Off-by-one completed tick or partial step reported complete | Critical | TS-ST04/12, ARCH-COR04 | 6.14/11 | Inject failure before P11 and one successful tick; only actual committed tick advances, no off-by-one success. |
| ARCH-TIMER03 | 502 | Invalid/overflow tick or numeric duration | High | TS-ST04, ARCH-MATHR05 | 9/11 | Family route; individual refinement pending |
| ARCH-TIMER04 | 503 | Variable dt, implicit step or duplicate substep impulse | Critical | TS-ST08/09, ARCH-PHYR11 | 6.14/11 | Vary allowed substeps while fixed dt and one impulse; no variable logical dt, implicit step or duplicate impulse. |
| ARCH-TIMER05 | 504 | Overload skips logical tick or loses required command | Critical | TS-ST07/11 | 6.13/33/11 | Inject external overload and pending accepted FIFO; no skipped logical ticks/hidden catchup or lost accepted work. |
| ARCH-TIMER06 | 505 | Spiral of death or unbounded external backlog | High | TS-ST07/20 | 6.33/8/11 | Family route; individual refinement pending |
| ARCH-TIMER07 | 506 | Floating accumulator/rounding inconsistent at boundary | High | TS-ST04/06 | 6.39/11 | Family route; individual refinement pending |
| ARCH-TIMER08 | 507 | Zero/multiple ticks duplicate or lose discrete intent | Critical | TS-ST11 | 6.13/29/33 | Pump zero then multiple ticks with one discrete intent; exact one admission/effect, no loss on zero tick. |
| ARCH-TIMER09 | 508 | Resume/restore stale callback advances wrong instance | Critical | ARCH-COR09, TS-ST17/18 | 6.26/33/37 | Restore/dispose owner then invoke delayed old callback; current instance/tick untouched. |
| ARCH-TIMER10 | 509 | Logical checkpoint missing time/config/pending state | Critical | ARCH-COR05, TS-ST18 | 6.25/26/11 | Restore trusted checkpoint with pending FIFO and logical tick/config; exact continuation and incompatible rejection. |
| ARCH-TIMER11 | 510 | Event-delivery fault repeats committed tick | Critical | ARCH-COR06, ARCH-CO15 | 6.13/14/33 | Throw in event delivery after P11; actual step not repeated, committed tick/result preserved. |
| ARCH-TIMER12 | 511 | Interpolation crosses incompatible states or modifies Game | High | TS-ST13, ARCH-MATHR14 | 6.30/11 | Family route; individual refinement pending |
| ARCH-TIMER13 | 512 | Assumed background real-time or shared menu pause | High | TS-ST17 | 6.33/7 | Family route; individual refinement pending |
| ARCH-TIMER14 | 513 | Worker buffer ownership or premature parallelism | High | TS-ST14–16 | 6.33/8/11 | Family route; individual refinement pending |
| ARCH-TIMER15 | 514 | Candidate tick/substep budget fails actual workloads | Critical | TS-ST20, TS-PER12 | 8/11/13 | Measure W1/W2 fixed runner with native physics; actual p95/p99 and progression within candidate budgets or block. |
| ARCH-TIMER16 | 515 | Fixed step mistaken for cross-platform determinism | High | TS-ST19 | 7/13 | Family route; individual refinement pending |
| ARCH-TIMER17 | 516 | Accumulator location violates Client/Engine boundary | High | ARCH-ENG10, ARCH-MD06 | 6.33/41/12 | Family route; individual refinement pending |
| ARCH-TIMER18 | 517 | Time subsystem expands into unused scheduler framework | High | ARCH-ENG02, ARCH-PRR02 | 6.41 | Family route; individual refinement pending |

### [6.10 10-game-core-and-public-api.md](../06-architecture/10-game-core-and-public-api.md)

Owner / planning step / gate / candidate evidence tier: Game Core · 8.13/16 · G3/G6/G8 · A/I/F. Shared fixture and closure route: Actual public Game factory/command/step/read/apply/restore/dispose, independent Full/Limited and scope; faults and stale identity. Each critical row has distinct /A01 candidate assertion; all PARTIAL, OPEN, NOT_RUN unless explicit prerequisites block. Noncritical route requires refinement if family fixture does not distinguish failure. Source gate/related refs preserved, not current permissions.

| Original ID | Source line | Source statement | Source severity | Related | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-GAMER01 | 564 | Source/Host/Client/transport concepts enter Game | Critical | ARCH-PRR01, TS-GE10 | 6.33/7/12 | Inspect actual Game imports/types and invoke same semantic command from independent sources; no source/Host/Client/transport distinction. |
| ARCH-GAMER02 | 565 | Full and limited implementations diverge in gameplay rules | Critical | ARCH-PR03/11 | 6.27/11 | Exercise common semantic rules in permitted Full/Limited scopes; same applicable definitions, Limited never invents authoritative step. |
| ARCH-GAMER03 | 566 | Limited data treated as complete simulation or hidden facts invented | Critical | ARCH-CO17, Blind scope principle | 6.27/7 | Apply partial authorized state then ask unavailable fact; explicit unavailable, no inferred full truth. |
| ARCH-GAMER04 | 567 | Full capability or hidden events leak through App/Presentation | Critical | ARCH-MD07/08, ARCH-COR12 | 6.27/33/35 | Inspect public App/Presentation entry and scoped event/read fixture; no Full capability or hidden data. |
| ARCH-GAMER05 | 568 | Public raw ECS/Physics refs or mutable state bypass rules | Critical | ARCH-COR02/11 | 6.11/25/39 | Try mutation through returned public DTO/handle; only legal Game command affects live canonical state. |
| ARCH-GAMER06 | 569 | Factory publishes partial state or leaks acquired resources | Critical | ARCH-COR07, ARCH-ENGR05 | 9/11 | Cancel or fail factory after each acquisition; no partial instance published; actual late resource disposed. |
| ARCH-GAMER07 | 570 | Shared mutable instances/catalog/cache corrupt other Game | Critical | ARCH-COR08 | 6.11/12/11 | Mutate one instance/catalog input and dispose it; other instance unchanged, immutable shared definitions only. |
| ARCH-GAMER08 | 571 | Step completion confused with admission or subscriber error | Critical | ARCH-TIMER02/11 | 6.13/14/33 | Accept command then step and throw postcommit subscriber; acceptance distinct from actual committed outcome, tick once. |
| ARCH-GAMER09 | 572 | Lifecycle fault allows unsafe advancement or read | Critical | ARCH-COR04 | 6.14/26/11 | Trigger precommit integrity fault and attempt read/step; only safe status/cleanup available, no unsafe advancement. |
| ARCH-GAMER10 | 573 | Full checkpoint misses mappings/time/pending state | Critical | ARCH-COR05, ARCH-PHYR05/06 | 6.25/26/11 | Capture Full checkpoint incl mappings/time/pending; restore trusted exact version and verify continuation. |
| ARCH-GAMER11 | 574 | Arbitrary incompatible native bytes accepted as safe restore | Critical | TS-SS17 | 6.25/26/7 | Pass arbitrary/incompatible native bytes at public restore boundary; rejected without live/native unsafe mutation. |
| ARCH-GAMER12 | 575 | Scope update confuses unavailable with destroyed entity | Critical | ARCH-PR11 | 6.27 | Revoke scope then reintroduce entity; unavailable not destroyed, identity/lineage correct, no hidden leak. |
| ARCH-GAMER13 | 576 | Game stable ID coupled to technical handle | Critical | ARCH-ECSR01/08 | 6.11/17 | Recycle native handle during split/restore; stable Game ID stays semantic, old handle cannot target new entity. |
| ARCH-GAMER14 | 577 | External identity supplied in command mistaken for authentication | Critical | ARCH-PR15 | 6.13/7 | Submit external identity-like payload with wrong semantic participant; no authentication inferred, Match actual origin separate, Game permission validation. |
| ARCH-GAMER15 | 578 | God context, aggregate type imports or cycles | High | ARCH-MD14/18 | 6.14/41 | Family route; individual refinement pending |
| ARCH-GAMER16 | 579 | Pause/menu/mode phase conflated | High | ARCH-TIMER13 | 6.23/33/7 | Family route; individual refinement pending |
| ARCH-GAMER17 | 580 | Unbounded history or per-frame full capture | High | ARCH-COR13 | 6.26/39 | Family route; individual refinement pending |
| ARCH-GAMER18 | 581 | Config/version mismatches or mutable aliases | High | ARCH-COR02/15 | 6.12/25 | Family route; individual refinement pending |
| ARCH-GAMER19 | 582 | Mode-specific duplication of common mechanics | High | TS-GE11, GD-GM01 | 6.23 | Family route; individual refinement pending |
| ARCH-GAMER20 | 583 | Blueprint bypasses resource/rule validation | High | GD-MVP17, ARCH-CO18 | 6.24 | Family route; individual refinement pending |
| ARCH-GAMER21 | 584 | API overdesign/unused generic framework | High | ARCH-PR16 | 6.41 | Family route; individual refinement pending |
| ARCH-GAMER22 | 585 | Design mistaken for verified implementation | High | ARCH-PR17 | 9/11/13 | Family route; individual refinement pending |

Batch inventory: 168 source definitions; 95 explicit Critical, each with a distinct candidate assertion.

## 2. World, commands, construction and machines (6.11–6.18)

### [6.11 11-game-world-and-entities.md](../06-architecture/11-game-world-and-entities.md)

Owner / planning step / gate / candidate evidence tier: Game World / Engine · 8.16/18 · G3/G6 · I/P/F. Shared fixture and closure route: Create/recycle/remove/restore semantic entities and native associations in independent worlds; inspect actual P11 and scope. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-WORLDR01 | 518 | Stable ID coupled to eid/native handle | Critical | 6.17/25/11 | Recycle eid/native body after semantic removal; new entity gets distinct stable identity, old ID cannot target it. |
| ARCH-WORLDR02 | 519 | Stale future ID after restore targets new entity | Critical | 6.13/26/27 | Restore prior checkpoint after future entity created; old future reference rejected and no accidental identity collision. |
| ARCH-WORLDR03 | 520 | Incorrect allocator restore or overflow | Critical | 6.25/26/11 | Capture allocator near boundary, restore and allocate; exact expected valid IDs, overflow rejected without wrap/reuse. |
| ARCH-WORLDR04 | 521 | Registry↔ECS mapping diverges | Critical | 6.14/11 | Create/destroy and restore mapped entities; registry/ECS bijection for applicable kinds, no dangling tokens. |
| ARCH-WORLDR05 | 522 | Shared mutable registration/storage across Game instances | Critical | 6.12/11 | Instantiate two worlds with different mutable entities, dispose one; other unaffected. |
| ARCH-WORLDR06 | 523 | Duplicate authoritative pose or stale local frame | Critical | 6.17/30/11 | Move shared body and rebuild; semantic pose derived from actual current owner/frame, no stale duplicate writer. |
| ARCH-WORLDR07 | 524 | Collider reverse mapping assigns impact to wrong part | Critical | 6.17/21/11 | Contact one collider in multipart body; reverse map attributes actual hit to correct semantic part only. |
| ARCH-WORLDR08 | 525 | Removing one part deletes surviving shared body members | Critical | 6.17/21/11 | Remove one component from still-connected group; surviving members remain with correct native mapping, no wholesale deletion. |
| ARCH-WORLDR09 | 526 | Partial creation/removal publishes invalid state | Critical | 6.14/16/11 | Inject creation/removal failure after allocation; no partial successful publication, actual resources accounted. |
| ARCH-WORLDR10 | 527 | Graph/functional relations incorrectly cascade or dangle | Critical | 6.17/19/20 | Remove entity with rigid, mechanical and functional edges; exact appropriate cascade, no dangling or unrelated deletion. |
| ARCH-WORLDR11 | 528 | Scope revoke treated as destruction or hidden ID leaked | Critical | 6.27/7 | Revoke scoped entity visibility; unavailable rather than destroyed, no hidden identifiers in output. |
| ARCH-WORLDR12 | 529 | Snapshot lacks association/allocator data | Critical | 6.25/26/11 | Capture registry, allocator and associations, restore and allocate next entity; exact semantic continuation. |
| ARCH-WORLDR13 | 530 | Public world capability bypasses semantic rules | Critical | 6.13/24/41 | Attempt direct public world mutation bypassing command validation; no exposed capability changes canonical state. |
| ARCH-WORLDR14 | 531 | Kind/definition/config/capability semantics conflated | High | 6.12/16 | Family route; individual refinement pending |
| ARCH-WORLDR15 | 532 | Overgeneral factory/context or reverse domain dependency | High | 6.14/41 | Family route; individual refinement pending |
| ARCH-WORLDR16 | 533 | Sparse ID array, registry/cache or allocation overhead | High | 6.39/11/13 | Family route; individual refinement pending |
| ARCH-WORLDR17 | 534 | Query ordering/phase invalidation changes outcomes | High | 6.14/11 | Family route; individual refinement pending |
| ARCH-WORLDR18 | 535 | Multi-body support promised without actual owner/solver evidence | High | 6.15/17/11 | Family route; individual refinement pending |
| ARCH-WORLDR19 | 536 | Resource bounds or invariant audit cost excessive | High | 6.39/8/13 | Family route; individual refinement pending |
| ARCH-WORLDR20 | 537 | Limited ID allocation invents full-world identity | High | 6.27/7 | Family route; individual refinement pending |

### [6.12 12-game-definitions-and-catalog.md](../06-architecture/12-game-definitions-and-catalog.md)

Owner / planning step / gate / candidate evidence tier: Game Catalog · 8.13/18/23 · G3/G5 · U/I/P. Shared fixture and closure route: Validate immutable definition/config revisions, physical catalog and semantic mount/port relationships, invalid inputs and costs. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-DEFR01 | 525 | Definition state mutable/shared between instances | Critical | 6.14/11 | Instantiate two Games from same catalog and mutate caller-owned definition input; immutable accepted definition and other Game unchanged. |
| ARCH-DEFR02 | 526 | Revision/manifest mismatch silently alters restored rules | Critical | 6.24–26 | Restore checkpoint under different definition revision; incompatible rejected rather than silently change rules. |
| ARCH-DEFR03 | 527 | Unsupported capability silently executes or disappears | Critical | 6.14/18–22 | Request unsupported capability on otherwise valid component; explicit rejection/unavailable, no hidden action. |
| ARCH-DEFR04 | 528 | Mass duplicated across material/equipment/collider policy | Critical | 6.17/11 | Assemble weighted component with equipment/colliders; independent total mass and COM oracle, no duplicate count. |
| ARCH-DEFR05 | 529 | Invalid geometry or transform enters solver | Critical | 6.16/11 | Feed invalid geometry/transform into definition validation; no solver allocation/mutation for rejected input. |
| ARCH-DEFR06 | 530 | Config edit leaves occupied mount/port dangling | Critical | 6.16–20 | Change config of occupied mount/port; reject or perform explicitly allowed coherent change, no dangling relation. |
| ARCH-DEFR07 | 531 | Mechanical, energy and signal links conflated | Critical | 6.17/19/20 | Connect same nodes with mechanical, energy and signal relations; only correct domain topology changes per relation. |
| ARCH-DEFR08 | 532 | Catalog validation bypasses context/resource rules | Critical | 6.16/24 | Valid catalog item placed in forbidden phase or over budget; Game denies despite definition validity. |
| ARCH-DEFR09 | 533 | Unbounded imported definitions or executable content | Critical | 6.24/39 | Import bounded synthetic definition with excessive expansion or executable field; reject before execution/unsafe allocation. |
| ARCH-DEFR10 | 534 | Hidden definition or availability leaks | Critical | 6.27/35 | Request catalog/availability outside participant scope; no hidden names, counts or reasons exposed. |
| ARCH-DEFR11 | 535 | Definition ID tied to UI name/array order | High | 6.24/35 | Family route; individual refinement pending |
| ARCH-DEFR12 | 536 | Category mistaken for capability or entity kind | High | 6.14/16 | Family route; individual refinement pending |
| ARCH-DEFR13 | 537 | Definition→domain runtime or World cycle | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-DEFR14 | 538 | Generic parameter/capability DSL overengineered | High | 6.41 | Family route; individual refinement pending |
| ARCH-DEFR15 | 539 | Derived description/cache stale after config change | High | 6.16/21 | Family route; individual refinement pending |
| ARCH-DEFR16 | 540 | Material substitution bypasses damage or costs | Critical | 6.16/21 | Attempt substitution of damaged material to bypass cost/damage; actual validated outcome preserves applicable state and debit. |
| ARCH-DEFR17 | 541 | Candidate catalog promises unavailable solver capability | High | 9/11 | Family route; individual refinement pending |
| ARCH-DEFR18 | 542 | Compatibility manifest mistaken for proof of exact data | High | 6.25/39 | Family route; individual refinement pending |
| ARCH-DEFR19 | 543 | Composite recipe cycle/expansion or incorrect entity role | High | 6.24 | Family route; individual refinement pending |
| ARCH-DEFR20 | 544 | Catalog scope grows beyond MVP without justification | High | 6.42 | Family route; individual refinement pending |

### [6.13 13-participants-commands-and-events.md](../06-architecture/13-participants-commands-and-events.md)

Owner / planning step / gate / candidate evidence tier: Game Commands / Match · 8.13/16/20 · G3/G4/G7/G8 · I/F/P. Shared fixture and closure route: Actual participant permissions, FIFO, P11 and scoped events; duplicate/revoked input, failed delivery and bounded work. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-PCER01 | 575 | Participant conflated with external identity/role | Critical | 6.33/7/12 | Provide same semantic roster from local and remote-style sources; Game participant type/source-neutral behavior equal, no auth inferred. |
| ARCH-PCER02 | 576 | Ownership incorrectly grants all control/permissions | Critical | 6.15/16/18/23 | Owned object controlled by another permitted participant or restricted phase; ownership alone never grants all actions. |
| ARCH-PCER03 | 577 | Old incarnation or binding targets new object/operator | Critical | 6.26/27/11 | Revoke and reassign binding/incarnation then submit old reference; new operator untouched. |
| ARCH-PCER04 | 578 | Held state persists after semantic revocation | Critical | 6.15/18/20/11 | Revoke semantic control with accepted held action; actual safe state or no advancing tick, no implicit extra step. |
| ARCH-PCER05 | 579 | Admission treated as committed result | Critical | 6.14/35 | Accept command without step; no committed result until actual P11. |
| ARCH-PCER06 | 580 | Conflicting edits double-spend or inconsistent topology | Critical | 6.14/16/17 | Competing edits target same limited resource/mount; deterministic permitted outcome and exact one debit per effect. |
| ARCH-PCER07 | 581 | Discrete action repeated per tick/substep or lost on zero tick | Critical | 6.14/29/11 | Submit one discrete action across zero/multiple ticks/substeps; no loss or duplicate P11 effect. |
| ARCH-PCER08 | 582 | Partial mutation reported as successful outcome | Critical | 6.14/11 | Inject unexpected partial mutation precommit; fault, no successful result or coherent live read. |
| ARCH-PCER09 | 583 | Events published before coherent state | Critical | 6.14/11 | Subscribe to event, observe state after P11; event cannot precede coherent committed state. |
| ARCH-PCER10 | 584 | Hidden IDs/reasons/global order leak in scoped output | Critical | 6.27/7 | Compare two recipient scopes on hidden event/failure; no hidden identifiers/global ordering detail. |
| ARCH-PCER11 | 585 | Checkpoint omits pending/held/counters or stale correlation context | Critical | 6.25/26 | Restore checkpoint with accepted pending/held state and counters; retain continuation and reject stale correlation context. |
| ARCH-PCER12 | 586 | Listener reentrancy or postcommit fault repeats step | Critical | 6.14/33/39 | Throw and attempt reentry in postcommit listener; no extra step, committed result unchanged. |
| ARCH-PCER13 | 587 | Queue/complexity unbounded or accepted commands silently dropped | Critical | 6.14/24/39 | Fill queue/work cap and offer above bound; explicit reject before accept, accepted FIFO not silently discarded. |
| ARCH-PCER14 | 588 | Release reserve exhausted; consumer assumes release succeeded | High | 6.29/33/11 | Family route; individual refinement pending |
| ARCH-PCER15 | 589 | Single participant dominates admission or expensive command exceeds budget | High | 6.14/8/11 | Family route; individual refinement pending |
| ARCH-PCER16 | 590 | Global sequence/counter overflow or wrong correlation mapping | High | 6.25/27/11 | Family route; individual refinement pending |
| ARCH-PCER17 | 591 | Event buffer pressure or excessive copies/listener work | High | 6.14/39/11 | Family route; individual refinement pending |
| ARCH-PCER18 | 592 | Restore replays old events or stale subscriber survives | Critical | 6.26/27/33 | Restore trusted checkpoint while old subscriber pending; no historical event replay or stale callback effect. |
| ARCH-PCER19 | 593 | Generic dispatcher/global bus introduces reverse dependency | High | 6.14/41/12 | Family route; individual refinement pending |
| ARCH-PCER20 | 594 | Scope insufficient for limited operation but result claimed complete | Critical | 6.27/7 | Request operation with incomplete Limited scope; explicit unavailable/insufficient, never claim complete actual outcome. |
| ARCH-PCER21 | 595 | Public command schema overgeneralized or final payloads assumed | High | 6.15–24/41 | Family route; individual refinement pending |
| ARCH-PCER22 | 596 | Automation/direct control arbitration implicitly overrides another owner | High | 6.18/20 | Family route; individual refinement pending |

### [6.14 14-game-systems-and-execution.md](../06-architecture/14-game-systems-and-execution.md)

Owner / planning step / gate / candidate evidence tier: Game Systems · 8.13/16/19 · G3/G4/G5 · I/F/B. Shared fixture and closure route: Instrument actual phase order, energy/signal/physics integration, P11, fault and restore; workload and bounded queues. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-SYSR01 | 535 | Hidden scheduler or wall time affects Game rules | Critical | 6.41/12 | Execute same explicit ticks with distinct external elapsed schedules; no wall time changes Game rules. |
| ARCH-SYSR02 | 536 | Phase ordering permits mutation while traversing or stepping | Critical | 6.17/11 | Trace actual phase sequence with mutation attempt during traversal/physics step; reject illegal phase/reentry. |
| ARCH-SYSR03 | 537 | FIFO validation uses stale world or double debits resources | Critical | 6.16/17 | Queue conflicting valid-at-admission edits; execution revalidates current world and charges actual effect once. |
| ARCH-SYSR04 | 538 | Derived topology/query stale after structural change | Critical | 6.17/19/20/11 | Break/rebuild topology then use query; correct current graph/native mapping before dependent systems. |
| ARCH-SYSR05 | 539 | Signal feedback cyclic or order-dependent | Critical | 6.20/11 | Run cyclic signal graph with permuted iteration order; defined registered latency and bounded causal result, no incidental order. |
| ARCH-SYSR06 | 540 | Energy work exceeds grant or accounting hides excess | Critical | 6.18/19/11 | Grant finite energy and actuate under varying load; actual work/consumption within declared grant and accounting. |
| ARCH-SYSR07 | 541 | Mechanical generation double counted or creates circular energy | Critical | 6.19/11 | Couple generator and motor in closed cycle; no duplicated mechanical energy or unsupported free work. |
| ARCH-SYSR08 | 542 | Force reset/accumulation or duplicate substep impulse | Critical | 6.15/18/22/11 | Apply one impulse and held force over native substeps; no accidental reset or repeated impulse. |
| ARCH-SYSR09 | 543 | Contact observations mistaken for internal structural load | Critical | 6.17/21/11 | Inject contact observation without joint reaction evidence; no false exact structural load or duplicate damage. |
| ARCH-SYSR10 | 544 | End-of-tick break latency invalid for required mechanics | High | 6.17/21/11 | Family route; individual refinement pending |
| ARCH-SYSR11 | 545 | Unbounded cascade or accepted required work silently lost | Critical | 6.21/24/39 | Trigger large cascade at configured work boundary; bounded processing or explicit fault, no accepted required work silently lost. |
| ARCH-SYSR12 | 546 | Control persists after destroyed/revoked binding | Critical | 6.15/18/11 | Destroy or revoke controlled device during tick sequence; no subsequent unauthorized actuation. |
| ARCH-SYSR13 | 547 | Deadline/mode outcome processed twice or in wrong phase | High | 6.23/11 | Family route; individual refinement pending |
| ARCH-SYSR14 | 548 | Multiple writers or broad mutable context bypass owner | Critical | 6.41/12 | Attempt cross-owner write through coordinator/readonly context; only declared owner mutates actual state. |
| ARCH-SYSR15 | 549 | Step failure and postcommit delivery fault conflated | Critical | 6.26/33/39 | Fail precommit versus postcommit subscriber; faulted coherence distinct from delivery, committed tick once. |
| ARCH-SYSR16 | 550 | Required event or checkpoint continuation missing | Critical | 6.25–27/11 | Capture with pending event/command state and restore; required continuation retained, no historical duplicate event. |
| ARCH-SYSR17 | 551 | Limited step assumes unknown interactions | Critical | 6.27/7 | Limited lacks hidden collision/interaction state; no speculative canonical step or invented fact. |
| ARCH-SYSR18 | 552 | Registered signal latency unacceptable in feedback/control | High | 6.18/20/11 | Family route; individual refinement pending |
| ARCH-SYSR19 | 553 | Workload budget/queue limits fail real performance | Critical | 8/11/13 | Actual W1/W2 runner and queue stress; meet predeclared CPU/work limits or explicitly block profile. |
| ARCH-SYSR20 | 554 | Incidental backend iteration/RNG alters gameplay ties | High | 6.20/25/39 | Family route; individual refinement pending |
| ARCH-SYSR21 | 555 | Coordinator becomes god system / cyclic domain graph | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-SYSR22 | 556 | Excessive allocations or history/event copy cost | High | 6.26/39/11 | Family route; individual refinement pending |
| ARCH-SYSR23 | 557 | Partial restore or stale generation corrupts subsequent execution | Critical | 6.26/27/11 | Fail staged restore and invoke old-generation callback after successful restore; no current corruption, actual ownership preserved. |
| ARCH-SYSR24 | 558 | Design order mistaken for verified runtime feasibility | High | 9/11/13 | Family route; individual refinement pending |

### [6.15 15-character-and-world-interaction.md](../06-architecture/15-character-and-world-interaction.md)

Owner / planning step / gate / candidate evidence tier: Game Character / Interaction · 8.11/12/18 · G3/G5 · I/E/B. Shared fixture and closure route: Actual controller/platform/seat/grab and gravity fixtures, semantic permissions and custody; normal UI and declared physical tolerances. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-CHARR01 | 584 | Character imports device/camera/transport or source-specific rules | Critical | 6.29/41/12 | Inspect Character imports/declarations and use same intent from different input sources; no device/camera/transport rule. |
| ARCH-CHARR02 | 585 | Controller candidate fails required moving platform/impact interaction | Critical | 8/11 | Actual moving/rotating platform, impact and fall recovery fixtures; required controller behavior within predefined tolerance or reject candidate. |
| ARCH-CHARR03 | 586 | Support velocity counted twice or stale mapping after split | Critical | 6.17/11 | Ride platform then split underlying group; relative support velocity applied once and stale mapping cleared. |
| ARCH-CHARR04 | 587 | Gravity frame invalid or grounding assumes global up | Critical | 6.22/11 | Enter/exit local gravity field incl near-zero vector; valid grounding frame and explicit degenerate policy, not global-up assumption. |
| ARCH-CHARR05 | 588 | Jump/throw impulse repeated or applied after revoked control | Critical | 6.14/21/11 | Issue one jump/throw then revoke before next eligible step; one authorized impulse only, no postrevocation repeat. |
| ARCH-CHARR06 | 589 | Unbounded velocity correction erases physical response | Critical | 8/11 | Apply collision impulse while movement controller active; bounded correction does not erase legitimate dynamic response. |
| ARCH-CHARR07 | 590 | Camera/target request bypasses reach or visibility | Critical | 6.16/27/29 | Submit target outside semantic reach/visibility but camera sees it; reject independent of client pick. |
| ARCH-CHARR08 | 591 | Manipulation unstable, unbounded, wrong torque or free energy | Critical | 6.19/11 | Grab offset heavy object and vary dt/load; bounded torque/work and stable response, no free energy under declared policy. |
| ARCH-CHARR09 | 592 | Grab/session survives destroyed target or revoked binding | Critical | 6.17/21/11 | Destroy target or revoke actor during grab; actual session released and no further force. |
| ARCH-CHARR10 | 593 | Item custody duplicate/lost or state reset after transfer | Critical | 6.16/23/11 | Transfer item between custody states; exactly one owner, persistent condition and no duplication/loss. |
| ARCH-CHARR11 | 594 | Mass counted twice across storage/equipment/installed body | Critical | 6.17/18/11 | Move item from storage to equipment/installed state; independent total mass counted once. |
| ARCH-CHARR12 | 595 | Seat transition dangling attachment or unsafe exit | Critical | 6.18/21/11 | Enter seat, destroy or exit under obstruction; no dangling constraint, safe explicit allowed/denied transition. |
| ARCH-CHARR13 | 596 | Seated actor invisible to damage or operator mass lost | Critical | 6.18/21/11 | Seated operator takes eligible hit; correct target/mass accounting and actual damage. |
| ARCH-CHARR14 | 597 | Deferred effect reported applied before actual execution | Critical | 6.16/19/39 | Queue deferred interaction; no applied result before actual execution/P11. |
| ARCH-CHARR15 | 598 | Missing continuation or hidden target/support fabricated | Critical | 6.25–27 | Restore with active support/control state and apply limited projection lacking target; no invented support/hidden identity, actual continuation where trusted. |
| ARCH-CHARR16 | 599 | Recovery/respawn bypasses mode or duplicates equipment | Critical | 6.21/23 | Request respawn/recovery in disallowed mode phase; reject, no duplicated or reset equipment beyond finalized policy. |
| ARCH-CHARR17 | 600 | Character and Interaction cyclic dependency or duplicate owner | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-CHARR18 | 601 | Orthogonal states permit contradictory combinations | High | 6.21/39 | Family route; individual refinement pending |
| ARCH-CHARR19 | 602 | Full GDD equipment/inventory/parkour expands MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-CHARR20 | 603 | Multiple manipulators/control conflict unresolved | High | 6.18/20/23 | Family route; individual refinement pending |
| ARCH-CHARR21 | 604 | Storage/queries/session work unbounded | High | 6.39/11 | Family route; individual refinement pending |
| ARCH-CHARR22 | 605 | Numeric gains, thresholds, body geometry unverified | High | 8/11 | Family route; individual refinement pending |
| ARCH-CHARR23 | 606 | Scope-safe hints mistaken for permission or definitive physics | High | 6.27/35 | Family route; individual refinement pending |
| ARCH-CHARR24 | 607 | Abstract tests substitute for actual solver feasibility | High | 9/11/13 | Family route; individual refinement pending |

### [6.16 16-construction-architecture.md](../06-architecture/16-construction-architecture.md)

Owner / planning step / gate / candidate evidence tier: Game Construction / Engine · 8.11/13/18 · G3/G5 · I/P/F. Shared fixture and closure route: Actual legal and invalid placement/edit/removal, current collision and graph, cost, occupied links, P11 and cleanup. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-BUILDR01 | 489 | Grid becomes authoritative topology | Critical | 6.17/41 | Place parts off grid and valid snapped parts; authoritative topology follows semantic relations, not grid coincidence. |
| ARCH-BUILDR02 | 490 | Wrong frame / mating transform on moving part | Critical | 6.17/11 | Attach to moving rotated part; independent mating transform and actual relative frame within tolerance. |
| ARCH-BUILDR03 | 491 | AABB-only or broad self-filter permits overlap | Critical | 9/11 | Construct overlapping non-AABB shape and allowed self contacts; actual narrow validation denies illegal penetration, not broad filter shortcut. |
| ARCH-BUILDR04 | 492 | Stale preview bypasses current validation | Critical | 6.27/35 | Change target after valid preview before command execution; current validation denies stale placement. |
| ARCH-BUILDR05 | 493 | Physical and functional edge semantics conflated | Critical | 6.17/19/20 | Add cable and mechanical joint and rigid connection between same parts; correct separate graph effects. |
| ARCH-BUILDR06 | 494 | Item duplicated or repaired by install/removal | Critical | 6.23/11 | Remove/reinstall damaged item; preserved custody/condition and exact single item, no implicit repair. |
| ARCH-BUILDR07 | 495 | Resource debit/refund duplicated under conflict | Critical | 6.23/11 | Competing edits exhaust budget; exact cost/refund policy per committed operation, no double spend. |
| ARCH-BUILDR08 | 496 | Partial native mutation reported successful | Critical | 6.17/11 | Inject partial native edit failure; no success/P11 coherent publication, actual cleanup tracked. |
| ARCH-BUILDR09 | 497 | Occupied mount/port invalid after reconfiguration | Critical | 6.17/19/20 | Reconfigure occupied mount or port; reject or atomically valid reconnection, no dangling link. |
| ARCH-BUILDR10 | 498 | Moving edit invalidates physics/control consistency | Critical | 6.17/18/11 | Edit moving assembly with active control; pose/mapping/control remain coherent or explicit safe rejection. |
| ARCH-BUILDR11 | 499 | Disconnect destroys still-connected rigid group | Critical | 6.17/11 | Remove one alternate rigid edge; surviving connected group not destroyed; last-path split correct. |
| ARCH-BUILDR12 | 500 | Editor/camera bypasses permission or pauses world | Critical | 6.23/29/33 | Use editor/free camera in forbidden phase; Game rejects mutation, shared world not implicitly paused. |
| ARCH-BUILDR13 | 501 | Hidden geometry leaked through diagnostics | Critical | 6.27/7 | Attempt placement touching hidden geometry; denial reason does not reveal unauthorized shape/ID. |
| ARCH-BUILDR14 | 502 | Live undo rewinds unrelated actions/resources | Critical | 6.26/35 | Request undo after another participant action; no world rewind or unrelated resource reversal; explicit supported operation only. |
| ARCH-BUILDR15 | 503 | Batch expansion and query work unbounded | Critical | 6.24/39 | Submit bounded oversized batch/query fixture; reject before excess work/alloc, no partial success. |
| ARCH-BUILDR16 | 504 | Candidate joint/shape unavailable in actual SDK | Critical | 9/11 | Exercise actual pinned SDK joint/shape used by catalog; supported native construction or explicit unavailable and reviewed alternative. |
| ARCH-BUILDR17 | 505 | Floating tie / snap tolerance inconsistent | High | 6.39 | Family route; individual refinement pending |
| ARCH-BUILDR18 | 506 | Surface alignment degeneracy or improper mirror | High | 6.30/39 | Family route; individual refinement pending |
| ARCH-BUILDR19 | 507 | Overspecified editor tools expand MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-BUILDR20 | 508 | Persistent reservation/lock unnecessary complexity | High | 6.23/35 | Family route; individual refinement pending |
| ARCH-BUILDR21 | 509 | Operation coordinator duplicates owner logic | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-BUILDR22 | 510 | Full-world query/rebuild on every small edit | High | 6.17/13 | Family route; individual refinement pending |
| ARCH-BUILDR23 | 511 | Warnings misrepresent actual structural safety | High | 6.17/21 | Family route; individual refinement pending |
| ARCH-BUILDR24 | 512 | Powered deferred edit violates FIFO/outcome contract | Critical | 6.19/39 | Queue powered deferred edit, then revoke/conflict; exact FIFO and actual committed/denied outcome, no speculative apply or replay. |

### [6.17 17-structural-graph-and-assemblies.md](../06-architecture/17-structural-graph-and-assemblies.md)

Owner / planning step / gate / candidate evidence tier: Game Structure / Engine · 8.11/19 · G3/G5 · I/P/F/B. Shared fixture and closure route: Actual cyclic multigraph and native topology, mass/inertia/velocity/load fixtures, structural damage and W1/W2; independent oracle. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-STRUCTR01 | 493 | Functional/physical/nonrigid relations incorrectly unioned | Critical | 6.18/19/20/11 | Graph with rigid, joint, cable and signal relations; independent rigid component oracle unions only rigid edges. |
| ARCH-STRUCTR02 | 494 | Alternate path or parallel edge missed on deletion | Critical | 11 | Cycle and parallel rigid edges; remove one then last alternative path; split only after connectivity lost. |
| ARCH-STRUCTR03 | 495 | Affected set omits old members or new rigid neighbors | Critical | 11 | Edit joins old group to new neighbor then splits; affected set includes all old and new connected members, unrelated groups unchanged. |
| ARCH-STRUCTR04 | 496 | Group identity reuse or stale binding | Critical | 6.25–27/11 | Rebuild/split then use old group binding; stale handle rejected, stable entity IDs correctly remapped. |
| ARCH-STRUCTR05 | 497 | Body frame/COM/principal inertia confused | Critical | 11 | Asymmetric group body frame vs COM/principal axes; analytic transform and inertia oracle within tolerance. |
| ARCH-STRUCTR06 | 498 | Collider loses semantic hit owner | Critical | 6.21/11 | Hit one collider among multipart group; exact semantic owner attribution after rebuild. |
| ARCH-STRUCTR07 | 499 | Mass counted twice or cargo/occupant omitted | Critical | 6.18/11 | Add cargo/seated occupant and component mass; analytic total mass/COM, no omitted or duplicated mass. |
| ARCH-STRUCTR08 | 500 | Invalid tensor or unsupported solver mass policy | Critical | 9/11 | Provide invalid tensor and unsupported native mass policy; reject/fault explicitly rather than approximate silently. |
| ARCH-STRUCTR09 | 501 | Split loses rigid velocity field/momentum | Critical | 11 | Split moving rotating assembly; each child gets rigid point velocity field and aggregate momentum within tolerance. |
| ARCH-STRUCTR10 | 502 | Merge creates spurious energy or loses angular momentum | Critical | 11 | Merge moving asymmetric groups; declared conservation/loss policy and no spurious energy/angular momentum beyond tolerance. |
| ARCH-STRUCTR11 | 503 | Mixed body kind silently anchors/freezes | Critical | 6.23/11 | Attempt join mixed body kinds; explicit permitted conversion or reject, no silent anchor/freeze. |
| ARCH-STRUCTR12 | 504 | Joint remap resets axes/limits/control state | Critical | 6.18/11 | Rebuild group with active constrained actuator; remapped axes/limits/control continuation correct or explicit unsupported. |
| ARCH-STRUCTR13 | 505 | Partial native rebuild corrupts mapping/resources | Critical | 11 | Inject failure during native rebuild; no coherent mapping publication, actual acquired resource custody tracked. |
| ARCH-STRUCTR14 | 506 | Stale query or copied contact misattributed after rebuild | Critical | 6.21/11 | Retain query/contact then rebuild; stale result cannot target wrong new body/part. |
| ARCH-STRUCTR15 | 507 | Internal load inferred from unavailable reaction API | Critical | 8/11 | Exercise native API for reaction/load; missing evidence explicitly unavailable, no invented force per link. |
| ARCH-STRUCTR16 | 508 | Tree/cycle model fails gravity/support/motor loads | Critical | 8/11 | Tree and cyclic supported beam fixtures under gravity/motor load; approximate model validated against declared reference and limitations. |
| ARCH-STRUCTR17 | 509 | Cyclic solver fails bounded equilibrium/cost | Critical | 8/11/13 | Cycle with bounded solver workload; convergence/error and cost meet declared limits or explicit unavailable/fault. |
| ARCH-STRUCTR18 | 510 | Missing load evidence treated as safe or exact | Critical | 6.21/11 | Remove load evidence from otherwise eligible fixture; unknown never interpreted as safe or exact, declared fallback applied. |
| ARCH-STRUCTR19 | 511 | Load damage double counted or unbounded cascade | Critical | 6.21/11 | One contact/load event and cascading break; each eligible damage effect once, bounded cascade or explicit fault. |
| ARCH-STRUCTR20 | 512 | Unaffected groups rebuilt or excessive WASM high-water | High | 13 | Family route; individual refinement pending |
| ARCH-STRUCTR21 | 513 | Native warm-start discontinuity destabilizes mechanism | High | 6.18/11 | Family route; individual refinement pending |
| ARCH-STRUCTR22 | 514 | Semantic dependencies not updated after split | Critical | 6.18–21/11 | Split occupied controlled assembly; actual seat, energy and signal dependencies updated to current graph. |
| ARCH-STRUCTR23 | 515 | Visible subset falsely presented as full group/load | Critical | 6.27/7 | Project subset of rigid group; no hidden members, full group/load inference or complete claim. |
| ARCH-STRUCTR24 | 516 | Group revision/derived indexes become second authority | High | 6.25/41 | Family route; individual refinement pending |
| ARCH-STRUCTR25 | 517 | Graph/assembly/editor cycle or oversized coordinator | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-STRUCTR26 | 518 | Unverified local rebuild workload exceeds budget | Critical | 8/11/13 | Measure actual local rebuild under W1/W2 topology change; measured tick/heap budget or block candidate. |
| ARCH-STRUCTR27 | 519 | Numeric tolerances and stiffness weights uncalibrated | High | 6.21/11 | Family route; individual refinement pending |
| ARCH-STRUCTR28 | 520 | Abstract equations treated as verified native behavior | High | 9/11 | Family route; individual refinement pending |

### [6.18 18-machines-and-mechanical-systems.md](../06-architecture/18-machines-and-mechanical-systems.md)

Owner / planning step / gate / candidate evidence tier: Game Machines / Engine · 8.11/18/19 · G3/G5 · I/B/P. Shared fixture and closure route: Actual actuator/joint/wheel/seat mechanisms, energy and signal causal behavior, limits and continuation; declared physical tolerances. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-MACHR01 | 460 | Machine class/category grants artificial capabilities | Critical | 6.41/12 | Give category label without required mechanical capability; no artificial actuation; valid capability works independent of class. |
| ARCH-MACHR02 | 461 | Mechanical axis/coordinate/reference incorrect | Critical | 11 | Rotate joint/device frames, command known sign; actual axis, reference and movement match analytic oracle. |
| ARCH-MACHR03 | 462 | Actuator effort applied twice or missing reaction | Critical | 11 | One actuator effort over substeps; correct reaction and one integrated effort, no duplicate impulse. |
| ARCH-MACHR04 | 463 | Native motor limits/feedback unsupported | Critical | 8/9/11 | Test actual native motor target/limits/feedback through pinned SDK; supported measurements or explicit unavailable. |
| ARCH-MACHR05 | 464 | Actual work exceeds granted energy | Critical | 6.19/8/11 | Grant finite energy, vary load; actual mechanical work within grant under declared efficiency and tolerance. |
| ARCH-MACHR06 | 465 | Target speed assumed actual bound | Critical | 6.19/11 | Command target speed with external load; measured actual velocity distinct from target and safety bounds. |
| ARCH-MACHR07 | 466 | Stall/backdrive/regen double count or free energy | Critical | 6.19/11 | Stall/backdrive/regen cycle; measured work and energy ledger no double credit or free work. |
| ARCH-MACHR08 | 467 | Grant reused per substep | Critical | 6.19/11 | Split one energy grant across multiple substeps; total consumption never exceeds original grant. |
| ARCH-MACHR09 | 468 | Transmission duplicates contact or loses reflected load | Critical | 8/11 | Driven wheel/transmission contact; independent torque/load reference, no duplicate contact work or lost reaction. |
| ARCH-MACHR10 | 469 | Cyclic mechanical coupling unbounded/inconsistent | Critical | 11/13 | Mechanical cycle with bounded iteration; stable defined solution or explicit unsupported, no unbounded traversal. |
| ARCH-MACHR11 | 470 | Wheel contact/traction unstable or artificial duplicate | Critical | 8/11 | Actual wheel contact and traction under load; declared handling tolerance, no artificial duplicate force. |
| ARCH-MACHR12 | 471 | Spring/servo/limits create unstable or free motion | Critical | 11 | Actual spring/servo at limits and load; stable bounded movement and no free energy per declared model. |
| ARCH-MACHR13 | 472 | Physical and control/energy topology conflated | Critical | 6.19/20 | Add/remove mechanical vs signal/energy edges; separate topology and correct device behavior. |
| ARCH-MACHR14 | 473 | Unauthorized control or incidental arbitration | Critical | 6.20/23 | Competing direct/automatic control and revoked owner; declared permission/arbitration, no incidental winner. |
| ARCH-MACHR15 | 474 | Seat occupancy/mass/hit representation inconsistent | Critical | 6.21/11 | Seat entry/exit and hit on moving assembly; correct occupant identity, mass and hit representation. |
| ARCH-MACHR16 | 475 | Joint remap loses device reference/state | Critical | 6.17/11 | Split/rebuild actuated joint; correct device mapping and supported control state continuation. |
| ARCH-MACHR17 | 476 | Disabled or revoked device continues effect | Critical | 6.21/11 | Disable/revoke powered device; no later unauthorized effort or energy use. |
| ARCH-MACHR18 | 477 | Diagnostic/limited calculation fabricates data | Critical | 6.27/7 | Limited view lacks feedback; diagnostics explicit unavailable, not invented native output. |
| ARCH-MACHR19 | 478 | Recovery refills health/resources or rewinds world | Critical | 6.23/26 | Recover machine/character control under mode restrictions; no free resource/health or rewind. |
| ARCH-MACHR20 | 479 | Missing servo/control continuation after restore | Critical | 6.25/26 | Capture trusted checkpoint with active servo/control; actual restored continuation under declared tolerance. |
| ARCH-MACHR21 | 480 | Advanced mobility/gearbox scope expands MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-MACHR22 | 481 | Cross-domain imports become cyclic | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-MACHR23 | 482 | Excessive per-device queries/allocations/solver cost | High | 13 | Family route; individual refinement pending |
| ARCH-MACHR24 | 483 | Numerical gains/efficiencies/loss limits uncalibrated | High | 6.19/11 | Family route; individual refinement pending |
| ARCH-MACHR25 | 484 | Mathematical reference mistaken for actual SDK proof | High | 9/11 | Family route; individual refinement pending |
| ARCH-MACHR26 | 485 | Unclear multi-turn/zero-rate representation | High | 11/39 | Family route; individual refinement pending |

Batch inventory: 188 source definitions; 131 explicit Critical, each with a distinct candidate assertion.

## 3. Energy, signals, combat, modes, Blueprint and state (6.19–6.27)

### [6.19 19-energy-architecture.md](../06-architecture/19-energy-architecture.md)

Owner / planning step / gate / candidate evidence tier: Game Energy / Machines · 8.13/19 · G3/G5 · I/P/B. Shared fixture and closure route: Finite source/storage, parallel directed network, grants, actual work and settlement, destruction and continuation; exact ledger and declared physical tolerance. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-ENERR01 | 475 | J/W confusion or invalid numeric balance | Critical | 6.39/11 | Give known watts over fixed dt and invalid numeric inputs; independent joule balance and reject nonfinite/negative invalid values. |
| ARCH-ENERR02 | 476 | Duplicate canonical store or carrier energy | Critical | 6.25/41 | Move energy between two stores/carriers and rebuild; one canonical ledger per quantity, no duplicate credit. |
| ARCH-ENERR03 | 477 | Physical connection implies free power | Critical | 6.17/11 | Join parts physically without an energy edge; no supply until actual permitted energy connection. |
| ARCH-ENERR04 | 478 | Directed/parallel/shared capacity incorrectly accounted | Critical | 11 | Route through directed parallel links and shared port; total transfer respects independent and shared caps. |
| ARCH-ENERR05 | 479 | Path losses/port reference side double counted | Critical | 11 | Traverse lossy path with known input/output reference; exact declared loss applied once, correct side of port. |
| ARCH-ENERR06 | 480 | Source/fuel/store overbooked | Critical | 6.23/11 | Competing requests to finite source/fuel/store; total reserved grant cannot exceed actual available supply. |
| ARCH-ENERR07 | 481 | Charge/discharge or storage transfer loop | Critical | 11 | Request charging/discharging and cyclic storage transfer in same tick; no energy creation or unauthorized feedback. |
| ARCH-ENERR08 | 482 | Capacity change or destruction silently creates/losses energy | Critical | 6.21/23 | Reduce capacity or destroy charged storage; declared disposition of excess/removed energy accounted, no silent balance change. |
| ARCH-ENERR09 | 483 | Priority/minimum grants invalid or incidental order | Critical | 6.20/11 | Permute competing requests with minimum grants/priority; deterministic declared order and no invalid partial minimum. |
| ARCH-ENERR10 | 484 | Allocator route/retry work exceeds budget | Critical | 8/11/13 | Dense adversarial bounded energy graph at work cap; allocator stops according to explicit policy, no unbounded retry. |
| ARCH-ENERR11 | 485 | Grant reused across substeps/consumers | Critical | 11 | Grant finite energy to actuator across substeps and consumers; aggregate debit/work no greater than one grant. |
| ARCH-ENERR12 | 486 | Motor work over budget or false disturbance bound | Critical | 8/11 | Motor under external disturbance and load; measure actual work against grant and declared bound, target speed not evidence. |
| ARCH-ENERR13 | 487 | Native feedback unsupported or fabricated | Critical | 9/11 | Inspect pinned native feedback and actuate; unavailable measurements remain unknown, no fabricated work. |
| ARCH-ENERR14 | 488 | Settlement clips overspend or charges unused work | Critical | 11 | Inject measured overspend and unused grant cases; actual discrepancy handled by declared fault/settlement, not clipped or billed as used. |
| ARCH-ENERR15 | 489 | Same-tick conversion feedback/free regeneration | Critical | 11 | Couple motor/generator loop; no same-tick generated supply funds own work, declared delay/loss enforced. |
| ARCH-ENERR16 | 490 | Generation buffer overflow unexplained | Critical | 11 | Fill generation buffer then produce more; explicit overflow disposition and conserved accounted quantities. |
| ARCH-ENERR17 | 491 | Heat/loss/negative work counted twice | Critical | 6.21/11 | Exercise braking, heat and loss; independent ledger counts each contribution exactly once. |
| ARCH-ENERR18 | 492 | Fault/protection mutation corrupts graph or ledger | Critical | 6.21/11 | Trigger protection/fault removing active connection; graph and ledger coherent at commit or explicit fault. |
| ARCH-ENERR19 | 493 | Invalid restore continuation or hidden supply fabricated | Critical | 6.25–27/11 | Restore trusted pending energy state, separately apply scoped view missing source; continuation correct, no hidden supply invented. |
| ARCH-ENERR20 | 494 | Anomaly exception silently violates ordinary model | Critical | 6.22/23 | Run anomaly source beside ordinary circuit; only explicit exceptional rule contributes external energy, ordinary budget preserved. |
| ARCH-ENERR21 | 495 | Selected routing underutilizes feasible capacity | High | 8/11 | Family route; individual refinement pending |
| ARCH-ENERR22 | 496 | Stable atomic tie leads persistent starvation | High | 6.20/11 | Family route; individual refinement pending |
| ARCH-ENERR23 | 497 | Thermal update unstable or coefficients uncalibrated | High | 6.21/11 | Family route; individual refinement pending |
| ARCH-ENERR24 | 498 | Advanced carrier/circuit features expand MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-ENERR25 | 499 | Cross-domain cyclic imports and broad mutable ledger | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-ENERR26 | 500 | Diagnostic unavailable values mistaken for zero | High | 6.27/35 | Family route; individual refinement pending |
| ARCH-ENERR27 | 501 | Excessive route allocations/index rebuilds | High | 13 | Family route; individual refinement pending |
| ARCH-ENERR28 | 502 | Analytical examples mistaken for runtime proof | High | 9/11 | Family route; individual refinement pending |

### [6.20 20-signals-and-automation.md](../06-architecture/20-signals-and-automation.md)

Owner / planning step / gate / candidate evidence tier: Game Signals / Automation · 8.13/19 · G3/G4 · I/P/F. Shared fixture and closure route: Actual registered signal graph, permission, causal latency, bounded feedback, stale binding, restore and safe inhibition. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-AUTOR01 | 493 | Signal confers authorization or direct mutation | Critical | 6.41/12 | Send active signal from unauthorized source; receiver permission still required, no direct mutation. |
| ARCH-AUTOR02 | 494 | Implicit conversion or unknown interpreted as false/zero | Critical | 6.27/11 | Feed unknown and wrong signal types to controller; explicit unavailable/invalid, no implicit zero/false conversion. |
| ARCH-AUTOR03 | 495 | Port identity/occupancy invalid after config | Critical | 6.24/11 | Reconfigure occupied signal port; valid atomic remap or reject, no dangling binding. |
| ARCH-AUTOR04 | 496 | Same-tick recursion or pending output read | Critical | 11 | Cycle controller outputs in same tick; only declared prior/registered values read, no recursive pending-output execution. |
| ARCH-AUTOR05 | 497 | Wire/block latency confused, feedback unstable | Critical | 8/11 | Measure wire and block propagation on feedback fixture; actual declared causal tick latency, no incidental loop. |
| ARCH-AUTOR06 | 498 | Stale powered output continues indefinitely | Critical | 11 | Power down controller producing nonneutral output; actual expiration/inhibition at declared boundary, no indefinite stale effect. |
| ARCH-AUTOR07 | 499 | Revoked binding remains effective through latch | Critical | 6.21/11 | Revoke participant binding while latch active; no unauthorized subsequent device effect. |
| ARCH-AUTOR08 | 500 | Fan-in last-writer conflict or invalid mix | Critical | 11 | Fan-in with conflicting inputs, permute traversal; deterministic declared arbitration/invalid mix, not last writer. |
| ARCH-AUTOR09 | 501 | Sensor leaks hidden state or invents observation | Critical | 6.27/11 | Sensor facing hidden/unavailable entity; authorized observation only, no invented or leaked hidden fact. |
| ARCH-AUTOR10 | 502 | Controller grants itself energy/effect | Critical | 6.19/11 | Controller requests work with no power grant; no effect or self-created grant. |
| ARCH-AUTOR11 | 503 | New output initiates unbudgeted same-tick work | Critical | 11 | Produce new signal after grant allocation; no unbudgeted same-tick work. |
| ARCH-AUTOR12 | 504 | Safety inhibition bypassed or substitutes unbudgeted action | Critical | 6.21/11 | Trigger safety inhibition during actuator request; no bypass or unbudgeted substitute action. |
| ARCH-AUTOR13 | 505 | Memory lost or reset on physical rebuild | Critical | 6.25/11 | Split/rebuild assembly containing active latch/timer; memory remains correct semantic owner, not reset by native remap. |
| ARCH-AUTOR14 | 506 | Trigger repeated or artificial edge creates discrete work | Critical | 6.21/11 | One trigger across repeated reads/substeps and restore; exactly declared discrete edge/effect, no artificial edge. |
| ARCH-AUTOR15 | 507 | Timer uses wall clock or unbounded catch-up | Critical | 11 | Advance explicit ticks under different wall clocks, then overload; timer logical only, bounded processing. |
| ARCH-AUTOR16 | 508 | Unbounded controller/sensor aggregate workload | Critical | 8/11/13 | Populate bounded dense graph with sensors/controllers; actual work cap and explicit failure behavior, no silent accepted loss. |
| ARCH-AUTOR17 | 509 | User executable code or untrusted ambient access | Critical | 6.42/12 | Submit synthetic executable field/code in logic config; reject, no ambient execution or network capability. |
| ARCH-AUTOR18 | 510 | Partial logic mutation published as valid tick | Critical | 11 | Inject logic mutation failure before P11; no successful partial tick publication. |
| ARCH-AUTOR19 | 511 | Restored or limited state fabricates permission/data | Critical | 6.25–27 | Restore trusted signal memory and apply incomplete Limited state; no invented permission/data, exact trusted continuation. |
| ARCH-AUTOR20 | 512 | Blueprint copies live control authority or resources | Critical | 6.24/11 | Export/import Blueprint with live control/charge memory; recreate only permitted definitions, no authority/resource clone. |
| ARCH-AUTOR21 | 513 | Unnecessary graph abstractions/VM expand MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-AUTOR22 | 514 | Cross-owner cycle or duplicate memory store | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-AUTOR23 | 515 | Too many diagnostic traces or sample copies | High | 13 | Family route; individual refinement pending |
| ARCH-AUTOR24 | 516 | Priority tie/neutral policy impairs usability | High | 6.35/11 | Family route; individual refinement pending |
| ARCH-AUTOR25 | 517 | Timer/feedback parameters and signal limits uncalibrated | High | 8/11 | Family route; individual refinement pending |
| ARCH-AUTOR26 | 518 | Analytic timing mistaken for verified physical response | High | 11 | Family route; individual refinement pending |

### [6.21 21-combat-damage-and-destruction.md](../06-architecture/21-combat-damage-and-destruction.md)

Owner / planning step / gate / candidate evidence tier: Game Combat / Damage / Structure · 8.11/19/22 · G3/G5/G7 · I/P/F. Shared fixture and closure route: Actual hit, impact, defense, break/split and resource/seat cleanup; explicit permission, identity, single committed effect and native tolerance. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-DMGR01 | 523 | Capability or category bypasses permission | Critical | 6.23/11 | Use combat-capable item in forbidden phase/without permission; reject despite category/capability. |
| ARCH-DMGR02 | 524 | Stale control/target remains effective | Critical | 6.20/11 | Revoke or replace control/target after intent accepted; no later effect on new or unauthorized identity. |
| ARCH-DMGR03 | 525 | Duplicate discrete activation or cost across substeps | Critical | 11 | One attack across allowed substeps; one activation and cost at actual committed effect. |
| ARCH-DMGR04 | 526 | Native query/contact/CCD support insufficient | Critical | 8/9/11 | Exercise actual native query/contact/CCD on fast eligible hit fixture; supported detection within declared tolerance or reject candidate. |
| ARCH-DMGR05 | 527 | Compound hit mapped to wrong part | Critical | 11 | Hit one collider in multipart body after rebuild; actual damage attributed to correct part. |
| ARCH-DMGR06 | 528 | Projectile hit consumed but physical representation causes unintended repeated effect | Critical | 11 | Consume projectile hit then observe subsequent contacts; no unintended second effect from retained representation. |
| ARCH-DMGR07 | 529 | Direct hit and contact damage counted twice | Critical | 11 | One action with direct hit and contact observation; damage counted once according to declared policy. |
| ARCH-DMGR08 | 530 | Contact force/impulse/time semantics confused | Critical | 11 | Known impulse/contact and dt fixture; independent unit conversion and impact threshold, no force/time conflation. |
| ARCH-DMGR09 | 531 | Resting support repeatedly counted as impact | Critical | 11 | Rest object under steady support across many ticks; support does not repeatedly trigger impact damage. |
| ARCH-DMGR10 | 532 | Defense grants free protection or double spends budget | Critical | 6.19/11 | Apply defense with limited energy/budget; protection and ledger exactly once, no free absorption outside rule. |
| ARCH-DMGR11 | 533 | Damage and Character duplicate canonical health | Critical | 6.41/11 | Damage character through combat; one canonical health owner and correct outcome. |
| ARCH-DMGR12 | 534 | Material capacity and damage units mixed | Critical | 11 | Apply known material capacity/damage units at boundary; independent calculation and exact semantic threshold. |
| ARCH-DMGR13 | 535 | Internal load evidence unavailable or treated as exact | Critical | 8/11 | Remove actual internal load feedback; unknown remains explicit, not fabricated exact force. |
| ARCH-DMGR14 | 536 | Cyclic load or structural failure model inadequate | Critical | 8/11/13 | Break cyclic assembly under known load; compare declared approximate criterion and actual graph outcome, no unsupported exact claim. |
| ARCH-DMGR15 | 537 | Failed edge causes wrong split or deletion | Critical | 11 | Remove edge with alternate rigid path then last path; correct connectivity and split, surviving parts retained. |
| ARCH-DMGR16 | 538 | Removed mass/energy silently lost or duplicated | Critical | 6.19/11 | Destroy/remove charged or massive component; mass/energy disposition follows declared policy, no duplicated value. |
| ARCH-DMGR17 | 539 | Partial native mutation published as success | Critical | 11 | Inject native removal/rebuild fault; no partial successful state or false outcome, actual resources accounted. |
| ARCH-DMGR18 | 540 | Dangling functional/control/seat mapping | Critical | 11 | Destroy seat/control/power link during combat; dependent mappings coherently revoked and no stale effect. |
| ARCH-DMGR19 | 541 | Unbounded cascade or mandatory cleanup skipped | Critical | 11/13 | Cascade at declared cap; bounded owner work or explicit fault, mandatory cleanup not skipped. |
| ARCH-DMGR20 | 542 | Repair resets resources or invalid connection | Critical | 6.23/11 | Repair damaged component under insufficient resources or invalid attachment; no free reset or invalid connection. |
| ARCH-DMGR21 | 543 | Limited state fabricates hit or leaks hidden target | Critical | 6.27/7 | Attempt hit in incomplete Limited scope; no hidden target or fabricated outcome, authority decides. |
| ARCH-DMGR22 | 544 | Missing impact/cooldown/pending continuation on restore | Critical | 6.25/26 | Capture during active cooldown and pending impact at safe boundary; trusted restore preserves exact continuation and no repeated damage. |
| ARCH-DMGR23 | 545 | Offscreen gameplay debris removed by presentation | High | 6.30/11 | Family route; individual refinement pending |
| ARCH-DMGR24 | 546 | Overdesigned effect hierarchy or cross-owner cycles | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-DMGR25 | 547 | Advanced fracture/defense/projectile scope expands MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-DMGR26 | 548 | Numerical thresholds and material balance uncalibrated | High | 11 | Family route; individual refinement pending |
| ARCH-DMGR27 | 549 | Contact/causal registry and rebuild cost exceeds budget | High | 13 | Family route; individual refinement pending |
| ARCH-DMGR28 | 550 | Analytical load examples treated as native proof | High | 8/11 | Family route; individual refinement pending |

### [6.22 22-anomalies-and-field-systems.md](../06-architecture/22-anomalies-and-field-systems.md)

Owner / planning step / gate / candidate evidence tier: Game Anomalies / Engine · 8.11/13/19 · G3/G5 · I/P/B. Shared fixture and closure route: Authored local gravity field, actual body/character force, torque, overlap and power/source policy, boundary and restore. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-ANOMR01 | 446 | Field mutates nominal properties or leaks into Engine rules | Critical | 6.41/12 | Apply local field to body then leave; nominal mass/properties unchanged, Game owns field rule, Engine technical force only. |
| ARCH-ANOMR02 | 447 | Source identity tied to stale aggregate handle | Critical | 11 | Split/remap field source group; semantic source identity correct, stale aggregate handle rejected. |
| ARCH-ANOMR03 | 448 | World/local frame or acceleration direction wrong | Critical | 11 | Rotate moving field and compare known world/local acceleration vectors; direction/frame matches independent analytic oracle. |
| ARCH-ANOMR04 | 449 | Unbounded overlapping field resultant or nonfinite values | Critical | 11 | Overlap several fields at declared cap plus invalid vector; bounded finite resultant or explicit rejection. |
| ARCH-ANOMR05 | 450 | Base gravity counted twice or incorrect scalar correction | Critical | 8/11 | Apply local acceleration with base gravity enabled; independent total acceleration and correction, base counted once. |
| ARCH-ANOMR06 | 451 | Compound mass decomposition differs from solver | Critical | 8/11 | Multipart body with known masses and field overlap; sum semantic forces matches declared native mass decomposition. |
| ARCH-ANOMR07 | 452 | Collider count or seated payload duplicates force | Critical | 11 | Add multiple colliders and seated cargo; force proportional to actual mass once, not collider count. |
| ARCH-ANOMR08 | 453 | Torque about wrong point or gradient approximation inadequate | Critical | 8/11 | Offset field across asymmetric body; torque about actual declared COM/reference and error within predefined tolerance. |
| ARCH-ANOMR09 | 454 | Moving field samples inconsistent poses within substep | Critical | 11 | Move/rotate field during substep fixture; all samples use coherent declared phase poses. |
| ARCH-ANOMR10 | 455 | Sleep/exit leaves stale physical effect | Critical | 11 | Sleep, enter/exit field and wake; no stale force after exit, explicit eligible wake behavior. |
| ARCH-ANOMR11 | 456 | Character local up/support invalid or zero vector normalized | Critical | 8/11 | Character enters zero/near-zero and reversed gravity; no invalid normalization, actual support/local-up policy. |
| ARCH-ANOMR12 | 457 | Kinematic and dynamic gravity applied simultaneously | Critical | 11 | Switch character kinematic/dynamic mode in field; gravity applied exactly once according to owner. |
| ARCH-ANOMR13 | 458 | Powered anomaly injects unbudgeted ordinary mechanical work | Critical | 8/11 | Activate powered field without enough grant; no unbudgeted ordinary work outside explicit exception. |
| ARCH-ANOMR14 | 459 | Exceptional external energy input hidden or unbounded against rule | Critical | 6.23/11 | Exercise exceptional external energy source at configured limits; explicitly accounted and bounded under accepted rule. |
| ARCH-ANOMR15 | 460 | Generation feedback creates same-tick free supply | Critical | 11 | Couple field-driven generator and field supply; no same-tick free regeneration feedback. |
| ARCH-ANOMR16 | 461 | Structural loads omit per-part effects or count base twice | Critical | 6.17/11 | Field affects only some parts of compound; structural approximation accounts per-part effect and base once. |
| ARCH-ANOMR17 | 462 | Source destruction/remap leaves stale eligibility | Critical | 11 | Destroy field source during active application; current eligibility revoked, no stale effect. |
| ARCH-ANOMR18 | 463 | Unbounded spatial workload or wall-time skipped effects | Critical | 8/11/13 | Dense spatial fixture and external clock overload; bounded work with declared failure/stop policy, no wall-time skipping effect. |
| ARCH-ANOMR19 | 464 | Limited/restore fabricates unseen field or continuation | Critical | 6.25–27 | Restore trusted field state and project hidden source to Limited; exact eligible continuation or unavailable, no invented unseen field. |
| ARCH-ANOMR20 | 465 | Inertia/spatial/temporal expansion breaks agreed MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-ANOMR21 | 466 | Boundary jitter and wake policy destabilize solver | High | 8/11 | Family route; individual refinement pending |
| ARCH-ANOMR22 | 467 | Field profile/caps/thermal or operating costs uncalibrated | High | 11 | Family route; individual refinement pending |
| ARCH-ANOMR23 | 468 | Cross-owner dependency cycles or duplicated source store | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-ANOMR24 | 469 | Analytical formula mistaken for verified solver behavior | High | 9/11 | Family route; individual refinement pending |
| ARCH-ANOMR25 | 470 | Spatial index or diagnostics cost exceeds budget | High | 13 | Family route; individual refinement pending |

### [6.23 23-environment-modes-and-resources.md](../06-architecture/23-environment-modes-and-resources.md)

Owner / planning step / gate / candidate evidence tier: Game Environment / Modes / Resources · 8.13/21/22/23 · G3/G4/G7 · I/P/E. Shared fixture and closure route: Actual RP-01 semantic geometry, spawn and mode phase rules; cost/custody, defeat/draw/restart and scoped outcomes. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-MODER01 | 509 | World description shares mutable state across instances | Critical | 6.25/11 | Load same environment description into two Games, mutate one; independent mutable worlds and immutable definitions. |
| ARCH-MODER02 | 510 | Render geometry/LOD used as physical authority | Critical | 6.30/11 | Replace visual mesh/LOD while same semantic geometry; actual collisions/spawn and Game facts unchanged. |
| ARCH-MODER03 | 511 | Invalid environment geometry or spawn candidate | Critical | 8/11 | Load invalid semantic geometry/spawn and valid candidate; invalid rejected without partial publication, valid actual collision/spawn check. |
| ARCH-MODER04 | 512 | Boundary policy silently deletes or teleports entities | Critical | 11 | Cross environment boundary; explicit approved rule only, no implicit delete/teleport. |
| ARCH-MODER05 | 513 | Environment duplicates anomaly/base gravity | Critical | 6.22/11 | Apply environment gravity and local anomaly; independent resultant, no duplicate base field. |
| ARCH-MODER06 | 514 | Mode-specific runtime duplicates common mechanics | Critical | 6.41/12 | Run same legal building/mechanics under Sandbox and Arena permitted phase; common owner rules, no duplicate mode physics. |
| ARCH-MODER07 | 515 | Mode or UI permission bypasses owner validation | Critical | 11 | Use UI mode request for unauthorized edit; actual Game owner denies regardless of display. |
| ARCH-MODER08 | 516 | Participant/team/control ownership conflated | Critical | 11 | Assign participant/team/ownership/control independently; each permission checked, no conflated identity. |
| ARCH-MODER09 | 517 | Phase deadline off-by-one or duplicate transition | Critical | 11 | Advance phase at deadline just before/equal/after; exact transition once, no off-by-one. |
| ARCH-MODER10 | 518 | Core lifecycle and mode/external session conflated | Critical | 6.33/41 | Interrupt Session and change menu while Game mode unchanged; separate lifecycle and phase, no invented transition. |
| ARCH-MODER11 | 519 | Simultaneous defeat resolved by iteration order | Critical | 11 | Commit simultaneous defeats with permuted iteration; finalized precedence yields same actual draw/result. |
| ARCH-MODER12 | 520 | Limited absent character interpreted as defeat | Critical | 6.27/11 | Remove opponent from Limited scope without actual defeat; no terminal result inferred. |
| ARCH-MODER13 | 521 | Respawn/restart restores unauthorized resources | Critical | 11 | Request restart/respawn at forbidden phase or with stale inventory; only finalized grants and resources, no duplication. |
| ARCH-MODER14 | 522 | Budget and operational energy/custody conflated | Critical | 6.19/11 | Spend construction budget and operational energy separately; no interchangeable resource/custody ledger. |
| ARCH-MODER15 | 523 | Cost integer overflow or caller price accepted | Critical | 11 | Submit caller price and integer-boundary cost; actual validated catalog price, reject overflow, no negative cost bypass. |
| ARCH-MODER16 | 524 | Concurrent/aggregate operations overspend account | Critical | 11 | Competing aggregate construction requests near budget; only actual permitted debit, no overspend. |
| ARCH-MODER17 | 525 | Failed mutation debits resources or publishes partial success | Critical | 11 | Inject failed native mutation after validation; no committed success/debit without actual coherent effect; follow fault policy. |
| ARCH-MODER18 | 526 | Dismantle/transfer/refund clones value or state | Critical | 11 | Dismantle/transfer/refund damaged item twice; exact policy once, no value or item clone. |
| ARCH-MODER19 | 527 | Imported progression or blueprint bypasses budget | Critical | 6.24/11 | Import Blueprint/progression candidate with overbudget content; normal semantic budget applies, no entitlement. |
| ARCH-MODER20 | 528 | Restore omits phase/result/account continuation | Critical | 6.25/26 | Restore trusted checkpoint during phase with budget/result and pending state; exact continuation and no repeated outcome. |
| ARCH-MODER21 | 529 | Hidden opponent resource or world information exposed | Critical | 6.27/7 | Inspect two unequal scopes with opponent budget/hidden entities; no private balance or hidden world disclosure. |
| ARCH-MODER22 | 530 | Cumulative budget policy harms gameplay/reuse | High | 11/6.42 | Family route; individual refinement pending |
| ARCH-MODER23 | 531 | Phase/respawn/timeout and repair policy unbalanced | High | 11/6.42 | Family route; individual refinement pending |
| ARCH-MODER24 | 532 | Map or economy scope expands beyond MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-MODER25 | 533 | Cross-owner dependency cycles / duplicated account | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-MODER26 | 534 | World queries or stats exceed workload budget | High | 13 | Family route; individual refinement pending |
| ARCH-MODER27 | 535 | Candidate scenario and analytical accounting treated as implementation proof | High | 9/11 | Family route; individual refinement pending |

### [6.24 24-blueprint-architecture.md](../06-architecture/24-blueprint-architecture.md)

Owner / planning step / gate / candidate evidence tier: Game Blueprint / Core Storage · 8.13/21 · G3/G8 · U/P/I/F. Shared fixture and closure route: Bounded synthetic import, semantic validation, fresh IDs/current costs, relation/frame roundtrip, atomic rejection and no hidden state. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-BPR01 | 461 | Blueprint confused with snapshot or resource entitlement | Critical | 6.25/11 | Import valid Blueprint with snapshot/entitlement fields; only allowed definition recreation, no authority or free resources. |
| ARCH-BPR02 | 462 | World/native IDs copied or reused | Critical | 11 | Export and recreate twice; distinct new semantic/native IDs, no source IDs reused. |
| ARCH-BPR03 | 463 | Local identity or edge reference ambiguous | Critical | 11 | Duplicate local IDs and dangling edge references in candidate; explicit rejection without live mutation. |
| ARCH-BPR04 | 464 | Incorrect frame composition / invalid quaternion | Critical | 11 | Roundtrip asymmetric local frame and quaternion, including invalid norm; independent transform oracle and strict validation. |
| ARCH-BPR05 | 465 | Physical topology/constraints changed on round trip | Critical | 11 | Roundtrip rigid/joint assembly with known constraints; equivalent authored topology/parameters and actual supported native recreation. |
| ARCH-BPR06 | 466 | Functional links/control references incomplete or stale | Critical | 11 | Roundtrip signal/energy/control references; valid local references remapped, no stale original target. |
| ARCH-BPR07 | 467 | External reference leaks hidden world or grants authority | Critical | 6.27/11 | Include external hidden reference or authority token; reject/exclude per policy, no external resolution or scope leak. |
| ARCH-BPR08 | 468 | Dynamic joint pose resets authored zero or violates limits | Critical | 8/11 | Capture posed dynamic joint; authored zero/limits preserved and valid pose policy, no silent reset. |
| ARCH-BPR09 | 469 | Charge/damage/inventory/memory cloned from source | Critical | 11 | Recreate damaged/charged/inventory-bearing assembly; no cloned operational state, actual fresh policy and current cost. |
| ARCH-BPR10 | 470 | Malformed data/prototype/accessor/executable content admitted | Critical | 6.32/12 | Synthetic malformed prototype/accessor/executable content; strict decoder rejects, no unsafe property access or execution. |
| ARCH-BPR11 | 471 | Unbounded decoding/nesting/duplicate keys | Critical | 6.32/9 | Boundary bytes/depth/count and duplicate escaped keys; reject above bound before unsafe allocation/parse as applicable. |
| ARCH-BPR12 | 472 | Unknown schema/definition silently substituted | Critical | 6.32/11 | Unknown schema/definition revision; explicit incompatible rejection, no silent substitution. |
| ARCH-BPR13 | 473 | Migration loses required configuration/port semantics | Critical | 11 | Migrate supported old fixture with config/port semantics; independent expected migrated definition, reject lossy required fields. |
| ARCH-BPR14 | 474 | Recursive/exponential module expansion | Critical | 6.42/11 | Recursive or exponentially nested modules at cap; bounded expansion/rejection, no partial state. |
| ARCH-BPR15 | 475 | Preview treated as authorization or stale valid plan | Critical | 11 | Preview candidate then change world/budget before execution; revalidate current actual state, no stale authorization. |
| ARCH-BPR16 | 476 | Candidate geometry/topology not validated as batch | Critical | 11 | Batch overlaps internally and with live collision; validate aggregate topology/geometry, no partial recreate. |
| ARCH-BPR17 | 477 | Imported cost bypass / aggregate overspend | Critical | 11 | Import caller cost and aggregate overbudget fixture; actual current catalog cost and exact debit, reject excess. |
| ARCH-BPR18 | 478 | Partial recreation or debit published as success | Critical | 11 | Inject native acquisition failure during recreation; no partial success/debit, actual custody and fault policy. |
| ARCH-BPR19 | 479 | Pending recreate command depends on external library | Critical | 6.25/26 | Queue recreate then modify external library record; accepted owned input remains independent, no external late lookup. |
| ARCH-BPR20 | 480 | Limited state invents missing configuration or topology | Critical | 6.27/11 | Export from incomplete Limited view; no invented missing configuration/edge, explicit unavailable/partial as allowed. |
| ARCH-BPR21 | 481 | Blueprint/Construction cross-owner dependency cycle | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-BPR22 | 482 | Nested/editor scope expands MVP | High | 6.42 | Family route; individual refinement pending |
| ARCH-BPR23 | 483 | Cost/mass estimates presented as engineering proof | High | 6.35/11 | Family route; individual refinement pending |
| ARCH-BPR24 | 484 | Validation/copy/geometry peak memory and time | High | 13 | Family route; individual refinement pending |
| ARCH-BPR25 | 485 | External revision/storage compatibility not reconciled | High | 6.32 | Family route; individual refinement pending |
| ARCH-BPR26 | 486 | Candidate schema mistaken for implemented verified format | High | 9/11 | Family route; individual refinement pending |

### [6.25 25-game-state-and-snapshots.md](../06-architecture/25-game-state-and-snapshots.md)

Owner / planning step / gate / candidate evidence tier: Game State / Engine · 8.13/16/21 · G3/G6/G8 · I/P/F. Shared fixture and closure route: Trusted exact-build checkpoint at coherent P11, distinct scoped data, staged candidate, owned resources and next-step continuation. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-STATER01 | 442 | Read/participant/Blueprint data treated as complete checkpoint | Critical | 6.27/11 | Pass read/participant/Blueprint data to full restore; deny as incomplete trusted checkpoint. |
| ARCH-STATER02 | 443 | Owner state duplicated or omitted | Critical | 6.41/11 | Capture all declared owner state; independent owner inventory confirms each required field exactly once. |
| ARCH-STATER03 | 444 | Capture during partial mutation or unresolved grant | Critical | 11 | Request capture midmutation/unsettled grant; no trusted capture until actual safe coherent boundary. |
| ARCH-STATER04 | 445 | Same tick admissions lost or revision ambiguous | Critical | 6.26/11 | Capture same tick before/after accepted pending command at permitted boundaries; distinct revision/lineage preserves exact FIFO. |
| ARCH-STATER05 | 446 | Mutable alias corrupts retained state | Critical | 11 | Retain capture/read DTO then mutate caller-owned bytes/data; retained trusted state unchanged, no mutable native alias. |
| ARCH-STATER06 | 447 | Forged handle or arbitrary binary reaches native parser | Critical | 6.32/12 | Pass forged handle or arbitrary untrusted bytes; reject before native parser/acquisition. |
| ARCH-STATER07 | 448 | Incompatible exact build/config accepted | Critical | 9/11 | Restore exact trusted fixture under different build/config; incompatible denied, original unchanged. |
| ARCH-STATER08 | 449 | Allocator rebuilt from maximum live ID | Critical | 11 | Restore after removals with allocator high-water above max live ID; exact allocator continuation, no ID reuse. |
| ARCH-STATER09 | 450 | Old ECS/native refs survive remapping | Critical | 11 | Restore then use stale ECS/native token; reject, current semantic mapping unaffected. |
| ARCH-STATER10 | 451 | Physics native snapshot lacks required continuation | Critical | 8/9/11 | Compare original vs native restored next step with active contacts/joints; actual continuation within declared tolerance or qualification fails. |
| ARCH-STATER11 | 452 | Snapshot-local association not reliably reconstructed | Critical | 8/11 | Restore multiple collider/joint associations; actual snapshot-local mappings recover correct semantic owners, no guess from handle order. |
| ARCH-STATER12 | 453 | Unconsumed technical observations replay or disappear | Critical | 11 | Capture with defined technical observation boundary; continuation includes required unconsumed observation once, no replay/disappearance. |
| ARCH-STATER13 | 454 | Pending commands resubmitted with new IDs or missing payload | Critical | 11 | Restore accepted pending command with exact ID/payload/order; no resubmission/new ID/duplicate effect. |
| ARCH-STATER14 | 455 | Owner timers/RNG/order reset on hydration | Critical | 11 | Restore timers/RNG/owner ordering; exact next semantic outputs for declared fixture, no hydration reset. |
| ARCH-STATER15 | 456 | Duplicate initial scenario effects/resources on restore | Critical | 11 | Restore existing scenario; no initial resource/spawn effects rerun. |
| ARCH-STATER16 | 457 | Candidate partial failure modifies original | Critical | 11 | Inject staged restore failure at each acquisition/validation phase; original state remains unchanged, candidate cleaned. |
| ARCH-STATER17 | 458 | Old resources freed before safe replacement | Critical | 11 | Hold original and candidate until validated swap; no original resource free before safe replacement, actual release tracked. |
| ARCH-STATER18 | 459 | Cleanup failure mislabeled as rejected restore | Critical | 11 | Cause cleanup failure after committed replacement; actual restored outcome not mislabeled rejected, separate cleanup fault. |
| ARCH-STATER19 | 460 | Stale context/subscription accepted after replacement | Critical | 6.26/11 | Invoke old subscriber/context after replacement; no current mutation, actual owner isolation. |
| ARCH-STATER20 | 461 | Limited scope or global revision leaks hidden state | Critical | 6.27/7 | Project scoped state from trusted capture; no global revision/hidden allocator/unauthorized facts. |
| ARCH-STATER21 | 462 | Unbounded snapshot or candidate allocation | Critical | 8/13 | Try oversized trusted candidate/retention work at configured cap; reject or explicit bounded fault, no hidden allocations. |
| ARCH-STATER22 | 463 | Next-step physical/gameplay divergence hidden by tolerance | Critical | 8/11 | Compare original and restored next-step discrete and physical state; exact discrete equality, predeclared per-unit tolerance, no masking divergence. |
| ARCH-STATER23 | 464 | Snapshot retention confused with actual process memory cap | High | 6.26/13 | Family route; individual refinement pending |
| ARCH-STATER24 | 465 | External retained handles extend lifetime unexpectedly | High | 6.26/13 | Family route; individual refinement pending |
| ARCH-STATER25 | 466 | Owner adapter or aggregate contract import cycles | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-STATER26 | 467 | Unnecessary generic serialization framework | High | 6.42 | Family route; individual refinement pending |
| ARCH-STATER27 | 468 | Compatibility fingerprint/canonical format treated as security proof | High | 6.32/12 | Family route; individual refinement pending |
| ARCH-STATER28 | 469 | Analytical design mistaken for native restore implementation | High | 9/11 | Family route; individual refinement pending |

### [6.26 26-state-history-and-recovery.md](../06-architecture/26-state-history-and-recovery.md)

Owner / planning step / gate / candidate evidence tier: Game History / Recovery · 8.16/21 · G3/G6/G8 · I/P/F/B. Shared fixture and closure route: Bounded trusted history, retention and branch lineage, failed/successful restore, pending FIFO and actual native continuation. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-HISTR01 | 396 | Capture at unsafe boundary or before command retirement | Critical | 11 | Request history capture midstep and before command retirement; only coherent safe boundary accepted. |
| ARCH-HISTR02 | 397 | History failure relabels successful tick or suppresses events | Critical | 11 | Fail history retention after successful P11; committed tick/result/events unchanged, history failure distinct. |
| ARCH-HISTR03 | 398 | Retention count or byte arithmetic overflow | Critical | 11 | Exercise count/byte arithmetic at cap and overflow; reject invalid counts without wrap or overcommit. |
| ARCH-HISTR04 | 399 | Oversized record evicts valid history or partial snapshot retained | Critical | 11 | Offer oversized record while valid history retained; no partial record or eviction of valid entries solely for rejected candidate. |
| ARCH-HISTR05 | 400 | Mutable alias or retained native World corrupts history | Critical | 11 | Mutate live Game/caller copy after capture; retained history independent, no native World alias. |
| ARCH-HISTR06 | 401 | Incorrect tick/revision lookup silently chooses other state | Critical | 11 | Lookup nonexistent exact tick/revision; explicit unavailable, no nearest-record substitution. |
| ARCH-HISTR07 | 402 | Foreign/evicted/same-coordinate handle treated as known ancestor | Critical | 11 | Use foreign/evicted/branch-mismatched handle; reject even with same coordinate. |
| ARCH-HISTR08 | 403 | Abandoned future remains active after restore | Critical | 11 | Restore earlier trusted branch then access abandoned future; future inactive, no stale authority. |
| ARCH-HISTR09 | 404 | Failed restore trims original history | Critical | 11 | Fail staged restore; original history and branch intact, no premature trimming. |
| ARCH-HISTR10 | 405 | Committed restore with retention failure exposed as rejected | Critical | 11 | Commit restore then fail retention of new history record; restored truth remains committed, distinct retention fault. |
| ARCH-HISTR11 | 406 | Pending commands replayed twice or order changed | Critical | 11 | Restore pending FIFO then advance; exact order and effect once, no replay. |
| ARCH-HISTR12 | 407 | Journal gap misrepresented as complete replay coverage | Critical | 11 | Request replay range crossing journal gap; explicitly incomplete, no fabricated complete coverage. |
| ARCH-HISTR13 | 408 | Automatic recovery retries unsafe faulted instance | Critical | 11 | Fault instance midmutation then invoke recovery retry; no unsafe auto-step/restore outside approved owner path. |
| ARCH-HISTR14 | 409 | Full history or hidden revision exposed to limited scope | Critical | 6.27/7 | Attempt Full history or hidden revision read through Limited/App; denied or scoped, no leakage. |
| ARCH-HISTR15 | 410 | Unbounded retention/journal/temporary allocation | Critical | 8/13 | Fill retained history and temporary candidate at byte/count caps; actual owned bounds and explicit unknown native allocations, no unbounded journal. |
| ARCH-HISTR16 | 411 | Native restore divergence or mapping failure hidden by history | Critical | 8/11 | Restore native mapping and compare next step; actual divergence/mapping failure reported, not hidden by history metadata. |
| ARCH-HISTR17 | 412 | Mode recovery confused with unrestricted maintenance restore | Critical | 11 | Attempt maintenance restore as mode recovery or shared interruption; no unauthorized rewind/extra tick, distinct owner policy. |
| ARCH-HISTR18 | 413 | Capture cadence and cost misses performance targets | High | 13 | Family route; individual refinement pending |
| ARCH-HISTR19 | 414 | Logical budget mistaken for actual heap limit | High | 13 | Family route; individual refinement pending |
| ARCH-HISTR20 | 415 | External handle retention surprises after eviction | High | 13 | Family route; individual refinement pending |
| ARCH-HISTR21 | 416 | Administrative diagnostics grow or become gameplay state | High | 11/12 | Family route; individual refinement pending |
| ARCH-HISTR22 | 417 | Optional journal/replay scope expands baseline | High | 6.42 | Family route; individual refinement pending |
| ARCH-HISTR23 | 418 | History/State/Core dependency cycle | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-HISTR24 | 419 | Candidate parameter arithmetic presented as measured performance | High | 9/13 | Family route; individual refinement pending |

### [6.27 27-participant-state-and-external-projections.md](../06-architecture/27-participant-state-and-external-projections.md)

Owner / planning step / gate / candidate evidence tier: Game Projection / Match · 8.13/20/22 · G3/G6/G7/G8 · I/P/F. Shared fixture and closure route: Two unequal authorized scopes, current coherent boundary, scoped replace/revoke, event eligibility and limited capabilities; exact discrete facts. Each critical row /A01 candidate assertion, PARTIAL / OPEN / NOT_RUN subject to explicit prerequisites. Noncritical rows retain family closure and require individual refinement where needed.

| Original ID | Source line | Source statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-PROJR01 | 421 | Source-specific technical roles enter Game | Critical | 6.41/7 | Build Game from semantic roster via two external sources; identical source-neutral API, no Host/Client/transport concepts. |
| ARCH-PROJR02 | 422 | Projection leaks private field of visible entity | Critical | 7/11 | Visible entity with private field; compare allowed projection and actual serialized output, private field absent. |
| ARCH-PROJR03 | 423 | Hidden relationship endpoint or count disclosed | Critical | 7/11 | Visible relation to hidden endpoint; no hidden identifier/count or unauthorized edge disclosure. |
| ARCH-PROJR04 | 424 | Unknown interpreted as zero/absence/defeat | Critical | 11 | Remove fact from authorized scope; explicit unavailable, never infer zero/absence/defeat. |
| ARCH-PROJR05 | 425 | Projection from inconsistent boundaries | Critical | 11 | Project after actual P11 while mutation attempted; all included facts from one coherent boundary. |
| ARCH-PROJR06 | 426 | Full snapshot/native refs/global allocator exposed | Critical | 7/11 | Inspect serialized/public Limited DTO; no full checkpoint, native refs or global allocator. |
| ARCH-PROJR07 | 427 | Revocation treated as destruction or refund | Critical | 11 | Revoke scope of still-existing object; no destroyed event/refund, local view purged. |
| ARCH-PROJR08 | 428 | Old limited collider/permission survives replacement | Critical | 11 | Replace limited state after collider/control revoke; old physical representation/permission unavailable, no stale operation. |
| ARCH-PROJR09 | 429 | Wrong participant or incompatible scope accepted | Critical | 11 | Apply wrong participant or incompatible schema/scope; reject unchanged, no partial state. |
| ARCH-PROJR10 | 430 | Apply partially mutates original or replays spawn effects | Critical | 11 | Inject staged apply fault and repeat valid state; original unchanged on reject, no spawn/gameplay effects on replacement. |
| ARCH-PROJR11 | 431 | Same tick mistaken for identical state | Critical | 7/11 | Two publications at same logical tick with different accepted revisions; exact identity/lineage, no equality by tick alone. |
| ARCH-PROJR12 | 432 | Local step claims sufficiency from incomplete collision/graph facts | Critical | 8/11 | Attempt limited step without complete collision/graph facts; deny or explicit limited behavior, never canonical completeness. |
| ARCH-PROJR13 | 433 | Unsupported limited admission silently accumulates queue | Critical | 11 | Submit unsupported limited operation repeatedly; reject before unbounded queue growth. |
| ARCH-PROJR14 | 434 | Old pending command replayed on replacement | Critical | 7/11 | Replace state with previously pending input; no automatic replay/resubmission of old command. |
| ARCH-PROJR15 | 435 | Hidden rejection reason or correlation leak | Critical | 7/11 | Deny action involving hidden entity; scoped reason/correlation reveals no hidden detail. |
| ARCH-PROJR16 | 436 | Event-time and boundary eligibility incorrectly combined | Critical | 7/11 | Event eligible at occurrence but revoked by publication, plus newly granted scope; require both event-time and current rules, no retrospective leakage. |
| ARCH-PROJR17 | 437 | Full event fallback after projection failure | Critical | 11 | Inject projection failure; no fallback to full event/state, explicit safe failure. |
| ARCH-PROJR18 | 438 | External freshness/authentication inferred from DTO validation | Critical | 7 | Provide structurally valid DTO from wrong external context; validation not proof of freshness/authentication, Match separate. |
| ARCH-PROJR19 | 439 | Unbounded projection/candidate allocation | Critical | 8/13 | Project oversized dense candidate at cap; bounded owned allocation/work and explicit failure, no unauthorized scope truncation. |
| ARCH-PROJR20 | 440 | Entity ID gaps/timing side channels unassessed | High | 7 | Family route; individual refinement pending |
| ARCH-PROJR21 | 441 | Conservative scope invalidation costs excessive rebind | High | 13 | Family route; individual refinement pending |
| ARCH-PROJR22 | 442 | Candidate projection schemas duplicate owner state | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-PROJR23 | 443 | Read models coupled to renderer/store | High | 6.30/35/41 | Family route; individual refinement pending |
| ARCH-PROJR24 | 444 | Limited simulation scope expands MVP without feasibility | High | 6.42/8 | Family route; individual refinement pending |
| ARCH-PROJR25 | 445 | Abstract policy/DAG mistaken for runtime proof | High | 9/11 | Family route; individual refinement pending |

Batch inventory: 237 source definitions; 180 explicit Critical, each with a distinct candidate assertion.

## 4. Consolidated source audit

| Source | All risk records | Critical | High | Medium |
| --- | ---: | ---: | ---: | ---: |
| [6.1](../06-architecture/01-architecture-principles.md) | 14 | 8 | 6 | 0 |
| [6.2](../06-architecture/02-repository-and-package-architecture.md) | 12 | 4 | 6 | 2 |
| [6.3](../06-architecture/03-module-and-dependency-architecture.md) | 14 | 7 | 7 | 0 |
| [6.4](../06-architecture/04-contracts-and-ownership.md) | 16 | 10 | 6 | 0 |
| [6.5](../06-architecture/05-engine-core.md) | 14 | 9 | 5 | 0 |
| [6.6](../06-architecture/06-mathematics-and-geometry.md) | 16 | 8 | 8 | 0 |
| [6.7](../06-architecture/07-ecs-architecture.md) | 18 | 11 | 7 | 0 |
| [6.8](../06-architecture/08-physics-architecture.md) | 24 | 15 | 9 | 0 |
| [6.9](../06-architecture/09-time-and-simulation-infrastructure.md) | 18 | 9 | 9 | 0 |
| [6.10](../06-architecture/10-game-core-and-public-api.md) | 22 | 14 | 8 | 0 |
| [6.11](../06-architecture/11-game-world-and-entities.md) | 20 | 13 | 7 | 0 |
| [6.12](../06-architecture/12-game-definitions-and-catalog.md) | 20 | 11 | 9 | 0 |
| [6.13](../06-architecture/13-participants-commands-and-events.md) | 22 | 15 | 7 | 0 |
| [6.14](../06-architecture/14-game-systems-and-execution.md) | 24 | 17 | 7 | 0 |
| [6.15](../06-architecture/15-character-and-world-interaction.md) | 24 | 16 | 8 | 0 |
| [6.16](../06-architecture/16-construction-architecture.md) | 24 | 17 | 7 | 0 |
| [6.17](../06-architecture/17-structural-graph-and-assemblies.md) | 28 | 22 | 6 | 0 |
| [6.18](../06-architecture/18-machines-and-mechanical-systems.md) | 26 | 20 | 6 | 0 |
| [6.19](../06-architecture/19-energy-architecture.md) | 28 | 20 | 8 | 0 |
| [6.20](../06-architecture/20-signals-and-automation.md) | 26 | 20 | 6 | 0 |
| [6.21](../06-architecture/21-combat-damage-and-destruction.md) | 28 | 22 | 6 | 0 |
| [6.22](../06-architecture/22-anomalies-and-field-systems.md) | 25 | 19 | 6 | 0 |
| [6.23](../06-architecture/23-environment-modes-and-resources.md) | 27 | 21 | 6 | 0 |
| [6.24](../06-architecture/24-blueprint-architecture.md) | 26 | 20 | 6 | 0 |
| [6.25](../06-architecture/25-game-state-and-snapshots.md) | 28 | 22 | 6 | 0 |
| [6.26](../06-architecture/26-state-history-and-recovery.md) | 24 | 17 | 7 | 0 |
| [6.27](../06-architecture/27-participant-state-and-external-projections.md) | 25 | 19 | 6 | 0 |
| Total | 593 | 406 | 185 | 2 |

Direct count of definition rows at pinned revision, compared to 6.42 per-document totals, all27 match. Original source formats differ:6.1–10 include related-reference column;6.11–27 have source gate only. Preserved source-specific columns and line references. Review counts 919 prior records/641 Critical through6.41 plus8/5 review; remaining slice6.28–42 expected334 records/240 Critical, verify independently in8.6, not treated as a new count. Current source risks may overlap technology and network records, no dedup or count of confirmed defects.

## 5. Priority and closure policy

Early PRIO-0 investigation seeds below reflect unresolved foundation/native/semantic prerequisites (not a claim that all are independent blockers, not a final sorted schedule). Source severity unchanged. Other Critical rows provisionally PRIO-1 before affected milestone; integration/qualification work PRIO-2 where no earlier dependency; High/Medium source rows triaged independently, promote if mandatory prerequisite. 8.9 and8.24 resolve actual readiness, due milestone and exact priority; unknown potential mandatory harm gets investigation first. Source stage references are historical, not authorization.

- Early candidate risk IDs: ARCH-PRR01, ARCH-PRR05, ARCH-PRR07, ARCH-PRR10, ARCH-PRR11, ARCH-RPR01, ARCH-RPR03, ARCH-MDR01, ARCH-MDR02, ARCH-MDR03, ARCH-MDR09, ARCH-ENGR05, ARCH-ENGR09, ARCH-ENGR12, ARCH-MATHR07, ARCH-ECSR03, ARCH-ECSR07, ARCH-PHYR01, ARCH-PHYR02, ARCH-PHYR03, ARCH-PHYR05, ARCH-PHYR06, ARCH-PHYR10, ARCH-PHYR14, ARCH-PHYR15, ARCH-GAMER01, ARCH-GAMER10, ARCH-GAMER11, ARCH-PCER04, ARCH-SYSR06, ARCH-SYSR12, ARCH-CHARR02, ARCH-BUILDR16, ARCH-STRUCTR02, ARCH-STRUCTR09, ARCH-STRUCTR10, ARCH-STRUCTR15, ARCH-STRUCTR17, ARCH-MACHR04, ARCH-MACHR05, ARCH-ENERR13, ARCH-DMGR04, ARCH-DMGR13, ARCH-STATER06, ARCH-STATER10, ARCH-STATER11, ARCH-STATER16, ARCH-HISTR16, ARCH-PROJR02, ARCH-PROJR03, ARCH-PROJR12.
- G6 actual boundaries/toolchain: 8.10/16, before dependent source integration.
- G5 physics and structural feasibility: 8.11, early actual fixture for native load, split/merge, mass and constraints, W1/W2 later8.15.
- G3/G4 exact semantic leaves, FIFO, safety, resource rules and trusted/scoped state: 8.13 before dependent work. Actual neutral/revoked proof required for recovery; otherwise stop/end safely, no hidden tick.
- Shared slice only after qualified appropriate evidence, G7 later8.20/22; Game remains source-neutral.
- All 406 individual candidate assertions PARTIAL; no PASS, fixture/version, exact applicable tiers, owner-defined numerical tolerances, actual environment, permission, WP ID and any unsupported capability still require closure. Where required prerequisite known absent (native qualification, exact schemas, safe recovery, actual source) dependent execution BLOCKED; otherwise NOT_RUN. Not a per-row empirical status count. No risk marked MITIGATED or ACCEPTED_RESIDUAL. All187 noncritical records retain family routes; exact individual refinement pending. No fully executable plan claimed.
- Expected oracle language in rows is a target, not a verified property. For actual unexpected partial mutation before coherent P11, fault and forbid coherent live read/step; do not infer rollback or reverse internal cost. For staged restore or import that has not mutated original, rejection keeps original unchanged. Postcommit delivery/retention/cleanup failure must not relabel actual committed result. Source-specific controlling decisions and 7.52 refinements remain normative.

## 6. Decision register

| ID | Topic | Decision |
| --- | --- | --- |
| ROAD-ACG01 | Source inventory | Preserve all 593 source records, qualified path/ID and line; severity mapping only for totals, no duplicate definition count. |
| ROAD-ACG02 | Critical mapping | 406 source Critical records each have an authored candidate /A01 fixture/action and observable oracle. All PARTIAL until executable parameters, owner and scope are fixed. |
| ROAD-ACG03 | Noncritical mapping | 185 High and2 Medium remain open with source-family concrete route; effective blockers promoted in8.9 without changing original severity. |
| ROAD-ACG04 | Early feasibility | Prioritize actual dependency/SDK, topology, control/energy, checkpoint and projection unknowns before dependent work; seed list not exclusive. |
| ROAD-ACG05 | Physical evidence | Analytic reference plus actual native integration and predeclared tolerances; do not fabricate force/feedback or claim universal determinism. |
| ROAD-ACG06 | Commit and failure semantics | Actual coherent P11 only. Failed staged candidate leaves original unchanged when atomic staging contract applies. Unexpected precommit partial mutation faults and forbids coherent read/advance; no blanket rollback or guarantee of undoing internal debit. |
| ROAD-ACG07 | Resource ownership | Exact owner/generation/handle and actual release evidence, not logical close or unknown zero; retained copies independent. |
| ROAD-ACG08 | Source neutrality and scope | Game and Engine remain network-agnostic; source identity and authority outside Game; no hidden facts, invented Limited state, replay or unsafe recovery. |
| ROAD-ACG09 | Gate trace | Preserve source gate separately from current roadmap route and permission. G1–G10 retain existing meanings; tiers/fixtures scoped by applicable assertion. |
| ROAD-ACG10 | Handoff | Map actual WPs and exact fixtures in8.9/10–23/24/27/29; all risks open and no practical evidence. |

## 7. Static verification and remaining gaps

- 27 consecutive source sections: PASS (source/planning only)
- 593 source risk definitions: PASS (source/planning only)
- Unique local risk IDs in slice: PASS (source/planning only)
- 406 Critical,185 High,2 Medium: PASS (source/planning only)
- 406 individually authored candidate assertions: PASS (source/planning only)
- 187 other definitions retained with family route: PASS (source/planning only)
- Per-source review totals independently matched: PASS (source/planning only)
- Source table columns match source layouts: PASS (source/planning only)
- Relative links resolve: PASS (source/planning only)
- No empirical assertion marked PASS: PASS (source/planning only)
- 51 early investigation seeds resolve: PASS (source/planning only)

Source row content copied from actual files in three bounded batches; per-doc counts match historical review. No compile/lint, native execution, network test, benchmark, source or dependency changes. No claim of actual independent architecture compliance. The critical mapping identifies a specific action and oracle per ID, with source-family owner/step/gate/evidence route. It is not fully individualized executable fixtures, quantitative tolerances or final WP binding; 8.9/10–23/24/27/29 must close those gaps. Initial audit found table header mismatch in sections6.11–27; corrected headers to original four-column register plus locator and assertion, no row altered. No test run. Subsequent step8.6 handles remaining Stage6 risks including final review. No source code or infrastructure change.

## 8. New planning risks

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| ROAD-ACGR01 | Source layout drift misaligns gate or assertion column | Critical | Keep 6.1–10 seven-column and6.11–27 six-column output; verify per-source counts/shape | 8.6/30 |
| ROAD-ACGR02 | Critical row mapped to generic family rather than distinct oracle | Critical | One /A01 per source ID plus fixture/action and observable result | 8.6–8.9/27 |
| ROAD-ACGR03 | Native feasibility assumed from analytic model | Critical | Actual native fixture and declared tolerance before qualification | 8.11/15 |
| ROAD-ACGR04 | State fault interpreted as automatic rollback | Critical | Distinguish staged rejection from partial precommit fault; no unsafe live read/step | 8.13/16 |
| ROAD-ACGR05 | Queued safety action treated as actual neutral state | Critical | Actual proof or fail-closed end; preserve accepted FIFO | 8.13/20/22 |
| ROAD-ACGR06 | Structural load unknown treated as actual force | Critical | Explicit unavailable and reviewed approximation with native reference | 8.11/19 |
| ROAD-ACGR07 | Owner/custody proof omitted from cleanup | Critical | Actual acquired resource accounting and release, quarantine where applicable | 8.16/27 |
| ROAD-ACGR08 | Projection hides required scope or leaks private data | Critical | Exact authorized projection and default deny unresolved leaves | 8.13/20 |
| ROAD-ACGR09 | Mandatory gameplay feature cut after failed experiment | Critical | Explicit alternative review and blocked dependent scope | 8.9/24/29 |
| ROAD-ACGR10 | Source severity lowered by schedule | Critical | Independent source severity and planning priority, dependency-driven promotion | 8.9 |
| ROAD-ACGR11 | Candidate evidence tier treated as exact final requirement | High | Refine per assertion and explicit conjunctive evidence tiers | 8.11–23/27 |
| ROAD-ACGR12 | Noncritical family route never refined | High | Individual closure before affected gate, audit exact gaps | 8.9/29/30 |
| ROAD-ACGR13 | Multiple overlapping risks counted as distinct defects | High | Retain records and link shared cause without deduplication | 8.9/30 |
| ROAD-ACGR14 | Large planning file interpreted as code completion | High | Separate document and empirical status, diff verified | 8.30 |
| ROAD-ACGR15 | Provisional owner/outcome not resolved to actual work package | High | Stable package keys and graph closure later | 8.24/29 |

All open. Next **8.6 — Architecture Risk Backlog: Client & Integration (6.28–6.42)**.
