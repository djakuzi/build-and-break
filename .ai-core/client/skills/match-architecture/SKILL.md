---
name: match-architecture
description: 'Use for Client Match session lifecycle, Solo runner, semantic intent, shared authority, protocol, state sync or recovery; not Game rules, raw SDK adapters or UI-only styling.'
---

# match-architecture

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to apps/client/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Coordinate external execution without taking semantic authority from Game. Apply Stage7 exact registry and explicit final corrections, not obsolete Blind assumptions.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../apps/client/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [Match owner](../../../../docs/apps/client/architecture/sections/match-flow.md)
- [Originating intent](../../../../docs/apps/client/architecture/sections/input-flow.md)
- [Game FIFO and neutral](../../../../docs/game/sections/participants-and-commands.md)
- [Limited capability](../../../../docs/game/sections/participant-state.md)
- [Integrated network flow](../../../../docs/stages/07-networking/48-complete-network-integration.md)
- [Exact registry](../../../../docs/stages/07-networking/49-complete-protocol-and-public-contracts.md)
- [Explicit supersession](../../../../docs/stages/07-networking/52-networking-architecture-review.md)
- [Network evidence](../../../../docs/stages/07-networking/51-network-testing-architecture.md)
- [Safety gate](../../../../docs/stages/08-roadmap/13-domain-contract-and-input-safety-plan.md)
- [Actual shared slice](../../../../docs/stages/08-roadmap/20-early-shared-vertical-slice.md)

## Workflow

1. Classify Solo versus Shared, session/run/participant/generation, actual public Game seam, approved provider/capability and authorized WP; read owner AGENTS and exact Stage7 decision.
2. Map narrow App read/intent, Core transport/scheduler and Presentation ports; specify ownership, ordered queues, actual observed origin, scope, registry variant and lifecycle predicates.
3. For Solo plan direct Game calls and transport factory trap; for Shared trace same encoded deferred local/remote path, startup/activation, exact sequence, admitted FIFO, P11 result and scoped projection.
4. Evaluate input cancellation/lease expiry, neutral proof, interruption and recovery, bounded custody and cleanup before implementation. Missing actual proof stops affected execution; use canonical corrections, not copied numeric rules.
5. Implement/review exact owner leaf, fail closed for unqualified schema/route and record actual evidence for command/receipt/apply/activation independently.

## Invariants

- Solo one Full direct; Shared one Full Host authority and both Limited players same encoded deferred path. No direct Engine or SDK, no mutable Full handle in App/Player.
- No hidden ticks, accepted FIFO cancellation/replay, remote time authority, generic RPC, client canonical prediction, extrapolation or lag rewind baseline.
- Actual safety/consumer readiness and activation gates before step; 603/604 only after actual active recovery per 7.52. Scope-safe complete Participant State, not Full checkpoint.
- No default provider or automatic fallback; exact limits in owner docs; no secrets or unredacted diagnostics, logical close not proof native release.

## Verification and handoff

Use actual root `npm run typecheck:client`, `npm run architecture:check`, `npm run test`, `npm run check`, `npm run test:e2e` as applicable. Use fake clock only for bounded runner arithmetic and actual browser/transport for native custody, independent Solo trap, two-computer Shared when required, exact gate/lease/schema/queue negative cases and P11 vs receipt evidence. Report unknown results honestly, actual route and scope, blockers; no local harness substitutes remote qualification.

## Related skills

- [platform-bridge](../platform-bridge/SKILL.md) — Core neutral browser/transport adapter.
- [game-architecture](../../../game/skills/game-architecture/SKILL.md) — Semantic admission, step and projection.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
