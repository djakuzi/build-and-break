# F08 — Documentation & AI Agents: implementation plan

**Stage:** 10 / IT01 / M01. **WP:** WP-FOUND-AGENT-GUARDRAILS (F08).
**Status:** F08.1–F08.9 completed in documentary scope; see [M01 final acceptance](m01-final-acceptance.md) for the decision, exact integration boundary and remaining execution gap. This page is a coordination record, not a new normative architecture decision.
**Baseline:** `d0a061bde58cff11200f7a82df1d343c83295efd` (accepted M00), tree `00cc3f8f6bcf844fff102b5508eadd354577086d`.
**Working branch:** `stage10/f08-documentation-agents`.

## 1. Sources and baseline

Read exact pinned revision; the links below navigate the retained historical source files:

- [Project plan, stages 9–16](../../../stages/00-project-plan.md).
- [Documentation & AI architecture, ARCH-DOC01–20 and ARCH-DOCR01–23](../../../stages/06-architecture/40-documentation-and-ai-architecture.md).
- [Complete project structure](../../../stages/06-architecture/41-complete-project-structure.md).
- [Architecture review and reconciliation](../../../stages/06-architecture/42-architecture-review.md).
- [F08 foundation plan](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md).
- [IT01 handoff, DOC path scope, DoR/DoD and agent task packet](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md).
- [M01 and F08 canonical register](../../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md).
- [M00 acceptance evidence](../../foundation/11-foundation-verification.md).
- [Actual npm manifest](../../../../package.json).

At F08.1, actual remote main matched the baseline SHA. Recursive tree retrieval returned 288 blobs, not truncated. At that baseline README contained only the repository title. No root/owner AGENTS, CONTRIBUTING, canonical .ai-core skills, or thematic owner pages exist at baseline; docs/project/foundation contains the 11 M00 evidence documents. The client production sources are apps/client/src/App.vue and main.ts. Engine and Game currently have separate TypeScript contexts, not implemented runtime APIs. The root manifest exposes 19 scripts and pins Node 24.23.0, npm 11.21.3. Historical M00 evidence is not a new F08 test run.

F08 predecessor F07 is accepted. Roadmap estimate 8/13/21 RP, H uncertainty; RP is not hours or substep count. Scope tags S17, AC03/AC13; F08 package-exit coordination, no independent physical/runtime assertion. M01 requires actual reviewed owner/public-boundary rules, task/evidence templates and AGENTS without contradictory permission; G6/G9 are references, not blanket gate closure.

## 2. Bounded execution sequence

These local F08.x labels decompose the existing WP; they do not amend the Roadmap DAG or authorize F09/TR07.

| Local step | Outcome | Exit evidence |
| --- | --- | --- |
| F08.1 | Baseline audit and plan | Pinned tree, source anchors, scoped sequence and readback |
| F08.2 | Project thematic docs and entry/setup | Actual commands and status, owner matrix, workflow/code/agent rules, task/evidence templates, README and CONTRIBUTING |
| F08.3 | Engine thematic docs | Technical ownership, public boundary, math/ECS/physics/time and verification, candidate/runtime distinction |
| F08.4 | Game thematic docs | Source-independent semantic authority, owner topics, command/state/participant boundaries, verification |
| F08.5 | Client thematic docs | App/Core/Match/Presentation, stage7 network decisions, browser-only platform, UI/assets and setup |
| F08.6 | Four AGENTS | Root and three owner instructions, cross-owner routing and scope consistency |
| F08.7 | Nine canonical Skills | Exact name/frontmatter, triggers/exclusions, linked owner docs, verification and explicit direct-read fallback |
| F08.8 | Integrated documentation verification | Actual link/anchor, source mapping, command, status, owner, skill, scope and negative-control evidence |
| F08.9 | M01 acceptance | Evidence report, verified candidate diff, preserved M00 baseline and accepted integration |

Use 6.40 §5 (53 thematic candidates: 14 project, 7 Engine, 14 Game, 18 Client) and 6.41 as inventory, not mandatory empty scaffold. README and CONTRIBUTING are additional entry/workflow files; this plan and acceptance evidence are coordination records. Record every consolidation/addition with its source and justification. Exact leaf allowlist, source inputs, owner and verification for each step are selected before edits; folder names here are grouping, not a write lease.

## 3. Source and authority rules

- Preserve docs/stages and existing Foundation evidence; historical decisions remain authoritative until reviewed explicit supersession. New thematic pages must map exact source IDs and status. No newer-date precedence, no approval inferred from code, no duplicate normative ownership.
- Distinguish approved/proposed/superseded design, implemented/partial/not implemented behavior, and measured PASS/FAIL/BLOCKED/NOT_RUN. Cite actual code or evidence only when it exists. Unresolved conflict: record exact sources, impact, affected owner and gate; continue independent work.
- Root plus all affected owner AGENTS must be read explicitly. Skills route/apply rules, never expand authorization. One active writer per exact leaf/contract; no personal config, provider installs, hooks, secrets, or new external scope.
- Required skills: engine-architecture; game-architecture, game-design; match-architecture, platform-bridge, ui-ux-design, ui-animation, visual-asset-design, visual-review. Canonical .ai-core paths only; provider manifests optional and not authorized by this plan. No automatic discovery guarantee.
- Stage 10 is developer documentation, not production implementation. No production source, dependency lock, package manifest, runtime configuration, historical source changes, permanent CI, deployment, or Blind changes in this WP. No new dependencies. Any verification tooling that would expand DOC scope requires separate authorization or external read-only execution.
- Preserve no-transport Solo, headless Engine/Game and public owner seams; reopen actual Stage 7 network sources before defining Match contracts. No stale Blind mechanics or native bridge claims.

## 4. Qualification plan

Check actual candidate content against the immutable baseline. Maintain exact source-to-topic trace and disposition of ARCH-DOC01–20 / ARCH-DOCR01–23 (no automatic risk closure). Each topic records owner, source, applicable contracts/dependencies/invariants, lifecycle/failure, status and verification where relevant. Check historical local source links and new thematic links/anchors, index coverage, actual paths versus projected paths, AGENTS routing, skill frontmatter/folder and trigger/exclusions, actual package scripts and no conflicting permission. Verify negative controls for missing links, wrong owner/name, nonexistent command and false status/scope widening; distinguish machine-checkable structure from semantic review. Check no production or lock changes and no documentation/skills in production artifacts. Where required, rerun real root checks on the exact candidate using qualified environment; preserve actual exits and scope, never substitute historical PASS or a mock for a current run.

Final evidence must include branch and exact revision, changed leaf paths, exact commands and observed exits, source/owner mapping, unresolved risks and limitations, negative controls and gate disposition. If required tooling unavailable, record BLOCKED/NOT_RUN with affected step. Hold M01 until all mandatory evidence is reviewed; no release or production authorization implied.

## 5. Initial F08.1 task packet (historical)

- ID: F08.1; owner Documentation / AI; scopeRefs S17; acceptanceRefs AC03, AC13.
- Allowed changed leaf: `docs/project/workflow/sections/f08-implementation-plan.md` only. No competing writer observed in this isolated branch; other branches are not modified.
- Inputs: pinned remote main/tree, project plan, 6.40–42, 8.10/25/29, actual manifest and inherited M00 report.
- Expected: one new planning document, 288 baseline blobs unchanged, all nine local source link targets exist, no source/config/lock changes, no main ref change.
- Verify via remote tree comparison and exact content readback after writing. This was the original F08.1 exit condition; its readback was completed in the planning commit. No npm or runtime assertion performed by this planning step.
- Next eligible task after readback: F08.2, with exact leaf list and source inspection before implementation.

## 6. Integrated verification handoff

- [F08.8 evidence and risk disposition](f08-integrated-verification.md).
- Static documentation and source-policy review completed against F08.7 input; correction readback completed at 5f6208cb7afd6bb591e36d029ca6f089b3e62cb1.
- Fresh runtime/build/actual artifact checks not run: local qualified environment unavailable. Optional provider integration not configured. Preserve these limitations; F08.9 accepts scoped M01 documentation against exact source exit, not a fresh runtime gate.
- [M01 final acceptance and Stage11 handoff](m01-final-acceptance.md). F09 remains subject to exact task authorization/DoR, qualified environment and Q01 evidence.
