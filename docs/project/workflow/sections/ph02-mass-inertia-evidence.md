# PH02.3 — Native mass and inertia evidence

PASS, bounded direct native experiment only. [Plan](ph02-mass-inertia-plan.md), [parent](ph02-shape-frame-mass-query-plan.md), [shape evidence](ph02-shape-frame-evidence.md). PHY-A04 native portion accepted; neutral production validation and integration remain open. Candidate 7d1edf211b843df956fa8f8ebe60378eb7599755; temporary workflow 824da5ebdad5e3dead8be606d602dd879830f210; [CI 48010286723](https://github.com/djakuzi/build-and-break/actions/runs/48010286723), job147286272242, SUCCESS. All 25 gate exits zero, including PH02.2, PH01, root-check, E2E, build, artifact, inventory and static bytes.

## Results

Rapier 0.21.0, Node and Chromium 159.0.8154.6: 47/47 each, zero steps, ownedRemaining0, cleanup errors empty; browser errors/external requests empty. Both environments report same fixture observations (not a general determinism guarantee).

- Symmetric compound mass4kg, local COM (0,0,0), world COM (3,2,-1)m.
- Asymmetric compound mass4kg, local COM (1,0,0), world COM (3.707106828689575,2.707106828689575,-1)m.
- Principal moments (0.6666666865348816,4.666666507720947,4.666666507720947) kg*m²; native local principal frame XYZW (0.7071068286895752,0,0,-0.7071068286895752). Reconstructed local tensor diagonal matches analytic reference; world tensor row-major [2.6666666377933623,-1.999999910593032,0,-1.9999999105930315,2.666666556462465,0,0,0,4.6666665077209455].
- Explicit density-zero sensor: mass/COM unchanged; moments Y/Z become 4.666667461395264, within predeclared tolerance. Removal then explicit recomputation restores initial reported moments. Do not promise bit-exact invariance or infer that sensor flag alone prevents mass contribution.
- Unit cube density1: mass1kg, central moments 0.1666666716337204 each. Wrong doubled mass and unrotated world tensor oracles rejected.
- Initial fixture values already available before explicit recompute; removal observation shows recompute changes reported tensor slightly. Keep explicit recompute in bounded policy; arbitrary mutation and additional body mass not qualified.

Observed declarations: RigidBody.mass(), localCom(target?), worldCom(target?), principalInertia(target?), principalInertiaLocalFrame(target?), recomputeMassPropertiesFromColliders(): void; Collider.mass(), isSensor(), setSensor(bool), setDensity(number); ColliderDesc.setSensor(bool), setDensity(number); World.removeCollider(collider,wakeUp). No hidden simulation step.

Limitations: symmetric repeated principal eigenvalues do not qualify arbitrary distinct principal axes or off-axis collider arrangements; neutral validation, general lifecycle, heap leak guarantees, gameplay and production API are not established. Runner logs preserve pre/post recompute observations. No production/dependency change; main unchanged. Next PH02.4 spatial queries.
