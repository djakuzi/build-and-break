# Rivet Paradox — Architecture Risk Backlog: Core & Game

## 8.5 — Core & Game (6.1–6.27)

**Date:** 2026-12-07  
**Pinned source revision:** djakuzi/build-and-break 1ef296dcf6993b989eb8f183cacaebb0375bef42.  
**Status:** planning inventory in progress; no implementation, qualification or risk closure.  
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
