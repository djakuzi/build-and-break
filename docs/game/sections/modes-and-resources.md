# Environment, modes and resources

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Environment authored/world conditions; Modes rules/phases/objectives/results/spawn; modes/resources canonical resource ledger (ARCH-MODE01–25).

## Environment

Versioned immutable world definition, exact catalog references, authored geometry, zones, spawn anchors, initial objects/resource sources and base conditions. MVP one Testing Facility with floor, bounded build/test/combat space, obstacles/support, eligible spawn and field placement; geometry/dimensions not final. Separate physical containment, build permissions, simulation/query limits and out-of-bounds rule. Validate whole candidate geometry, not only origin. Environment owns base gravity/ambient and authored zone facts; Anomalies effective fields; Physics base settings. Composition acquires actual resources, cleans partial failures; mutable object/zone availability changes in safe phases, not renderer-driven.

## Rule composition and phase

Supported typed sandbox or battleArena with validated configuration; common mechanics, not network roles. Sandbox 1–2 participants candidate, continuous no required winner, configurable permitted catalog/edit/damage/test/recovery. Arena exactly two opposing sides baseline candidate, equal starting budget/default allowed catalog, preparation/build/test then combat/results. Exact phases/timing/ties and build during combat remain policy details; combat build default off candidate. Mode may restrict not bypass owner validation. Membership remains Participants; Game ready/paused distinct from mode phase and external session.

P1 applies due phase/timer/eligibility and spawn transitions; P2 revalidates permission, geometry, binding/resources; P9 objective checks coherent post-P8 facts, explicit scheduled next phase effective P1, terminal result committed P11 once. Spawn ordered stable anchors/clearance/role eligibility, optional owned seeded selection; character respawn new entity, same participant. Candidate elimination of opponent character, evaluate simultaneous defeat/time limit under authored rule, no winner inferred from missing scope or disconnection. Typed immutable terminal win/draw/completedWithoutWinner with completion tick and allowed facts; fault/abort distinct. No client wall-clock transition.

## Resource ledger

Tagged unlimitedConstruction or finiteConstructionBudget; future fungible materials optional. Versioned cost schedule from actual definition/config/mode, nonnegative safe integer units and explicit rounding/check overflow. Arena cumulative creation expenditure candidate; no automatic refund. P2 fresh aggregate plan, bounded reservation within protected operation, debit once on coherent success, rejected preview/admission/change leaves budget/custody unchanged. Distinguish acquire existing custody, create new debit, install/detach same item, remove/destroy explicit outcome, recycle explicit policy. No free material creation from restore/Blueprint; storage charge and operating resources have owners. No mandatory grind or progression tree.

Full continuation includes world/config, mutable zone/source facts, mode/phase/deadlines/pending transitions/objective/result/spawn and ledger. Scoped projections expose only permitted facts. Verify geometry/boundary/spawn, phase off-by-one, conflicts, simultaneous result, cost overflow and same-budget FIFO, independent instances and same mechanics across Solo/shared, no transport in Game.

## Source trace

- [6.23 ARCH-MODE01–25](../../stages/06-architecture/23-environment-modes-and-resources.md)
- [2.13 Environment](../../stages/02-game-design/13-environment.md)
- [2.14 Modes](../../stages/02-game-design/14-game-modes.md)
- [2.15 Resources](../../stages/02-game-design/15-resources-and-progression.md)
- [2.17 GD-MVP01–18, candidate catalog and scope](../../stages/02-game-design/17-mvp.md)
- [8.22 Arena scope](../../stages/08-roadmap/22-multiplayer-and-arena-completion.md)
- [Game execution](game-flow.md)
- [Construction operation](construction.md)
