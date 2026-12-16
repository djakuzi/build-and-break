# PH08 — Rapier provenance and recycled contact anchor research

Stage11 / IT03 / Q03 / M02. Baseline `6c8696d7e5d780497be7cb4457765a6e70c69992`. Status SOURCE_METADATA_MATCH / NATIVE_BUILD_ATTESTATION_UNVERIFIED / RESEARCH_NOT_RUN. No production modification or solver adoption.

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
