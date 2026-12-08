# Physics world and solver boundary

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession; named APIs and files below are design candidates unless identified as actual. PH01 bounded native runtime and PH02 bounded geometry profile implemented, qualified and integrated; PH03 bounded simulation profile implemented and qualified. Other contracts below remain design candidates unless explicitly identified as actual.

**Owner:** Engine Physics (ARCH-PHY01–26). Private @dimforge/rapier3d-compat@0.21.0 exact locked pin, Apache-2.0. No second solver; Jolt fallback only after evidence and review. Physics imports public Math only, no ECS/Game/browser/Node/network, renderer or wall time. Public contract types never expose native SDK objects or IDs.

## Actual PH01 profile

The exact @engine public entry exposes preparePhysicsRuntime, getPhysicsRuntimeStatus, createPhysicsWorld and restorePhysicsWorld with neutral world, reference and snapshot types. Explicit ph01-x-axis-v1 only: zero gravity, 1/60s step, fixed/dynamic bodies, ball colliders, fixed impulse joints and trusted in-memory snapshot association. Concurrent preparation shares one promise; failure is terminal in that module context. Worlds own native resources, validate token identity and invalidate cascaded references; restoration creates fresh tokens. Disposal is explicit and idempotent. PH01 itself has no general 3D descriptors, mass/inertia, query/event or motor API; PH02 adds a separate bounded geometry capability. See [actual public contract](../../../engine/src/physics/world/world.types.ts), [implementation](../../../engine/src/physics/world/createPhysicsWorld.ts) and [PH01 acceptance](../../project/workflow/sections/ph01-final-acceptance.md). The exact private compiler exception is mapped in the acceptance report; no SDK types leak through the public entry.

## Runtime, world and native resources (ARCH-PHY01–05,25–26)

Explicit async preparePhysicsRuntime candidate per execution context, states uninitialized/pending/ready/failed, verified dedup/retry policy. No import-triggered worlds. Candidate synchronous createPhysicsWorld after readiness. Independent world owns native World, EventQueue, maps/query state and optional controllers. Ready/faulted/disposed; validate phase, world and distinct opaque body/collider/joint refs. Reverse native maps private; remove cascades invalidate refs, restoration generates new refs. No unbounded tombstones or stable Game IDs.

Use Math SI/frames/XYZW; private native conversion with validated finite inputs, supported ranges, unit axes/quats and finite output before publication. No assumed binary64 solver or guessed lengthUnit/tolerances. Verify ownership/free semantics, never free borrowed/world-owned wrappers twice; cleanup partial failures and independent resources even after cleanup error; block operations after fault/dispose.

## Bodies, colliders, mass and stepping (ARCH-PHY06–10)

Fixed, dynamic, kinematic position/velocity-driven candidates; explicit kind, world pose, appropriate velocity/damping/gravity/CCD/sleep/lock options. Transitions/teleport/targets distinguish velocity and wake policy. Collider owns bodyFromCollider rigid local pose, shape/material/filter/event options. Baseline cuboid halfExtents, ball radius, capsule halfHeight excluding caps + radius; positive finite dimensions. Cylinder/convex/static mesh/heightfield conditional, no arbitrary dynamic mesh or graphics LOD authority.

Mass policy: collider contributions OR deliberate explicit body mass with controlled contributions; no additive double mass. Sensor noncontributing baseline must be verified. Body origin ≠ COM; read native valid mass, local COM, inertia/principal frame where supported; positive dynamic mass, fixed not infinite numeric mass. Recompute at verified safe boundary.

Game owns aggregate persistent forces/torques per body/substep and separately one-shot impulses. Apply/clear+replace once at safe boundary, verify native persistence; no double gravity/impulse or clearing another source. Force at point uses explicit frame and torque about COM. Physics step exactly one explicit dt>0 substep, synchronous; Game owns logical tick and number of steps. Solver iterations/internal CCD distinct. 60 Hz and N=1 baseline candidates, compare N=2/4.

## Constraints, observation and queries (ARCH-PHY11–15,19–22)

Revolute/prismatic baseline moving joints, fixed only where necessary, other joint kinds conditional on actual JS support. Body endpoints, local anchors/axes, limits/contact policy explicit. Position/velocity motor mode, effort limits, signs and work require actual capability; Game controls target/energy budget, not configured max force as measured energy. No assumed reaction impulse API. Contact force aggregate is neither internal rigid edge load nor per-point impulse. Copy bounded contact/event observations at safe boundary, explicit units/sign/frame/substep, unmapped refs and unsupported fields reject/report, not invented.

Collision vs solver masks, sensors and event flags distinct; Game owns material/filter rules. Ray direction unit and maxDistance metres; shape-cast parameterization/inside or overlap behavior verified. Query freshness after mutation required, copied technical refs/results; Game decides semantic target/placement. Compound rigid internal edges have no native joint reaction. TS-PER01/02 remain open; Game structural approximation needs independent residual/oracle and uncertainty policy. No exact FEM claim.

Effective local acceleration Game-owned: candidate supplemental F=m(g_eff−s*g_world) once through aggregate owner; spatial variation may need per-part force/torque about COM, explicit wake policy. Character dynamic vs kinematic controller unresolved; vehicle mechanisms use actual bodies/joints/contacts, optional raycast controller only justified. Sleep/CCD/iterations/mass ratios chosen under consistent simulation policy; no FPS-based gameplay drift.

## Topology, continuity and restore (ARCH-PHY16–18,23–24)

Game owns part graph and stable mappings, computes rigid groups and affected sets; Physics receives bodies/colliders/joints, no automatic break/group. Capture old poses/COM/velocity/inertia/incident joint data; stage replacements before publication where feasible, no step during incoherent composition. Keep unaffected bodies if supported. Partial destructive failure: preserve prior world only if verified, otherwise fault and stop publication; no assumed rollback.

Split reference v_i=v_old+ω_old×(c_i−c_old), retain ω baseline before modeled impulses. Merge P=Σm_i v_i, L=Σ(I_i^world ω_i+(c_i−c_new)×m_i v_i), v_new=P/M and ω_new=I_new⁻¹ L when valid/well-conditioned; reject unsupported mixed body kinds, singular/locked cases under owner policy. Verify closed fixture mass/momentum/pose/energy with independent oracle; inelastic merge need not conserve kinetic energy; no free energy. Game decides break/merge and energy consequences.

Native snapshot candidate opaque owned compatible bytes + association metadata, trusted provenance/config/build. No arbitrary external native parser or assumed raw-handle retention. Build candidate world, fresh refs/maps, event/query/controller resources, validate associations and finite state; Game coordinates full domain/ECS restore and publishes at safe boundary. Dispose failed candidate/old world as appropriate. Native bytes alone not full Game checkpoint; verify continuation.

## Qualification

PH01 / PHY-A01–02 and PH02 / PHY-A03–05 PASS in their bounded technical profiles; semantic part/role mapping remains deferred. PH03 / PHY-A06–08 PASS in its separate bounded profile; PH04–12 / PHY-A09–22 require further applicable qualification; Q02 and Q03 remain open. Direct native experiment evidence does not establish a public production contract. See [verification](verification.md). Open critical risks include compound load approximation, motor/reaction capability, merge/split, partial mutation, native snapshot continuation and remapping. No production implementation or risk closure in F08.3.

## Source trace

- [6.8 ARCH-PHY01–26 and ARCH-PHYR risks](../../stages/06-architecture/08-physics-architecture.md)
- [5.6 TS-PE decisions and feasibility risks](../../stages/05-tech-stack/06-physics-engine.md)
- [5.22 conditional solver pin](../../stages/05-tech-stack/22-tech-stack-review.md)
- [8.11 PH01–12, PHY-A01–22](../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [Math frame and mass contracts](mathematics.md)
- [Engine scope](engine-flow.md)
- [Time partition](time.md)
- [Verification](verification.md)

## Actual PH02 geometry profile

The separate createPhysicsGeometryWorld('ph02-geometry-v1') capability exposes neutral XYZ/XYZW poses, fixed cuboid/ball/capsule shapes, restricted dynamic unit-cube mass/COM/central tensors and direct ray/ball-overlap queries. Positive dynamic density 0.01..100 kg/m3; sensors zero density. Limits 32 bodies, 64 colliders, 8 per body. No dynamic collider edits, step, joints, contact events or snapshots. Explicit propagation and active registry enumeration, bilateral masks, sensor predicate and insertion-order exact ties. Original World query remains unsupported at zero-step boundary. See [PH02 acceptance](../../project/workflow/sections/ph02-final-acceptance.md) for precise limitations and 28/28 gates; Q02 requires PH04 after PH03 acceptance.

## Actual PH03 simulation profile

The separate createPhysicsSimulationWorld('ph03-simulation-v1',config) exposes neutral technical identity tokens and bounded fixed floor, dynamic ball/unit cube/two-cube and massless sensor layouts. Immutable N=1/2/4, one native step at 1/(60*N), base gravity zero or (0,-9.81,0), solver iterations4, maxCCD substeps1. Explicit aggregate force/torque replacement, one-shot impulse, sleep/wake and translation/velocity operations. Collision and solver masks are distinct; observations carry actual native dt and ordinal, copied immutable collision/force/manifold data, canonical manifold pair orientation. Limits32 bodies/64 colliders, topology closes after first successful step; 64 observation records per channel and separate geometric/solver point caps64. Terminal integrity fault does not publish a failed batch or retry; independent Queue/World cleanup. No general descriptors, joints, snapshots, removal, Game gravity-field ownership or structural load/damage inference. See [PH03 acceptance](../../project/workflow/sections/ph03-final-acceptance.md): 32/32 gates, 2735 public checks per environment, 10 injected controls. Q02 remains open pending PH04.
