# PH06 — Closed dynamic split and merge preparation

**Disposition: analytical preparation PASS, native qualification BLOCKED.** Stage11 / IT03 / M02 / Q03, baseline 86b15242199ac0449ed605e9e72b3d3aad590a19. Owners Game Structure and Engine Physics. Exact draft leaf: this document only, isolated branch. No source, dependency, public contract, CI or main changes. Root, Game and Engine AGENTS and relevant canonical owner skills read.

Sources: [8.11](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [8.29](../../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md), [ARCH-STRUCT11–14](../../../stages/06-architecture/17-structural-graph-and-assemblies.md), [Game Construction](../../../game/sections/construction.md), [Engine Physics](../../../engine/sections/physics.md), [PH05 bounded acceptance](ph05-final-acceptance.md), [PH08 bounded acceptance](ph08-final-acceptance.md). PH06 requires PH03, PH05 and Q02 actual evidence. PH04 remains open; this draft does not grant implementation readiness.

## Independent exact arithmetic check

Use canonical 8.11 S1/S2, two uniform cubes each mass 2kg and side 1m, identity rotation and world centers (-1,0,0), (1,0,0). No contact or external effects at transition. Each cube central diagonal inertia 1/3 kg m². Common COM is zero. Independently compute mass-weighted center, parallel-axis inertia, momentum and energy in exact normalized BigInt rationals; cross products use explicit components, no production imports or floating-point comparison. In the axis-aligned diagonal case only, divide each component of angular momentum by its nonzero inertia. No general matrix inversion claim.

| Observable | Exact result |
| --- | --- |
| Total mass / COM | 4 kg / (0,0,0) m |
| Combined diagonal tensor | (2/3,14/3,14/3) kg m² |
| S1 initial center velocity / angular velocity | (3,0,0) m/s / (0,0,2) rad/s |
| S1 separated velocities | (3,-2,0), (3,2,0) m/s |
| S1 total linear momentum | (12,0,0) kg m/s |
| S1 total angular momentum | (0,0,28/3) kg m²/s |
| S1 total kinetic energy | 82/3 J |
| S2 initial individual velocities | (0,1,0), (0,-1,0) m/s |
| S2 initial energy | 2 J |
| S2 total linear / angular momentum | (0,0,0) / (0,0,-4) |
| S2 merged angular velocity | (0,0,-6/7) rad/s |
| S2 merged kinetic energy / loss | 12/7 J / 2/7 J |

Actual conversation JavaScript arithmetic execution: 18/18 checks passed, comprising 14 canonical-value checks and 4 negative diagnostic controls. Explicit controls: omitting tangential split velocity gives angular momentum (0,0,4/3), energy 58/3 J instead of 28/3 and 82/3; reversing merged angular velocity violates angular momentum; proposed merged energy 3J exceeds initial 2J; direct face-mount gap is exactly 1m. The code used normalized numerator/denominator pairs, Euclidean gcd, rational add/multiply/divide, vector addition/scaling/dot/cross; expectations above were authored from canonical fixture, not obtained from subject. These are arithmetic observations, not repository tests, native measurements, or accepted solver evidence.

## Material geometry and public-contract predicates

Canonical S1/S2 centers are 2m apart while each cube is only 1m long. Inner face coordinates are -0.5m and +0.5m. This is valid for an ideal mass-distribution oracle; direct mating of existing axial face mounts is not established. Do not silently move cubes, add unaccounted bridge mass, or bypass geometry permission. A compatible noncontact connection definition or separately reviewed geometry fixture is needed before a live construction experiment. Preserve the canonical oracle even if a distinct realizable fixture is later required.

[Current neutral physics contract](../../../../engine/src/physics/world/world.types.ts): geometry world provides collider poses and mass tensor reads but no simulation step/velocity state; simulation world provides linear/angular state and stepping, but body descriptor has no initial angular velocity or arbitrary orientation, no full inertia read and no body removal; passive joint profile provides orientation and initial angular velocity but not arbitrary compound collider descriptors/mass properties. These profiles are separate ownership scopes. No evidence that combining values from different worlds realizes one coherent native state. Do not create a speculative unified API or transfer opaque refs across profiles.

For eventual PH06 readiness: obtain Q02 actual acceptance; review one coherent native profile and all affected consumers; freeze exact masses, tensor frames, mount eligibility, source identity and geometry, actual velocities, candidate allocation/teardown ordering and predeclared tolerances from 8.11. At a coherent boundary capture old pose, shape, COM, mass, inertia and velocity; prepare final topology and replacement resources; compare actual pre/post without intervening step. Confirm unaffected bodies retained, semantic part IDs survive, changed group IDs newly allocated, old native tokens rejected, no energy increase or invented energy refund. On uncertain destructive failure fault and stop; never assert universal rollback. Separately test next-step stability and ordered cleanup. P2/P8/P11 production integration and PH07 remap remain unqualified.

No native simulation, build, install or CI executed in this preparation. PH06 BLOCKED; Q02/Q03/M02 OPEN. No migration, production policy, or release approval inferred.
