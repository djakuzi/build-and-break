# PH02.2 — Native shape and frame evidence

**Decision:** PASS for direct native bounded shape/frame experiment only. PHY-A03 remains partial pending neutral Math/Physics input validation and public integration. PH02/Q02 remain open. [Task packet](ph02-shape-frame-plan.md), [parent plan](ph02-shape-frame-mass-query-plan.md). Qualified source c22b4248e4698c3add7abe4aa539e72106944c49, workflow c66d5cd1415dcb79dae9f83062beece7447faca6. Main unchanged.

## Actual execution

- [48008747624](https://github.com/djakuzi/build-and-break/actions/runs/48008747624), job147281242443: source 93ddf00ba8d6d88bfa646275148780309efcd9d7, native PASS both environments, format/root-check FAIL, 22/24 groups exit0. Retain failure.
- [48009376182](https://github.com/djakuzi/build-and-break/actions/runs/48009376182), job147283304616: exact formatted candidate, SUCCESS, 24/24 groups exit0. Root typecheck, architecture, lint, format, Vitest PASS; PH01/F09 regression, E2E, build, artifact, inventory and static bytes PASS. Actual Node24.23.0, npm11.21.3, Ubuntu24.04 hosted, Chromium159.0.8154.6. Rapier0.21.0 Apache-2.0; installed WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b, lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d.

## Observations

31 checks per environment, zero simulation steps, ownedRemaining0, cleanup errors empty; browser errors/external requests empty. Cuboid center (3,3,-1), half extents (0.5,1,1.5), world point (2.5,3.25,-1.75), inverse local point within 0.0004m. Both quaternion signs pass rotation tolerance 0.001rad. Interior/exterior geometry and intentionally incorrect reference control passed. Ball radius0.5m; capsule radius0.25m and halfHeight0.75m (excluding caps), interior/exterior probes PASS. Native propagation method available, initial collider translations unchanged before/after for these creation fixtures. Does not prove freshness after mutation. No general cross-platform determinism or heap leak guarantee.

Actual public vendor declarations observed: ColliderDesc.cuboid(hx,hy,hz), ball(radius), capsule(halfHeight,radius), setTranslation(x,y,z), setRotation(rot); Collider.halfExtents(target?) returns Vector|null, radius(), halfHeight(), containsPoint(point); World.propagateModifiedBodyPositionsToColliders(): void. Native calls test-only, no public API expansion. See [runner](../../../../engine/tests/qualification/ph02ShapeFrame.mjs).

## Next gate

PH02.3 native mass/COM/full tensor and contribution policy. Invalid quaternion/NaN rejection and neutral production math contract remain unqualified; no full PHY-A03 pass yet. No dependency, configuration or production source change in PH02.2. Main stays at accepted PH01.
