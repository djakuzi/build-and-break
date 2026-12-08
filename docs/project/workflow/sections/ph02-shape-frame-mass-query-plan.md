# PH02 — Shape, frame, mass and query qualification

**Status:** bounded engineering acceptance PASS; guarded integration pending. The initial task packet below is historical; see [final acceptance](ph02-final-acceptance.md) for actual results. Stage11 / IT03 / M02 / Q02. Owner Engine Math / Physics; Game owns semantic part mapping. Input main `05a3d4cec17409bd61170ac2531b75ed472cedb5`. Branch stage11/ph02-shape-frame-mass-query. Remote-only. Predecessor [PH01 acceptance](ph01-final-acceptance.md), integrated at input. Q02 requires PH02–04.

Sources: [8.11 PH02 / PHY-A03–05](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [Math](../../../engine/sections/mathematics.md), [Physics](../../../engine/sections/physics.md), [Engine AGENTS](../../../../engine/AGENTS.md), [PH01 native probe](../../../../engine/tests/qualification/ph01NativeProbe.mjs).

## Capability review

Current public profile ph01-x-axis-v1 is intentionally scalar, fixed/dynamic, ball, fixed joint, trusted snapshot. Preserve unchanged. PH01 direct SDK inventory probes body descriptors fixed/dynamic/kinematic position/velocity, cuboid/ball/capsule/cylinder/convex hull, density/mass/sensor setters, ray and shape intersection methods. Presence is not behavior evidence. Before selecting exact native calls inspect actual installed 0.21.0 declarations in hosted qualification, record method signatures and native hashes. No inferred Rust API, no new SDK, no gl-matrix admission in this experimental child; independent scalar math is test oracle only.

## Planned substeps

1. PH02.1 requirements, capability and task packet (this document).
2. PH02.2 test-only native shape and frame experiment, PHY-A03 partial: right-handed Y-up, XYZW, SI; cuboid half extents (0.5,1,1.5)m, body translation (3,2,-1)m, active +90 degrees about Z and local translation (1,0,0)m; expected collider center (3,3,-1)m. Local point (0.25,0.5,-0.75) maps to (2.5,3.25,-1.75)m for that orientation and center. Round trip and q/-q equivalence; ball/capsule geometry, invalid nonfinite dimensions/quaternion rejection in later neutral boundary, not assumed SDK validation.
3. PH02.3 native mass/COM/full tensor, PHY-A04: two 1m cubes mass2kg each, centers (-1,0,0),(1,0,0)m relative body, total 4kg, local COM zero, central tensor diag(2/3,14/3,14/3) kg*m². Rotate body +45 degrees about Z: world tensor xx=yy=8/3, xy=yx=-2, zz=14/3, xz=yz=0. Second asymmetric case centers (0,0,0),(2,0,0), expected COM (1,0,0), same central tensor. Optional sensor offset (0,3,0) with explicit zero mass contribution, verify unchanged mass/COM/tensor. Compare collider contribution policy against actual native mass properties, no double count; record when recompute is required. Reconstruct full tensor using observed principal moments/frame with independently authored scalar oracle.
4. PH02.4 query freshness and technical identity, PHY-A05: two separated colliders on one body, independently mapped fixture labels, ray hits exact intended collider; move local pose, remove and rebuild, verify old location misses and new location hits, stale identity not reused. Check mask/sensor filtering separately and exact update API; no hidden simulation step to refresh query. Shape intersection and ray direction/distance semantics explicit. Record unsupported APIs or stale query behavior as failure or limitation, not guessed workaround.
5. PH02.5 minimal neutral contract and validation plan based on actual results; review owner boundaries, existing PH01 invariants, Math ownership and any required separate dependency qualification. No production write authorization from this packet.
6. PH02.6 actual implementation and full regression; PH02.7 final evidence, acceptance and guarded integration. Exact later leaves and exit gates require separate packets.

## Oracle and execution

Predeclare mass abs 1e-5 kg + rel 1e-4; translation abs 1e-4 m + rel 1e-4 times fixture extent; rotation error 1e-3 rad sign invariant; tensor Frobenius abs 1e-5 kg*m² + rel 1e-3 times expected norm. Identity exact; finite output mandatory. No tolerance revision solely to pass. Zero gravity, explicit 1/60s if stepping necessary, record all settings and actual step count; mutation/query experiments at zero steps unless separately labeled. Actual pinned Node and Chromium, exact lock and WASM hash, native disposal counts, observed method signatures, raw bounded evidence and independent positive/negative controls. Preserve failed observations. Re-run PH01 and root/build/artifact regression at integration. No gameplay, new public API or release claim.

## Initial write scope

This plan only. Subsequent experiment packet must name exact runner and hosted workflow paths, owner review and expected commands before modifying code. Keep temporary workflow off main. No dependency, lock, production source, config or historical source change in PH02.1. Main unchanged. PHY-A03–05 NOT_RUN, Q02 OPEN. 
