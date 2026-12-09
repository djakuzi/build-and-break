# DC03.6H — Focused qualification first result and exact format-only rerun

**Status:** first run FAIL overall (7/8 gates); held binding PASS. [Plan](dc03-held-binding-focused-hosted-plan.md). Candidate 0aff2b297e9f768e2ad19ebfe5ceef357dfb8ea7; run [48344905613](https://github.com/djakuzi/build-and-break/actions/runs/48344905613), job 148449180297. Exact source checkout and pinned environment passed. Gate exits: held-binding=0, typecheck-game=0, typecheck-tests=0, architecture-foundation=0, architecture-actual=0, lint=0, format=1, format-projections=0. Actual compiler closure18, diagnostics=[], platform=[]; H01–H80 80/80 Node and 80/80 Chromium159.0.8154.6, identical results, browser errors/external/unexpected=[], scratchRemoved=true, serverListening=false, browserConnected=false. First failure preserved; no logic or oracle change to compensate for a failing case.

Correction 88b3e6b23c32e91869d8461a7b5ecab7c5d09e68 applies exactly eight formatter outputs from the original job, limited to leased files; prior source contents verified against working branch before update. Changes to six production and two test leaves, no other paths. Candidate main baseline unchanged f80a8d3e5703b00bd5a18853ebe2bd561538b478. New temporary branch stage11/dc03-held-binding-hosted-verification-v2 from 88b3e6b23c32e91869d8461a7b5ecab7c5d09e68; same eight gates and environment, no permanent workflow, no dependencies/public changes. Results for corrected candidate NOT_RUN when this packet is written. Full47 regression still required after focused pass.

## Exact rerun workflow

```yaml
name: DC03 Held Binding focused qualification (temporary)
'on':
  push:
    branches:
      - stage11/dc03-held-binding-hosted-verification-v2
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
          ref: 88b3e6b23c32e91869d8461a7b5ecab7c5d09e68
          persist-credentials: false
      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020
        with:
          node-version: '24.23.0'
          check-latest: false
      - name: Pinned checkout and environment
        shell: bash
        run: |
          set -euo pipefail
          test "$(git rev-parse HEAD)" = "88b3e6b23c32e91869d8461a7b5ecab7c5d09e68"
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
