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

All 19 package scripts above exist at M00. No test:coverage, watch, benchmark, or network script is assumed available. The aggregate order is typecheck → architecture:check → lint → format:check → test; required evidence markers are validated. First failure stops later stages with NOT_RUN. E2E, production build and artifact checks are separate. Artifact inventory is required for F07 evidence. Install and build are not read-only filesystem operations; generated output must not change tracked source.

## Stage11 analytic reference regression

`npm run test:reference` is an explicit additional command, separate from the 19 historical M00 scripts. It runs the eleven integrated PH06/PH07/PH09/PH10/PH11 analytic reference modules on Node 24.23.0, checks the exact file inventory, 454 unique named controls, two forward executions and one reverse-order execution (1362 total), five historical packet digests and the aggregate digest. A missing or unexpected reference leaf, invalid report, failed control, repeated name, order-dependent result, digest mismatch, runtime mismatch or unexpected argument fails with nonzero exit. The command does not mutate tracked source or use native physics. It is not yet a mandatory root check or Vitest inventory member; `npm run check` remains unchanged. See [PH12 evidence](../../workflow/sections/ph12-qualification-dossier-preparation.md). No native acceptance or performance claim.

## Evidence levels

M00 scoped PASS: 631 required qualification assertions plus 13 repeated E2E assertions (644 total), not unique test functions. Engine/Game actual production typecheck NOT_RUN and actual complete architecture BLOCKED; fixture checks qualified only the harness. Browser evidence is Chromium on recorded hosted Linux, not Firefox/WebKit/native or network evidence. Gameplay, native/WASM feasibility, release and cross-platform remain unqualified. No previous PASS counts as a fresh run for a changed revision.

## Test rules (ARCH-TEST01–22)

Separate production/test compiler environments; owner internals only for owner-local tests; cross-owner integration through public API. Actual runtime tests for native behavior, deterministic bounded seeds/fixtures, independent oracle and targeted negative controls. Preserve first failure, exact command/exit, fixture/config/seed, environment and scope; a skip, flaky required check, missing tool or unsupported runtime is not PASS. Diagnostics must be scoped and sanitized. Performance scenarios and targets remain candidates until measured. Detailed domain scenarios in 6.39 and Roadmap 8.27 remain authoritative.

For a new task record the verification contract before editing; rerun affected tests, inspect diff and classify remaining gaps. Never use docs as a substitute for source or runtime tests.

## Source trace

- [6.39 ARCH-TEST01–22](../../../stages/06-architecture/39-testing-diagnostics-and-verification.md)
- [8.25 DoR/DoD](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md)
- [8.27 testing/audit](../../../stages/08-roadmap/27-testing-audit-and-acceptance-plan.md)
- [Actual commands](../../../../package.json)
- [Actual aggregate implementation](../../../../tests/foundation/check.mjs)
- [M00 qualification](../../foundation/11-foundation-verification.md)
