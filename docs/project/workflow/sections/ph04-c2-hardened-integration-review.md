# PH04.C2 — hardened candidate technical review and conditional integration packet

**Status: technical delta reviewed; material decision OPEN; integration BLOCKED.** This is an agent re-review, not independent human approval, an active lease, or full qualification.

## Exact scope and source inspection
Main observed at 017a647a7964ad77b589b6c04957cc3269b355ac. Hardened head 19fc2d55468eaa558f869498b52560e20d90948e is 30 ahead / 0 behind, ten changed paths. Compared to original compiled draft b503fc7bb838afa5de009c2a17994b347d830070 it is 3 ahead / 0 behind, adapter +17/-2 and generated JS +13/-2 only. Inspected both source patches c2ad03a0a21d9afad5f665abee8395c6493993f5 and 796e6410dad077022369f31818400260028c3c2e and actual hardened adapter readback, registry verification, joint creation and public call sites.

- F14: fixed readback compared with copied authored pose, translation norm <=1e-6m and shortest quaternion chord <=.00049. Existing finite/range and normalized-quaternion guards precede comparison; q/-q accepted. Registry verification calls readBody for each registered body; step verifies before/after native step. This is bounded pose tolerance, not bitwise invariance; .00049 was the existing frame-compatibility tolerance, not an independently approved new fixed-pose requirement.
- F15: registry rejects nonzero collider friction, consistent with proposed zero-friction profile. Not a complete audit of every native material property; density, restitution, shape and damping tampering not established by this probe.
- F16: retain union instanceof guard for TypeScript narrowing, then require descriptor-specific native wrapper class before local-frame setters/publication, in addition to native type check. Post-creation wrapper prototype mutation not covered by this check. Do not describe this as continuous class integrity.
- All three failures are internal injection observations, not demonstrated public API exploits or spontaneous native failures. No additional runtime test was executed for this source review. Prior 3/3 detection and 6 controls per variant stand in their limited scope. See [integrity evidence](ph04-c2-integrity-hardening-evidence.md).

## Proposed exact path lease — NOT ACTIVE

| Path | Change vs main | Hardened blob |
|---|---|---|
| engine/src/index.ts | modified | 425135892889480026163b58d407bebf95f1a7d8 |
| engine/src/physics/backend/rapier.adapter.ts | modified | ecb82a6bb1f7734a8531ae00847e3bc421693a2f |
| engine/src/physics/backend/rapier.generated.d.ts | modified | d1f383b9bca8851cac8d3c5af8fd66da43623f11 |
| engine/src/physics/backend/rapier.generated.js | modified | 4382eb09c2d067aaa22a1b75331a6299742b0304 |
| engine/src/physics/index.ts | modified | 0680c1cc186494e6f88940e17c68b56c47232ceb |
| engine/src/physics/world/createPhysicsWorld.ts | modified | c5a0330e8657e5895bdc90ee7079e10e88bcaf41 |
| engine/src/physics/world/world.types.ts | modified | 5bec0b067ec77eb12569189460fa4e3b131e368f |
| engine/tests/qualification/ph04PublicPassiveJoints.mjs | added | 0cc18f23fba7190d4b95e0d927314cf67666b2ae |
| game/tests/qualification/ph04PublicPassiveJointsConsumer.ts | added | b499e973838ed0d9b176df593a60741aa110145f |
| tests/architecture/private-rapier.mjs | modified | 72bf782aaeda7efa041cdf88fb202eb4caa403f6 |
| game/tests/qualification/ph01PublicPhysicsConsumer.ts | proposed modified, not committed | current 6d4299bff81edc0aabacba926f3815b040f54b94 |

Eleventh path only: replace exactly one occurrence of the existing eight-name comma-separated sorted export string with the sorted nine-name string including createPhysicsPassiveJointWorld. Reverse replacement must restore original bytes; preserve Object.keys(engine).sort().join(',') strict equality, all existing tests and prior fixture. Expected amended SHA256 from actual scratch replay c2aceece37a3dd8ac65d670c6487d64f55581b3dd600d7a9cffba47e916b8800. No amended Git blob asserted; no amendment committed in this review. Generated JS SHA256 cca04317afb4e7c6c248d6d887907852d85d7c3fff22cb9f5e415fc13e13f76f; declaration b257f486ca0f0d8f7ec1296c22f2c1b16f88c20ff5b399d763dac60ae3abe120.

## Decision and execution boundary
Source [Draft PR #7](https://github.com/djakuzi/build-and-break/pull/7) describes original compiled head, not hardened head. [Issue #2](https://github.com/djakuzi/build-and-break/issues/2) is open. The observed comments include a solo-owner exception proposal explicitly NOT APPROVED. Main [changeRule](https://github.com/djakuzi/build-and-break/blob/017a647a7964ad77b589b6c04957cc3269b355ac/docs/project/workflow/rules/changeRule.md) permits ordinary authorized implementation but requires actual reviewed material decisions; no self-approval. Proposed decision must cover exact hardened head, contract, tolerance/detection boundaries and PH01 fixture amendment, with Architecture/Engine owner, affected Game consumers and independent verification; any exception to required review procedure is separate C3 decision. Execution authorization and passing CI do not satisfy this predicate.

After actual decision: recheck main/head, ownership and permitted exact paths/modes; freeze one-writer lease and applicable oracles; commit only exact fixture change in isolated candidate; verify clean tracked tree and index, locked dependencies, compiler emission byte equality, no source patches during clean qualification; run public Node/Chromium matrix, retained 60 exits and 55-report comparator, applicable historical native controls and F14-F16 supplementary comparisons with reversible hooks in separate scratch. Preserve earlier failures and incomplete native-free controls. Require all expected results, no extra paths, no qualification expansion; on failure hold candidate and record actual evidence. No automatic main merge, release, C3 motor/work/CCD, provider or solver activation. Q02/Q03/M02 remain held. No fresh CI solely to repeat identical evidence while material decision absent.
