# PH01.2a — Private Rapier SDK boundary compatibility evidence

**Decision:** PASS for the bounded compiler/runtime experiment. Select the independently compiled private SDK boundary as the next production integration candidate; direct package import in the original Engine compiler context remains FAIL. PH01.2b dependency admission pending, PH01 and PHY-A01/A02 not accepted, Q02 NOT_RUN as a complete gate. No production change, dependency admission, source rule supersession, or main integration.

**Owner:** Engine Physics / Architecture / Verification. Stage11 IT03 M02, PH01 / F10, ARCH-MD02/16–18/20, ARCH-MDR02, ARCH-PHYR07/08/14, TS-PER06/09, ROAD-PFQR01/02. Input main `9cf22e3f272601ce7fe171282119a47bcbfb95f8`; previous PH01.1 evidence `fbaf83338015e45d85ae54096f8969b789df31c9`; qualified experimental source `e6f8314b7c50eef903e3a406c098a1584a21a78b`, tree `bf2274342e7bcadcaa5be8d088b870774c7a97a7`. Work branch stage11/ph01-native-worlds. Remote-only execution. User authorized continuation and bounded technical decisions; no permanent CI or release authorization inferred.

Sources: [PH01.2 task packet](ph01-boundary-compatibility-plan.md), [PH01.1 failed declaration admission](ph01-artifact-evidence.md), [6.3 dependency rules](../../../stages/06-architecture/03-module-and-dependency-architecture.md), [6.8 physics](../../../stages/06-architecture/08-physics-architecture.md), [8.10 F10](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md), [8.11](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [8.25 DoR/DoD](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [8.26 C2 review](../../../stages/08-roadmap/26-effort-estimation-and-change-control.md), [actual declaration checker](../../../../tests/architecture/boundary-declarations.mjs), [experiment implementation](../../../../engine/tests/qualification/ph01BoundaryQualification.mjs).

## 1. Hypothesis and independent compiler programs

Use the exact original @dimforge/rapier3d-compat@0.21.0 package; no alternate SDK, package patch, unsupported deep path, skipLibCheck or ambient shim. Private experimental TS program checks the genuine package root and all transitive declarations, strict=true, types=[], skipLibCheck=false, target ES2022, module ESNext, resolution Bundler; ES2022 + ESNext.Disposable + DOM exclusively in this isolated compiler experiment to satisfy generated upstream loader type references. Explicit source-symbol audit rejects direct platform symbols and unauthorized imports; the fixture itself uses no DOM, Node, ambient time or network API. Generate JS and declaration by actual TypeScript emit with noEmitOnError=true. Independent consumer program imports the generated JS path (resolves actual generated declaration); ES2022 only, strict=true, types=[], skipLibCheck=false, noEmit=true. Not a hand-authored replacement SDK declaration or a compiler exclusion claimed to be a full-source proof.

| Actual observation | Private experimental program | Independent consumer program |
| --- | ---: | ---: |
| Compiler diagnostics | 0 | 0 |
| Total program inputs | 103 | 59 |
| SDK declaration inputs | 43 | 0 |
| Platform library inputs | 1 (lib.dom.d.ts) | 0 |
| Authored fixture source audit issues | 0 | — |

The 43 input declarations are the closure of the package root, not all 45 declaration files in the archive. Actual emitted contract contains no imports or platform types:

```ts
export interface iProbeWorld {
    step(): void;
    position(): number;
    dispose(): void;
}
export declare function prepareProbeRuntime(): Promise<void>;
export declare function createProbeWorld(velocity: number): iProbeWorld;
```

This fixture interface is not approved production iPhysicsWorld or a general solver API. Ownership and stale-token contract remain PH01.3 work.

## 2. Exact provenance and reproducibility

Both runs: qualified hosted Ubuntu24.04, Node v24.23.0, npm 11.21.3, TS6.0.3 from unchanged root lock. Scratch lock root + exact single Rapier package, no scripts executed, SHA512 matches PH01.1 observed archive integrity. Scratch lock SHA256 4b164fb458ad2176776e0bafcbe69b8fb927b313b94794133aa776cc8d8eb061. Actual installed ESM SHA256 02dc6a4e2fffc013bab08fbb44fa68f501d8303615e9afe4c7d89ad4eedda0d0, actual generated vendor declaration rapier_wasm3d.d.ts SHA256 2f6b7f3ed27b9d94695969a3592548e15dd3550f03031fd90b6badcbf5b1bd63, verified against PH01.1. Root package-lock SHA256 b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83 preserved. No new root package.

| Output | SHA256 (identical across both runs) |
| --- | --- |
| Authored scratch adapter.ts | 8c6f1a24eca21d2a47cd4c3f99dea27dcd2ed440bc5870f1f7cf0c0ad0b7a3ef |
| Compiler emitted adapter.js | e15c2971f61b49083cf2a5ca0560e7b72e3d33beef30d7b599d7710fbd1944a0 |
| Compiler emitted adapter.d.ts | f5f32ee97a9ce8f0d1f5b2e5d1756efe07240dba4800b1f62a01159b0cc373c3 |

Two observations on exact same fixture/qualified toolchain; not cross-platform build reproducibility or an independent rebuild of Rapier WASM.

| Run | Candidate | Observed |
| --- | --- | --- |
| [47953783932](https://github.com/djakuzi/build-and-break/actions/runs/47953783932), job147098390544 | e78c3ca9f41cf1c2d58bd62191a0e118264cca0b | Boundary exit0, Node/browser 8/8 each, 4/4 negatives, lint0, format1, root-check1 with test NOT_RUN; overall FAIL retained |
| [47954061210](https://github.com/djakuzi/build-and-break/actions/runs/47954061210), job147099361331, workflow be437d2973eef908b109d5bce2e404f33a2fb074 | e6f8314b7c50eef903e3a406c098a1584a21a78b | SUCCESS, exact Prettier output applied, boundary0, lint0, format0, root-check0; identical emitted hashes |

## 3. Negative controls and actual runtime

| Deliberately changed input | Independent observed rejection |
| --- | --- |
| Direct SDK root import in ES-only consumer | 49 compiler diagnostics, 43 vendor declaration inputs |
| Export Rapier.World from otherwise typed private adapter | Actual emitted declaration causes 49 diagnostics in independent consumer and 43 vendor inputs |
| Add document.title to private source | Private compiler has zero errors; independent source AST rejects PLATFORM:document and PLATFORM:title |
| Pass string to native setLinvel | Real TS2345 compiler diagnostic |

All four controls detected in both runs. No mutated fixture committed. Source audit is a bounded fixture checker, not complete enforcement for arbitrary production code; production requires stronger all-source and graph checks including alias, reexport, dynamic import, references and platform-global escape paths.

Actual runtime uses emitted JS (not a mock or transpiled substitute) through the neutral surface in Node and Vite-bundled Chromium 159.0.8154.6. Eight checks per environment: neutral surface, initial poses, first advanced, second unchanged, second advanced, disposed rejects, survivor, all owned freed. Two independent worlds with fixed dt1/60s and velocities1/2m/s, analytical tolerance0.0002m. Survivor x=2.033332109451294 vs independent expected 2+2/60m. Node and Chromium matched in this fixture; no general determinism guarantee. Both ownedRemaining=0, browser errors=[] and external requests=[]; scratch cleanup completed. Logical owned count is not actual heap leak measurement. No public raw SDK object. Direct SDK native observations remain in PH01.1; no full native opaque reference lifecycle, restore remapping, init failure retry or all body kinds asserted here.

## 4. Final regression and scope

Final hosted workflow status success. Root install and lock integrity checks passed; exact source checkout and final clean diff checked. Boundary runner exit0, eslint0, prettier0, npm run check exit0 with real Engine/Game typecheck PASS, actual architecture evidence PASS and 19/19 Vitest. No fresh root build/E2E/artifact execution (no production input changed). Separate actual browser experiment executed. Prior PH01.1 direct type FAIL is not relabeled; current root strict headless checker passes because no Rapier source admitted. Both conditions remain explicit. All 374 original main files identical by path/mode/blob; experiment source had 380 files; only two new files relative to PH01.1. Final DOC-only packet updates this plan and adds this evidence; no other edits. No workflow in working source, no merge to main.

## 5. C2 architecture review candidate and integration requirements

Class C2 (8.26 cross-owner path/import/compilation boundary); no C3 solver replacement and no scope/acceptance reduction. Alternatives: direct import fails actual compiler; adding DOM to Engine/Game invalidates current invariant; skipLibCheck or fabricated declaration hides failure and rejected; changing solver/packaging not warranted by current native evidence. Selected technical candidate: separate typed private SDK compile and automatically generated neutral contract. Original ARCH-MD02/16–18 and Engine rules remain in force; proposal does not authorize an unscanned private path.

Next PH01.2b scoped F10 packet must explicitly review and version the exact private owner/leaf and compiler boundary, generated artifact ownership and build/dependency ordering, root lock/package integrity (only the pinned package), license/notice disposition, no DOM/Node in actual Engine/Game ES-only consumer programs, and keep source/runtime graph traversing actual private implementation. No public SDK objects or imports elsewhere. Verify full vendor declaration program with skipLibCheck=false, default-deny all private imports/globals, deterministic generated JS/d.ts and fail-closed missing/stale output detection, actual resolution for TS/Vite/runtime, both independent compiler contexts and all production source leaves, negative SDK leak/direct import/platform/global/graph/missing-output controls, actual consumer/runtime and all affected regressions. New material decision must explicitly identify source rules and owner/consumer review before production integration. Exact F10/PH01.2b allowed paths and evidence/rollback set in next packet. No new public contract until reviewed. PH01.3 actual typed opaque refs, foreign/stale rejection, native cleanup/restore association and failure policy follow admission; PHY-A01/A02 and Q02 remain incomplete. No risk closure or main integration from this experiment.
