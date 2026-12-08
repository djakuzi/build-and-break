# PH01.3b.2b — Public technical Physics contract preparation

**Status:** COMPLETED for the bounded public contract; see [actual public qualification](ph01-public-physics-evidence.md) and [final acceptance](ph01-final-acceptance.md). Predecessor PH01.3b.2a evidence remains [here](ph01-handle-reuse-evidence.md). Input f673efb7dc825eb2f4a455431633d7a74e96ff40, tree a32efdeca215eed17f3069777b119ceab89952fe; main 9cf22e3f272601ce7fe171282119a47bcbfb95f8. Stage11 IT03 M02, PH01, PHY-A01/A02, ARCH-PHY01–05/23–26, ARCH-MD04/16–18/20. Owner Engine Physics / Architecture / Verification; Game consumer and Client build impact reviewed against owner instructions, distinct human sign-off not claimed.

Sources: [handle reuse plan](ph01-handle-reuse-plan.md), [joint/snapshot evidence](ph01-joint-snapshot-evidence.md), [lifetime evidence](ph01-world-lifetime-evidence.md), [C2 private compiler evidence](ph01-f10-compiler-integration-evidence.md), [6.8 physics](../../../stages/06-architecture/08-physics-architecture.md), [6.3 dependency architecture](../../../stages/06-architecture/03-module-and-dependency-architecture.md), [8.11 PH01](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [8.26 change control](../../../stages/08-roadmap/26-effort-estimation-and-change-control.md), [Engine AGENTS](../../../../engine/AGENTS.md), [Game AGENTS](../../../../game/AGENTS.md).

## Proposed minimal contract, not yet effective

Expose only bounded technical readiness, owned world, distinct body/collider/joint reference and trusted snapshot/association contracts through exact @engine. Use explicit named exports from physics/index.ts, then root index.ts, with separate authored neutral types rather than inferred SDK/generated aliases. Candidate names preparePhysicsRuntime, getPhysicsRuntimeStatus, createPhysicsWorld, restorePhysicsWorld, iPhysicsWorld, iPhysicsBodyRef, iPhysicsColliderRef, iPhysicsJointRef and neutral snapshot/key/association types. Require explicit fixture profile selector (ph01-x-axis-v1) with zero gravity and fixed 1/60s substep; scalar coordinates and velocity along X in SI, fixed/dynamic only, ball collider and fixed impulse joint only. This is a bounded technical qualification profile, not the general 3D descriptor, Math, event, query, motor or mass contract planned in 6.8. No general physics/game readiness claim, no silent fallback to this profile for unsupported requests. Preserve runtime identity validation, ownership, terminal module failure and explicit disposal; no numeric handle, native object, mutable snapshot bytes or stable Game IDs. No added Game production mechanics or Client integration.

Separate neutral public type leaf and implementation; do not export the existing qualificationWorld fixture or createQualificationWorld. Use a single new exact world composition leaf as a second authorized consumer of verified generated projection (runtime named imports only, no exported/inferred generated types). Existing qualification-only consumer remains restricted. Retain all original source vertices, type/runtime graph and private compiler proof. Version C2 refinement of CHG-PH01-PRIVATE-RAPIER-01; exact edge from the new composition leaf only, no owner DAG change. Validate allowed import/export symbols and explicit public signatures, reject reexports, unauthorized extra paths and missing required edges, maintain old controls. Review static import evaluation: importing @engine or existing Game must not initialize WASM or create a world; test actual uninitialized state before explicit prepare. Keep unchanged headless ES2022 consumer contexts; no SDK or platform declarations in closure. Do not claim original root export count remains unchanged after intentional extension.

## Proposed exact implementation leaves (not exercised in this preparation)

- engine/src/index.ts
- engine/src/physics/index.ts
- engine/src/physics/world/world.types.ts
- engine/src/physics/world/createPhysicsWorld.ts
- tests/architecture/boundary-policy.mjs
- tests/architecture/boundary-gate.mjs
- tests/architecture/private-rapier.mjs
- engine/tests/qualification/ph01IntegratedBoundary.mjs
- engine/tests/qualification/ph01PublicPhysics.mjs
- game/tests/qualification/ph01PublicPhysicsConsumer.ts
- docs/project/workflow/sections/ph01-public-physics-plan.md
- docs/project/workflow/sections/ph01-public-physics-evidence.md
- Temporary hosted workflow only on stage11/ph01-hosted-verification, .github/workflows/ph01-native-qualification.yml.

Before implementation, re-evaluate exact leaf list and actual compiler/test resolver contexts; if additional files needed, update packet with reason before edits. No dependency or lock change. No main integration before PH01 final acceptance. No permanent CI or release authorization.

## Exit and independent oracle

Predecessor full successful run and report recorded in this handoff. Qualify exact explicit public export list and semantic neutral declarations; actual ES-only compile of Game-owned test consumer using exact @engine alias, negative cross-kind/wrong profile, forbidden deep import, SDK leakage/reexport and direct private source/generated/qualification fixture imports. Actual resolver graph includes all public composition and private source edges; new required edge missing control; independent generated byte verification. No bypass of previous 16 boundary controls. Actual Node and Chromium public API runtime, before-prepare rejection, concurrent preparation, independent worlds, native pose oracle, foreign/forged/stale refs, cascade, snapshot restore and fresh tokens, dispose and survivor; public capability must preserve previously qualified private semantics, no adapter replacement or fake. Re-run lifetime, joint/snapshot, handle observations, F09, strict architecture, type contexts, existing unit/E2E/build/artifact and static-byte regression. Capture actual source, outputs, run IDs and commands/exits. Public Game consumer test does not constitute gameplay implementation. PH01.4 full acceptance, final mapping and main integration remain distinct. Any failed/missing requirement keeps candidate unaccepted.

## Implementation decision

Exact PH01 profile selected. Public wrapper functions use only explicit neutral return types and call the existing verified capability without a second native registry. Public type leaf authored independently. Exact C2 seam uses a second runtime-only import to the projection; named import/export topology and declared return types audited, no change to vendor compiler or generated bytes. Game consumer fixture compiled separately with its actual alias and ES-only options, then executed in Node and Chromium via the existing pinned Vite tooling. No new dependency or root configuration. All changes remain isolated until final acceptance.
