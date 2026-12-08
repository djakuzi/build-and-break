# PH01.3b.2a — Actual native handle observation qualification

**Decision:** PASS for the bounded handle observation and stale-token verification. PH01.3b.2a DONE on isolated branch. Public contract implementation and PH01 final acceptance pending; Q02 NOT_RUN as a complete gate. No production change or main integration.

**Owner:** Engine Physics / Verification. Stage11 IT03 M02, ARCH-PHY04, PHY-A02, TS-PER06, ARCH-PHYR07. Input 1ea40e3794dbc671a43f00084c5f9109945d73c2; main 9cf22e3f272601ce7fe171282119a47bcbfb95f8; qualified source `f673efb7dc825eb2f4a455431633d7a74e96ff40`, tree a32efdeca215eed17f3069777b119ceab89952fe. Work ref stage11/ph01-native-worlds. Remote Git inspection and hosted execution only.

Sources: [task packet](ph01-handle-reuse-plan.md), [joint/snapshot evidence](ph01-joint-snapshot-evidence.md), [world lifetime evidence](ph01-world-lifetime-evidence.md), [private compiler evidence](ph01-f10-compiler-integration-evidence.md), [6.8](../../../stages/06-architecture/08-physics-architecture.md), [8.11](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [actual runner](../../../../engine/tests/qualification/ph01HandleReuse.mjs).

## 1. Hosted evidence

Qualified Ubuntu24.04 hosted, Node24.23.0, npm11.21.3, TS6.0.3, pinned Rapier0.21.0 and Chromium 159.0.8154.6. Temporary workflow exact source checkout, pinned actions, contents:read, no persisted credentials. Existing lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d preserved, actual regeneration and installed identity checked.

| Run | Result |
| --- | --- |
| [47961880474](https://github.com/djakuzi/build-and-break/actions/runs/47961880474), job147126064387 | 7aae87b95c63aa84a86b9e53fe2388dae6602afc; actual handle runner PASS, 20/22 command gates, format1/root-check1, overall FAIL retained |
| [47962474124](https://github.com/djakuzi/build-and-break/actions/runs/47962474124), job147128070765, workflow c295af01a401d7b4ec4aa51557c2c0f6f7c0f603 | f673efb7dc825eb2f4a455431633d7a74e96ff40; SUCCESS, exact Prettier output applied, 22 command gates exit0 |

Only runner changed between full runs, no production changes. Private program 103 inputs, 43 vendor declarations, issues0; actual JS/d.ts hashes 9ef228ffe26ea672f4a6c338c396c3c109aa97dc8c0aadfa663fc7d896d46356 / 6f5a27803cee359680ff86333368461cd53d934711f52b4c64cafb73af0ae889.

## 2. Actual observations

Each environment runs the identical sequence with the unchanged compiler output and a disposable observation-only copy. Each 228 ordered checks, 32 create/remove rounds, original/observed behavior equal. No simulated handles, native method replacement or production handle publication. Observations inserted after three native create and three native restore lookup call sites; exact anchors checked. Test-only DataView records finite numeric native handle as complete 64-bit patterns. Both environments ownedRemaining0, browser errors=[], external=[]. 912 repeated checks across four executions, not 912 unique tests. No heap memory or allocator-general guarantee.

| Kind | Created total | Restore lookups | Churn rounds | Repeated low words | Distinct full patterns |
| --- | ---: | ---: | ---: | ---: | ---: |
| body | 35 | 2 | 32 | 31 | 32 |
| collider | 33 | 1 | 32 | 31 | 32 |
| joint | 33 | 1 | 32 | 31 | 32 |

Both environments observed identical patterns in this fixture; no general cross-platform bitwise guarantee. Complete native handles differ in the 32 churn allocations. Low-word repetition with different full patterns is evidence of recycling behavior in this observed sequence, not documented allocator bit layout or exact same full handle reused within the sequence. Exact same full patterns were observed across source and restored candidate. Fresh opaque refs still reject old/foreign/forged tokens, independent worlds remain coherent. No raw handle in public API. Actual observations (hexadecimal representation, test evidence only):

### body

Source capture: 0000000000000000, 0000000000000001. Restored: 0000000000000000, 0000000000000001.

Churn: 0000000000000001, 0000000100000001, 0000000200000001, 0000000300000001, 0000000400000001, 0000000500000001, 0000000600000001, 0000000700000001, 0000000800000001, 0000000900000001, 0000000a00000001, 0000000b00000001, 0000000c00000001, 0000000d00000001, 0000000e00000001, 0000000f00000001, 0000001000000001, 0000001100000001, 0000001200000001, 0000001300000001, 0000001400000001, 0000001500000001, 0000001600000001, 0000001700000001, 0000001800000001, 0000001900000001, 0000001a00000001, 0000001b00000001, 0000001c00000001, 0000001d00000001, 0000001e00000001, 0000001f00000001.

### collider

Source capture: 0000000000000000. Restored: 0000000000000000.

Churn: 0000000000000000, 0000000100000000, 0000000200000000, 0000000300000000, 0000000400000000, 0000000500000000, 0000000600000000, 0000000700000000, 0000000800000000, 0000000900000000, 0000000a00000000, 0000000b00000000, 0000000c00000000, 0000000d00000000, 0000000e00000000, 0000000f00000000, 0000001000000000, 0000001100000000, 0000001200000000, 0000001300000000, 0000001400000000, 0000001500000000, 0000001600000000, 0000001700000000, 0000001800000000, 0000001900000000, 0000001a00000000, 0000001b00000000, 0000001c00000000, 0000001d00000000, 0000001e00000000, 0000001f00000000.

### joint

Source capture: 0000000000000000. Restored: 0000000000000000.

Churn: 0000000000000000, 0000000100000000, 0000000200000000, 0000000300000000, 0000000400000000, 0000000500000000, 0000000600000000, 0000000700000000, 0000000800000000, 0000000900000000, 0000000a00000000, 0000000b00000000, 0000000c00000000, 0000000d00000000, 0000000e00000000, 0000000f00000000, 0000001000000000, 0000001100000000, 0000001200000000, 0000001300000000, 0000001400000000, 0000001500000000, 0000001600000000, 0000001700000000, 0000001800000000, 0000001900000000, 0000001a00000000, 0000001b00000000, 0000001c00000000, 0000001d00000000, 0000001e00000000, 0000001f00000000.


## 3. Final command gate results

| Command | Exit |
| --- | ---: |
| private | 0 |
| architecture-actual | 0 |
| integrated | 0 |
| lifetime | 0 |
| joint-snapshot | 0 |
| handle-reuse | 0 |
| f09 | 0 |
| boundary-fixtures | 0 |
| declaration-fixtures | 0 |
| policy-fixtures | 0 |
| resolver-fixtures | 0 |
| cross-resolver-fixtures | 0 |
| graph-fixtures | 0 |
| type-context-fixtures | 0 |
| lint | 0 |
| format | 0 |
| root-check | 0 |
| e2e | 0 |
| build | 0 |
| artifact | 0 |
| inventory | 0 |
| static-bytes | 0 |

22 distinct command gates, not additive assertion counts. Existing lifetime and joint/snapshot, integrated boundary, F09, strict actual graph, type contexts, unit/E2E/build/artifact and static identity all passed. No dependency change, no client Physics consumption or release claim.

## 4. Handoff

Qualified source400 blobs, preparation-only public contract packet adds one Markdown leaf without source change. This handoff adds evidence and updates two task packets only; final verification must compare non-documentary qualified bytes. Next [public contract preparation](ph01-public-physics-plan.md), bounded explicit profile, separate neutral types and exact @engine export/consumer tests. Original private test fixture remains unexported. PH01/PHY-A01/A02 parent acceptance and C2 mapping require final public verification and PH01.4; no automatic risk closure or main integration.
