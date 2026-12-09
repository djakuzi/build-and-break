# DC03.6G — Focused hosted held-binding qualification

**Status:** READY for isolated execution / results NOT_RUN at packet creation. Exact candidate 0aff2b297e9f768e2ad19ebfe5ceef357dfb8ea7; integrated main f80a8d3e5703b00bd5a18853ebe2bd561538b478; working branch stage11/dc03-held-binding-work; temporary branch stage11/dc03-held-binding-hosted-verification-v1 from exact candidate; single workflow .github/workflows/dc03-held-binding-focused.yml. [Frozen plan](dc03-qualification-plan.md). Candidate compare ahead11/behind0, exactly14 added files: five documentary leaves280 lines, seven production leaves825 lines, two qualification leaves854 lines. No change to existing source or configuration. Exact nine production/test paths below, no permanent CI mutation or release.

Reuse successful DC02 focused workflow 8ac9e6fdea2582f8ce0d1858a42bb6c357026e87 with pinned checkout/setup-node actions, Ubuntu24.04, timeout20, contents read, no credentials persistence, exact source checkout, Node24.23.0/npm11.21.3/TS6.0.3/Chromium159.0.8154.6, lock SHA256 efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d. npm ci ignore scripts strict, Playwright only-shell. Eight expected gates: held-binding, typecheck-game, typecheck-tests, architecture-foundation, architecture-actual, lint, format, format-projections. Preserve all exits, clean tracked checkout/hash verification, nonmutating exact formatter projections for nine leased files. Host expected closure18 inspected source leaves (five Control, four Commands, two Participant registry, seven Definition); actual compiler must verify. H01–H80 exact sequence, 80 unique IDs, 160 expected executions, same actual result in both environments, no diagnostics/platform/browser errors/external/unexpected, cleanup complete. First failure evidence retained and correction restricted to existing lease, then fresh exact-source run. Full47 regression separate. No claim actual admission/physical neutral/revocation, FIFO, safety fence, or Q05/Q06/PH04 closure.

## Exact workflow candidate

```yaml
name: DC03 Held Binding focused qualification (temporary)
'on':
  push:
    branches:
      - stage11/dc03-held-binding-hosted-verification-v1
    paths:
      - .github/workflows/dc03-held-binding-focused.yml
permissions:
  contents: read
jobs:
  qualify:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@34e114876b0b11c390a56381ad16ebd13914f8d5
        with:
          ref: 0aff2b297e9f768e2ad19ebfe5ceef357dfb8ea7
          persist-credentials: false
      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020
        with:
          node-version: '24.23.0'
          check-latest: false
      - name: Pinned checkout and environment
        shell: bash
        run: |
          set -euo pipefail
          test "$(git rev-parse HEAD)" = "0aff2b297e9f768e2ad19ebfe5ceef357dfb8ea7"
          test -z "$(git status --porcelain=v1)"
          test "$(node --version)" = "v24.23.0"
          test "$(npm --version)" = "11.21.3"
          printf '%s  %s\n' efa09cbb876ddc97635712cc82ec48b9a22ee3b2ba58f64b04e8436a0516485d package-lock.json | sha256sum -c -
          sha256sum package.json package-lock.json .npmrc > "$RUNNER_TEMP/dc03-before.sha"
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
            printf 'DC03_GATE %s %s\n' "$label" "$code"
            if [ "$code" -ne 0 ]; then fail=1; fi
          }
          run held-binding node game/tests/qualification/dc03HeldBindingHost.mjs
          run typecheck-game npm run typecheck:game
          run typecheck-tests npm run typecheck:tests
          run architecture-foundation npm run architecture:check
          run architecture-actual npm run architecture:check:actual
          run lint npm run lint
          run format npm run format:check
          node --input-type=module <<'JS'
          import {readFileSync} from 'node:fs';
          import prettier from 'prettier';
          const paths = ["game/src/commands/intents/controlCommand.types.ts","game/src/commands/precheckHeldCommand.ts","game/src/participants/control/controlBinding.types.ts","game/src/participants/control/controlRegistry.ts","game/src/participants/control/controlState.types.ts","game/src/participants/control/heldControl.ts","game/src/participants/control/validateHeldLevel.ts","game/tests/qualification/dc03HeldBinding.mjs","game/tests/qualification/dc03HeldBindingHost.mjs"];
          for (const path of paths) {
            const source=readFileSync(path,'utf8');
            const formatted=await prettier.format(source,{...await prettier.resolveConfig(path,{editorconfig:true}),filepath:path});
            if(source!==formatted)console.log('DC03_FORMAT_CANDIDATE '+JSON.stringify({path,content:formatted}));
          }
          JS
          projection_code=$?
          printf 'DC03_GATE format-projections %s\n' "$projection_code"
          if [ "$projection_code" -ne 0 ]; then fail=1; fi
          sha256sum -c "$RUNNER_TEMP/dc03-before.sha" || exit 1
          git diff --exit-code || exit 1
          test -z "$(git status --porcelain=v1)" || exit 1
          exit "$fail"
```
