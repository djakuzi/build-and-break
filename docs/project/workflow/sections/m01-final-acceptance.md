# M01 — Documentation & AI Agents: final acceptance

**Owner:** Documentation / AI, Project Architecture. **Decision:** ACCEPT / PASS for F08 / IT01 / M01 documentary scope. Integration requires the exact acceptance candidate to pass readback, tree/ancestry/scope checks and guarded fast-forward of main; do not treat this report alone as proof that the ref update occurred. Runtime regression remains NOT_RUN; no blanket G6/G9, MVP, release or AI provider acceptance.

**Date:** 2026-12-08 (local project date). Stage 10 / WP-FOUND-AGENT-GUARDRAILS. S17, AC03/AC13 impact tags only, TAA-A01 scoped documentary evidence. Baseline M00 main `d0a061bde58cff11200f7a82df1d343c83295efd`, tree `00cc3f8f6bcf844fff102b5508eadd354577086d`. Reviewed input branch stage10/f08-documentation-agents at `5f6208cb7afd6bb591e36d029ca6f089b3e62cb1`, tree `20c38e7bbd9e583cee29648da07615933e0996ae`. Remote GitHub inspection, not a qualified local checkout. User delegated bounded technical decisions; no new normative rule, scope, dependency, provider, CI or release authorization inferred.

## 1. Source acceptance contract

- [Project plan stage 10](../../../stages/00-project-plan.md): agreed documentation structure and AGENTS.
- [6.40 ARCH-DOC01–20 / ARCH-DOCR01–23](../../../stages/06-architecture/40-documentation-and-ai-architecture.md): actual owner docs, source/status, links/commands, four AGENTS, nine Skills, direct-read fallback or tested discovery, preserved history and no duplicate provider rulebooks.
- [6.42 reconciliation](../../../stages/06-architecture/42-architecture-review.md) and [7.52 network reconciliation](../../../stages/07-networking/52-networking-architecture-review.md): explicit contract refinements remain normative.
- [8.10 F08 exit](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md): actual Foundation paths and commands documented; AGENTS/skills preserve source policy; no scope widening. F07 predecessor.
- [8.25 §6/9/10 DoD, IT01, task packet](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md): actual owner docs/source mapping, four AGENTS and candidate nine skills, no contradictory permission. Applicable tests at correct evidence tiers; missing execution is not PASS.
- [8.27 TAA-A01](../../../stages/08-roadmap/27-testing-audit-and-acceptance-plan.md): actual instructions and canonical skill paths, source authority mapping/links, seeded conflict and explicit disposition; optional adapter support separate.
- [8.29 M01 register](../../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md): versioned owner/public-boundary rules, task/evidence templates and actual reviewed instructions without contradictory permissions. G6/G9 references do not close these gates.

## 2. Exact predecessor and delivery record

[Accepted M00 evidence](../../foundation/11-foundation-verification.md): actual hosted Ubuntu24.04 qualification run 47930389088, Node24.23.0/npm11.21.3, 644/644 directly logged assertions (631 qualification cases + 13 repeated E2E); scoped static bootstrap/build/artifact and foundation gate. Historical evidence, not a current run.

| Local step | Outcome | Verified input commit |
| --- | --- | --- |
| F08.1 | Baseline and bounded plan | 4326263d2df70a3abf3259b29eb7aa6ce76d589a |
| F08.2 | Project 14 pages, entry/setup | 678d678c1893f26368f71244b45e1e0ca91234bd |
| F08.3 | Engine 7 pages | 364fd3976c463f41f5ff72920c8ec3d4427816ba |
| F08.4 | Game 14 pages | 1c5196f867dab99b0606976f580913d0a5cae559 |
| F08.5 | Client 18 pages | a1caffabc08eef0b6ac98818ec62dcc0493f5ec7 |
| F08.6 | Four AGENTS | a069197b06e66d72bf13392196d48fa743db7e31 |
| F08.7 | Nine Skills | 387a1b056d88ced99c7ccfac71355598412bb3aa |
| F08.8 | Integrated source-policy audit and corrections | 5f6208cb7afd6bb591e36d029ca6f089b3e62cb1 |
| F08.9 | Acceptance report and status navigation | This commit, readback required |

Actual GitHub Compare of baseline to F08.8 input: ahead 8, behind 0, merge base exact M00. Tree comparison uses path + mode + blob SHA (not compare line counts), no truncation: 288 baseline blobs, 357 input blobs; 287 identical baseline blobs, README only changed, 69 added, zero removed, no non-regular changed entries, no outside DOC paths. All changed leaves Markdown, all existing non-Markdown blobs identical. Production source remains only apps/client/src/main.ts and App.vue; Engine/Game compiler contexts actual, no runtime roots. No tracked workflows or public files. No changes to lock/package/config/tests, historical stage docs or Foundation report.

## 3. Acceptance evidence and dispositions

Input evidence: [F08.8 integrated verification](f08-integrated-verification.md) and exact post-correction input readback. 70 audited documents (66 canonical + README + CONTRIBUTING + coordination plan + integrated report), 2584 physical lines excluding terminal blank lines, 725 local link occurrences, zero missing targets in the checked set; exact 53/53 pages, 10 indexes / 43/43 topic links, 4/4 AGENTS, 9/9 Skills, 19/19 package scripts. No anchor-bearing inline links in the audited input. Historical transitive/external link availability not exhaustively audited. Selected contract checks and trace mapping are not formal proof of every historical rule.

| Mandatory documentary exit | Disposition | Evidence |
| --- | --- | --- |
| Actual owner thematic paths and source/status | PASS | 53 pages in four owner groups; source policy and source links |
| Public boundaries and owner invariants | PASS (review scope) | Exact 81-cell cross-owner matrix; App layer table also rechecked against 6.3; P0–P11 including P5b; Limited read/apply; Damage condition owner; Stage7 explicit refinements |
| Root/owner instructions | PASS | Four AGENTS, explicit all-affected owner reads, scoped authorization |
| Canonical Skills and fallback | PASS | Nine named paths, triggers/exclusions, verified simple frontmatter shape, workflow, owner routing 1/2/6; direct read; not provider install |
| Actual command inventory | PASS | All 19 package script keys, actual aggregate code, actual compiler paths |
| Task/evidence templates | PASS | [Agent task and evidence templates](../../agents/rules/agentRule.md); [DoR/DoD](../rules/changeRule.md) |
| TAA-A01 conflict disposition | PASS (static/review tier) | Seven positive and seven altered controls, 14/14; reject App→Engine and false PASS, record source/owner/impact/hold; no injected file committed |
| Decision and risk trace | PASS (coverage) | ARCH-DOC01–20 mapped, all ARCH-DOCR01–23 retained with residuals |
| DOC-only scope and preserved M00 | PASS (input) | Actual tree/mode comparison, no source/config/lock/history/CI/provider changes; final readback before integration |

F08.6 fallback controls 4/4 and F08.7 name/link/command negative controls 27/27 are separately recorded earlier evidence, not newly executed here. F08.8 14/14 static/control outcomes are not runtime tests or proof that an arbitrary agent will comply. No requirement or risk is globally closed by instruction files.

## 4. Actual execution and remaining gaps

F08.9 independently rechecked local execution: node --version exit 0 v22.16.0; npm --version exit 0 10.9.2. GIT_TERMINAL_PROMPT=0 timeout 12 git ls-remote https://github.com/djakuzi/build-and-break.git refs/heads/stage10/f08-documentation-agents exited 128, Could not resolve host: github.com. Qualified toolchain and local checkout not available. Do not use incompatible local toolchain, add temporary/permanent CI or rewrite lock to manufacture evidence. GitHub API read access is separate from shell network access.

| Execution / evidence | Status for F08.9 |
| --- | --- |
| GitHub recursive trees, Compare, raw source/readback | PASS for reviewed input; exact final checks required |
| Actual relevant documentary structure, authority, negative controls | PASS at F08.8 input and reviewed by unchanged blob identity; new status/report readback required |
| npm ci | NOT_RUN; qualified environment BLOCKED |
| npm run check (typecheck / architecture / lint / format / test) | NOT_RUN; qualified environment BLOCKED |
| npm run test:e2e | NOT_RUN; qualified environment BLOCKED |
| npm run build | NOT_RUN; qualified environment BLOCKED |
| npm run artifact:check / npm run artifact:inventory | NOT_RUN; no current dist |
| npm run architecture:check:actual / real headless | NOT_RUN here; actual runtime roots absent, prior strict graph BLOCKED |
| Optional provider discovery/adapter/cache behavior | NOT_RUN; not configured/authorized; direct canonical read available |

Decision rationale: original F08/IT01/M01/TAA-A01 exit is actual documentation and instruction guardrails, not a fresh runtime or native assertion. No production/build/test/config inputs changed, so the verified DOC-only package can be accepted at its intended evidence tier without inventing a current build. This is not a waiver of future applicable runtime checks or a claim that unchanged inputs guarantee no regression. Fresh regression remains an explicit execution gap; resolve qualified environment and run applicable actual checks before claiming Stage11 runtime acceptance. M00 evidence is retained as historical PASS only. Actual dist exclusion is not freshly demonstrated; unchanged build confinement/public input and document-only diff support static scope review.

All 23 ARCH-DOCR risks remain OPEN, 14 Critical / 9 High. See [risk dispositions](f08-integrated-verification.md); all other original domain risks and candidate choices retained. No independent exhaustive audit of every historical sentence, provider behavior, cross-platform hardware, actual native dependencies, network providers, physics, or accessibility. No G6/G9 or Q01 pass, AC03/AC13 closure, release or MVP acceptance.

## 5. Final change scope and integration protocol

Exact F08.9 allowed leaves: README.md, docs/project/workflow/index.md, docs/project/workflow/sections/f08-implementation-plan.md, docs/project/agents/index.md, docs/project/agents/rules/agentRule.md, this report. Update stale status/navigation only; preserve F08.8 report as an immutable point-in-time audit. No competing writer observed at pinned branch ref; no claim about user local changes. Expected final delta vs M00: 70 new regular Markdown files, README modified, zero deletions, 358 tracked blobs. Actual final readback must confirm expectation before publishing. Final report intentionally uses the input SHA and does not embed its own not-yet-known commit hash.

Exact added paths for full F08 (expected final candidate, verified by final tree comparison before integration):

- `.ai-core/client/skills/match-architecture/SKILL.md`
- `.ai-core/client/skills/platform-bridge/SKILL.md`
- `.ai-core/client/skills/ui-animation/SKILL.md`
- `.ai-core/client/skills/ui-ux-design/SKILL.md`
- `.ai-core/client/skills/visual-asset-design/SKILL.md`
- `.ai-core/client/skills/visual-review/SKILL.md`
- `.ai-core/engine/skills/engine-architecture/SKILL.md`
- `.ai-core/game/skills/game-architecture/SKILL.md`
- `.ai-core/game/skills/game-design/SKILL.md`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `apps/client/AGENTS.md`
- `docs/apps/client/architecture/index.md`
- `docs/apps/client/architecture/sections/app-flow.md`
- `docs/apps/client/architecture/sections/app-lifecycle.md`
- `docs/apps/client/architecture/sections/core-flow.md`
- `docs/apps/client/architecture/sections/input-flow.md`
- `docs/apps/client/architecture/sections/match-flow.md`
- `docs/apps/client/architecture/sections/presentation-flow.md`
- `docs/apps/client/architecture/sections/storage-flow.md`
- `docs/apps/client/code/index.md`
- `docs/apps/client/code/rules/codeStyle.md`
- `docs/apps/client/code/rules/componentProps.md`
- `docs/apps/client/code/rules/cssStyle.md`
- `docs/apps/client/interface/index.md`
- `docs/apps/client/interface/sections/accessibility.md`
- `docs/apps/client/interface/sections/design-system.md`
- `docs/apps/client/interface/sections/localization.md`
- `docs/apps/client/projectSetup/index.md`
- `docs/apps/client/projectSetup/sections/verification.md`
- `docs/engine/index.md`
- `docs/engine/sections/ecs.md`
- `docs/engine/sections/engine-flow.md`
- `docs/engine/sections/mathematics.md`
- `docs/engine/sections/physics.md`
- `docs/engine/sections/time.md`
- `docs/engine/sections/verification.md`
- `docs/game/index.md`
- `docs/game/sections/blueprints.md`
- `docs/game/sections/construction.md`
- `docs/game/sections/damage-and-anomalies.md`
- `docs/game/sections/game-flow.md`
- `docs/game/sections/gameplay.md`
- `docs/game/sections/machines-and-energy.md`
- `docs/game/sections/modes-and-resources.md`
- `docs/game/sections/participant-state.md`
- `docs/game/sections/participants-and-commands.md`
- `docs/game/sections/signals-and-automation.md`
- `docs/game/sections/state-and-history.md`
- `docs/game/sections/verification.md`
- `docs/game/sections/world-and-definitions.md`
- `docs/project/agents/index.md`
- `docs/project/agents/rules/agentRule.md`
- `docs/project/agents/rules/skillRule.md`
- `docs/project/architecture/index.md`
- `docs/project/architecture/sections/contracts-and-ownership.md`
- `docs/project/architecture/sections/module-boundaries.md`
- `docs/project/architecture/sections/project-structure.md`
- `docs/project/code/index.md`
- `docs/project/code/rules/codeFormatting.md`
- `docs/project/code/rules/codeStyle.md`
- `docs/project/code/rules/codeVerification.md`
- `docs/project/workflow/index.md`
- `docs/project/workflow/rules/changeRule.md`
- `docs/project/workflow/rules/docsRule.md`
- `docs/project/workflow/sections/f08-implementation-plan.md`
- `docs/project/workflow/sections/f08-integrated-verification.md`
- `docs/project/workflow/sections/m01-final-acceptance.md`
- `engine/AGENTS.md`
- `game/AGENTS.md`

Existing changed baseline path: README.md only. Final integration: verify six changed leaf contents and all local links/scripts, compare modes/blob hashes to input and baseline, confirm only authorized changes and ancestry with no divergence; update working ref using expected input SHA without force; update main using expected M00 SHA without force only after verification. Re-read both refs and exact tree; no deletion of working branch, no release/deploy. If any check/ref update fails, hold publication and report observed state; never claim an unverified ref update.

## 6. Stage11 handoff

Stage10 / IT01 / F08 / M01 documentary exit accepted subject to integration readback; stage count after verified integration 11/17 (64.71%), not effort or game implementation percentage. Next eligible package F09 / IT02 / M02, WP-FOUND-HEADLESS-QUALIFICATION, real headless seam, Q01 / FT-A14–16; [8.10 F09](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md) and [8.24 DAG](../../../stages/08-roadmap/24-production-dependency-graph-and-critical-path.md). F09 not started. Establish exact current baseline, owner task/leaf allowlist, qualified environment, relevant AGENTS/Skills, actual two independent headless instances and negative import/closure oracle before claiming Q01. No projected API assumed actual, no mock or prior PASS substitute. TR07 independent provider policy artifact may proceed only with applicable Stage11 scope and approvals, not as provider activation; no approved provider assumed. Permanent CI and release remain their own later stages. No game runtime, network or deployment claimed here.
