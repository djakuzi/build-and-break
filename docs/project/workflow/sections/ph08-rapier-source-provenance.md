# PH08 — Rapier provenance and recycled contact anchor research

Stage11 / IT03 / Q03 / M02. Baseline `6c8696d7e5d780497be7cb4457765a6e70c69992`. Status SOURCE_METADATA_MATCH / NATIVE_BUILD_ATTESTATION_UNVERIFIED / ISOLATED_NODE_RESEARCH_PASS / BOUNDED_ENGINE_AND_GAME_QUALIFICATION_PASS / FULL_REGRESSION_PASS. No production modification or solver adoption.

## Actual artifact evidence

[Run 49891076743](https://github.com/djakuzi/build-and-break/actions/runs/49891076743), job 153751950440, temporary workflow 21b86d18282fbabb46ffa906e00aae5d7b5760d0, exact baseline above: SUCCESS. Installed and registry versions 0.21.0; registry integrity equals lock; WASM SHA256 17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b. Registry gitHead b716d375efc0201003f0cd9ef7168eee0b62c177, repository dimforge/rapier (not rapier.js), GitHub commit resolves to Release 0.36.0, tree 3725fd0a723f16087550e8a781e72ed172660a17. Cargo manifest declares 0.36.0 and Parry 0.31.1. Installed metadata Apache-2.0, no installed gitHead. Registry offers SLSA v1 attestation URL, not yet cryptographically verified. Both source maps contain 39/39 embedded wrapper sources; CJS SHA256 653b48d17283e1011dc72377ec8e6c9da5ca5c1dc0634672917038d1e26cb55f; MJS SHA256 2e24c2791d3e50590ab464eb54f31840965b2b773e88b70e4326d0b8cd5ba19b. Metadata ancestry is supported; exact compiler inputs and reproducible native build not established.

## Source-level hypothesis

At the registry-identified commit:
- [narrow_phase.rs L232–315](https://github.com/dimforge/rapier/blob/b716d375efc0201003f0cd9ef7168eee0b62c177/bindings/typescript/src/geometry/narrow_phase.rs#L232-L315): geometric impulse is read from point data; solverContactPoint resolves two body-local anchors against current bodies and returns their midpoint.
- [contact_with_coulomb_friction.rs L196–226](https://github.com/dimforge/rapier/blob/b716d375efc0201003f0cd9ef7168eee0b62c177/src/dynamics/solver/contact_constraint/contact_with_coulomb_friction.rs#L196-L226) and generic_contact_constraint.rs L151–165: torque Jacobian uses stored frozen lever arms, not arms recomputed from current solver poses.
- [pair_update.rs L112–125](https://github.com/dimforge/rapier/blob/b716d375efc0201003f0cd9ef7168eee0b62c177/src/geometry/narrow_phase/pair_update.rs#L112-L125): pairs with active hooks bypass recycling. L658–687 stores frozen arms on full update.
- [integration_parameters.rs L302–316](https://github.com/dimforge/rapier/blob/b716d375efc0201003f0cd9ef7168eee0b62c177/src/dynamics/integration_parameters.rs#L302-L316), L425–427: contact recycling and clustering default enabled. The reviewed public TS integration-parameter wrapper has no recycling setter.
- Public TS PhysicsHooks FILTER_CONTACT_PAIRS / COMPUTE_IMPULSE permits an explicit always-admit filter on this isolated fixture. It does not expose actual frozen arms. A filter may affect execution beyond recycling; results are hypothesis evidence only.

This provides a concrete candidate mechanism for the observed moment discrepancy: a returned current world midpoint need not represent the historical lever arm used by the solver. It is not proof of the cause or that exact pinned WASM follows every inspected source branch.

## Frozen isolated next experiment

Use the exact locked public SDK only, outside Engine production code. Compare default versus beam FILTER_CONTACT_PAIRS with always-COMPUTE_IMPULSE callback, all fixture collision/solver groups identical, no other physical settings changed. V2 geometry and initial drop, N=1/2/4, two registration orders, 180 logical ticks, final 30 ticks, 12 worlds / 5040 steps. Independent measured momentum delta, actual dt, complete positive one-to-one contact coverage, signed solver-point moment plus midpoint gravity, 0.001 N / 0.001 N m bounds. Record every residual and hook call count; verify hook callbacks active in measurement window, no unknown pair admitted. Do not select only good N/order or retune criteria. Compare default control with prior Engine observations; differences limit interpretation. Public SDK probe is Node-only research, not Engine acceptance or general contact wrench proof. Even 6/6 in intervention requires separate design/performance/semantic review and actual Engine Node/Chromium qualification before any production change. No raw fields or snapshots decoded, no dependencies changed. General T1/T3, Q02/Q03/M02 remain open.

## Actual paired intervention — 2026-12-16

[Run 49891667205](https://github.com/djakuzi/build-and-break/actions/runs/49891667205), job 153753985712, exact source `9bea21efaf0bcddc427082ed8390d0046b4ae0b6`, temporary workflow 62a6d2e4baedde83b8c760510eea7cb4fb96cbd5: SUCCESS. Pinned package provenance repeated; all 12 worlds disposed, 5040 steps. Both arms have complete positive single-point coverage of all three targets throughout the final 30 logical ticks; all eligible. Default controls reproduce previous public Engine force and moment residuals within 1e-12 N/N m. Actual dt 0.5000000260770321 s. No unknown hooks; default calls zero; intervention measured calls exactly 90/90/180/180/360/360, total calls 539/539/1079/1079/2159/2159.

| N | Reverse | Default moment residual N m | Filter moment residual N m | Filter force residual N | Filter disposition |
| --- | --- | --- | --- | --- | --- |
| 1 | false | 0.002109828 | 0.000929264 | 9.38339e-7 | within |
| 1 | true | 0.001407734 | 0.000956795 | 9.01807e-7 | within |
| 2 | false | 0.001619190 | 0.000447701 | 1.35148e-6 | within |
| 2 | true | 0.000800611 | 0.000452215 | 1.58944e-6 | within |
| 4 | false | 0.001581911 | 0.000228837 | 2.50364e-6 | within |
| 4 | true | 0.001584340 | 0.000228038 | 1.00794e-6 | within |

Default within 1/6, intervention within 6/6. Maximum geometric/solver point distance reduced from 0.00447966547 m to 0.00035069858 m; max normal tilt increases to 0.000454155 (still within original 0.0011). Trajectory changes: default final beam x 0.99703–0.99799 m, intervention 1.01601–1.01701 m; default final load x 2.00402–2.00593 m, intervention 2.01663–2.01866 m. This is a material physical intervention, not an observation-only fix; no equivalence claim. N=1 reverse margin only 0.0000432052 N m, so robust transfer beyond this frozen fixture unproved. No direct recycling flag or frozen-arm readback; public callback comparison corroborates but cannot uniquely isolate native cause. Node only; no Engine, Chromium or internal edge load acceptance. Preserve all original results and V2 profile. General T1/T3, PH04, PH06, Q02/Q03/M02 remain open.

## Next bounded qualification decision

Evaluate a separately named experimental Engine profile, never change the existing V2 default. Before production adoption require exact explicit filter semantics, callback lifetime/exception safety, no accidental widening of collision/solver groups, unchanged legacy behavior, bounded registration/order and resource tests, fixed V2 geometry and identical force/moment oracles, and strict Game singleton balance across all six cases in both Node and Chromium. Retain the default controls and both old screens. General collision filtering, performance, tangential/multipoint moments and internal part attribution remain outside this experiment. No selection of favorable N/order or revised tolerances. First inspect existing public profile admission and native world ownership to determine the smallest safe change. Source attestation verification still open.

## Experimental Engine candidate — 2026-12-17

Separate profile `ph08-two-pad-clamp-filter-v1` only: same strict V2 shape, gravity, topology and no-effect admission, beam collider alone has public FILTER_CONTACT_PAIRS; native registry verifies expected flags. Before every step, precompute disjoint beam/other handle sets from verified registry. Hook admits only known beam-to-target pair with COMPUTE_IMPULSE, flags unknown/sensor invocation without throwing across native boundary, checks nonzero callback count and faults after native return on any violation; no callback/native object exposed. Existing PH03 and V2 call world.step(queue) without hooks. No new dependencies, no general filter API. Existing public fixtures parameterized with opt-in --filter: keep default clamp 42 groups and bridge 36 groups unchanged; filtered clamp retains original 42 groups including 10 nested admission negatives/case, filtered bridge requires all six strict singleton balances (no zero-edge claim beyond singleton), both Node/Chromium. Native trajectories may differ; no production adoption. Canonical compiler/formatter output and full regression must be verified before integration. Actual NOT_RUN.

## Actual filtered profile qualification — 2026-12-17

First candidate [49912355490](https://github.com/djakuzi/build-and-break/actions/runs/49912355490) failed formatting before runtime; hosted canonical compiler and formatter projection applied exactly in 917c31cedc4eb218a1a6400f8192e805e99f8197. Exact rerun [49949298417](https://github.com/djakuzi/build-and-break/actions/runs/49949298417), job 153956838512, workflow 3101d5766a28b8b46bf125b3f7224e111870fc73: SUCCESS. All four public harnesses PASS, full Node/Chromium reports identical for each. Default V2 42 groups, default bridge 36, filtered clamp 42, filtered bridge 36 per environment; 312 total groups, 20160 physical steps, 48 worlds disposed; zero remaining worlds, failures, browser errors or external requests. Canonical compiler/format, root six-stage gate and cleanup PASS. Default force and moment observations reproduce prior runs; original singleton remains 1/6 admitted. Filtered clamp measured top 17.799228–17.816783 N, bottom 47.229211–47.246768 N, distal load 9.809991–9.809994 N; changed trajectory is intentional, no equivalence claim.

| N | Reverse | Filtered force residual N | Filtered moment residual N m | Actual Game disposition |
| --- | --- | --- | --- | --- |
| 1 | false | 9.3833926e-7 | 0.0009292640 | ok |
| 1 | true | 9.0180699e-7 | 0.0009567948 | ok |
| 2 | false | 1.3514813e-6 | 0.0004477014 | ok |
| 2 | true | 1.5894435e-6 | 0.0004522148 | ok |
| 4 | false | 2.5036428e-6 | 0.0002288372 | ok |
| 4 | true | 1.0079436e-6 | 0.0002280379 | ok |

All six filtered singleton captures accepted by unchanged evaluator; no internal edges or general load attribution established. Preserve default unhooked profile, narrow geometry and admission. Shared adapter changed: require full historical regression including PH03 acquisition fault injection, PH04 passive sandbox, V2, compound contacts, original bridge and both filtered harnesses before merging. No claim of full PH08 or M03 readiness. Native build attestation verification remains open.

## Full regression and bounded engineering acceptance — 2026-12-17

[Run 49949664043](https://github.com/djakuzi/build-and-break/actions/runs/49949664043), job 153958079568, exact candidate `d760dc12db0989d4218deba4b0b1b7cdc6ec2dfb`, temporary workflow 98839da383f80699c6411020e850b1ee95d96082: SUCCESS, all 47/47 gate exits zero (44 historical plus bridge V2, filtered clamp, filtered bridge). Exact npm lock regeneration and pinned artifacts PASS, sandboxed PH04 passive preflight Chromium 159.0.8154.6 PASS, expected PH02 world-query negative control retained, E2E/build/artifact/inventory/static bytes PASS, production npm audit reports 0 vulnerabilities at execution. Both default and filtered harnesses retain full Node/Chromium parity, 312/312 named groups; all six filtered singleton balances reproduced and legacy 1/6 disposition unchanged. No general contact or internal edge qualification; only exact opt-in fixture admitted. AI engineering acceptance under approved Solo Developer Mode; no independent human review claimed. Final documentary descendant requires exact diff and unchanged main before integration. No fresh native rerun is claimed for a documentation-only descendant. Full PH08, T1/T3, Q02/Q03/M02 remain open.

## Independent next research

Temporary workflow ae0d492f83aae8b967a2d4d202b04032f728aedb pins prior main 6c8696d7e5d780497be7cb4457765a6e70c69992 for a standalone Node SDK screen. Replace the single beam cuboid with two actual contiguous cuboids (half extents 0.6/0.1/0.1, centers x local +/-0.6, mass 1 kg each), same rigid body, actual distinct collider handles. Retain V2 supports and load. Both default and filtered arms, N=1/2/4, two registration orders, 12 worlds, 5040 steps. Independent part momentum with v_i=v_com+omega cross r_i, spin inertia per half diag(m/3 * (0.02,0.37,0.37)), orbital term about origin, gravity per half and actual per-collider contact impulse. Expected left/top,left/bottom,right/load only, fail closed for absent/multipoint/foreign contacts. Compare aggregate part momentum against full body analytic momentum. Use unchanged 0.001 N/N m group residual, fixed cut reference (1,0,0), independently reconstructed left and right cut estimates; nominal static comparator +19.62 N y, +15.696 N m z on right, research bounds 0.1 N and 0.5 N m. No retrospective selection, no invented physical attribution, no Game evaluator or Engine profile claim. Results pending. This research is independent of the pending merge and does not qualify a live joint or split/merge operation.
