# PH01.3b.1 — Native joint and trusted snapshot qualification

**Decision:** PASS for the bounded private joint lifetime and snapshot restoration implementation. PH01.3b.1 DONE, PH01.3b and PH01 remain OPEN; Q02 NOT_RUN as a complete gate. No main integration or public Physics API.

**Owner:** Engine Physics / Verification. Stage11 IT03 M02, ARCH-PHY04/11/23–25, PHY-A01/A02 partial. Input a38c5a1d90c868d5bc7fa46a9e1f3efa768429f2; main 9cf22e3f272601ce7fe171282119a47bcbfb95f8; qualified source `362cf888468fa46b9108215f2411e7ccf77f22f0`, tree `8a15be74e13fc7346e89739ccd962475b0abb209`. Work ref stage11/ph01-native-worlds. Remote Git inspection and hosted execution only.

Sources: [task packet](ph01-joint-snapshot-plan.md), [lifetime evidence](ph01-world-lifetime-evidence.md), [compiler integration](ph01-f10-compiler-integration-evidence.md), [native artifact](ph01-artifact-evidence.md), [6.8 physics](../../../stages/06-architecture/08-physics-architecture.md), [8.11 PH01](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md).

## 1. Implementation scope

[Private adapter](../../../../engine/src/physics/backend/rapier.adapter.ts), [internal consumer](../../../../engine/src/physics/backend/qualificationWorld.ts), [generated JS](../../../../engine/src/physics/backend/rapier.generated.js), [generated declaration](../../../../engine/src/physics/backend/rapier.generated.d.ts). Fixed impulse joint with explicit x-axis anchors, identity frames, contacts disabled, distinct world-local endpoints; no arbitrary joint/motor/force qualification. Frozen identity tokens and private forward/reverse registries. Explicit remove and body cascade invalidate refs. Snapshot token maps to copied native bytes and private association metadata in a module-local WeakMap; association keys distinct from live refs and Game stable IDs. No arbitrary binary input, cross-context serialization or public handle. Capture only ready coherent bounded fixture world. Per-snapshot limits 8 MiB native bytes and 4096 registry entries; not aggregate memory/history budgets. Restore builds independent world with new tokens, checks native counts, body kinds/finite state, collider parents, joint endpoints/type/contacts and timestep/gravity before publication. Failed acquired candidate freed; original preserved. No claim of full portable Game checkpoint or general solver capability.

## 2. Hosted evidence

Actual qualified Ubuntu24.04, Node24.23.0, npm11.21.3, TS6.0.3, exact Rapier0.21.0 and Chromium 159.0.8154.6. Temporary verification branch only, exact candidate checkout, pinned actions, contents:read, no persisted credentials. Lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d preserved, actual byte-identical npm regeneration and installed ESM/WASM/LICENSE identity verified.

| Run | Result |
| --- | --- |
| [47960343902](https://github.com/djakuzi/build-and-break/actions/runs/47960343902), job147120790321 | a741ec04ddbaf39a355ee2b80b244697e0cee976, compiler emission only PASS |
| [47960629779](https://github.com/djakuzi/build-and-break/actions/runs/47960629779), job147121790009 | 79cb1582ddf47c46a5a814c3fe7e3b1ae77696f6, native41/41 each, controlled failure PASS, format1/root-check1, overall FAIL retained |
| [47961083646](https://github.com/djakuzi/build-and-break/actions/runs/47961083646), job147123334356, workflow dd568792bce47f82d99a8d54d8751c90d0a2df6e | 362cf888468fa46b9108215f2411e7ccf77f22f0, SUCCESS, 21 command gates exit0 |

Only snapshot test script changed between full runs, exact Prettier output. Source/projection unchanged. Private compiler 103 files, 43 vendor declarations, issues0; 45 archived declaration hashes verified. Fresh emitted SHA256 JS 9ef228ffe26ea672f4a6c338c396c3c109aa97dc8c0aadfa663fc7d896d46356, d.ts 6f5a27803cee359680ff86333368461cd53d934711f52b4c64cafb73af0ae889.

## 3. Actual native and independent type evidence

[Actual runner](../../../../engine/tests/qualification/ph01JointSnapshot.mjs) executes the tracked adapter projection through the neutral internal consumer. Both environments returned identical ordered 41 passing scenarios, snapshot byteLength 4214 in both, ownedRemaining0, browser errors=[] and external requests=[]. Analytic free body x=v*t, tolerance0.0002m, fixed joint fixture stays at x102m. Not a general joint strength or cross-platform determinism proof.

| # | Observed scenario | Node | Chromium |
| ---: | --- | --- | --- |
| 1 | native joint counts | PASS | PASS |
| 2 | frozen kind-only joint | PASS | PASS |
| 3 | foreign endpoint | PASS | PASS |
| 4 | same endpoint | PASS | PASS |
| 5 | invalid anchor | PASS | PASS |
| 6 | foreign joint | PASS | PASS |
| 7 | forged joint | PASS | PASS |
| 8 | wrong kind joint | PASS | PASS |
| 9 | invalid requests preserve worlds | PASS | PASS |
| 10 | explicit joint removal | PASS | PASS |
| 11 | removed joint stale | PASS | PASS |
| 12 | fresh joint token | PASS | PASS |
| 13 | stale after replacement | PASS | PASS |
| 14 | incoherent capture | PASS | PASS |
| 15 | analytic original state | PASS | PASS |
| 16 | capture bounded and immutable | PASS | PASS |
| 17 | snapshot key not live token | PASS | PASS |
| 18 | independent capture keys | PASS | PASS |
| 19 | forged snapshot | PASS | PASS |
| 20 | wrong snapshot kind | PASS | PASS |
| 21 | association key not live ref | PASS | PASS |
| 22 | fresh restored token kinds | PASS | PASS |
| 23 | restored counts and pose | PASS | PASS |
| 24 | old body in restored world | PASS | PASS |
| 25 | old collider in restored world | PASS | PASS |
| 26 | old joint in restored world | PASS | PASS |
| 27 | restored ref in original world | PASS | PASS |
| 28 | candidate next step analytic | PASS | PASS |
| 29 | candidate second step analytic | PASS | PASS |
| 30 | original unaffected | PASS | PASS |
| 31 | restored joint and collider cascade | PASS | PASS |
| 32 | restored removed joint stale | PASS | PASS |
| 33 | restored removed collider stale | PASS | PASS |
| 34 | original still intact | PASS | PASS |
| 35 | original joint cascade | PASS | PASS |
| 36 | original cascaded joint stale | PASS | PASS |
| 37 | disposed capture | PASS | PASS |
| 38 | repeat restore after source dispose | PASS | PASS |
| 39 | repeat continuation | PASS | PASS |
| 40 | unrelated world unchanged | PASS | PASS |
| 41 | all acquired worlds disposed | PASS | PASS |

Separate independent ES2022 consumer with strict/types:[]/skipLibCheck:false: positive diagnostics0, wrong-kind negative codes 2345, 2345, 2345, vendor/platform inputs0. Runtime forged/foreign/stale rejection independent. Repeated restoration after original disposal verified; exact native handle reuse/recycled slot observation still pending, not inferred from fresh token identity.

Controlled failure injection at exact emitted restoredJoints association anchor after actual native acquisition: candidate frees=1, original frees=1, original remained ready with its joint until explicit disposal. This is post-acquisition cleanup orchestration, not a spontaneous upstream failure or constructor-internal allocation proof. Logical ownership counts are not native heap leak measurements.

## 4. Final command gate results

| Command | Exit |
| --- | ---: |
| private | 0 |
| architecture-actual | 0 |
| integrated | 0 |
| lifetime | 0 |
| joint-snapshot | 0 |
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

21 distinct command gates, not additive unique assertion counts. Existing lifetime39/39 each and five failure controls; integrated SDK boundary16/16 and Node/Chromium8/8; F09 regression; root five stages PASS, Vitest19/19, real Chromium E2E13/13 normal scope. Build/artifact/inventory and static identity PASS, 63529 bytes and 28 notice records. No client Physics consumption. npm audit --omit=dev registry observation reported zero known vulnerabilities; not security clearance. No changed dependency or root compiler policy.

## 5. Handoff

Input395 blobs, candidate397, 391 unchanged previous blobs, four private source/projection/consumer modifications, two added plan/runner files, no deletion. Documentary handoff adds this report and updates plan only. No workflow in working source. Main unchanged. Next: PH01.3b.2 actual native handle identity/recycling observation and stale-token guards under repeated reuse, then explicit review and qualification of a minimal neutral public API, with affected Game consumer and graph scope. PH01.4 full acceptance separate. No PHY-A01/A02, FT-A18, Q02, M02 or release closure. Existing risks retained.
