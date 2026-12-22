# Construction geometry fault isolation

Stage11 / M02, bounded continuation of Construction Geometry FIFO. User-authorized implementation, AI engineering review and integration under Solo Developer Mode; no independent human review claimed. Baseline main `f81209ea0d3f6bc23ff1c2069391a827723101c3`; incoming branch `stage11/construction-geometry-fault-isolation` at `c1fdb5c4de5b6a67bd5e82e451d70f497051b857`, three commits ahead, zero behind (GitHub Compare and local refs checked). No existing PR found for this branch. Working tree was clean before switching.

## Task and verification contract

Single writer: current AI agent. Exact allowed leaves: `game/src/construction/operations/checkAuthoredCuboidClearance.ts`, `game/src/game/createConstructionGeometryExecution.ts`, `game/tests/qualification/constructionGeometryExecution.mjs`, `engine/tests/qualification/constructionGeometryExecution.mjs`, and this report. Existing isolated qualification workflow may be retargeted to the exact candidate; no workflow enters main. No dependency, public contract, product clearance policy or live simulation change.

Sources: [preceding FIFO evidence](construction-geometry-fifo-evidence.md), [Construction](../../../game/sections/construction.md) (ARCH-BUILD01–25 / ARCH-STRUCT01–26), [Game transition](../../../game/sections/game-flow.md) (ARCH-SYS01–24), [Physics lifetime](../../../engine/sections/physics.md) (ARCH-PHY01–05,25–26), [verification contract](../../code/rules/codeVerification.md), [task packet](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md), [Solo Developer Mode](../rules/changeRule.md). Game owns immutable candidate/FIFO; Engine supplies disposable technical worlds. Scope contributes bounded failure evidence; Q02/Q03/M02 and native P11 remain open.

Independent oracle: G01–G06 retain existing geometric outcomes; F01–F06 must show exact retained owner/pending roots, tick, allocator, resource debit and event count on injected factory/projection/query failures. F04 must observe a successful clear query for the first staged operation and two projected obstacles for the second before the fault. Each acquired world must receive exactly one disposal, become unreadable, and a distinct FIFO must remain usable. Injection tests orchestration around real worlds, not native allocator/free failure or leak freedom.

Required candidate checks: pinned formatting, strict ES-only TypeScript and declaration closure, exact G01–G06/F01–F06 inventory and Node/Chromium parity through `node engine/tests/qualification/constructionGeometryExecution.mjs`; existing 40-gate campaign including dependent owner regressions, actual architecture, root check, E2E, build, artifact and inventory. Retain failures and exact candidate/workflow/run IDs. Browser/server/scratch cleanup must run even on assertion or browser-close failure.

## Review findings and execution

- Incoming host accepted exactly six G IDs, so it would reject the new F results. Update the mandatory inventory, never remove G cases.
- Incoming F04 used world count to trigger a late fault but did not explicitly assert the earlier clear query or second projection. Add those observations.
- Incoming F02 threw before any body acquisition; add a failure after successful projection allocation to exercise cleanup of owned native resources.
- Forward wrapper methods with the original receiver. Current Engine methods use closures, so no current receiver defect was established; binding avoids fixture dependence on that implementation detail.
- Local environment has Node26.3.0/npm11.16.0 and no node_modules; it is not the qualified Node24.23.0/npm11.21.3 environment. Runtime qualification pending, not PASS.

## Local targeted verification — 2026-12-22

Temporary official Node24.23.0 archive verified against the official SHA-256 manifest; bundled npm11.21.3. No system runtime/config change. Locked `npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000`: exit0, 204 packages. Pinned Chromium159.0.8154.6 prepared in `/tmp/rivet-playwright`. Lock unchanged.

Scoped Prettier3.10.2 write and read-only check on the four executable/test leaves: exit0. `npm run typecheck:game`: PASS, exit0. First `node engine/tests/qualification/constructionGeometryExecution.mjs` in the restricted local sandbox: exit1 after strict compiler and all12 Node cases passed, because `listen(127.0.0.1)` failed with EPERM. Scratch cleanup passed. This is retained failed environment evidence, not a successful browser run.

Same exact source, same command with approved host execution and the temporary pinned toolchain/browser: exit0. G01–G06 and F01–F06 all PASS in Node and Chromium, exact report parity; strict ES-only compilation has zero diagnostics/platform dependencies and four neutral Engine declaration leaves. Browser errors/external requests empty; scratch removed, server stopped, browser disconnected. F05 includes actual resource release followed by an injected outer disposal error; it does not simulate failure inside native free. `git diff --check` and local report-link checks passed. Logs retained locally at `/tmp/rivet-geometry-targeted.log` (initial EPERM) and `/tmp/rivet-geometry-targeted-host.log` (PASS).

Status: targeted PASS; full committed-candidate CI pending. No acceptance or integration yet.
