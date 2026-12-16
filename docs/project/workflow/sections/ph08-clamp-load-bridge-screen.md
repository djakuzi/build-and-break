# PH08 — V2 measured singleton load bridge screen

Stage11 / IT03 / Q03 / M02. Baseline `10a0655d92cfe709fc1f380813b6fbfd58bf9d23` (merged V2, 44/44 regression). Status: bounded fail-closed diagnostic screen PASS; attributed transfer HOLD. Owner Game Construction, Engine public observation consumer. AI engineering review under approved Solo Developer Mode.

The qualified V2 beam has one native collider and one physical body. Do not invent two semantic parts or a rigid edge; the loose load is external, not a rigidly attached member. First test one actual beam part in a genuine PH05 registry and the unchanged production evaluator. A separate two-part registry with missing attribution must return uncertain coverage, never a successful edge load. No production code, API, lock, graph publication, live bindings or acceptance changes.

Matrix N=1/2/4, two registration orders, original 180 ticks and load drop. Measure the fixed final 30 logical ticks (actual dt approximately 0.5 s). The previous one-second window accumulated 1.0000000521540642 s, outside the existing capture dt <= 1 contract. Do not clamp or round actual dt. Accumulate gravity at mid-step beam COM, every positive signed target impulse on beam and moment about world origin using the qualified one-point solver anchor; include load contact as external to beam. Verify exactly one manifold per pair per step, one geometric and solver point, anchor/normal bounds unchanged, complete coverage. Required wrench from measured beam momentum delta (analytic cuboid inertia with measured mass, orbital and spin terms) divided by actual dt; external wrench from measured impulse totals divided by same dt. No balancing corrections, synthetic compensation or dropped component.

The independent balance predicate is the existing 0.001 N / 0.001 N m. If exceeded, evaluator must return uncertain balance with no loads. If within bounds, singleton may return ok with zero edges; this is not evidence of an internal connection. Classify observed results rather than require an artificial positive result. Missing coverage, stale representation, unsupported mapping and absent second-part attribution must reject with no loads. Six groups per configuration, 36 per environment, 2520 physical steps, six worlds, exact Node/Chromium report parity and zero retained worlds/errors/requests. A screen PASS means correct classification, not successful load transfer. Keep all measured residuals and actual dispositions. Next decision depends on results; full T1/T3, live load attribution and Q03 remain open.

## Actual first screen — 2026-12-16

[Run 49875493841](https://github.com/djakuzi/build-and-break/actions/runs/49875493841), job 153696866896, source `9b4306c60beea8dc928fd43af4667768ff96bc80`, workflow ba890c2303842d1e45f3208c6a6e7037f9b52126. Actual V2 retained experiment and bridge both PASS; overall CI FAIL because both new code leaves require Prettier formatting (root format stage fails). Root full acceptance not established. Canonical adapter/locked source checks and cleanup PASS. Node and Chromium complete bridge reports exactly equal, 36/36 groups each, 2520 steps and six worlds each, zero remaining owned worlds, no failures/cleanup errors/browser errors/external requests. All three target contacts present every measured substep; dt 0.5000000260770321 s. Force residual 1.955e-6 to 3.073e-6 N, below 0.001 N in all cases. Moment residual and actual unchanged evaluator disposition:

| N | Reverse | Residual N m | Result |
| --- | --- | --- | --- |
| 1 | false | 0.002109828 | uncertain balance |
| 1 | true | 0.001407734 | uncertain balance |
| 2 | false | 0.001619190 | uncertain balance |
| 2 | true | 0.000800611 | ok, zero edges |
| 4 | false | 0.001581911 | uncertain balance |
| 4 | true | 0.001584340 | uncertain balance |

Only one configuration admits the singleton capture; no internal edge load was calculated. Correct fail-closed classification is supported, not robust attributed load transfer. All negative controls pass. Do not select only N=2 reverse or change the balance tolerance. The moment discrepancy remains unresolved: current measured anchor reconstruction and gravity quadrature may contribute, but the result does not isolate a cause. Next investigate per-pair moment, pre/mid/post geometric anchor and solver anchor differences and interval integration with fixed diagnostic definitions; do not use retrospective minimum-error anchor selection as acceptance. Preserve the existing V2 and bridge oracles. Apply exactly the two hosted Prettier projections, rerun exact source before considering integration of test evidence. Production and main unchanged.

## Exact formatted rerun and fixed diagnostic extension — 2026-12-16

[Run 49885548838](https://github.com/djakuzi/build-and-break/actions/runs/49885548838), job 153732392325, source `7659629ba95c6702320d282d8e8f8d0d016bdbf0`: SUCCESS; canonical source, retained V2, both bridge runtimes 36/36, formatting, root 6/6 and cleanup pass. Exact Node/Chromium parity, all six force/moment residuals and dispositions reproduce the first screen. One singleton admitted, five uncertain balance. No internal edge load or robust bridge claim.

Diagnostic extension `ca7170fc10c5011f797b36b6cbfb4dc4ea164f44`: retain the same 30-tick interval, actual dt, six cases, 36 groups and solver-anchor capture. For each of top/bottom/load, independently accumulate signed contact impulse moments about the world origin at the reported solver anchor and at geometric beam-side contact anchors transformed by the pre-step pose, arithmetic pre/post midpoint and post-step pose. Record gravity moments at pre/mid/post COM and all 4 x 3 interval residual vectors against measured beam angular momentum change. Also record maximum absolute per-step residual in N m s per contact frame using midpoint gravity. All diagnostic vectors finite, count exactly 30*N, and solver/mid reconstruction must reproduce original moment residual within 1e-10 N m; original capture and acceptance remain untouched. These are diagnostic alternatives only, not qualified solver impulse timestamps or a basis for post-hoc best-frame selection. No production code, geometry, threshold or main change. Exact new runtime and format check pending.

## Moment-frame diagnostic outcome — 2026-12-16

[Run 49886095232](https://github.com/djakuzi/build-and-break/actions/runs/49886095232), job 153734348454, exact source `c80f5eb734c8455dc3e19893c1f287acd8296db0`: retained V2 and bridge diagnostic runtime PASS; complete Node/Chromium reports identical. Overall FAIL due to one new consumer formatting projection and root format failure. Cleanup PASS. All original six balance dispositions retained. All diagnostic denominators and original-oracle equivalence assertions pass. Interval residual norms in 0.001 N m (midpoint gravity):

| N | Reverse | Solver | Geometric pre | Geometric mid | Geometric post |
| --- | --- | --- | --- | --- | --- |
| 1 | false | 2.109828 | 2.810350 | 3.107194 | 3.404038 |
| 1 | true | 1.407734 | 2.827216 | 3.111527 | 3.395839 |
| 2 | false | 1.619190 | 2.966092 | 3.110060 | 3.254028 |
| 2 | true | 0.800611 | 2.994743 | 3.123674 | 3.252605 |
| 4 | false | 1.581911 | 3.049166 | 3.117009 | 3.184851 |
| 4 | true | 1.584340 | 3.096784 | 3.147056 | 3.197327 |

Across all 12 fixed combinations (four contact frames x three gravity frames), no common combination meets 0.001 N m in all six configurations. Solver anchors with post-step gravity are the numerical minimum in each row, but still admit only N=2 reverse. This is diagnostic, not proof of correct force application time. Geometric anchor variants are worse. Retain the original solver/midpoint oracle; no post-hoc acceptance selection. General attributed bridge remains blocked. The next eligible investigation is an isolated source-level review of the pinned SDK's actual solver wrench and integration order (no private runtime access or dependency change), not repeated arbitrary frame tuning. Apply exact hosted formatting projection; revalidate before accepting the fail-closed research record. Main unchanged.

## Final diagnostic screen acceptance — 2026-12-16

[Run 49886753357](https://github.com/djakuzi/build-and-break/actions/runs/49886753357), job 153736654716, exact source `69afcdcb3b58517fea5a68894b1f6faf61c62d32`: SUCCESS, canonical adapter, V2, bridge 36/36 each environment, format, root 6/6 and cleanup pass. Complete Node/Chromium reports identical, original six residuals/dispositions and all diagnostic frame results reproduced; zero retained worlds, browser errors and external requests. Accept fail-closed test evidence only, not a robust physical load bridge. One singleton admitted, five balance uncertainties, zero calculated internal edges. No tolerance or production change. AI engineering review under owner-approved Solo Developer Mode; no independent human approval. Exact main baseline 10a0655d92cfe709fc1f380813b6fbfd58bf9d23; three added test/document leaves only. Guarded integration of this research record is eligible after documentary-only ancestry and main readback.

Source provenance remains a separate prerequisite: public release-tag lookup for rapier.js v0.21.0 returned 404; the installed package version is not proof of the exact native Rust source revision. Do not equate current upstream master or the rejected fork with the pinned WASM. Next obtain installed package metadata, npm version provenance/gitHead (if present), wrapper source maps and native dependency lock from an exact identified upstream commit. Record unresolved ancestry explicitly; no raw WASM runtime access, new dependency or private API. General contact-wrench attribution and T1/T3 remain BLOCKED.
