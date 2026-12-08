# Engine documentation

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession; named APIs and files below are design candidates unless identified as actual. F09 adds and qualifies the narrow actual Time entry; PH01 qualifies the bounded native Physics profile; PH02 qualifies the separate bounded geometry profile; PH03 qualifies the separate bounded simulation profile; general Physics and Math/ECS remain planned.

**Owner:** Engine. Scope: headless Math, ECS, Physics and Time. Game is the semantic composition owner. Client consumes Game, not direct Engine or raw solver/ECS state.

- [Engine flow and public boundary](sections/engine-flow.md)
- [Mathematics and geometry](sections/mathematics.md)
- [ECS world and membership](sections/ecs.md)
- [Physics world and solver boundary](sections/physics.md)
- [Time and fixed-step infrastructure](sections/time.md)
- [Verification and open gates](sections/verification.md)

Engine contained only compiler contexts at F08.2 revision 678d678c1893f26368f71244b45e1e0ca91234bd. Current actual Engine: explicit root and Time public entries, fixed step and checked next tick. See [F09 actual evidence](../project/workflow/sections/f09-headless-evidence.md). Actual Physics uses the exact pinned Rapier 0.21.0 private adapter and neutral public world capability in the PH01 profile. See [PH01 final acceptance](../project/workflow/sections/ph01-final-acceptance.md) for evidence and integration conditions. The six topics consolidate ARCH-ENG01–18, ARCH-MATH01–20, ARCH-ECS01–22, ARCH-PHY01–26 and ARCH-TIME01–21 (107 source decision IDs), without minting new normative IDs or superseding unresolved source decisions. See exact historical sections for detailed APIs, candidate file inventories, examples, risk rows and numerical thresholds. Project-wide authority remains in [Project architecture](../project/architecture/index.md) and [documentation rules](../project/workflow/rules/docsRule.md). [Engine AGENTS](../../engine/AGENTS.md) is created in F08.6; [engine-architecture skill](../../.ai-core/engine/skills/engine-architecture/SKILL.md) is created in F08.7.

## Source trace

- [6.5 Engine](../stages/06-architecture/05-engine-core.md)
- [6.6 Math](../stages/06-architecture/06-mathematics-and-geometry.md)
- [6.7 ECS](../stages/06-architecture/07-ecs-architecture.md)
- [6.8 Physics](../stages/06-architecture/08-physics-architecture.md)
- [6.9 Time](../stages/06-architecture/09-time-and-simulation-infrastructure.md)
- [6.42 reconciliation](../stages/06-architecture/42-architecture-review.md)

Actual PH02: [bounded geometry qualification](../project/workflow/sections/ph02-final-acceptance.md), separate ph02-geometry-v1 public factory, fixed primitive geometry, restricted dynamic mass/tensor and direct spatial queries. General motor/structural physics remains open; PH03 adds only a bounded stepping/contact capability.

Actual PH03: [bounded simulation qualification](../project/workflow/sections/ph03-final-acceptance.md), separate ph03-simulation-v1 public factory, one native step per call, explicit aggregate effects, copied contact observations and restricted filter/gravity fixtures. No production Game time scheduler, general physics or Q02 closure.
