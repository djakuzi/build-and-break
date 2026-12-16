# Rivet Paradox

Rivet Paradox is a planned browser game centered on Build–Test–Use–Break–Improve. The repository currently contains a qualified static Vue bootstrap, Foundation tooling and bounded Engine Time / Game headless and native Physics qualification seams, not playable gameplay.

**Current scope:** M00 Project Foundation accepted at d0a061bde58cff11200f7a82df1d343c83295efd. Stage10 / F08 / M01 Documentation & AI Agents accepted in documentary scope; see the linked M01 decision and evidence limitations. Stage11 / F09 and Q01 accepted for the bounded empty-world headless qualification profile; see the linked evidence. PH01 native-world engineering acceptance PASS for the bounded x-axis profile; see the linked decision for integration conditions. M02 remains open. PH02 bounded geometry/frame/mass/direct-query qualification PASS. PH03 bounded simulation/forces/contact/filter/gravity qualification PASS (32/32 gates); see the linked decisions. PH05 bounded structural graph and immutable candidate registry engineering acceptance PASS (38/38 gates, 27322 named checks across Node/Chromium); see linked scope and integration conditions. PH08 bounded owner-local structural loads engineering acceptance PASS (41/41 full regression gates, 240 fresh PH08 checks across Node/Chromium); native evidence includes nonrotating freefall and the bounded single-point V2 clamp support force/moment experiment; general supported reactions, multipoint moments and motor loads remain blocked. Q02 requires PH04; PH06 remains held; Q03/M02 remain open. General 3D Physics, ECS, live entities, gameplay, Full/Limited continuation, transport and release remain unimplemented/unqualified.

**PH04 update (2026-12-14):** The passive public joint contract (C2) is integrated in [PR #9](https://github.com/djakuzi/build-and-break/pull/9), with 60/60 retained gates and 55/55 selected historical reports matching in the [clean committed regression](https://github.com/djakuzi/build-and-break/actions/runs/48878817691). Production remains on Rapier. Separate isolated Jolt 1.1.2 qualification has scoped B02 initializer and C01/C02 lifecycle/abort evidence (12/12 and 38/38 cases), recorded in [Issue #1](https://github.com/djakuzi/build-and-break/issues/1) and the [actual campaign](https://github.com/djakuzi/build-and-break/actions/runs/49109152997); this is not production solver adoption. C3 motor/work/CCD qualification remains incomplete; the [CCD admission preparation](https://github.com/djakuzi/build-and-break/pull/29) is held, with trusted runtime authority and B11/B15 not established. PH04, Q02, Q03 and M02 remain open. No gameplay or release readiness follows from these results.

**PH08 V2 update (2026-12-16):** [V2 qualification](docs/project/workflow/sections/ph08-two-pad-clamp-plan.md) passed 84/84 named groups, 120 nested negative operations and the [44/44 full regression](https://github.com/djakuzi/build-and-break/actions/runs/49827971535). This is a fixed qualification geometry, not a general support API or full T1/T3 closure.

The owner-approved [Solo Developer Mode](docs/project/workflow/rules/changeRule.md#solo-developer-mode--owner-approved-staffing-policy-2026-12-14) delegates routine engineering review and integration without removing technical quality, safety or evidence requirements.

## Setup

Use root Node 24.23.0 and npm 11.21.3, the exact qualified versions in package.json. Run commands from repository root. Review environment/lock evidence before installation; do not auto-upgrade.

```sh
npm ci
npm run dev
```

Local quality check: `npm run check`. Browser verification, build and artifact checks are separate; see the linked command contract for requirements and evidence scope. Browser provisioning must match the pinned Playwright environment; M00 evidence is actual Chromium on hosted Linux, not a cross-platform promise.

## Navigation

- [Project architecture](docs/project/architecture/index.md)
- [Code standards and verification](docs/project/code/index.md)
- [Workflow](docs/project/workflow/index.md)
- [AI agent rules](docs/project/agents/index.md)
- [Root AGENTS](AGENTS.md)
- [Engine documentation](docs/engine/index.md)
- [Game documentation](docs/game/index.md)
- [Client documentation](docs/apps/client/architecture/index.md)
- [F09 headless qualification evidence](docs/project/workflow/sections/f09-headless-evidence.md)
- [PH01 final acceptance](docs/project/workflow/sections/ph01-final-acceptance.md)
- [PH02 final acceptance](docs/project/workflow/sections/ph02-final-acceptance.md)
- [PH03 final acceptance](docs/project/workflow/sections/ph03-final-acceptance.md)
- [PH05 final acceptance](docs/project/workflow/sections/ph05-final-acceptance.md)
- [PH08 final acceptance](docs/project/workflow/sections/ph08-final-acceptance.md)
- [M01 final acceptance](docs/project/workflow/sections/m01-final-acceptance.md)
- [F08 integrated verification](docs/project/workflow/sections/f08-integrated-verification.md)
- [Foundation qualification report](docs/project/foundation/11-foundation-verification.md)
- [Project plan](docs/stages/00-project-plan.md)
- [Contributing](CONTRIBUTING.md)

No deployed game or release readiness is asserted.

## Source trace

- [Actual package manifest](package.json)
- [Accepted M00 evidence](docs/project/foundation/11-foundation-verification.md)
