# PH08 — two actual collider segments, measured nonzero cut

Baseline `7c6512c6f5febec5f0a6892a6600ae21d95fce02` (merged PR48, full 47/47 regression). Scope bounded test-only research toward M03, not live structural publication or general T1/T3.

## Actual independent SDK screen

[Run 49950306875](https://github.com/djakuzi/build-and-break/actions/runs/49950306875), job 153960247807, workflow ae0d492f83aae8b967a2d4d202b04032f728aedb, prior main 6c8696d7e5d780497be7cb4457765a6e70c69992. Exact pinned official SDK, Node only, no Game evaluator. Frozen method and criteria in [source provenance](ph08-rapier-source-provenance.md). SUCCESS execution; 12 worlds disposed, 5040 steps. Both arms all eligible, all three expected pairs present each measured step, no unexpected manifolds/hooks; all nominal research bounds satisfied. Default 0/6 strict balance, filter 6/6. Do not equate the execution SUCCESS with all arms passing balance.

| N | Reverse | Default moment residual N m | Filter moment residual N m | Filter force residual N | Right cut Fy N | Right cut Mz N m |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | false | .002108968 | .000930136 | 1.774835e-6 | 19.619990 | 15.976988 |
| 1 | true | .001408355 | .000953854 | 1.070482e-6 | 19.619988 | 15.979703 |
| 2 | false | .001618913 | .000447851 | 1.425869e-6 | 19.619987 | 15.964173 |
| 2 | true | .001888159 | .000452540 | 1.432535e-6 | 19.619988 | 15.968781 |
| 4 | false | .001581642 | .000230002 | 2.352553e-6 | 19.619996 | 15.975063 |
| 4 | true | .001584093 | .000227057 | 8.628757e-7 | 19.619995 | 15.973185 |

Actual mass/COM and independently computed full-body momentum identities satisfy predeclared bounds. Part momentum summation differs from full analytic linear/angular momentum by at most 3.389e-21 N s / 7.794e-20 N m s respectively. Filter maximum beam displacement 0.017005 m, load displacement 0.018717 m, point distance 0.000350694 m, normal tilt 0.000454159. All within prior fixture research bounds. The two half-cuboids are actual distinct colliders on one rigid body, not a native breakable joint. Cut loads are reconstructed interval-equivalent wrenches at fixed world reference (1,0,0), not a direct native joint measurement or a point tracking the moving physical seam. Static nominal comparator 19.62 N / 15.696 N m is approximate; the body moves. Never silently treat that fixed point as the current world edge anchor. N=1 reverse margin only 4.615e-5 N m. General multipoint, friction, motor, arbitrary geometry, split/merge and performance remain unqualified.

## Next bounded Engine/Game candidate (NOT_RUN)

Separate opt-in profile, exact two touching half-cuboids (centers +/-0.6 on original beam, mass 1 kg each), original top/bottom/load, 4 bodies / 5 colliders. Filter hooks only two beam colliders, admitted pairs exactly left/top, left/bottom and right/load; any unknown pair faults after native callback returns, no exception across native boundary. Preserve V2 and filtered singleton byte-level/runtime behavior and original force/moment oracles. Verify exact distinct token association with descriptor roles independent of body/child registration order; no inferred split of one collider. Keep strict geometry and effect restrictions, duplicate/foreign/capacity/missing/malformed admission controls. No production graph mutation.

Use actual public state and copied observations; measure fixed final 30 logical ticks, N=1/2/4, two registration orders; aggregate part mass, COM and momentum identities against full rigid body independently. Build genuine PH05 registry of two part IDs and one rigid edge, bind unique collider tokens to corresponding part IDs within the fixture only. Measure each part's required and external wrench separately about world origin (gravity included), no correction/rebalancing. Capture exact graph and representation revisions and actual dt; full6 edge. For Game edge anchor use measured final beam pose transformed local seam origin, frozen for interval-equivalent wrench; shift independent left/right cut moment to that same world point, not the fixed research reference. Record both references explicitly; preserve strict .001 N / .001 N m group balance, compare returned edge wrench to independent right-side cut and opposite left-side cut within physically justified group-residual + reference-shift bound. Keep nominal fixed-reference comparator separate (0.1 N and 0.5 N m research bounds); nonzero force/moment mandatory. Test missing/swapped/stale/unsupported mapping before evaluator admission, no fabricated loads, no retrospective correction. Node/Chromium parity, resource disposal, original harnesses and full historical regression required before integration. Actual edge is semantic only, no native joint reaction claim. Full PH08/Q03/M02 remain open.

## Implementation candidate

New separate profile `ph08-two-segment-cut-v1`; exact two child offsets, geometry, density, pair allowlist and 4/5 registry admission. Original profiles untouched in behavior. Game fixture tests 11 named groups per N/order (66 per environment), with actual typed PH05 registry and unchanged evaluator, independent left/right reconstructed cut estimates, final measured seam and fixed nominal reference, explicit negative binding controls, disposal. Binding checker is fixture-local, not general live authority. First hosted projection compiles/formats source and reports exact diff before any canonical qualification; generated adapter in candidate remains previous until exact projection applied. No test claim yet.

## Exact committed qualification and bounded acceptance — 2026-12-17

Hosted projection run [49951116550](https://github.com/djakuzi/build-and-break/actions/runs/49951116550) passed 66 groups in each environment on the formatted/compiler-projected tree. Exact five-file projection committed at `809e7fe7cffaa156e4337f198df05d80d8e36bf3`. Fresh exact committed [49999708367](https://github.com/djakuzi/build-and-break/actions/runs/49999708367), job 154122765933, workflow 17b3376ddc5ce348d1251cff40ae47f82b7095ce: SUCCESS, all 48 distinct gates exit zero. Lock regeneration, sandboxed PH04 passive preflight Chromium 159.0.8154.6, expected PH02 negative control, build, E2E, artifact inventory and static bytes PASS. Production audit reports zero vulnerabilities at execution; not a security guarantee. Five public clamp/bridge harnesses: 444/444 named groups across Node and Chromium, exact full report parity per harness, 25200 steps and 60 disposed worlds, zero retained worlds, failures, cleanup errors, browser errors or external requests. New cut harness 132/132 groups, 5040 steps and 12 worlds included in those totals. All six attributed tree results ok/approximate, one edge, actual dt 0.5000000260770321 s. No general native joint measurement.

| N | Reverse | Group force residual N | Group moment residual N m | Right edge Fy N | Right edge Mz N m (final measured seam) |
| --- | --- | --- | --- | --- | --- |
| 1 | false | 1.7748346e-6 | .000930136288 | 19.619990123 | 15.653192105 |
| 1 | true | 1.0704825e-6 | .000953853548 | 19.619988174 | 15.665663345 |
| 2 | false | 1.4258686e-6 | .000447850515 | 19.619987474 | 15.643429605 |
| 2 | true | 1.4325353e-6 | .000452539759 | 19.619988053 | 15.643369385 |
| 4 | false | 2.3525530e-6 | .000230002248 | 19.619995587 | 15.641479669 |
| 4 | true | 8.6287571e-7 | .000227056524 | 19.619994740 | 15.640845802 |

Strict .001 N / .001 N m unchanged; N=1 reverse margin only 4.6146452e-5 N m. Actual negative mapping controls and bounded admission pass. Accept only this opt-in two-collider single rigid body and fixture-local semantic graph binding, not arbitrary geometry, a live native joint, continuous fracture, or general mapping authority. Full PH08 T1/T3, PH04 motor/work/CCD, PH06, Q02/Q03/M02 remain open. Under Solo Developer Mode this is AI engineering acceptance, no separate human review claimed. Final documentation-only descendant must have unchanged runtime tree and main base before merge; no fresh native run on that documentary descendant claimed. Next prioritize PH04 bounded actuation and work evidence for first playable scope; retain existing C3 authorization and runtime safety holds.
