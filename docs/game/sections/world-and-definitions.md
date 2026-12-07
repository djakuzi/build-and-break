# World, identities, definitions and catalog

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Game World and Definitions (ARCH-WORLD01–22, ARCH-DEF01–22).

## World and semantic identity

World coordinates entity registry/composition, spatial state and technical associations, not all Game facts. Candidate positive safe integer tEntityId (0 invalid), monotonically allocated per logical timeline, no recycling after delete; persist next allocator/exhaustion, gaps allowed. Separate semantic kind, definition/config, mutable owner state, technical ECS ref, body/collider/joint refs and storage slot. Runtime incarnation guard renews on restore/replacement/disposal; numeric ID alone not live capability.

Private registry stable ID↔ECS token/kind/metadata; no duplicate canonical kind/definition field. World owns spatial/mapping policy, domain modules own registered component semantics and writes; ECS membership/storage technical. Binding none / semantic pose / body+local offset; body-bound world pose derived from solver. Many parts→one rigid body, entity→zero/multiple colliders with stable local role keys, other cardinalities only explicit supported role. Construction graph determines grouping; World does not infer from proximity. Definitions, participant, graphs, history/resources separate owners.

Owner factories validate definition/config/permissions/resources and prepare technical plan; allocate ID/token, stage resources, registry/data/mapping and relations before publish. Expected reject unchanged, partial integrity fault stops. Remove explicitly cleans dependencies and invalidates refs; disable/detach != destroy, stable surviving IDs. Lookup by checked kind/incarnation; queries map actual technical hits with missing mapping explicit. Full snapshot stores semantic identities/local associations/allocator, no raw refs. Limited does not guess unseen IDs or full allocator.

## Immutable definition contracts

Typed authored TypeScript data, explicit imports; stable namespaced ASCII definition/material/catalog IDs with revision and bounded syntax. Definition describes exact kind, geometry/material slots, mass policy, mount frames/interface/capacity, capability descriptor/port keys, typed parameter schema/defaults and presets. Catalog offer/recipe references definition revision, not runtime type or behavior. Owner validates semantic capabilities and config; immutable catalog shared only when truly immutable, no dynamic code or asset URL. Exact catalog manifest/version distinct from Blueprint/checkpoint versions.

Geometry fixed, enumerated or bounded parametric family via trusted pure resolver; derive effective dimensions, local frames and nominal shape/mass with non-overlapping volume contributions and equipment/content once. Mounts are local attachment semantics; energy/signal/other ports stable local keys, direction/quantity/range/compatibility. Resolve exact definition→defaults/validation→materials/geometry/mounts/ports/capability parameters→nominal mass/technical shape plan; internal plan not public. Cross-reference, revision, default/preset and bounds validation before use. @game approved pure/read projections only; no registry mutation or Engine type leakage.

## Candidate MVP catalog (GD-MVP06 §21)

| Category | Count | Candidate positions |
| --- | ---: | --- |
| Structural | 5 | Block, Beam, Panel, Wedge, Platform |
| Mechanical | 4 | Rigid connection, Hinge, Spring, Sliding guide |
| Mobility & Actuation | 4 | Wheel, Motor, Steering drive, Linear drive |
| Energy | 3 | Battery, Power source, Energy cable |
| Control & Logic | 4 | Controller, Switch, Signal cable, Distance sensor |
| Interaction & Combat | 3 | Control seat, Game attack device, Protective panel |
| Anomalous | 1 | Gravity field generator |

24 candidates, not 24 implemented entities or mandatory physical representations (connections/cables may be graph edges). Exact definitions, balance, geometry and physical settings remain unqualified. No arbitrary user code or dependency loading from content. Bound counts, numeric/shape/config complexity and diagnostics before expensive work. Verify identity isolation/restore, mapping/cardinality, config/revision mismatch, unsupported capability, invalid references, independent registry and mass/shape invariants.

## Source trace

- [6.11 ARCH-WORLD01–22](../../stages/06-architecture/11-game-world-and-entities.md)
- [6.12 ARCH-DEF01–22](../../stages/06-architecture/12-game-definitions-and-catalog.md)
- [2.17 GD-MVP01–18, candidate catalog and scope](../../stages/02-game-design/17-mvp.md)
- [2.5 Components and materials](../../stages/02-game-design/05-components-and-materials.md)
- [8.13 exact leaf qualification](../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md)
- [Engine ECS technical boundary](../../engine/sections/ecs.md)
- [Snapshot associations](state-and-history.md)
