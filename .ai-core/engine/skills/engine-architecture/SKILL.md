---
name: engine-architecture
description: 'Use for headless Engine math, ECS, physics, time, technical public contracts or native qualification; not gameplay, browser orchestration, renderer or UI.'
---

# engine-architecture

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to engine/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Design, implement or review a bounded technical Engine task. Select exact Math/ECS/Physics/Time owner and actual supported SDK seam; do not assume a projected API exists. Engine is not a game coordinator.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../engine/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [Engine owner index](../../../../docs/engine/index.md)
- [Public boundary](../../../../docs/engine/sections/engine-flow.md)
- [Math frames/units](../../../../docs/engine/sections/mathematics.md)
- [ECS membership](../../../../docs/engine/sections/ecs.md)
- [Physics and native lifetime](../../../../docs/engine/sections/physics.md)
- [Time](../../../../docs/engine/sections/time.md)
- [Actual evidence and gates](../../../../docs/engine/sections/verification.md)
- [PH/PHY actual qualification](../../../../docs/stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)

## Workflow

1. Identify authorized WP, exact paths, Engine module, affected Game consumers, prerequisite evidence and independent positive/negative oracle; read owner AGENTS and relevant source decisions.
2. Inspect actual package lock, compiler contexts, public entry and installed SDK declarations/API. Check proposed dependency and type/runtime closure; absent source/SDK is a blocker for native claims.
3. Specify neutral value/handle contract, units/frame/precision, ownership, ready/fault/disposed lifecycle, borrow/copy and failure semantics. Prefer narrow technical operation over speculative façade.
4. Implement or review only selected leaf; validate inputs and world identity before mutation, stage resource acquisition and reverse cleanup; keep native adapter private and public types structural.
5. Verify owner-local analytic/property/actual native scenarios and public Game consumer; record unsupported capability and source-specific gate, not a mock PASS.

## Invariants

- Math, ECS and Time independent; Physics imports only Math public entry. No Game/Client/browser/Node/renderer/network/storage or ambient time in production.
- Exact @engine public API, no raw SDK exports, no globally mutable worlds/scratch or self-barrel cycles; stale/foreign refs invalid, cleanup partial acquisition.
- Game owns semantics and logical phases; Physics one explicit substep, Match elapsed debt external. Native snapshot is not Full Game continuation.
- Actual gl-matrix/bitECS/Rapier feasibility and limits remain separate from selected/conditional design; do not install or switch SDK outside authorized scope.

## Verification and handoff

Use root `npm run typecheck:engine`, `npm run typecheck:tests`, `npm run architecture:check`, `npm run architecture:check:actual`, `npm run test`, `npm run check` as applicable. Strict actual graph and production Engine status require actual roots; inherited Foundation evidence is not current native evidence. Check finite/degenerate/alias, independent worlds, stale token/reuse, ownership/disposal, analytic frames/mass/momentum/work and restore continuation at the selected PH assertion. Record actual candidate, lock/native artifact, runtime/config, oracle/tolerance, exits, failure and remaining risks.

## Related skills

- [game-architecture](../../../game/skills/game-architecture/SKILL.md) — Game consumes technical contracts; semantic composition stays in Game.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
