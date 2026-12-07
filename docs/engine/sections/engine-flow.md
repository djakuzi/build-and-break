# Engine flow and public boundary

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession; named APIs and files below are design candidates unless identified as actual. Runtime not implemented or qualified.

**Owner:** Engine / technical architecture (ARCH-ENG01–18).

## Scope and dependencies (ARCH-ENG01–10)

Engine provides independent headless technical modules for Game and standalone technical tests. No gameplay rules, semantic participant/part IDs, catalogue, machines, energy, damage, world history, rendering, UI, input, storage, network roles, browser/Node globals or wall-clock scheduling.

| Technical module | Sibling imports | Responsibility |
| --- | --- | --- |
| Math | None | Neutral geometry, SI values, transforms and numeric helpers |
| ECS | None | World-local composition, membership, storage and query |
| Physics | Math public index only | Native dynamics, constraints, contacts, queries and technical capture |
| Time | None | Pure fixed-step and tick/substep arithmetic |

Projected engine/src/{math,ecs,physics,time}/ and root engine/src/index.ts, not existing runtime paths. Root @engine exact entry explicitly exports named technical types/operations; no @engine/* or raw SDK exports. Submodule indexes define public surfaces, implementations import owned leaves, never their own aggregate/root barrel. No world allocation, loop or project-controlled auto-init on import; upstream evaluation requires proof. Do not invent a global Engine instance, registry, scheduler or façade around every SDK method.

Math is pure where possible, ECS and Physics independent worlds, Time pure arithmetic. ARCH-ENG10's possible accumulator placement is resolved by ARCH-TIME09: external Match runner owns elapsed debt; Engine does not schedule.

## Composition and ownership (ARCH-ENG11–15,18)

Game validates configuration, acquires required technical instances (explicit physics runtime readiness where needed), establishes mappings/stores, then becomes ready. Math/ECS/Time do not require physics readiness. Game coordinates synchronous domain phases, calls technical operations with neutral inputs, captures technical observations and publishes coherent domain results. Engine never runs Game systems or chooses semantic mutation. Client receives Game public read data, not native handles or direct Engine API.

Each stateful world owns its mutable maps, stores, scratch, events and native resources. Shared immutable descriptors or verified execution-context runtime initialization may be reused, never mutable worlds. Technical refs are world-scoped and invalidated by removal/restore/disposal. Specify units, frame, lifetime, borrow/write rules, readiness, failure and ownership. Invalid refs/ranges or phases reject; an unexpected integrity fault stops unsafe use, not fake success. No arbitrary callbacks in protected mutation.

Game owns full checkpoint and history; technical capture is only a component. Restore a compatible candidate with fresh refs and validated associations; no assumed handle preservation. Dispose acquired resources in verified dependency order, including partial-init failures; repeated release must not double-free. Report faults and cleanup failures.

## Implementation and qualification (ARCH-ENG16–17)

Use independent retained results or explicit scoped borrow/out contracts. Measure allocations, precision and native costs before optimizing; do not silently alter solver quality/dt. Candidate W1–W3 workloads are not entity caps. No bitwise cross-platform guarantee. Verify actual private library boundaries, declarations/runtime graph, independent worlds, lifecycle and native behavior at F09/PH packages; see [verification](verification.md).

Actual M00 Engine has only compiler/test contexts; no production API or SDK dependency. Stage10 adds documents only.

## Source trace

- [6.5 ARCH-ENG01–18](../../stages/06-architecture/05-engine-core.md)
- [6.9 ARCH-TIME09 accumulator resolution](../../stages/06-architecture/09-time-and-simulation-infrastructure.md)
- [6.3 dependency rules](../../stages/06-architecture/03-module-and-dependency-architecture.md)
- [Project cross-owner graph](../../project/architecture/sections/module-boundaries.md)
- [Shared ownership and lifetime](../../project/architecture/sections/contracts-and-ownership.md)
- [6.42 reconciliation](../../stages/06-architecture/42-architecture-review.md)
- [M00 actual scope](../../project/foundation/11-foundation-verification.md)
