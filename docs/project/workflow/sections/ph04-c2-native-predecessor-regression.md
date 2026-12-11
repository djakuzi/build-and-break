# PH04.C2 — retained native predecessor regression custody (DRAFT)

**Disposition: historical custody VERIFIED; fresh predecessor regression NOT_RUN.** Stage11 / IT03 / M02. 2026-12-11. Evidence and preparation only. [Public scoped evidence](ph04-c2-hosted-public-evidence.md), [draft packet](ph04-c2-draft-implementation-packet.md), [decision #2](https://github.com/djakuzi/build-and-break/issues/2).

## Exact source and archive

Historical source commit `36dadcdca67e2b343593c31bf6b14cbf63147573`, [workflow](https://github.com/djakuzi/build-and-break/blob/18dbc7383512a77e0ae0db083b0f4e7e41380a7a/.github/workflows/ph04-joint-api.yml), [run 48189963505](https://github.com/djakuzi/build-and-break/actions/runs/48189963505), job 147914885533. Actual decoded archive fetched (943631 characters); six Node/browser reports and three dispositions observed PASS. Exact historical sources fetched individually; all three paths independently returned HTTP 404 at draft candidate `78bd96c65092b669e9c544f176a49b918bc68a72`.

| Path under engine/tests/qualification | Historical Git blob | Cases per runtime (historical) | Worlds / explicit steps per runtime |
| --- | --- | ---: | ---: |
| ph04JointFrames.mjs | 318bdad6c785ad0248d7e0c438217602346ecec2 | 353 | 45 / 10080 |
| ph04EffectiveMassInertia.mjs | 654cf78f0d459d75b5d280aad1fd367a1d4e6a15 | 537 | 48 / 0 |
| ph04PassiveJointLifetime.mjs | 20b72af24d5dca71ecc6c0969a6fe586be1b0985 | 349 | 12 / 840 |

Cases total 1239 per runtime, worlds 105, steps 10920; across two environments 2478 cases, 210 worlds, 21840 steps. Case counts recorded by historical lifetime plan; world/step counts verified from actual archived reports. All six reports show no failures and cleanup ownedRemaining=0/errors=[]; all three browser reports show errors/external=[]. Native experiment only: all three runners import pinned SDK directly, Vite and Playwright; no candidate public adapter under test. Historical browser calls use chromium.launch({headless:true}) without explicit sandbox enablement; do not infer sandbox qualification from these runs.

## Fresh execution proposal

Preserve exact historical blobs, commands and assertions; do not merge historical branch or copy files to tracked candidate. If authorized, execute the three unchanged runners from an isolated scratch package context with exact candidate lock, SDK and toolchain (prove dependency resolution, source bytes, separate workspace and cleanup). Verify source blob hashes after retrieval before execution, compare all original ordered case names/flags, observations and denominators, retain browser and cleanup evidence. Any execution adaptation for sandboxing or resolution requires separately identified evidence and review; no silent runner/oracle rewrite. Historical native PASS cannot substitute for fresh candidate public or integration verification.

## Parallel retained DC11 run

At this checkpoint workflow commit `2cb38c11dcf0406048cf28960447f7e208138aa8`, [run 48805915408](https://github.com/djakuzi/build-and-break/actions/runs/48805915408), job 150056079892: pinned npm regeneration, compiler emission/byte check, Engine/Game typecheck and public qualification steps completed/success; retained 60-gate and 55-report comparison step in progress. No terminal outcome asserted. Temporary public sandbox profile cleanup occurs before retained DC11 step, so no blanket sandbox guarantee for inherited browser harnesses. The three historical native source paths are absent from the draft and are not part of those 60 gates.

No production, CI or main edit in this documentary checkpoint. No new historical runner executed, no formal contract approval or promotion. Q02/Q03/M02 and separate motor/work/CCD remain held.
