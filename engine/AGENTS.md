# Engine — agent instructions

Scope: engine/ and Engine-owned docs, tests, skills and contracts; root [AGENTS.md](../AGENTS.md) applies. Read affected Game/Client owner instructions for consumer changes. Owner-local paths below are relative to engine/; documentation and cross-owner paths are relative to repository root when named in prose.

## Route the task

- [Engine index](../docs/engine/index.md) and [technical boundary](../docs/engine/sections/engine-flow.md).
- [Math](../docs/engine/sections/mathematics.md), [ECS](../docs/engine/sections/ecs.md), [Physics](../docs/engine/sections/physics.md), [Time](../docs/engine/sections/time.md).
- [Engine verification](../docs/engine/sections/verification.md), [shared contracts](../docs/project/architecture/sections/contracts-and-ownership.md).
- Skill: [engine-architecture](../.ai-core/engine/skills/engine-architecture/SKILL.md) for technical Engine tasks. Canonical file created in F08.7; direct canonical read when discovery unavailable/stale, owner docs remain required. Do not claim provider loading.

## Non-negotiable boundary

Engine is headless, technical and source independent. No Game, Match, Client, DOM, Node, network, renderer, UI, storage or wall-clock scheduling dependency in production (including types and transitive closure). Math, ECS and Time have no sibling dependency; Physics may use only Math public entry. Game composes Engine through exact @engine public entry; never raw native SDK, deep alias or owner internal traversal. No gameplay, character, catalogue, resource, participant or machine rules. Blind methodology is reference only, not license for Three.js, native bridges or separate packages.

Inspect actual paths and installed dependency versions: M00 has only Engine compiler/test contexts; runtime roots and gl-matrix/bitECS/Rapier are projected, selected/conditional per owner docs. No speculative classes, universal Engine instance, registry, scheduler, wrapper for every SDK call or extra dependency. Explicit named public exports, semantic neutral operations, finite SI and RH Y-up/XYZW frames, candidate precision/tolerances verified. Private SDK conversion and types. One world owns mutable state/resources; independent worlds, stale/foreign ref guards and explicit acquisition/partial cleanup/release, no raw handle persistence. Borrow/out contracts and retention explicit. ECS membership is not semantic identity. Physics one explicit substep; Game owns phase/tick, external Match owns elapsed accumulator. Native snapshot is one technical component, not full Game continuation.

## Execute and verify

Use exact owner source and current contract, review public consumers before changes. Distinguish invalid expected operation from integrity fault. Actual SDK APIs, WASM init/disposal, coordinate/precision/alias, membership/reuse/isolation, shape/query/contact, mass and work, merge/split and snapshot association/continuation require actual evidence where relevant; mock only bounded logic/fault orchestration. Use analytical independent oracle and owner-defined tolerances; no cross-platform bitwise guarantee. No risk closure by docs.

Root commands only: `npm run typecheck:engine`, `npm run typecheck:tests`, `npm run architecture:check`, `npm run architecture:check:actual`, `npm run test`, `npm run check` as applicable and exact planned gate. Actual Engine production typecheck NOT_RUN and strict graph BLOCKED at M00, not a new run. Record exact candidate/lock/native artifact/runtime/config, oracle, actual exits and cleanup. Cross-owner tests public only. No package/config change without authorized scope.

Sources: [ARCH-DOC09](../docs/stages/06-architecture/40-documentation-and-ai-architecture.md), [ARCH-ENG](../docs/stages/06-architecture/05-engine-core.md), [PH/PHY qualification](../docs/stages/08-roadmap/11-physics-and-structural-feasibility-plan.md).
