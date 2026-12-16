# PH08 — V2 measured singleton load bridge screen

Stage11 / IT03 / Q03 / M02. Baseline `10a0655d92cfe709fc1f380813b6fbfd58bf9d23` (merged V2, 44/44 regression). Status PREPARED / NOT_RUN. Owner Game Construction, Engine public observation consumer. AI engineering review under approved Solo Developer Mode.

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
