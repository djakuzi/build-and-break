# DC05.7K — Corrected focused acceptance and full regression packet

**Status:** focused PASS / full regression NOT_RUN at packet creation. [First result](dc05-scoped-state-focused-first-result.md), [Focused plan](dc05-scoped-state-focused-plan.md), [Qualification](dc05-qualification-plan.md), [DC04 full evidence](dc04-result-event-full-regression-evidence.md). Corrected source f20477822f53218d73a4fb4016a8111a7f3da72d; focused run [48386475726](https://github.com/djakuzi/build-and-break/actions/runs/48386475726), job148598254838, temporary workflow 341198e5967d1b1efe2c4aa06944e3bc10862451. Actual job completed success; decoded log266632 characters. Exact eight ordered gates exit0: scoped-state, typecheck-game, typecheck-tests, architecture-foundation, architecture-actual, lint, format, format-projections. Zero format candidates. Actual strict closure21, diagnostics/platform=[]; Node24.23.0 and Chromium159.0.8154.6 exact ordered S001–S128, 128 unique names, all pass, full result objects identical, failures/errors/external/unexpected=[], cleanup complete. Total256 executions. package.json/package-lock.json/.npmrc hashes OK. First format failure retained. Runner reports deprecated Node20 action runtime forced to Node24, not a gate failure.

Main exact baseline 2013d20dc15bf249c0edf1fb2c3ebebebb38c4c3, working branch stage11/dc05-scoped-state-work exact corrected source before documentary write. Baseline compare 18 added paths (7 production,3 test,8 docs), no existing path modification. Remote-only, no local worktree claim. Full candidate pinned to qualified source f20477822f53218d73a4fb4016a8111a7f3da72d, not later documentary commit. Temporary branch stage11/dc05-scoped-state-full-hosted-verification-v1, sole workflow .github/workflows/dc05-scoped-state-full-regression.yml. Reuse actual DC04 full workflow 00bcf9a5c478edeabbc6a9af7370fd576f7d3618, run48372085662; verified against saved plan, retain all48 prior gate commands/order, insert dc05-scoped-state after dc04-result-event, extend nonmutating format inventory with exact ten DC05 paths. Same pinned actions/environment, lock regeneration, strict install, Rapier and artifact hashes, PH02 expected failure and PH08 separate synthetic evidence, clean source and advisory report. Require all49 exit0, no format candidates. Eight DC suites (60+48+60+72+64+80+112+128)=624 named cases per runtime,1248 total executions; exact ordered IDs, unique names, all pass, identical complete results and empty diagnostics/platform/errors/external/unexpected, cleanup. Actual closure expected10/16/15/21/25/18/40/21. Advisory is informational, not added gate. Verify actual logs and workflow bytes independently. No permanent CI or dependency change; no live Game/Match authorization, actual P11/scoped apply, native continuation, Q05/Q09 or C2/C3 approval. Full review and guarded integration separate.

Gate order: filter-gravity, contact-observation, force-substeps, world-query-negative-control, direct-query, mass-inertia, shape-frame, private, architecture-actual, integrated, lifetime, joint-snapshot, handle-reuse, public-physics, public-geometry, public-simulation, f09, boundary-fixtures, declaration-fixtures, policy-fixtures, resolver-fixtures, cross-resolver-fixtures, graph-fixtures, type-context-fixtures, graph-partition, typed-topology, typed-graph-change, typed-rigid-groups, typecheck-game, typecheck-tests, ph08-synthetic, ph08-native, ph08-production, dc02-definitions, dc02-resources, dc02-permissions, dc02-discrete-commands, dc02-context, dc03-held-binding, dc04-result-event, dc05-scoped-state, lint, format, root-check, e2e, build, artifact, inventory, static-bytes.

## Exact workflow candidate

```yaml
name: DC05 Scoped State full regression (temporary)
'on':
  push:
    branches:
      - stage11/dc05-scoped-state-full-hosted-verification-v1
    paths:
      - .github/workflows/dc05-scoped-state-full-regression.yml
permissions:
  contents: read
concurrency:
  group: dc05-scoped-state-full-regression
  cancel-in-progress: false
jobs:
  qualify:
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@34e114876b0b11c390a56381ad16ebd13914f8d5
        with:
          ref: f20477822f53218d73a4fb4016a8111a7f3da72d
          persist-credentials: false
      - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020
        with:
          node-version: '24.23.0'
          check-latest: false
      - name: Exact candidate and npm regeneration
        shell: bash
        run: |
          set -euo pipefail
          test "$(git rev-parse HEAD)" = "f20477822f53218d73a4fb4016a8111a7f3da72d"
          test -z "$(git status --porcelain=v1)"
          test "$(node --version)" = "v24.23.0"
          test "$(npm --version)" = "11.21.3"
          export npm_config_cache="$RUNNER_TEMP/ph01-root-cache"
          sha256sum package.json package-lock.json .npmrc tests/foundation/artifact-license-baseline.json > "$RUNNER_TEMP/ph01-before.sha"
          scratch="$(mktemp -d)"
          cp package.json package-lock.json .npmrc "$scratch/"
          (cd "$scratch" && npm install --package-lock-only --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000)
          cmp package-lock.json "$scratch/package-lock.json"
          rm -rf "$scratch"
          echo 'F10_LOCK_REGENERATION_PASS'
          npm ci --ignore-scripts --engine-strict --strict-peer-deps --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000
          node --input-type=module <<'JS'
          import assert from 'node:assert/strict';
          import {createHash} from 'node:crypto';
          import {readFileSync} from 'node:fs';
          const p='node_modules/@dimforge/rapier3d-compat/';
          const sha=path=>createHash('sha256').update(readFileSync(path)).digest('hex');
          const pkg=JSON.parse(readFileSync(p+'package.json','utf8'));
          assert.equal(pkg.version,'0.21.0');
          assert.equal(pkg.license,'Apache-2.0');
          const expected={'LICENSE':'4c05555705e3efde601fb1252ae48f1d63992af8a8fb8947745b7fa834e8f519','dist/rapier.mjs':'02dc6a4e2fffc013bab08fbb44fa68f501d8303615e9afe4c7d89ad4eedda0d0','dist/rapier_wasm3d_bg.wasm':'17cfa80eebd8de0291b948496dbffba724b98b489687f8272ca236a7bbf1dd4b'};
          for(const [f,h] of Object.entries(expected))assert.equal(sha(p+f),h);
          console.log('F10_INSTALLED '+JSON.stringify({version:pkg.version,license:pkg.license,hashes:expected,lock:sha('package-lock.json')}));
          JS
          node node_modules/@playwright/test/cli.js install chromium --only-shell
      - name: Actual checks, independent native experiment and static regression
        shell: bash
        run: |
          set -uo pipefail
          fail=0
          run() {
            local label="$1"
            shift
            local code=0
            "$@" || code=$?
            printf 'F10_GATE %s %s\n' "$label" "$code"
            if [ "$code" -ne 0 ]; then fail=1; fi
          }
          world_negative() {
            local code=0
            node engine/tests/qualification/ph02SpatialQuery.mjs > "$RUNNER_TEMP/ph02-world.log" 2>&1 || code=$?
            cat "$RUNNER_TEMP/ph02-world.log"
            node --input-type=module - "$RUNNER_TEMP/ph02-world.log" "$code" <<'JS'
          import assert from 'node:assert/strict';
          import {readFileSync} from 'node:fs';
          const [path,code]=process.argv.slice(2);
          assert.equal(code,'1');
          const lines=readFileSync(path,'utf8').split('\n');
          const read=k=>JSON.parse(lines.find(l=>l.startsWith('PH02_QUERY_'+k+' ')).split(' ').slice(1).join(' '));
          const browser=read('BROWSER');
          for(const a of [read('NODE'),browser.result]){
            assert.equal(a.status,'FAIL');
            assert.equal(a.error,'Error: A ray');
            assert.equal(a.steps,0);
            assert.deepEqual(a.cleanup,{ownedRemaining:0,errors:[]});
            assert.equal(a.cases.length,1);
            assert.equal(a.cases[0].actual,null);
            assert.equal(a.observations.length,1);
            const o=a.observations[0];
            assert.equal(o.updateAvailable,false);
            for(const phase of [o.before,o.after])assert.deepEqual(phase,[-2,2,6].map(x=>({x,ray:null,shape:[]})));
          }
          assert.deepEqual(browser.errors,[]);
          assert.deepEqual(browser.external,[]);
          console.log('PH02_WORLD_EXPECTED_FAILURE_CONFIRMED');
          JS
          }
          ph08_synthetic() {
          node game/tests/qualification/ph08LoadModel.mjs
          node_exit=$?
          node --input-type=module <<'JS'
          import assert from 'node:assert/strict';
          import { createServer } from 'node:http';
          import { readFileSync } from 'node:fs';
          import { chromium } from '@playwright/test';
          import { run } from './game/tests/qualification/ph08LoadModel.mjs';
          const prefix = './game/tests/qualification/';
          const routes = new Map([
            ['/', ['text/html', '<!doctype html><meta charset="utf-8"><script type="module">import {run} from "/ph08LoadModel.mjs";window.result=run();</script>']],
            ...['ph08LoadModel.mjs', 'ph08LoadModelSubject.mjs'].map(name =>
              ['/' + name, ['text/javascript', readFileSync(prefix + name)]])
          ]);
          const server = createServer((req, res) => {
            const route = routes.get(req.url);
            if (!route) { res.writeHead(404); res.end(); return; }
            res.writeHead(200, {'content-type': route[0]}); res.end(route[1]);
          });
          let browser;
          const errors = [], external = [];
          try {
            await new Promise((ok, reject) => {
              server.once('error', reject); server.listen(0, '127.0.0.1', ok);
            });
            const origin = 'http://127.0.0.1:' + server.address().port;
            browser = await chromium.launch({headless:true});
            const page = await browser.newPage();
            await page.route('**/*', route => {
              if (route.request().url().startsWith(origin + '/')) return route.continue();
              external.push(route.request().url()); return route.abort();
            });
            page.on('pageerror', err => errors.push(String(err)));
            await page.goto(origin + '/');
            await page.waitForFunction(() => window.result !== undefined, undefined, {timeout:30000});
            const web = await page.evaluate(() => window.result);
            const node = run();
            console.log('PH08_LOAD_MODEL_BROWSER ' + JSON.stringify({browser:browser.version(),result:web,errors,external}));
            assert.equal(node.status, 'PASS');
            assert.equal(web.status, 'PASS');
            assert.equal(node.cases.length, 30);
            assert.equal(web.cases.length, 30);
            assert.deepEqual(web.cases, node.cases);
            assert.deepEqual(web.failures, []);
            assert.deepEqual(errors, []);
            assert.deepEqual(external, []);
          } finally {
            try { if (browser) await browser.close(); }
            finally { if (server.listening) await new Promise(ok => server.close(ok)); }
          }
          JS
          browser_exit=$?
          echo "PH08_GATE_EXITS node=$node_exit browser=$browser_exit"
          test "$node_exit" = 0 && test "$browser_exit" = 0
          }
          run filter-gravity node engine/tests/qualification/ph03FilterGravity.mjs
          run contact-observation node engine/tests/qualification/ph03ContactObservation.mjs
          run force-substeps node engine/tests/qualification/ph03ForceSubsteps.mjs
          run world-query-negative-control world_negative
          run direct-query node engine/tests/qualification/ph02DirectQuery.mjs
          run mass-inertia node engine/tests/qualification/ph02MassInertia.mjs
          run shape-frame node engine/tests/qualification/ph02ShapeFrame.mjs
          run private node tests/architecture/private-rapier.mjs --check
          run architecture-actual npm run architecture:check:actual
          run integrated node engine/tests/qualification/ph01IntegratedBoundary.mjs
          run lifetime node engine/tests/qualification/ph01WorldLifetime.mjs
          run joint-snapshot node engine/tests/qualification/ph01JointSnapshot.mjs
          run handle-reuse node engine/tests/qualification/ph01HandleReuse.mjs
          run public-physics node engine/tests/qualification/ph01PublicPhysics.mjs
          run public-geometry node engine/tests/qualification/ph02PublicGeometry.mjs
          run public-simulation node engine/tests/qualification/ph03PublicSimulation.mjs
          run f09 node tests/foundation/f09-headless-qualification.mjs
          run boundary-fixtures node tests/architecture/boundary-gate.fixtures.mjs
          run declaration-fixtures node tests/architecture/boundary-declarations.fixtures.mjs
          run policy-fixtures node tests/architecture/boundary-policy.fixtures.mjs
          run resolver-fixtures node tests/architecture/boundary-resolver.fixtures.mjs
          run cross-resolver-fixtures node tests/architecture/boundary-cross-resolver.fixtures.mjs
          run graph-fixtures node tests/architecture/boundary-graph.fixtures.mjs
          run type-context-fixtures node tests/architecture/type-contexts.mjs
          run graph-partition node game/tests/qualification/ph05GraphPartition.mjs
          run typed-topology node game/tests/qualification/ph05TypedTopology.mjs
          run typed-graph-change node game/tests/qualification/ph05TypedGraphChange.mjs
          run typed-rigid-groups node game/tests/qualification/ph05TypedRigidGroups.mjs
          run typecheck-game npm run typecheck:game
          run typecheck-tests npm run typecheck:tests
          run ph08-synthetic ph08_synthetic
          run ph08-native node engine/tests/qualification/ph08NativeFreefall.mjs
          run ph08-production node engine/tests/qualification/ph08ProductionLoad.mjs
          run dc02-definitions node game/tests/qualification/dc02DefinitionsHost.mjs
          run dc02-resources node game/tests/qualification/dc02ResourcesHost.mjs
          run dc02-permissions node game/tests/qualification/dc02PermissionsHost.mjs
          run dc02-discrete-commands node game/tests/qualification/dc02DiscreteCommandsHost.mjs
          run dc02-context node game/tests/qualification/dc02ContextHost.mjs
          run dc03-held-binding node game/tests/qualification/dc03HeldBindingHost.mjs
          run dc04-result-event node game/tests/qualification/dc04ResultEventHost.mjs
          run dc05-scoped-state node game/tests/qualification/dc05ScopedStateHost.mjs
          run lint npm run lint
          run format npm run format:check
          run root-check npm run check
          run e2e npm run test:e2e
          run build npm run build
          run artifact npm run artifact:check
          run inventory npm run artifact:inventory
          run static-bytes bash -c 'printf "%s  %s\n" 043a3934e9a6e1cb52f40d61ba26774cd7ed1cc7597be50b2e681dcf4860b02c dist/assets/index-DbEGdB_2.js 7dcd4a0299a476b0c1dea94b399af18d1ebf92092e476d78b96ca5f1ce8c0b78 dist/index.html | sha256sum -c -'
          node --input-type=module <<'JS'
          import {readFileSync} from 'node:fs';
          import prettier from 'prettier';
          const paths=['engine/tests/qualification/ph03PublicSimulation.mjs','game/tests/qualification/ph03PublicSimulationConsumer.ts','engine/tests/qualification/ph03FilterGravity.mjs','engine/tests/qualification/ph03ContactObservation.mjs','engine/tests/qualification/ph03ForceSubsteps.mjs','engine/tests/qualification/ph02PublicGeometry.mjs','game/tests/qualification/ph02PublicGeometryConsumer.ts','engine/tests/qualification/ph01WorldLifetime.mjs','engine/src/physics/backend/rapier.adapter.ts','engine/tests/qualification/ph02DirectQuery.mjs','engine/tests/qualification/ph02SpatialQuery.mjs','engine/tests/qualification/ph02MassInertia.mjs','engine/tests/qualification/ph02ShapeFrame.mjs','engine/src/index.ts','engine/src/physics/index.ts','engine/src/physics/world/world.types.ts','engine/src/physics/world/createPhysicsWorld.ts','tests/architecture/private-rapier.mjs','tests/architecture/boundary-policy.mjs','tests/architecture/boundary-gate.mjs','engine/tests/qualification/ph01IntegratedBoundary.mjs','engine/tests/qualification/ph01PublicPhysics.mjs','game/tests/qualification/ph01PublicPhysicsConsumer.ts'];
          paths.push(...["game/src/construction/graph/structuralGraph.types.ts","game/src/construction/graph/structuralGraph.ts","game/src/construction/graph/validateStructuralGraph.ts","game/src/construction/graph/findRigidComponents.ts","game/src/construction/graph/graphChange.types.ts","game/src/construction/graph/prepareGraphChange.ts","game/src/construction/graph/findAffectedParts.ts","game/src/construction/graph/buildArticulatedGraph.ts","game/src/construction/assemblies/rigidGroupId.ts","game/src/construction/assemblies/rigidGroupRegistry.ts","game/tests/qualification/ph05GraphPartition.mjs","game/tests/qualification/ph05GraphPartitionSubject.mjs","game/tests/qualification/ph05TypedTopology.mjs","game/tests/qualification/ph05TypedTopologyConsumer.ts","game/tests/qualification/ph05TypedGraphChange.mjs","game/tests/qualification/ph05TypedGraphChangeConsumer.ts","game/tests/qualification/ph05TypedRigidGroups.mjs","game/tests/qualification/ph05TypedRigidGroupsConsumer.ts"]);
          paths.push(...["engine/tests/qualification/ph08NativeFreefall.mjs","engine/tests/qualification/ph08ProductionLoad.mjs","game/src/construction/loads/collectLoadEvidence.ts","game/src/construction/loads/evaluateStructuralLoads.ts","game/src/construction/loads/resolveCyclicLoads.ts","game/src/construction/loads/resolveTreeLoads.ts","game/src/construction/loads/structuralLoad.types.ts","game/tests/qualification/ph08LoadModel.mjs","game/tests/qualification/ph08LoadModelSubject.mjs","game/tests/qualification/ph08NativeFreefallConsumer.ts","game/tests/qualification/ph08ProductionLoad.mjs","game/tests/qualification/ph08ProductionLoadAdapter.ts"]);
          paths.push(...["game/src/definitions/identity/definitionRef.types.ts","game/src/definitions/identity/validateDefinitionId.ts","game/src/definitions/materials/material.types.ts","game/src/definitions/geometry/geometry.types.ts","game/src/definitions/parts/partDefinition.types.ts","game/src/definitions/connections/connectionDefinition.types.ts","game/src/definitions/validation/validateDefinition.ts","game/src/definitions/catalog/catalog.types.ts","game/src/definitions/catalog/createCatalog.ts","game/src/definitions/parts/resolvePartDefinition.ts","game/tests/qualification/dc02Definitions.mjs","game/tests/qualification/dc02DefinitionsHost.mjs"]);
          paths.push(...["game/src/modes/resources/account/resourceAccount.types.ts","game/src/modes/resources/account/resourceAccountRegistry.ts","game/src/modes/resources/cost/resourceCost.types.ts","game/src/modes/resources/cost/resolveOperationCost.ts","game/src/modes/resources/operations/resourcePlan.types.ts","game/src/modes/resources/operations/prepareResourcePlan.ts","game/tests/qualification/dc02Resources.mjs","game/tests/qualification/dc02ResourcesHost.mjs"]);
          paths.push(...["game/src/modes/rules/modePermission.types.ts","game/src/modes/rules/resolveModePermission.ts","game/src/participants/participant/participant.types.ts","game/src/participants/participant/participantRegistry.ts","game/src/participants/permissions/permission.types.ts","game/src/participants/permissions/evaluatePermission.ts","game/tests/qualification/dc02Permissions.mjs","game/tests/qualification/dc02PermissionsHost.mjs"]);
          paths.push(...["game/src/commands/intents/constructionCommand.types.ts","game/src/commands/validateConstructionPose.ts","game/src/commands/validateCommand.ts","game/src/commands/constructionPrecheck.types.ts","game/src/commands/precheckConstructionCommand.ts","game/tests/qualification/dc02DiscreteCommands.mjs","game/tests/qualification/dc02DiscreteCommandsHost.mjs"]);
          paths.push(...["game/src/commands/commandContext.types.ts","game/src/commands/createCommandContext.ts","game/src/commands/precheckContextualConstructionCommand.ts","game/src/commands/validateBindingContextProbe.ts","game/tests/qualification/dc02Context.mjs","game/tests/qualification/dc02ContextHost.mjs"]);
          paths.push(...["game/src/commands/intents/controlCommand.types.ts","game/src/commands/precheckHeldCommand.ts","game/src/participants/control/controlBinding.types.ts","game/src/participants/control/controlRegistry.ts","game/src/participants/control/controlState.types.ts","game/src/participants/control/heldControl.ts","game/src/participants/control/validateHeldLevel.ts","game/tests/qualification/dc03HeldBinding.mjs","game/tests/qualification/dc03HeldBindingHost.mjs"]);
          paths.push(...["game/src/commands/admission/admission.types.ts","game/src/commands/admission/normalizeAdmission.ts","game/src/commands/admission/pendingQueue.ts","game/src/events/candidateEvent.types.ts","game/src/events/prepareCandidateEvents.ts","game/src/events/scopedSubscriptions.ts","game/src/game/candidateExecution.types.ts","game/src/game/createCandidateExecution.ts","game/src/game/executeCandidateBatch.ts","game/tests/qualification/dc04ResultEvent.mjs","game/tests/qualification/dc04ResultEventFixture.mjs","game/tests/qualification/dc04ResultEventHost.mjs"]);
          paths.push(...["game/src/state/scoped/createLimitedCandidate.ts","game/src/state/scoped/prepareLimitedDocument.ts","game/src/state/scoped/prepareScopedProjection.ts","game/src/state/scoped/scopedDefinitionClosure.ts","game/src/state/scoped/scopedDocumentClosure.ts","game/src/state/scoped/scopedState.types.ts","game/src/state/scoped/scopedStateData.ts","game/tests/qualification/dc05ScopedState.mjs","game/tests/qualification/dc05ScopedStateFixture.mjs","game/tests/qualification/dc05ScopedStateHost.mjs"]);
          for (const path of paths) {
            const source=readFileSync(path,'utf8');
            const formatted=await prettier.format(source,{...await prettier.resolveConfig(path,{editorconfig:true}),filepath:path});
            if(source!==formatted)console.log('F10_FORMAT_CANDIDATE '+JSON.stringify({path,content:formatted}));
          }
          JS
          npm audit --json --omit=dev --ignore-scripts --fetch-retries=1 --fetch-timeout=30000 > "$RUNNER_TEMP/f10-audit.json" 2>"$RUNNER_TEMP/f10-audit.stderr"
          audit_code=$?
          node --input-type=module - "$RUNNER_TEMP/f10-audit.json" "$audit_code" <<'JS'
          import {readFileSync} from 'node:fs';
          const [path,exit]=process.argv.slice(2);
          try {const v=JSON.parse(readFileSync(path,'utf8'));console.log('F10_ADVISORY '+JSON.stringify({exit:Number(exit),error:v.error??null,metadata:v.metadata??null,vulnerabilities:Object.entries(v.vulnerabilities??{}).map(([name,x])=>({name,severity:x.severity,range:x.range,isDirect:x.isDirect}))}));} catch(e){console.log('F10_ADVISORY '+JSON.stringify({exit:Number(exit),error:String(e)}));}
          JS
          sha256sum -c "$RUNNER_TEMP/ph01-before.sha" || exit 1
          git diff --exit-code || exit 1
          test -z "$(git status --porcelain=v1)" || exit 1
          exit "$fail"
```
