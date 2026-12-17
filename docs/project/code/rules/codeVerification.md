# Code verification and root commands

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Foundation / Verification. All commands are executed from repository root in the qualified environment. Node 24.23.0, npm 11.21.3; see [M00 evidence](../../foundation/11-foundation-verification.md). npm ci installs exact lock; do not auto-upgrade or rewrite it.

## Actual command inventory

| Command | Contract |
| --- | --- |
| npm ci | Locked install; not a package script |
| npm run dev | Vite dev server, client config |
| npm run build | Vite production build |
| npm run preview | Vite preview of built artifact |
| npm run typecheck:engine | Engine production context |
| npm run typecheck:game | Game production context |
| npm run typecheck:client | Client production context |
| npm run typecheck:tools | Node tooling context |
| npm run typecheck:tests | Test contexts |
| npm run typecheck | Foundation aggregate compiler verification |
| npm run test | Required Vitest runner |
| npm run test:e2e | Foundation browser qualification |
| npm run lint | ESLint zero warnings |
| npm run format:check | Prettier read-only check |
| npm run format | Prettier write; scoped mutation only |
| npm run architecture:check | Foundation-scoped graph gate |
| npm run architecture:check:actual | Strict actual architecture; missing roots BLOCKED |
| npm run check | Sequential fail-fast local quality gate |
| npm run artifact:check | Existing dist static scan; missing dist NOT_RUN exit 2 |
| npm run artifact:inventory | Independent rebuild, module attribution and license inventory |

All 19 package scripts above exist at M00. No test:coverage, watch, benchmark, or network script is assumed available. The historical M00 aggregate order is typecheck → architecture:check → lint → format:check → test; required evidence markers are validated. Stage11 appends the reference gate described below. First failure stops later stages with NOT_RUN. E2E, production build and artifact checks are separate. Artifact inventory is required for F07 evidence. Install and build are not read-only filesystem operations; generated output must not change tracked source.

## Stage11 analytic reference regression

`npm run test:reference` is an explicit additional command, separate from the 19 historical M00 scripts. It runs the eleven integrated PH06/PH07/PH09/PH10/PH11 analytic reference modules on Node 24.23.0, checks the exact file inventory, 454 unique named controls, two forward executions and one reverse-order execution (1362 total), five historical packet digests and the aggregate digest. A missing or unexpected reference leaf, invalid report, failed control, repeated name, order-dependent result, digest mismatch, runtime mismatch or unexpected argument fails with nonzero exit. The command does not mutate tracked source or use native physics. After the five existing stages, `npm run check` now requires `test:reference` as its sixth fail-fast stage. The aggregate independently requires one exact structured report matching the retained 454-control, 1362-execution, eleven-module, five-packet and aggregate digest contract; exit zero alone is insufficient. Earlier failures leave the reference stage NOT_RUN. The existing required Vitest inventory, five prior stages and separate E2E/build/artifact obligations are unchanged. The quality-gate fixture distinguishes historical absent headless roots from current paired actual roots; neither mode waives a partial root. This is a local analytic quality extension, not a native or release gate. See [PH12 evidence](../../workflow/sections/ph12-qualification-dossier-preparation.md). No native acceptance or performance claim.

The PH04 extension adds the 24 conditional work-grant controls (12 modules, 478 unique controls, 1434 executions, six packets). Historical 454-control aggregate digest stays separately mandatory; the new digest is SHA-256 of canonical JSON with ordered keys `legacy` (historical aggregate digest) and `ph04` (verified PH04 packet digest). Both root and independent process-level fixture require exact report including `legacyDigest`. The historical paragraphs above describe the original five-packet contract; this extension supersedes counts only. No native qualification or new required Vitest entry.

The historical [PH12 dossier](../../workflow/sections/ph12-qualification-dossier-preparation.md) remains a dated evidence snapshot. The root aggregate report retains its existing scope/status label for consumers; its stage list is extended by one. The new reference report protocol is independently exercised in `tests/foundation/reference-gate.fixtures.mjs` using disposable synthetic command fixtures, not native execution.

## Evidence levels

M00 scoped PASS: 631 required qualification assertions plus 13 repeated E2E assertions (644 total), not unique test functions. Engine/Game actual production typecheck NOT_RUN and actual complete architecture BLOCKED; fixture checks qualified only the harness. Browser evidence is Chromium on recorded hosted Linux, not Firefox/WebKit/native or network evidence. Gameplay, native/WASM feasibility, release and cross-platform remain unqualified. No previous PASS counts as a fresh run for a changed revision.

## Test rules (ARCH-TEST01–22)

Separate production/test compiler environments; owner internals only for owner-local tests; cross-owner integration through public API. Actual runtime tests for native behavior, deterministic bounded seeds/fixtures, independent oracle and targeted negative controls. Preserve first failure, exact command/exit, fixture/config/seed, environment and scope; a skip, flaky required check, missing tool or unsupported runtime is not PASS. Diagnostics must be scoped and sanitized. Performance scenarios and targets remain candidates until measured. Detailed domain scenarios in 6.39 and Roadmap 8.27 remain authoritative.

For a new task record the verification contract before editing; rerun affected tests, inspect diff and classify remaining gaps. Never use docs as a substitute for source or runtime tests.

## Stage11 grouped verification cadence (2026-12-17)

This is a scheduling clarification within the existing test rules and Solo Developer Mode, not a change to any command, mandatory acceptance check, evidence tier or technical gate. The owner requested less repeated CI work during implementation. Group related changes for one coherent deliverable, with exact affected paths and a common acceptance oracle. Do not require a separate full hosted regression for every intermediate commit or cosmetic adjustment. Independent unrelated changes still need explicit scope; avoid accumulating unverified unrelated work.

| Point | Required approach |
| --- | --- |
| Documentation-only | Inspect exact diff, content, source mapping and local links/anchors; no runtime claim. If a changed document is consumed by an executable check, run that affected check. |
| Intermediate source/test commit | Inspect diff and run relevant targeted checks when needed to confirm a distinct hypothesis, reproduce a defect or isolate failure. Unrun broader checks remain NOT_RUN for that revision. |
| Coherent implementation candidate | Freeze the exact candidate; run all applicable owner tests, dependent regressions and mandatory quality/architecture gates for the combined scope, preferably in one hosted campaign. Test-first red evidence remains required when part of the task contract; do not silently substitute synthetic or analytic evidence for native evidence. |
| Integration / milestone / release | Complete every check required by the applicable package, milestone and release criteria before acceptance. For runtime changes retain the root quality gate and separate applicable E2E, build, artifact and inventory obligations. No acceptance on an incomplete or stale executable candidate. |

Formatting and targeted reproduction may share a campaign with broader checks when appropriate. A formatting projection is not a committed candidate until the exact tested bytes are stored and verified; repeat affected checks if equivalence is not established by the applicable contract. If a candidate changes after verification, classify the diff and rerun affected checks; a documentary-only descendant may inherit explicitly identified executable evidence when the exact tested source and relevant configuration are unchanged and the applicable rules permit it. Never claim a new run occurred. Preserve failure reports and scope boundaries. No new dependency, workflow permission, provider use, native admission, public API or release authorization. In particular PH04.C3, TR02 and TR08 retain their independent technical prerequisites; GP01–09 still require scoped Q03 exit. No package is considered complete merely because fewer CI jobs were used.

## Source trace

- [6.39 ARCH-TEST01–22](../../../stages/06-architecture/39-testing-diagnostics-and-verification.md)
- [8.25 DoR/DoD](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
- [8.27 testing/audit](../../../stages/08-roadmap/27-testing-audit-and-acceptance-plan.md)
- [Actual commands](../../../../package.json)
- [Actual aggregate implementation](../../../../tests/foundation/check.mjs)
- [M00 qualification](../../foundation/11-foundation-verification.md)
