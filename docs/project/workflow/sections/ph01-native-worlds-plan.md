# PH01 — Pinned native API and independent worlds

**Owner:** Engine Physics / Verification. **Status:** PH01 bounded engineering acceptance PASS; guarded integration pending. See [final acceptance](ph01-final-acceptance.md). Initial declaration incompatibility remains recorded as historical negative evidence. Stage11 / IT03 / M02 / WP-PHYS-NATIVE-WORLDS, S06; AC06/AC09/AC13 impact; PHY-A01/A02; ARCH-PHYR07/08/14, TS-PER06/09, ROAD-PFQR01/02. Input main `9cf22e3f272601ce7fe171282119a47bcbfb95f8`, tree `a2228d3214042f656ffa268c01eca5dea3a2b4ac`, Q01 scoped PASS at F09. Working branch `stage11/ph01-native-worlds`. Remote-only, no local worktree claim. User delegated technical decisions and authorized execution; no permanent CI/release/external provider approval inferred.

## Sources

- [F09 evidence](f09-headless-evidence.md)
- [8.11 PH01/PHY-A01–02](../../../stages/08-roadmap/11-physics-and-structural-feasibility-plan.md)
- [8.24 DAG](../../../stages/08-roadmap/24-production-dependency-graph-and-critical-path.md)
- [8.25 PHYS and DoR/DoD](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
- [8.10 F10 qualification](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md)
- [5.6 selected Rapier candidate](../../../stages/05-tech-stack/06-physics-engine.md)
- [6.8 physics architecture](../../../stages/06-architecture/08-physics-architecture.md)
- [Engine owner](../../../../engine/AGENTS.md), [root](../../../../AGENTS.md), [Game owner](../../../../game/AGENTS.md), [engine skill](../../../../.ai-core/engine/skills/engine-architecture/SKILL.md)
- [F02 lock evidence](../../foundation/06-dependency-lock-qualification.md), [current declaration policy](../../../../tests/architecture/boundary-declarations.mjs)

## Scope and rationale

Rapier @dimforge/rapier3d-compat@0.21.0 only, selected conditional candidate, no alternative solver/version. Existing root lock has no Rapier; external headless declaration closure explicitly disallowed pending reviewed admission. No production import, dependency or policy edit before actual package/API/type evidence. PH01.1 separate exit: acquire exact artifact in disposable hosted directory, record registry integrity, archive and WASM hash, inspect actual manifest/export/notice/declaration closure, run real native Node and Chromium independent world smoke with bounded analytical observations, actual remove cascade and native restore continuation probe. Do not equate raw SDK behavior with opaque public refs. All native calls test-only; no raw SDK in @engine or @game. Browser qualification uses actual pinned Chromium and Vite isolated experimental build, not jsdom. No change to root package/lock, production code, existing tests or actual static client.

Exact child leaf allowlist:
- `docs/project/workflow/sections/ph01-native-worlds-plan.md`
- `engine/tests/qualification/ph01NativeProbe.mjs` (shared experiment body)
- `engine/tests/qualification/ph01ArtifactQualification.mjs` (hosted provenance/Node/browser orchestration)
- `docs/project/workflow/sections/ph01-artifact-evidence.md` (observed evidence)
- Temporary hosted verification branch `stage11/ph01-hosted-verification` only: `.github/workflows/ph01-native-qualification.yml`, exact candidate checkout, contents:read, no persisted credentials; never integrate workflow.
No other write lease. Existing root and owner instructions read; no Game/Client production changes. Root package-lock remains F09 hash b2a18b3b36bc08e52a2a9e3f1a107a9e333ea6cc4d35c9d05340d14a6c43be83. Use actual qualified Node24.23.0/npm11.21.3/TS6.0.3 and prior hosted runner route if local unavailable.

## Predeclared oracle and exit

Registry exact version, integrity against actual tarball bytes, package version/license/exports/entry, notices and hashes, no unreviewed transitive dependencies or lifecycle scripts executed; record exact generated scratch lock. Inventory embedded/external WASM payloads and native loader entry; no unsupported version switch. TypeScript standalone ES2022 types:[] skipLibCheck:false with package import in scratch; failure is a result, not fixed by DOM/Node leakage or skipping declarations. Node/browser actual initialization via supported public init, concurrent calls observed separately; fixed/dynamic/kinematic descriptor API and cuboid/ball/capsule capability names, mass/query/event/joint/snapshot presence only (not feasibility of all operations). Two worlds with zero gravity and different constant velocities, dt=1/60s, damping zero, no contacts; independent expected x after 60 steps 1 and 2m (absolute tolerance 0.0002m, fixture only); initial body/collider counts; remove body cascade and native free one world, second continues; restore genuine trusted snapshot with matching handle only if actual API supports, verify one step against independent expected position and free restored world. Capture raw native handle reuse observation (not guaranteed). No call after native free. No mandatory solver capability inferred from presence of a method. Collect actual results including failed init, exceptions, cleanup, runtime/browser/OS, hash/version. If archive/version/required runtime unavailable, hold PH01 and report; no mock substitute.

PH01.2: review exact package and declaration admission with F10, explicit new dependency/lock and narrow closure policy only if qualified; account licenses and artifact baseline, test negative unreviewed external declarations. PH01.3: implement private runtime/world adapter with typed opaque tokens, initialization failure policy, remove cascade, native handle reuse and fresh restoration tokens, actual disposal/ownership counts, actual negative cases. PH01.4: final Node/browser, source/closure/consumer regressions, report PHY-A01/A02 disposition; Q02 still needs PH02–04. This packet only authorizes PH01.1; later leaf scopes determined from actual artifact and evidence. No PH01/Q02 PASS from this child alone.

## Observed disposition and next corrective packet

PH01.1 concluded: native direct SDK tests PASS in Node and Chromium, exact artifact/lock/license evidence obtained, ES2022 and narrow ESNext.Disposable declaration experiments FAIL (49 and 8 diagnostics). Root gate PASS; Rapier not admitted to production. See [actual evidence](ph01-artifact-evidence.md). PH01.2 begins with explicit compatibility review: inspect supported package declaration entry/loader boundary, assess a headless-compatible vendor artifact or verified private boundary without weakening ES-only closure; no ambient shims, skipLibCheck, lib.dom in headless context, package patch or version switch without exact reviewed scope and independent verification. If no compatible candidate, retain blocker and review alternative packaging/solver per 8.11 rather than automatic dependency activation. No PH01/Q02 acceptance or merge to main at this step.
