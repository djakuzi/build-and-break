# DC05.7H — Focused scoped state qualification execution packet

**Status:** source and suite authored; focused and full qualification NOT_RUN. [Qualification](dc05-qualification-plan.md), [Projection](dc05-projection-preparation-contract.md), [Limited replacement](dc05-limited-replacement-contract.md), [DC04 full evidence](dc04-result-event-full-regression-evidence.md). Source candidate daca12e01884fb25c6666786c6c68377668e6eb4; main baseline 2013d20dc15bf249c0edf1fb2c3ebebebb38c4c3, branch stage11/dc05-scoped-state-work. Remote-only. Compare verifies exactly ten new leased source/test leaves (seven production, three qualification), no deletions or changes to existing source or configuration; six new preceding design documents. 128 unique ordered S001–S128 names authored, not executed. Exact static expected closure21, nine explicit TS roots from seven leased leaves and two real fixture capabilities. All 21 source leaves inspected for relative imports; nine roots reach nine immediate nonroot dependencies, plus three transitive dependencies; no additional imports beyond this inventory. Actual compiler diagnostics, platform inventory and closure must be measured, not inferred. No actual native construction, P0–P11 integration, live Game/Match, wire or scope-owner closure.

Temporary branch stage11/dc05-scoped-state-hosted-verification-v1 from exact source candidate, sole workflow .github/workflows/dc05-scoped-state-focused.yml. Copy exact YAML below without modifications, verify workflow blob readback and run/job checkout, no permanent workflow or source mutation by workflow. Reuse verified DC04 focused template f42751f754320abac7c617d7c0e4261aceac14ec; exact eight ordered gates scoped-state, typecheck-game, typecheck-tests, architecture-foundation, architecture-actual, lint, format, format-projections. Pin checkout/setup-node actions, ubuntu24.04, Node24.23.0 npm11.21.3 TS6.0.3 Vite8.4.1 Playwright1.65.2 Chromium159.0.8154.6. Strict locked npm ci, no lifecycle scripts; root files unchanged. Expected host TYPES actual21, diagnostics/platform=[]; NODE and BROWSER exact ordered 128/128 each, all pass, failures=[], full object equality, browser errors/external/unexpected=[], cleanup scratchRemoved true/serverListening false/browserConnected false; DISPOSITION scope DC05_OWNER_LOCAL_SCOPED_STATE, total256. Validate exact top-level result and case keys. Do not equate static expected closure or source inventory with actual PASS. Format projections are nonmutating and limited to the exact ten leaves. If any gate fails retain exact logs and targeted correction plan; no broad refactor or relaxed assertions. Full 49-gate regression only after focused PASS; source and docs integration separately reviewed. No C2/C3 approval or risk closure.

## Exact workflow candidate

```yaml
name: DC05 Scoped State focused qualification (temporary)
'on':
  push:
    branches:
      - stage11/dc05-scoped-state-hosted-verification-v1
    paths:
      - .github/workflows/dc05-scoped-state-focused.yml
permissions:
  contents: read
jobs:
  qualify:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@34e114876b0b11c390a56381ad16ebd13914f8d5
        with:
          ref: daca12e01884fb25c6666786c6c68377668e6eb4
          persist-credentials: false
      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020
        with:
          node-version: '24.23.0'
          check-latest: false
      - name: Pinned checkout and environment
        shell: bash
        run: |
          set -euo pipefail
          test "$(git rev-parse HEAD)" = "daca12e01884fb25c6666786c6c68377668e6eb4"
          test -z "$(git status --porcelain=v1)"
          test "$(node --version)" = "v24.23.0"
          test "$(npm --version)" = "11.21.3"
          printf '%s  %s\n' efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d package-lock.json | sha256sum -c -
          sha256sum package.json package-lock.json .npmrc > "$RUNNER_TEMP/dc05-before.sha"
          npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000
          node node_modules/@playwright/test/cli.js install chromium --only-shell
      - name: Focused gates and nonmutating format projections
        shell: bash
        run: |
          set -uo pipefail
          fail=0
          run() {
            local label="$1"
            shift
            local code=0
            "$@" || code=$?
            printf 'DC05_GATE %s %s\n' "$label" "$code"
            if [ "$code" -ne 0 ]; then fail=1; fi
          }
          run scoped-state node game/tests/qualification/dc05ScopedStateHost.mjs
          run typecheck-game npm run typecheck:game
          run typecheck-tests npm run typecheck:tests
          run architecture-foundation npm run architecture:check
          run architecture-actual npm run architecture:check:actual
          run lint npm run lint
          run format npm run format:check
          node --input-type=module <<'JS'
          import {readFileSync} from 'node:fs';
          import prettier from 'prettier';
          const paths = ["game/src/state/scoped/createLimitedCandidate.ts","game/src/state/scoped/prepareLimitedDocument.ts","game/src/state/scoped/prepareScopedProjection.ts","game/src/state/scoped/scopedDefinitionClosure.ts","game/src/state/scoped/scopedDocumentClosure.ts","game/src/state/scoped/scopedState.types.ts","game/src/state/scoped/scopedStateData.ts","game/tests/qualification/dc05ScopedState.mjs","game/tests/qualification/dc05ScopedStateFixture.mjs","game/tests/qualification/dc05ScopedStateHost.mjs"];
          for (const path of paths) {
            const source=readFileSync(path,'utf8');
            const formatted=await prettier.format(source,{...await prettier.resolveConfig(path,{editorconfig:true}),filepath:path});
            if(source!==formatted)console.log('DC05_FORMAT_CANDIDATE '+JSON.stringify({path,content:formatted}));
          }
          JS
          projection_code=$?
          printf 'DC05_GATE format-projections %s\n' "$projection_code"
          if [ "$projection_code" -ne 0 ]; then fail=1; fi
          sha256sum -c "$RUNNER_TEMP/dc05-before.sha" || exit 1
          git diff --exit-code || exit 1
          test -z "$(git status --porcelain=v1)" || exit 1
          exit "$fail"
```
