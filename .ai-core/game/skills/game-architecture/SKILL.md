---
name: game-architecture
description: 'Use for Game semantic API, owner contracts, systems, identity, commands, full state/history and scoped projection; not new mechanics, native solver internals, wire protocol or UI.'
---

# game-architecture

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to game/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Apply source-independent simulation architecture and exact owner contracts, including cross-owner consumers. For a mechanics change also use game-design; neither skill approves scope expansion.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../game/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [Game index](../../../../docs/game/index.md)
- [Public boundary and P0–P11](../../../../docs/game/sections/game-flow.md)
- [Admission and committed events](../../../../docs/game/sections/participants-and-commands.md)
- [Identity and definitions](../../../../docs/game/sections/world-and-definitions.md)
- [Full continuation](../../../../docs/game/sections/state-and-history.md)
- [Scoped read/apply](../../../../docs/game/sections/participant-state.md)
- [Verification](../../../../docs/game/sections/verification.md)
- [Explicit refinements](../../../../docs/stages/06-architecture/42-architecture-review.md)
- [HF actual gate](../../../../docs/stages/08-roadmap/16-game-foundation-and-headless-slice.md)

## Workflow

1. Resolve semantic owner, exact approved decision, actual public consumer, stage/WP and allowed paths; select specific owner topic from Game index.
2. Inspect actual @game and @engine exports, type/runtime closure and existing tests; if absent identify planned leaf versus actual capability.
3. Design typed bounded contracts with identity/incarnation/binding revision, independent state, ownership and preconditions; specify expected reject versus integrity fault, phase and publication.
4. Map changes to P0–P11 including P5b, FIFO revalidation and P11 commit; identify continuation and scoped read/event impacts, no transport metadata.
5. Implement or review minimal owner change, check actual normal/negative cases, consumer contract and no hidden fields or native alias.

## Invariants

- No Host/Player/network roles, UI, devices, DOM, Node, storage, renderer or wall time. Exact @engine public entry only; raw technical handles never escape @game.
- Admission distinct from committed result, scoped correlation not global ID; held/discrete separate, accepted work not silently cancelled. Damage owns health/condition.
- Full read, trusted Full Snapshot, Participant State and Blueprint distinct. Limited read/apply only baseline, submit/step unsupportedScope until actual closure.
- No hidden release tick, generic setter, invented gameplay policy or universal rollback. Explicit scope and fault handling; no cross-platform bitwise guarantee.

## Verification and handoff

Root `npm run typecheck:game`, `npm run typecheck:tests`, `npm run architecture:check`, `npm run architecture:check:actual`, `npm run test`, `npm run check` as applicable. Verify independent instances, phase and FIFO conflict, wrong context, owner state integrity, scoped omission and genuine continuation with actual solver when required; report exact fixture, oracle, exit and owner risk/gate. Absent actual roots are not a successful runtime test.

## Related skills

- [game-design](../game-design/SKILL.md) — Mechanics intent and balance source.
- [engine-architecture](../../../engine/skills/engine-architecture/SKILL.md) — Technical solver/ECS contract.
- [match-architecture](../../../client/skills/match-architecture/SKILL.md) — External session/intent consumer.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
