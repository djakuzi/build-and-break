# Game documentation

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Game. Source-independent semantic simulation; Game composes independent Engine resources and publishes coherent scoped domain facts. No transport/device/UI/renderer/Node/storage dependency. Game runtime was not present at baseline 364fd3976c463f41f5ff72920c8ec3d4427816ba.

- [Game flow, public capabilities and P0–P11](sections/game-flow.md)
- [Gameplay, character and interaction](sections/gameplay.md)
- [World, definitions and catalog](sections/world-and-definitions.md)
- [Participants, commands and events](sections/participants-and-commands.md)
- [Construction and structural graph](sections/construction.md)
- [PH05 bounded structural graph qualification](../project/workflow/sections/ph05-final-acceptance.md)
- [PH08 bounded structural load qualification](../project/workflow/sections/ph08-final-acceptance.md)
- [Machines, actuation and energy](sections/machines-and-energy.md)
- [Signals and automation](sections/signals-and-automation.md)
- [Damage, combat and anomalies](sections/damage-and-anomalies.md)
- [Environment, modes and resources](sections/modes-and-resources.md)
- [Blueprints](sections/blueprints.md)
- [Full state and history](sections/state-and-history.md)
- [Participant state and projections](sections/participant-state.md)
- [Verification and open gates](sections/verification.md)

F09 now provides a narrow actual async factory, fixed-roster empty-world state, lifecycle, fixed tick and bounded immutable fixture history; see [F09 actual evidence](../project/workflow/sections/f09-headless-evidence.md). PH05 and PH08 additionally qualify owner-local projected graph/registry and bounded approximate structural load evaluation; no live World binding or general native load attribution is established. No full gameplay, live entity/ECS/Physics, Full/Limited maintenance or projection capability is claimed. The 13 topics consolidate 18 source sections 6.10–6.27. Retain exact historical decision IDs, owner risk rows, candidate API names, numerical parameters and unresolved choices. Explicit 6.42 corrections for health/condition owner, scoped read/apply and P5b are reflected; Stage7 Match transport policy stays external. No new normative IDs or unreviewed supersession. [Game AGENTS](../../game/AGENTS.md) is created in F08.6; [game-architecture](../../.ai-core/game/skills/game-architecture/SKILL.md) and [game-design](../../.ai-core/game/skills/game-design/SKILL.md) are created in F08.7. Project-wide authority: [Project architecture](../project/architecture/index.md); technical owner: [Engine](../engine/index.md).

## Source trace

- [2.17 GD-MVP01–18, candidate catalog and scope](../stages/02-game-design/17-mvp.md)
- [2.19 GDD review](../stages/02-game-design/19-gdd-review.md)
- [6.42 explicit refinements](../stages/06-architecture/42-architecture-review.md)
- [7.52 network boundary and explicit refinements](../stages/07-networking/52-networking-architecture-review.md)
- [8.16 Game Foundation](../stages/08-roadmap/16-game-foundation-and-headless-slice.md)
- [F08 plan](../project/workflow/sections/f08-implementation-plan.md)
