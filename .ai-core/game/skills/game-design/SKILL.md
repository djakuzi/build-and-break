---
name: game-design
description: 'Use for Rivet Paradox mechanics, balance, component catalog, modes or GDD review; not unauthorized MVP changes, UI design, network policy or solver implementation.'
---

# game-design

**Status:** Available as a canonical repository instruction in F08.7; not an installed provider capability. Designed behavior and experimental candidates are not implementation or qualification evidence. Use only within the authorized task; read root and every affected owner AGENTS. No automatic discovery assumption: direct read of this file is the fallback.

**Paths:** Owner-local code paths are relative to game/; documentation and cross-owner paths named in prose are repository-root-relative. Markdown links are relative to this file.

## Purpose and scope

Translate the approved GDD into bounded mechanic decisions, candidate parameter models and independently testable gameplay scenarios. Preserve Build–Test–Use–Break–Improve; do not convert hypotheses into approved or qualified mechanics.

## Read before work

- [Root AGENTS](../../../../AGENTS.md)
- [Owner AGENTS](../../../../game/AGENTS.md)
- [Canonical skill policy](../../../../docs/project/agents/rules/skillRule.md)
- [GD-MVP scope and criteria](../../../../docs/stages/02-game-design/17-mvp.md)
- [GDD review](../../../../docs/stages/02-game-design/19-gdd-review.md)
- [Gameplay and interaction](../../../../docs/game/sections/gameplay.md)
- [Catalog and identity](../../../../docs/game/sections/world-and-definitions.md)
- [Construction](../../../../docs/game/sections/construction.md)
- [Machines and energy](../../../../docs/game/sections/machines-and-energy.md)
- [Automation](../../../../docs/game/sections/signals-and-automation.md)
- [Damage and anomalies](../../../../docs/game/sections/damage-and-anomalies.md)
- [Modes and budget](../../../../docs/game/sections/modes-and-resources.md)
- [Blueprint semantics](../../../../docs/game/sections/blueprints.md)
- [Actual prototype gate](../../../../docs/stages/08-roadmap/12-gameplay-prototype-plan.md)

## Workflow

1. Identify scenario, player goal, source GDD decision and affected owner; read exact relevant GDD chapter and architectural constraints.
2. Classify request as clarification, ordinary bounded implementation or material mechanic/scope change; apply change control. Compare alternatives and side effects without silently promoting candidate balance.
3. Specify semantic inputs, preconditions, state transitions, resource/energy costs, timing in logical ticks, outcomes and failure; describe independent oracle and normal player control.
4. Check construction/physics, energy/automation, damage, budget and mode interactions; preserve same mechanics Solo/Shared and scope-safe reads. Route architecture and technical feasibility to their owners.
5. Record proposed/approved/superseded design separately from implementation/evidence; cite actual source IDs and open questions, plan real playtest rather than declare success from prose.

## Invariants

- Preserve GD-MVP01–18, 22 included features, 24 catalog candidates and 14 acceptance criteria; deferred/excluded features not silently promoted.
- No mandatory backend, registration, paid infrastructure or grind. No new transport authority or client rule simulation.
- Balance values and specific configurations remain candidates unless explicitly approved and measured. Do not equate motor target with work, preview with valid placement, or disconnection with defeat.
- Game rules belong to semantic owner, presentation not authority. No hidden exact physical or deterministic guarantees.

## Verification and handoff

For design review use exact GDD/architecture source trace, scope, contradiction and owner review; runtime not claimed. For authorized code follow Game verification and `npm run check` plus actual owner scenario. Use actual normal-control prototype and independent rule/cost/energy/physical oracle; document measured result, limitations, unqualified balance and blocked criteria.

## Related skills

- [game-architecture](../game-architecture/SKILL.md) — Realize approved mechanic in semantic owner contracts.
- [ui-ux-design](../../../client/skills/ui-ux-design/SKILL.md) — Present scenario without changing rules.

Source authority: [ARCH-DOC12–16,17–20](../../../../docs/stages/06-architecture/40-documentation-and-ai-architecture.md). Skills apply owner rules, never replace them or authorize new scope.
