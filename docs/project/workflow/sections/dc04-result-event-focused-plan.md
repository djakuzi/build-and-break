# DC04.7H — Focused qualification execution packet

**Status:** source and suite authored; focused and full qualification NOT_RUN. [Qualification](dc04-qualification-plan.md), [Execution](dc04-execution-commit-contract.md), [Results](dc04-results-events-contract.md), [DC03 evidence](dc03-held-binding-full-regression-evidence.md). Source candidate 939239a8cc9e4fadaf531e39938b6809684b56aa; main baseline 92cb0391d2b635ac28f66e519e9a3cc3c01d7d83, branch stage11/dc04-result-event-work. Remote-only. Compare verifies exactly twelve new leased source/test leaves (nine production, three qualification), no deletions or changes to existing source or configuration; six new preceding design documents. 112 unique ordered R001–R112 names authored, not executed. Exact static expected closure40, 14 explicit TS roots from nine leased leaves and five real fixture capabilities; prior discrete21 and held18 share nine leaves, contextual construction adds one, DC04 adds nine. Actual compiler diagnostics, platform inventory and closure must be measured, not inferred. No actual native construction, P0–P11 integration, live Game/Match, wire or scope-owner closure.

Temporary branch stage11/dc04-result-event-hosted-verification-v1 from exact source candidate, sole workflow .github/workflows/dc04-result-event-focused.yml. Copy exact YAML below without modifications, verify workflow blob readback and run/job checkout, no permanent workflow or source mutation by workflow. Reuse verified DC03 focused template f9e50ccb14b64c55b97b9495cca6c59f5a6c5c89; exact eight ordered gates result-event, typecheck-game, typecheck-tests, architecture-foundation, architecture-actual, lint, format, format-projections. Pin checkout/setup-node actions, ubuntu24.04, Node24.23.0 npm11.21.3 TS6.0.3 Vite8.4.1 Playwright1.65.2 Chromium159.0.8154.6. Strict locked npm ci, no lifecycle scripts; root files unchanged. Expected host TYPES actual40, diagnostics/platform=[]; NODE and BROWSER exact ordered 112/112 each, all pass, failures=[], full object equality, browser errors/external/unexpected=[], cleanup scratchRemoved true/serverListening false/browserConnected false; DISPOSITION scope DC04_OWNER_LOCAL_RESULT_EVENT, total224. Do not equate static expected closure or source inventory with actual PASS. Format projections are nonmutating and limited to the exact twelve leaves. If any gate fails retain exact logs and targeted correction plan; no broad refactor or relaxed assertions. Full 48-gate regression only after focused PASS; source and docs integration separately reviewed. No C2/C3 approval or risk closure.

## Exact workflow candidate

```yaml
name: DC04 Result Event focused qualification (temporary)
'on':
  push:
    branches:
      - stage11/dc04-result-event-hosted-verification-v1
    paths:
      - .github/workflows/dc04-result-event-focused.yml
permissions:
  contents: read
jobs:
  qualify:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@34e114876b0b11c390a56381ad16ebd13914f8d5
        with:
          ref: 939239a8cc9e4fadaf531e39938b6809684b56aa
          persist-credentials: false
      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020
        with:
          node-version: '24.23.0'
          check-latest: false
      - name: Pinned checkout and environment
        shell: bash
        run: |
          set -euo pipefail
          test "$(git rev-parse HEAD)" = "939239a8cc9e4fadaf531e39938b6809684b56aa"
          test -z "$(git status --porcelain=v1)"
          test "$(node --version)" = "v24.23.0"
          test "$(npm --version)" = "11.21.3"
          printf '%s  %s\n' efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d package-lock.json | sha256sum -c -
          sha256sum package.json package-lock.json .npmrc > "$RUNNER_TEMP/dc04-before.sha"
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
            printf 'DC04_GATE %s %s\n' "$label" "$code"
            if [ "$code" -ne 0 ]; then fail=1; fi
          }
          run result-event node game/tests/qualification/dc04ResultEventHost.mjs
          run typecheck-game npm run typecheck:game
          run typecheck-tests npm run typecheck:tests
          run architecture-foundation npm run architecture:check
          run architecture-actual npm run architecture:check:actual
          run lint npm run lint
          run format npm run format:check
          node --input-type=module <<'JS'
          import {readFileSync} from 'node:fs';
          import prettier from 'prettier';
          const paths = ["game/src/commands/admission/admission.types.ts","game/src/commands/admission/normalizeAdmission.ts","game/src/commands/admission/pendingQueue.ts","game/src/events/candidateEvent.types.ts","game/src/events/prepareCandidateEvents.ts","game/src/events/scopedSubscriptions.ts","game/src/game/candidateExecution.types.ts","game/src/game/createCandidateExecution.ts","game/src/game/executeCandidateBatch.ts","game/tests/qualification/dc04ResultEvent.mjs","game/tests/qualification/dc04ResultEventFixture.mjs","game/tests/qualification/dc04ResultEventHost.mjs"];
          for (const path of paths) {
            const source=readFileSync(path,'utf8');
            const formatted=await prettier.format(source,{...await prettier.resolveConfig(path,{editorconfig:true}),filepath:path});
            if(source!==formatted)console.log('DC04_FORMAT_CANDIDATE '+JSON.stringify({path,content:formatted}));
          }
          JS
          projection_code=$?
          printf 'DC04_GATE format-projections %s\n' "$projection_code"
          if [ "$projection_code" -ne 0 ]; then fail=1; fi
          sha256sum -c "$RUNNER_TEMP/dc04-before.sha" || exit 1
          git diff --exit-code || exit 1
          test -z "$(git status --porcelain=v1)" || exit 1
          exit "$fail"
```
