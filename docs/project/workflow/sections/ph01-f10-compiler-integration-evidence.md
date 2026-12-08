# PH01.2b.2 — F10 private compiler and architecture integration evidence

**Decision:** PASS for the bounded actual private compiler integration, neutral generated declaration/runtime correspondence and regression scope on isolated branch. CHG-PH01-PRIVATE-RAPIER-01 C2 engineering-reviewed candidate; not effective on main, no separate human sign-off claimed. F10-Rapier installation and compiler integration child passed. PH01 / PHY-A01–02 remains OPEN; complete FT-A18 failure/lifetime qualification still requires PH01.3/4. Q02 NOT_RUN as a complete gate. No public Physics API, gameplay or release acceptance.

**Owner:** Engine Physics / Architecture / Verification, affected Game and Client build consumers. Stage11 IT03 M02, WP-PHYS-NATIVE-WORLDS. Baseline main `9cf22e3f272601ce7fe171282119a47bcbfb95f8`; input branch `1d26827fe70196cf8f42bd82478ac1fe4b908fcf`; qualified source `2fd2c17722d2dfdbbaa88dc3465deefdb44b4b5d`, tree `842ea2fd8f10e8b145e971fcf9d466afddad9e1f`. Work ref stage11/ph01-native-worlds. Remote Git inspection and qualified hosted execution only. User delegated technical decisions and authorized continued implementation; no provider activation, permanent CI or release authorization inferred.

Sources: [exact C2 packet](ph01-f10-compiler-integration.md), [F10 lock evidence](ph01-f10-lock-evidence.md), [PH01.2a](ph01-boundary-compatibility-evidence.md), [PH01.1](ph01-artifact-evidence.md), [6.3 ARCH-MD02/16–18/20](../../../stages/06-architecture/03-module-and-dependency-architecture.md), [6.8 ARCH-PHY01/02](../../../stages/06-architecture/08-physics-architecture.md), [8.26 change control](../../../stages/08-roadmap/26-effort-estimation-and-change-control.md), [8.11 PH01](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md), [8.10 F10](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md).

## 1. Reviewed C2 mapping

The prior direct root import failed with 49 diagnostics; narrow Disposable alone left 8. Separate vendor/consumer compiler experiment passed. 6.3 ARCH-MD16 explicitly distinguishes upstream optional declarations from actual runtime dependency, requires resolving incompatibility without adding DOM to the ordinary headless program; ARCH-MD17 calls for generated/vendor boundaries separately. Selected exact private typed compiler, not a blanket headless lib extension, skipLibCheck, ambient shim, unsupported deep import, unscanned code or solver replacement. No owner DAG/public API change. This refines original all-source ES-only requirement solely for upstream vendor checking of one named private leaf. Ordinary Engine/Game remain ES2022/types:[]/strict/skipLibCheck:false; actual authored adapter platform symbols prohibited. The proposed exception is restricted to this exact private path and package version, with generated output validation and graph coverage. Engineering owner/consumer review performed within delegated task; distinct human owner approval not claimed. Historical rules and negative evidence retained, mapping remains branch candidate until PH01 exit and main integration. Revisit at PH01.3 on any private API, path or compiler change and before native/consumer acceptance; no general future exception.

| Source rule | Actual bounded disposition |
| --- | --- |
| ARCH-MD02 | Engine remains technical; @engine public exports unchanged (3); Game public exports unchanged (9); no SDK types in public/ordinary declarations |
| ARCH-MD16 | Exact SDK root import only in private leaf, vendor closure 43 genuine declarations, all 45 archive declarations hash checked, ordinary compiler programs retain platform/external deny policy |
| ARCH-MD17 | Scan actual TS leaf; generated JS represented by exact verified projection and explicit graph edge; no broad unscanned root; actual TS/Vite/Vitest resolution checked |
| ARCH-MD18 | Runtime and type-inclusive graphs include actual private source and generated correspondence; zero cycles or closure violations |
| ARCH-MD20 | Purpose, path, owner, version, kind, evidence, negative controls and review point documented; no other edge exception |
| ARCH-PHY01/02 | Only private Physics leaf imports Rapier; neutral qualification fixture, explicit async initialization and real worlds; full readiness, retry, ownership/ref and native restore contract remains PH01.3 |

## 2. Actual implementation and generated identity

- [Private adapter](../../../../engine/src/physics/backend/rapier.adapter.ts) is the only allowed production SDK import. [Exact compiler context](../../../../engine/tsconfig.rapier.json) checks genuine SDK declarations with ES2022 + ESNext.Disposable + DOM only in this private program, types:[], strict and skipLibCheck:false. No direct authored platform-global/symbol use, other imports, ambient modules, dynamic loaders. Original ordinary [Engine context](../../../../engine/tsconfig.json) excludes this one source leaf from its own root set; gate requires the separate source and private compiler, rejects inclusion through another source. Game config unchanged.
- [Generated JS](../../../../engine/src/physics/backend/rapier.generated.js) and [generated declaration](../../../../engine/src/physics/backend/rapier.generated.d.ts) are actual compiler output, renamed by an exact deterministic mapping. They are tracked so build fixtures need no implicit prebuild; no manual declaration replacement. Exact bytes verified against fresh no-error compiler emit. Only the two exact generated paths excluded from Prettier; source and declaration checking retained. Typed ESLint uses private context for the exact adapter.
- [Neutral internal consumer](../../../../engine/src/physics/backend/qualificationWorld.ts) alone may import the generated path. It is not exportable from @engine or importable from another production leaf. Actual qualification-only factory has no public domain/technical token contract. Independent two-world fixture used for native evidence, not general solver API.
- [Verifier](../../../../tests/architecture/private-rapier.mjs) validates actual compiler version/options, exact private config, vendor version/lock integrity and ESM/WASM/all45 declaration hashes; independent full vendor program, source AST and symbol-origin audit, generated declaration constraints and fresh byte equality. --check is read-only and fail-closed; --print reports actual emitted pair; explicit --emit writes only canonical exact pair after no-error compile and preflight. Pair write is not a transactional filesystem operation; interrupted/stale pair fails subsequent checks. No implicit emit on normal check.
- [Graph gate](../../../../tests/architecture/boundary-gate.mjs), [resolver](../../../../tests/architecture/boundary-resolver.mjs), [policy](../../../../tests/architecture/boundary-policy.mjs), [declarations](../../../../tests/architecture/boundary-declarations.mjs), [cross-resolver](../../../../tests/architecture/boundary-cross-resolver.mjs) retain exact private TS source as vertex; ordinary declaration as consumer vertex; verified synthetic correspondence links declaration to private source; only exact JS projection is not a duplicate authored source vertex. Missing vertex or required edge fails. External SDK edge visible. TS resolves actual generated declaration, Vite and Vitest resolve actual paired JS. Synthetic correspondence not treated as an ordinary module resolution or omitted from cycle/closure graph. No all-source public proof inferred from TS exclusion alone.
- Existing npm script names remain 19. [Root manifest](../../../../package.json) adds read-only private check before dev/build/test/artifact:check/artifact:inventory; existing commands remain otherwise intact. [Typecheck](../../../../tests/foundation/typecheck.mjs) and [actual architecture entry](../../../../tests/foundation/architecture-check.mjs) require private verification. Existing synthetic fixture API may explicitly observe absence of private paths as NOT_APPLICABLE; actual root entry requires them. Direct raw tooling is not a substitute for root gate. Dev check is on startup, not continuous regeneration while editing; rerun generation/check and restart for changed private source.

| Actual fresh compiler observation | Result |
| --- | --- |
| Private program input files / vendor declarations | 103 / 43, 0 errors |
| Archive declaration hash checks | 45 exact known files |
| Ordinary Engine declaration program | 7 roots, 64 files, 3 exports, 0 issues |
| Ordinary Game declaration program | 6 roots, 68 files, 9 exports, 0 issues |
| Generated JS SHA256 | 7a4622c1153656eff212798a8cd271577aeff45f03e8588218ca62af4a39c0ea |
| Generated declaration SHA256 | 6d13f5561263100945a7e745f3fe6a4ff83975bb60935c388a21a44c7b36ccd6 |

The exact emitted pair hashes match initial compiler emission and final fresh verification. Ordinary programs accept no vendor or platform closure under unchanged declaration deny policy. Runtime and type graph: 16 vertices each, 11 runtime edges, 25 type-inclusive edges, file cycles0/owner cycles0/closure violations0. 24 actual project resolver comparisons, including 2 projection comparisons (runtime and type); both resolved to exact generated JS in Vite/Vitest and d.ts in TS. One actual Rapier external source edge permitted. Issues0/blockers0. No claim of arbitrary-code security enforcement or complete native physics semantics.

## 3. Actual hosted run history

Qualified Ubuntu24.04 hosted, Node24.23.0/npm11.21.3/TS6.0.3 pinned. Temporary branch stage11/ph01-hosted-verification, contents:read, exact source checkout and pinned checkout/setup-node actions, no persisted credentials. Root lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d preserved; npm regeneration byte identity, strict locked install, actual ESM/WASM/license identity checked.

| Run | Source / observed disposition |
| --- | --- |
| [47956140194](https://github.com/djakuzi/build-and-break/actions/runs/47956140194), job147106472082 | 93a90e798c2541e6fe10522caab72b0e57420de1, scratch formatted candidate then real compiler emit, PASS emission only; no full gate claimed |
| [47956532185](https://github.com/djakuzi/build-and-break/actions/runs/47956532185), job147107809304 | 0d05430788990f74e7e483b9e46c0651d9c5936b, actual integration/13 negatives/runtime/architecture/regression PASS; format1 and root-check1; overall failed |
| [47957195641](https://github.com/djakuzi/build-and-break/actions/runs/47957195641), job147110065575 | 3bd7d57c9951eda6376048770f6c79cb6d66f76f, exact formatter diagnostics, private config drift false rejection due comparing compiler-normalized config object; failed, fixed by reading raw JSON and checking resolved options |
| [47957394339](https://github.com/djakuzi/build-and-break/actions/runs/47957394339), job147110730760, workflow a30ed4c528200d1113c7a2c3aa5f7c1fc906a146 | 2fd2c17722d2dfdbbaa88dc3465deefdb44b4b5d, SUCCESS, full final applicable command gates all exit0 |

Failures retained, no skipped required gate relabeled. Final source exact checkout; all generated checks fresh and root clean diff/status verified. Actual source after final run unchanged; temporary workflow not part of working source.

## 4. Actual integrated negative controls

[Integrated qualification runner](../../../../engine/tests/qualification/ph01IntegratedBoundary.mjs) uses disposable byte-identical copies, one deliberate mutation per control, independent required expected issue code and recovery. Final actual 16/16 controls, recovery true:

| Control | Required rejection |
| --- | --- |
| Stale JS / stale declaration | PRIVATE_OUTPUT_STALE |
| Missing JS / missing declaration | PRIVATE_OUTPUT_MISSING |
| Missing private source | PRIVATE_SOURCE_MISSING_OR_NONCANONICAL |
| Config drift (skipLibCheck) | PRIVATE_CONFIG_DRIFT |
| Direct DOM / Math.random | PRIVATE_PLATFORM_SYMBOL |
| Export Rapier.World | PRIVATE_DECLARATION_LEAK |
| Extra private import | PRIVATE_IMPORT_POLICY |
| Direct SDK import elsewhere | EXTERNAL_OWNER |
| Direct private source import | PRIVATE_SOURCE_EDGE |
| Generated import from other leaf | PRIVATE_GENERATED_EDGE |
| Qualification public export | PRIVATE_QUALIFICATION_ONLY |
| Unreviewed JS leaf | SOURCE_FORMAT_PENDING |
| Remove required consumer edge | PRIVATE_GRAPH_EDGE_MISSING |

The complete restored graph/source passes. These are specific actual source/graph/byte controls, not exhaustive proof against all adversarial JavaScript. No mutated fixture persisted. Actual Node and Chromium use the emitted JS through actual internal TS consumer; exact copy, not hand-authored replacement or mock. Node8/8 and Chromium8/8, same analytical fixture as PH01.2a (1 and 2m/s, 60 steps at 1/60s, tolerance0.0002m); survivor 2.033332109451294 vs independent expected 2+2/60m. Checks neutral surface, initial poses, first advanced, second unchanged, second advanced, disposed rejects, survivor, all owned freed. ownedRemaining0 both; Chromium159.0.8154.6, browser errors=[] and external requests=[]. No claim heap leak absence, native stale refs or cross-platform determinism.

## 5. Final command gate results

| Command gate | Actual exit / scope |
| --- | --- |
| private verifier | 0, PASS |
| architecture:check:actual | 0, ACTUAL_ARCHITECTURE_SCOPE_PASS |
| integrated runner | 0, 16 negative controls, recovery, Node8/8, Chromium8/8 |
| F09 runner | 0, actual8, reportControls4, actualNegative2, recovery2 |
| boundary-gate fixtures | 0, 36/36 |
| declaration fixtures | 0, 43/43 |
| policy fixtures | 0, 60/60 |
| TS AST/resolver fixtures | 0, 44/44 |
| cross-resolver fixtures | 0 |
| graph fixtures | 0, 25/25 |
| type-context fixtures | 0, 47/47 |
| lint | 0 |
| format:check | 0 |
| root check | 0, five stages PASS, typecheck9/9, Vitest19/19 |
| test:e2e | 0, actual Chromium13/13, normal scope qualification:false |
| build | 0 |
| artifact:check | 0, 63529 bytes, issues0 |
| artifact:inventory | 0, 28 actual notice records, no Rapier chunk, issues0 |
| static byte identity | 0, both F09 artifact hashes identical |

19 independent command gates exit0, distinct evidence sets not additive unique test counts. Actual npm audit --omit=dev returned exit0, registry total known vulnerabilities0, no security guarantee or dev audit. Static UI still does not consume Game/Physics, no performance or release evidence. No new dependency or changed lock since PH01.2b.1.

## 6. Exact scope and next work

Input 383 blobs; qualified candidate391, 372 identical prior files, 8 added, 11 modified, no deletions, no outside task scope, no workflow. Final documentary handoff adds this report and updates packet only; exact qualified non-Markdown bytes remain identical. No main integration. C2 candidate is qualified in stated scope, not global normative supersession until parent acceptance and explicit final mapping. Remaining PHY-A01/A02: actual public technical world capability, opaque typed refs, wrong-world/stale/removed/reused rejection, restore associations/fresh tokens, explicit init state and failure/retry, cleanup after partial acquisition and world fault; no full FT-A18 or Q02 claim. ARCH-PHYR07/08/14, TS-PER06/09, ROAD-PFQR01/02 remain OPEN, no M02 closure. License/embedded WASM notice provenance, cross-platform qualification, real consumer integration, release remain later.

Next PH01.3 bounded Engine Physics adapter task packet; replace or evolve the internal fixture only with actual reviewed public neutral contract and independent test oracle. Keep generated projection gate and negative regression. Main still F09, preserve prior successful and failed evidence. No automatic PH02 or broader F10 global pass.
