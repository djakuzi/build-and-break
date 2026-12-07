# Game — agent instructions

Scope: game/ and Game-owned docs, tests, skills and semantic contracts. Root [AGENTS.md](../AGENTS.md) applies; read [Engine instructions](../engine/AGENTS.md) and [Client instructions](../apps/client/AGENTS.md) when their contracts/consumers are affected. Owner-local paths relative to game/; documentation and cross-owner paths relative to repository root when named in prose.

## Route the task

- [Game index](../docs/game/index.md), [Game flow/P0–P11](../docs/game/sections/game-flow.md), [world/definitions](../docs/game/sections/world-and-definitions.md), [participants/commands/events](../docs/game/sections/participants-and-commands.md).
- [Gameplay](../docs/game/sections/gameplay.md), [MVP/GDD](../docs/stages/02-game-design/17-mvp.md), [GDD review](../docs/stages/02-game-design/19-gdd-review.md); select owner topic from index before changing mechanics.
- [Full state/history](../docs/game/sections/state-and-history.md), [Participant State](../docs/game/sections/participant-state.md), [Blueprint](../docs/game/sections/blueprints.md), [verification](../docs/game/sections/verification.md).
- Skills: [game-architecture](../.ai-core/game/skills/game-architecture/SKILL.md) for semantic architecture, contracts, lifecycle and state; [game-design](../.ai-core/game/skills/game-design/SKILL.md) for mechanics/balance/GDD. Canonical files created in F08.7; direct canonical read if discovery unavailable/stale. Neither skill changes approved mechanics or scope.

## Non-negotiable boundary

Game owns source-independent multi-participant semantic rules, independent instances, command admission/execution, logical time, owner state, coherent events and scoped projections. No Host/Player/network roles, transport, DOM, Node, device/input, UI, renderer, storage, wall-clock scheduler or Match dependency in production (including types). Exact @engine public API only, no raw SDK or technical ref in public @game. No import-time worlds, global mutable state or owner rule duplication. Client/Match supplies ordinary semantic intent; same rules in Solo and Shared. Do not derive authority from external source, UI visibility, ownership alone or a DTO.

Preserve distinct identity/incarnation/binding revisions, stable semantic IDs, bounded copied FIFO and reserved release capacity without reordering. Admission is not execution; execution revalidates current rule facts. Scope-safe correlation, no global IDs in scoped outcome. Held state separate from discrete exactly-once operation. No hidden neutral step or external lease logic in Game. Canonical phases P0–P11 including P5b; only P11 commits tick, postcommit failure not failed tick. Damage owns canonical health/condition; Character locomotion/derived impairment. Construction owns semantic physical graph, functional graphs independent. Energy grant/settlement and actual work bounded, signal outputs registered across ticks. Refer exact owner sources, not shortcuts.

Full read DTO, trusted Full Snapshot, Participant State and Blueprint are distinct; no generic setter or persistence of raw handles. Full restore independent compatible candidate with verified associations, renewed incarnation and scoped delivery. Limited baseline read/apply complete authorized state only, submit/step unsupportedScope until actual closure; absent fact not destruction or zero. No hidden world leakage, no prediction as canonical state. Owner permissions and phase failures checked at runtime. Expected rejection leaves coherent state unchanged; integrity fault stops unsafe use, no universal rollback.

## Execute and verify

At M00 Game compiler/test contexts only; do not scaffold projected APIs outside authorized WP. Preserve 18 GD-MVP decisions, 22 included features, 24 catalog candidates and deferred/excluded scope; candidate balance not final. Use exact owner GDD and architecture before design or implementation; document source/decision and impact for material change under root policy.

Root commands: `npm run typecheck:game`, `npm run typecheck:tests`, `npm run architecture:check`, `npm run architecture:check:actual`, `npm run test`, `npm run check` as applicable. Actual Game production typecheck NOT_RUN and strict actual graph BLOCKED at M00. Verify real headless isolation, FIFO/context/revocation, deterministic logical ordering without promising bitwise cross-platform behavior, owner graphs/energy/load, genuine native checkpoint continuation, scoped omission and Limited failure/replacement. Use independent expected oracle, exact fixture/seed/config, actual exits and owner risk/gate trace; fakes are not solver proof. No risk closure from design.

Sources: [ARCH-DOC10](../docs/stages/06-architecture/40-documentation-and-ai-architecture.md), [6.42 corrections](../docs/stages/06-architecture/42-architecture-review.md), [7.52 external networking](../docs/stages/07-networking/52-networking-architecture-review.md), [HF/Q10](../docs/stages/08-roadmap/16-game-foundation-and-headless-slice.md).
