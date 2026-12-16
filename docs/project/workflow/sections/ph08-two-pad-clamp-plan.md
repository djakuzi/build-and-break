# PH08 — Two-pad clamp-supported beam experiment

**Historical V1: ACTUAL FAIL / HOLD. V2: bounded native PASS at exact source ca86ee7; negative-control PASS at bbeab327; full 44-gate regression PASS at 6b48c94; bounded engineering acceptance.** Dedicated historical public qualification profile `ph08-two-pad-clamp-v1`; exact baseline `ae4dcb9435770bba2a2d03cdb627bf92c229985d`. This is a bounded native support experiment intended to test whether a physically explicit two-pad contact clamp can provide actual support force and moment observations through the current public Engine API without a fixed-joint reaction channel.

## Dedicated simulation profile

The first public-consumer attempt using `ph03-simulation-v1` was rejected by its intentionally narrow descriptor allowlist (fixed floor, unit cubes and radius-0.5 balls). PH03 was not widened. A separate PH08 profile now admits only the exact beam cuboid, load ball and two fixed support balls below; it requires gravity (0,-9.81,0), four bodies/four colliders with exactly one top pad, one bottom pad, one beam and one load, and rejects external forces, impulses and state overrides. All bodies are non-sleeping. This is a qualification-only profile, not a general arbitrary-shape simulation API.

## Geometry and analytic oracle

- Beam: one dynamic cuboid, half extents (1.2, 0.1, 0.1) m, world center (1,0,0), density 20.833333 kg/m³, measured target mass 2 kg, COM x≈1 m.
- Distal load: one dynamic ball, radius 0.05 m, target mass 1 kg, initial center (2,0.25,0) m, resting on beam near x=2 m.
- Upper clamp pad: one fixed ball radius 0.05 m at (-0.1,0.15,0) m; it contacts the beam top and applies a downward reaction.
- Lower clamp pad: one fixed ball radius 0.05 m at (0.1,-0.15,0) m; it contacts the beam bottom and applies an upward reaction.
- Gravity: (0,-9.81,0) m/s². Friction and restitution are zero for every collider.
- Root reference: world x=0. Support separation 0.2 m. The two opposite vertical contact reactions form the clamp couple.

For static equilibrium, with measured masses and measured average COM/contact x positions:

[
W_b=m_b g,quad W_l=m_l g,quad W=W_b+W_l,quad M=W_b x_b+W_l x_l
]

[
F_{top}=rac{M-x_{bottom}W}{x_{bottom}-x_{top}},quad
F_{bottom}=F_{top}+W
]

At ideal nominal positions (x_top=-0.1, x_bottom=+0.1, x_beam=1, x_load=2), the expected values are top downward 181.485 N, bottom upward 210.915 N, and distal load transfer downward 9.81 N. The support couple is +39.24 N·m and balances the beam/load gravity moment -39.24 N·m.

## Frozen qualification matrix

Profile `ph08-two-pad-clamp-v1`; N=1/2/4, both collider/body registration orders, 180 logical ticks per world, last 60 ticks (1 second) used for steady-state averages. Six worlds, 2520 physical substeps per environment, 42 assertions per environment.

Every active beam/support and beam/load manifold must expose exactly one geometric point and one solver point. Their world anchors must agree within 0.02 m; normal tilt from vertical must be <=0.0011. No geometric/solver index pairing is used beyond the one-point cardinality proof. All three contacts must be active in at least 95% of measurement substeps.

Acceptance:
- measured beam/load masses within 0.1% of 2 kg/1 kg and local COM within 1e-5 m;
- static linear/angular velocities <=0.02 at final state;
- top/bottom/load average forces match the analytic reaction solution within 0.5 N + 2%;
- support moment matches measured gravity moment within 0.5 N·m + 2%;
- system linear and angular impulse closure residuals <=0.1 N·s and 0.1 N·m·s over the one-second window;
- retained copied batch remains immutable after disposal; stale world reads reject;
- exact Node/Chromium case parity, zero browser errors and zero external requests.

The system momentum oracle treats beam/load contact as internal: total external impulse is support contacts plus gravity on both bodies. The total angular momentum about the root includes each body's spin angular momentum and orbital term (r	imes mv). This avoids counting the distal load contact twice.

## Scope and limitations

A pass establishes only this explicit two-pad clamp-supported beam and distal 1 kg load under gravity. It does not establish a general fixed joint, arbitrary support geometry, structural strength, material stress, motor reaction, CCD, or broad PH08 T1/T3 closure. If any support pair produces multiple geometric or solver points, moment attribution is BLOCKED; do not distribute impulses or widen thresholds. The dedicated profile is an Engine API qualification contract only; it adds no gameplay behavior and is not a release benchmark.

## Exact committed native failure — 2026-12-16

[Run 49780997330](https://github.com/djakuzi/build-and-break/actions/runs/49780997330), job 153363929660, exact source `b9af97fdf0ed5149a4ca30ca1adfdd39703825e1`: canonical generated adapter check, strict Game TypeScript and platform closure, root quality gate 6/6, 454 reference controls (1362 executions) and cleanup passed. The native experiment failed. Node and Chromium reports were identical: 18/42 assertions passed per runtime, six worlds, 2520 physical substeps and zero remaining owned worlds. The absolute substep clock check passed in all six configurations.

Every configuration had zero observed target contact manifolds in the final 60-tick measurement window (top, bottom and load counts all zero, no point-count or anchor samples). Final beam center y ranged from -16.557 to -10.360 m. The beam and load did not remain supported. The three-contact coverage assertion failed; force, moment and system-closure assertions then failed their prerequisites. Zero single-point violations or zero anchor-distance maxima are empty observations, not proof of mapping. These data do not establish which transient mechanism caused loss of support.

The frictionless two-pad geometry has no explicit lateral restraint. The static force solution is not a proof of dynamic stability, and the initial load center is 0.10 m above the nominal touching position. These are hypotheses for fixture investigation, not measured causes. Do not change the accepted measurement window or weaken the coverage, force, point, moment or velocity thresholds to produce a pass.

Diagnostic follow-up: retain the first and last observed substep, manifold count and positive geometric impulse manifold count for each target pair during ticks 1–120, plus five bounded pose/velocity snapshots per world at ticks 1, 10, 30, 60 and 120. These diagnostics do not infer solver-point impulses or participate in the steady-state acceptance oracle. Geometry, Engine profile, step budget and 42 assertions remain unchanged. The new source is unqualified until an exact committed Node/Chromium rerun. Keep PR #45 in draft and T1/T3 blocked.

## Warm-up diagnostic result — 2026-12-16

[Run 49786565228](https://github.com/djakuzi/build-and-break/actions/runs/49786565228), job 153383033142, candidate `c98b7ae85199bf137e82159576155acddd7605f0`: actual Node and Chromium each completed 2520 steps, 18/42 checks passed, root 6/6 and cleanup passed. Browser errors and external requests were empty. Both environments reported the following identical last observed manifold substeps (not necessarily exact separation instants):

| N | Reverse | Top | Bottom | Load |
| --- | --- | --- | --- | --- |
| 1 | false | 70 | 90 | 72 |
| 1 | true | 73 | 93 | 77 |
| 2 | false | 151 | 192 | 158 |
| 2 | true | 153 | 191 | 161 |
| 4 | false | 314 | 395 | 328 |
| 4 | true | 370 | 443 | 387 |

Both support manifolds appeared at the first substep, and load contact first appeared at substeps 10/10/18/18/38/37. Top contact disappeared before load and bottom in all cases. For the direct N=1 configuration beam center x was 1.111774 m at tick 60, and y was -3.511169 m at tick 120. At the nominal orientation the upper pad center is only 0.1 m inward from the left beam end. The observed translation is consistent with edge escape, but rotation, contact offsets and temporal association must be accounted for before assigning cause. Do not infer native solver defects from this result alone.

Follow-up `67b22ceb1bace3782152bede5dc67e9b6a78dc7a` computes an independent sphere/cuboid signed distance using the measured beam pose and authored geometry, retaining the last observed and first subsequently absent manifold sample for each pair, with pre/post poses represented by local ball center and signed gap. A negative gap means geometric overlap; positive means separation, not necessarily absence of a speculative native manifold. No solver-point impulse is inferred. This is diagnostic only; acceptance remains unchanged and native rerun is pending. A future stable clamp would need an explicit, qualified lateral restraint and retained load; any added external reaction must enter the independent momentum oracle. Do not introduce hidden kinematic constraints or change this fixture's criteria retroactively.

## Geometric escape disposition — 2026-12-16

[Run 49792768943](https://github.com/djakuzi/build-and-break/actions/runs/49792768943), job 153404323250, candidate `8f4991f6f99e36bd8ef18de9eae84c48df654763`: exact source, canonical adapter, root 6/6 and cleanup PASS; identical Node/Chromium native results, 18/42 checks and 2520 steps per runtime; zero browser errors/external requests. All 18 target pairs had positive independent geometric gaps before and after the first subsequently absent manifold sample. Upper pad local x was outside the beam's -1.2 m end in all six configurations. This corroborates physical separation rather than an observation-only disappearance; it does not uniquely establish the initiating solver mechanism.

| N | Reverse | Top pre-gap (mm) | Bottom pre-gap (mm) | Load pre-gap (mm) |
| --- | --- | --- | --- | --- |
| 1 | false | 25.091 | 32.756 | 20.039 |
| 1 | true | 22.737 | 32.588 | 35.188 |
| 2 | false | 32.153 | 36.897 | 24.862 |
| 2 | true | 23.312 | 36.961 | 28.493 |
| 4 | false | 31.189 | 30.052 | 24.745 |
| 4 | true | 21.443 | 20.885 | 28.852 |

**Decision:** retain v1 as a failed qualification candidate. Do not retry its unchanged geometry as a route to acceptance. Before another Engine profile, isolate a geometry screening experiment on the same official pinned Rapier build. Use the same 2 kg beam, but omit the loose distal ball as a controlled scope reduction; compare pad spacing 0.2 m versus 0.9 m (upper x=-0.1, lower x=0.1 or 0.8), and test the wider spacing with two opposed axial end stops centered at x=-0.25 and 2.25, y=z=0. All support spheres have radius 0.05 m, zero friction/restitution. Preserve native dt, four iterations, no sleeping, no hidden locks/forces. Matrix: three variants, N=1/2/4, both insertion orders, 180 ticks each, last 60 ticks measured. Screen actual positive normal impulse coverage of both vertical pads, final velocity and angular velocity <=0.02, and bounded center displacement <=0.1 m from initial pose. Observe all stops and report manifold cardinalities; do not infer per-solver impulse correspondence or moment qualification. The beam-only nominal vertical reaction oracle for wider spacing is top 4.36 N downward, bottom 23.98 N upward (ignoring horizontal stop reactions in ideal unrotated geometry). Any future full wrench oracle must include all external contact reactions and actual world anchors. This screening is Node-only SDK research, not Engine or T1/T3 qualification; a successful candidate must still be independently designed, admitted and tested in Node and Chromium, including distal-load retention and all original physical obligations where applicable.

## Beam-only geometry screening result — 2026-12-16

[Run 49793379027](https://github.com/djakuzi/build-and-break/actions/runs/49793379027), job 153406429548, workflow `50d8aa16c7446288d002c38f19125547df43be2d`: all 18 isolated Node research trials met the screening predicate; 7560 scheduled physical steps, 18 worlds disposed. All vertical support pairs had positive geometric impulse on every measurement substep and 1:1 geometric/solver cardinality. The original loaded Engine experiment still failed; root quality and cleanup passed.

| Variant | Passed | Max center displacement (m) | Top impulse over nominal 1 s (N s) | Bottom impulse (N s) |
| --- | --- | --- | --- | --- |
| Narrow | 6/6 | 0.010541 | 88.2897–88.2901 | 107.9096–107.9101 |
| Wide | 6/6 | 0.000124 | 4.3600 | 23.9800 |
| Wide + stops | 6/6 | 0.000124 | 4.3600 | 23.9800 |

Wide-stop trials reported both end stops active with small positive aggregate geometric impulses (approximately 0.00598–0.00673 N s per stop). No moment or per-solver impulse attribution follows. Wider spacing improved unloaded displacement by about 85 times, but the narrow beam alone also settled. Thus the original loaded failure is not attributable to spacing alone, and no stable loaded fixture has been selected yet.

Next research matrix: keep the beam-only controls, and independently compare all three support variants with the original 1 kg free ball at x=2, y=0.25 (0.10 m initial drop) and y=0.15 (nominal initial contact). Six N/order cases per variant/height, 36 loaded trials and 15120 scheduled substeps. No additional force, damping, friction, locks or restraints on the load. Apply the previous beam displacement, velocity, angular and vertical coverage criteria, plus load displacement from nominal resting center <=0.1 m in the measurement window, load final linear/angular velocity <=0.02 and load contact positive impulse coverage >=95%. Require measured masses. Record aggregate contact impulses, cardinality, positions and nominal force references; do not treat these as a full wrench oracle. Retain all failed cases. This is a Node-only research screen, not Engine qualification or a revised acceptance decision. Select a geometry only from observed loaded outcomes.

## Loaded screening result and V2 selection — 2026-12-16

[Run 49806850549](https://github.com/djakuzi/build-and-break/actions/runs/49806850549), job 153453121475, workflow `f9635150b45ce3c69b21dfa36e6661a7058099af`: 28/36 loaded Node-only screening cases passed; 36 worlds disposed. Narrow failed 0/6 at load y=0.25 and passed 4/6 at y=0.15 (both N=1 cases failed). Wide and wide-stop variants each passed 12/12, both heights and all N/order combinations, with 100% positive vertical and load contact coverage. Wide maximum beam displacement was 0.002979 m with drop, 0.000266 m with initial touch; wide-stop 0.000266 m at both heights. Wide maximum load displacement was 0.006096 m with drop and 0.001403 m with initial touch. Aggregate wide top/bottom/load impulses over nominal 1 s were approximately 17.44/46.87/9.81 N s. These are screening observations, not qualified wrench measurements.

V1 remains rejected for the original loaded matrix; exact V1 source and failures retained in PR #45 and its history. Select the simpler wide variant without extra stops for V2, retaining the original 0.10 m load drop (initial y=0.25), both registration orders and N=1/2/4. The V2-specific public qualification profile is `ph08-two-pad-clamp-v2`; its bottom pad center is (0.8,-0.15,0), upper unchanged (-0.1,0.15,0), separation 0.9 m. Nominal reactions: top 17.44 N downward, bottom 46.87 N upward, load 9.81 N downward on beam. All other authored geometry, native settings, topology count, force/state restrictions, tolerances, duration and 42 assertion groups per environment remain unchanged. V1 is not an accepted API and must not be admitted by the new candidate; PH03 retains its original profile and default. The existing diagnostic anchors track the new pad position. Generated JS/declaration changes are mechanically mirrored candidates, not canonical proof until the pinned generator verifies them. No production integration or T1/T3 closure is claimed. V2 native qualification NOT_RUN until the exact committed Node/Chromium run.

## V2 exact native qualification — 2026-12-16

[Run 49807327655](https://github.com/djakuzi/build-and-break/actions/runs/49807327655), job 153454789027, exact source `ca86ee7ead7eca2e0373346622cefac6805298a4`, workflow `3d92d8e1880b0516581a042206df2ed10df69c98`: SUCCESS. Canonical adapter --check, formatting, strict Game types/platform closure, root six-stage gate and cleanup all passed. Node and Chromium reports exactly equal; 42/42 named groups each, 2520 steps and six worlds each, zero remaining owned worlds, empty failures/cleanup errors/browser errors/external requests. All three target pairs appeared every measured substep; zero cardinality violations. Max anchor mismatch 0.004480 m, max normal tilt 0.000135. Across six configurations, top force 17.439767–17.439842 N, bottom 46.869773–46.869847 N, load 9.810001 N. Support moments approximately 39.21 N m versus gravity moment 39.24 N m. Actual measured-window linear and angular impulse closure passed original thresholds. This is a bounded one-point support observation, not general multipoint attribution, structural strength, motor, joint reaction, production gameplay, or broad PH08 T1/T3 closure.

AI engineering review under owner-approved Solo Developer Mode: source/consumer readback and native report comparison establish positive evidence. Before integration, add direct negative profile and mutation controls, rather than relying solely on source guards. Commit `56e3b6afb10d256621faf45a0a839d0d8306e000` adds ten expected rejection operations per scenario (obsolete V1 profile, zero gravity, incomplete topology, old bottom pad, duplicate body, excess body, force, impulse, state override, sleep), exact error expectations and unchanged ready state/counts/beam state checks. The original 42 named groups and physical criteria remain; negative controls are nested in admission and must pass for that group to pass. No Engine/generated/lock modifications since native PASS. Exact revalidation pending; PR #46 remains draft. Retain V1 failures in PR #45. No independent human review claimed and no broad gate relaxed.

## Preintegration regression and remediation — 2026-12-16

Exact head `bbeab327b0545ee51145e921e46c816e5c657a1d`: [run 49815928395](https://github.com/djakuzi/build-and-break/actions/runs/49815928395) SUCCESS; both environments 42/42, ten nested negative rejections per scenario (120 total), identical complete reports, 5040 steps total, zero retained worlds/errors/requests, canonical and root 6/6 PASS. The shared adapter requires retained integration regression.

[Run 49824980533](https://github.com/djakuzi/build-and-break/actions/runs/49824980533), job 153517361240, workflow 489d6d8cadd2f9fe410686fa24b65dcb68decefc: 42/44 gates exit zero, overall FAIL. V2, compound contacts, PH05, root, E2E, build, artifact/inventory/static bytes passed; lock regeneration and exact source hashes passed. PH03 public simulation failed its exact-source injection anchor for post-queue acquisition because the registry factory now includes an explicit profile argument. PH04 passive failed Chromium startup with No usable sandbox (not a measured passive-joint physics failure). No acceptance waiver.

Remediation 2e1517ed06cbf46df251c2a341e836c8745e251d changes exactly one historical PH03 fault injection anchor to the new four-argument factory return. The unique-match guard, injected exception, default PH03 profile, counters and all fault expectations are unchanged. PH04 must reuse the previously qualified executable-specific sandbox setup from historical run 48878817691, workflow source 8d4b7ac6d3d60d7a9ba04ce85f4ab84a858bfea2, in the temporary CI branch only: pinned root-owned browser, narrowly scoped AppArmor userns rule, actual sandboxed preflight, cleanup, no global sysctl modification or disabling Chromium sandbox. Full 44-gate rerun required; no production changes in remediation and no merge until actual evidence. AI engineering review under approved Solo Developer Mode; no independent human review claimed.

## Bounded V2 acceptance and integration decision — 2026-12-16

Exact qualified source `6b48c942ad62c57ac0a751e332e9297e28f1c092`, [run 49827971535](https://github.com/djakuzi/build-and-break/actions/runs/49827971535), job 153527974658, temporary workflow 7967a8df92106420db63c0f16096ca3e45fde1eb: SUCCESS, all 44 named gates exit zero. The earlier 42/44 failure is retained. PH03 all ten fault controls passed, PH04 sandboxed preflight and passive public matrix passed (36184 named checks per runtime, injected faults/counters PASS, full PH04 INCOMPLETE). V2 42/42 per runtime with 120 nested rejection operations total, exact complete Node/Chromium report equality, 5040 physical steps, 12 worlds, no retained resources/errors. Lock regeneration, expected PH02 negative, build, E2E, artifact/inventory/static hashes passed; production advisory audit exit 0 with zero reported vulnerabilities at run time. No dependency or solver change.

AI engineering acceptance under owner-approved Solo Developer Mode, not independent human approval. Exact main baseline ae4dcb9435770bba2a2d03cdb627bf92c229985d, candidate ahead 26/behind 0, eight changed paths (one document, four Engine source/generated leaves, three test leaves). Accepted only the explicit four-body V2 profile and measured single-point support force/moment/impulse closure. The narrower original fixture and fork remain rejected. No general contact-wrench mapping, live Game load integration, motor attribution, full T1/T3, Q02/Q03/M02, release or gameplay claim. The documentary handoff changes only this plan, README, workflow index and native attribution review; verify exact ancestry, unchanged qualified non-document leaves and current main before guarded integration of PR #46. No new runtime execution claimed for documentary-only changes.
