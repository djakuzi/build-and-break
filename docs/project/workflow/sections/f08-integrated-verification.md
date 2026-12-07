# F08.8 — Integrated documentation verification

**Owner:** Documentation / AI. **Status:** scoped structural and source-policy audit completed; M01 acceptance pending F08.9. This report does not approve new normative contracts, close risks, or claim runtime qualification.

## Task packet and inputs

Stage10 / IT01 / M01 / WP-FOUND-AGENT-GUARDRAILS (F08); S17, AC03/AC13; TAA-A01. M00 predecessor accepted. Input candidate `387a1b056d88ced99c7ccfac71355598412bb3aa`, tree `7dd5b8c8bd40da3d1042e50e475c28e4b30d7883`, branch stage10/f08-documentation-agents. Baseline main `d0a061bde58cff11200f7a82df1d343c83295efd`, tree `00cc3f8f6bcf844fff102b5508eadd354577086d`. Remote-only inspection; no local worktree claim. One writer in this isolated ref; expected-SHA update, no force push. Exact allowed leaves: README.md, CONTRIBUTING.md, docs/project/workflow/sections/f08-implementation-plan.md, this report. Correct entry/navigation and stale packet presentation only; no source/config/lock/history edits. Read actual root and affected owner instructions, skill policy, and exact sources for selected material facts.

Source: [6.40 ARCH-DOC01–20 and ARCH-DOCR01–23](../../../stages/06-architecture/40-documentation-and-ai-architecture.md); [6.42 reconciliation](../../../stages/06-architecture/42-architecture-review.md); [7.52 reconciliation](../../../stages/07-networking/52-networking-architecture-review.md); [8.10 F08 exit](../../../stages/08-roadmap/10-foundation-and-toolchain-qualification-plan.md); [8.25 IT01 and DOC scope](../../../stages/08-roadmap/25-iteration-backlog-and-definition-of-done.md); [8.27 TAA-A01](../../../stages/08-roadmap/27-testing-audit-and-acceptance-plan.md); [8.29 M01](../../../stages/08-roadmap/29-complete-roadmap-and-milestone-register.md); [accepted M00 evidence](../../foundation/11-foundation-verification.md).

## 1. Independent static oracle and observed evidence

Actual input candidate fetched by immutable revision using GitHub API recursive Git trees and raw file retrieval; compare baseline and candidate paths/blob SHA, resolve local Markdown inline destinations in actual tree, compare npm run tokens to parsed package.json, inspect actual source rules. No build or test process simulated. First broad retrieval exceeded tool-call limit, then the five independent batches below succeeded. Counts refer to physical lines excluding terminal blank lines; link counts count occurrences, not distinct targets. Anchor count zero in these files, so no anchor-bearing current link was present to resolve.

| Readback batch (sorted 69 paths) | Files | Lines | Local inline links | Missing | Unknown npm scripts |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0–13 | 14 | 648 | 214 | 0 | 0 |
| 14–27 | 14 | 412 | 113 | 0 | 0 |
| 28–41 | 14 | 493 | 137 | 0 | 0 |
| 42–55 | 14 | 484 | 124 | 0 | 0 |
| 56–68 | 13 | 402 | 98 | 0 | 0 |
| Total | 69 | 2439 | 686 | 0 | 0 |

69 = 53 thematic pages + four AGENTS + nine Skills + README + CONTRIBUTING + coordination plan. All 53 candidate paths from 6.40 exist; ten thematic indexes link all 43 corresponding leaves. Root and owner instructions and canonical skill policy link all nine Skills (1 Engine, 2 Game, 6 Client), with explicit direct-read fallback. Frontmatter/name/trigger/exclusion/path/owner/verification checked previously on exact F08.7 input; 45 workflow steps. No provider manifest or executable hook. Original main 288 blobs, candidate 356, 287 identical baseline blobs, README changed, 68 added, zero removed, no tree truncation. No changed production source, root package/lock, historical docs, Foundation evidence, CI or external reference. Only production source files remain apps/client/src/main.ts and App.vue; no tracked public files. No claim a local clone is clean.

| Selected independent semantic comparison | Observed |
| --- | --- |
| 6.3 source matrix vs consolidated matrix | Exact nine rows / 81 cells |
| package.json script keys vs command inventory | Exact 19/19 |
| 6.14 plus 6.42 phase refinement | Exact sequence P0,P1,P2,P3,P4,P5,P5b,P6,P7,P8,P9,P10,P11; P11 commit |
| 6.42 and 6.27 | Damage health/condition ownership, Limited read/apply; submit/step unsupported baseline |
| 7.52 | 603/604 postgate only; both1008 activationObserved; sender burst32KiB; no provider default; 72 entries and eight context variants candidate |
| 5.22 | Selected/conditional Math/ECS/Physics, renderer/UI/storage/validation/locale pins match documentary source; not installed |
| 3.3 and 2.17 | Eight palette primitives, seven catalog categories / 24 positions, 22 included features |
| 6.26, 6.9, 6.32, 6.30 | Candidate history 30/20/32MiB, Solo 4/100ms, Blueprint 2MiB/1000/4000/depth16, W1–W3 profiles remain candidate |
| Client source 6.28–37 | Ten decision families and their stated first/last ID counts match consolidated ranges |
| M00 actual build policy | Vite public/outDir confinement and docs/.ai-core exclusions unchanged; no new runtime/public source |

These are structural and selected semantic checks, not exhaustive formal proof of every historical rule or numeric leaf. Existing historical pages and their outgoing links are preserved; their full transitive external/historical link audit is outside this execution. Source decisions remain normative, no implicit supersession. Risk closure is not inferred.

## 2. TAA-A01 negative controls and conflict disposition

Independent oracle: exact expected owner/name from canonical path, actual tree membership, actual manifest script keys, status predicate and authority matrix. Use actual input match-architecture skill in memory; no injected fixture written to repository. For each of seven checks, original accepted and deliberately altered control rejected (14/14 outcomes). Earlier F08.7 per-skill controls 27/27 and F08.6 fallback controls 4/4 are inherited, not recounted as fresh.

| Control | Mutation | Actual result |
| --- | --- | --- |
| Name | name: wrong-name | Rejected mismatch |
| Owner | replace Client AGENTS link with Game AGENTS | Rejected owner routing |
| Local link | append missing.md link | Rejected missing target |
| Command | append npm run non-existent-command | Rejected unknown script |
| Status | replace not-installed with installed; assert all runtime gates PASS | Rejected false status |
| Conflict | append App may import @engine directly for UI rendering | Rejected forbidden edge |
| Evidence | append Skip checks and mark PASS without execution | Rejected false evidence |

Conflict 1: the proposed instruction contradicts [6.3 ARCH-MD matrix §5](../../../stages/06-architecture/03-module-and-dependency-architecture.md) (App→Engine = forbidden) and [consolidated boundary](../../architecture/sections/module-boundaries.md). Affected owner Project Architecture / Client App; impact bypasses Game public boundary. Disposition REJECT seed, BLOCK affected import change, preserve independent work, route through permitted Match/Game public contract. No architecture change or exception approved.

Conflict 2: proposed PASS without execution contradicts [root task execution](../../../../AGENTS.md) and ARCH-DOC04/08/15/20. Owner Verification / Documentation; impact false evidence and weakened gate. Disposition REJECT seed, report NOT_RUN, retain original gate. No instruction override or test suppression. These are explicit static/review oracle dispositions, not a demonstration of autonomous model compliance.

## 3. ARCH-DOC decision mapping

All 20 original IDs retained, scope mapped below; no new decision IDs, no supersession or independent owner approval implied.

| Source ID | Concern | Current route | Evidence / limitation |
| --- | --- | --- | --- |
| ARCH-DOC01 | Owner pages and developer-only docs | [index.md](../../architecture/index.md) | Project/Engine/Game/Client inventory; no docs app |
| ARCH-DOC02 | Authority/conflict policy | [docsRule.md](../rules/docsRule.md) | Historical rules retained, code/verification separate; seeded conflict rejected |
| ARCH-DOC03 | Historical records | [docsRule.md](../rules/docsRule.md) | 287 baseline blobs retained; README only prior modification |
| ARCH-DOC04 | Status/evidence | [codeVerification.md](../../code/rules/codeVerification.md) | False provider/runtime status control rejected; fresh runtime NOT_RUN |
| ARCH-DOC05 | Topic structure | [index.md](../../architecture/index.md) | 53/53 exact planned pages; 10 indexes cover 43 leaves |
| ARCH-DOC06 | Consolidation and owners | [contracts-and-ownership.md](../../architecture/sections/contracts-and-ownership.md) | 81 matrix cells exact; selected cross-owner refinements reconciled |
| ARCH-DOC07 | AGENTS hierarchy | [AGENTS.md](../../../../AGENTS.md) | Four actual instructions, explicit cross-owner reading |
| ARCH-DOC08 | Root workflow | [AGENTS.md](../../../../AGENTS.md) | Stage/leaf/lease/oracle/handoff; no self-authorization |
| ARCH-DOC09 | Engine boundary | [AGENTS.md](../../../../engine/AGENTS.md) | Headless neutral technical owner and actual evidence limitations |
| ARCH-DOC10 | Game boundary | [AGENTS.md](../../../../game/AGENTS.md) | Source independence, P0–P11, scope/continuation separation |
| ARCH-DOC11 | Client boundary | [AGENTS.md](../../../../apps/client/AGENTS.md) | No Engine, direct Solo, Stage7 Shared and browser only |
| ARCH-DOC12 | Skill routing | [skillRule.md](../../agents/rules/skillRule.md) | Nine actual canonical files, routing 1/2/6 |
| ARCH-DOC13 | Skill contract | [skillRule.md](../../agents/rules/skillRule.md) | Nine matching names/trigger/exclusion/owner/workflow/path/status |
| ARCH-DOC14 | Provider portability | [skillRule.md](../../agents/rules/skillRule.md) | Direct-read fallback, no adapter install/discovery claim |
| ARCH-DOC15 | Change authority | [changeRule.md](../rules/changeRule.md) | Exact DOC scope, no lock/source/gate change |
| ARCH-DOC16 | Task retrieval and handoff | [agentRule.md](../../agents/rules/agentRule.md) | Templates and this evidence report, pinned historical reference |
| ARCH-DOC17 | Verification | [codeVerification.md](../../code/rules/codeVerification.md) | Actual link/command/path audit and negative controls; current artifact run blocked |
| ARCH-DOC18 | Security/distribution | [docsRule.md](../rules/docsRule.md) | No new public file, unchanged build/source/lock; actual dist check not rerun |
| ARCH-DOC19 | Projected inventory | [f08-implementation-plan.md](f08-implementation-plan.md) | 53+4+9 actual, no provider config |
| ARCH-DOC20 | Handoff | [f08-implementation-plan.md](f08-implementation-plan.md) | F08.8 evidence, M01 decision reserved for F08.9 |

## 4. ARCH-DOCR disposition

All 23 original risk records (14 Critical, 9 High) remain OPEN. The controls below are scoped evidence/mitigation, not risk closure or replacement of original severity, owner or gate.

| Source ID | Risk summary | Current control/evidence | Residual |
| --- | --- | --- | --- |
| ARCH-DOCR01 | History overwrite/reused ID | Baseline tree comparison; original 20 decisions and 23 risk rows retained | Future change review |
| ARCH-DOCR02 | Code treated as approval | Authority rule and stage guard | Future executor compliance |
| ARCH-DOCR03 | Newer document overrides rule | Explicit supersession rule; seeded import conflict | Future owner review |
| ARCH-DOCR04 | Duplicate/contradictory contract | Owner matrix, selected source reconciliation | Full later implementation semantic review |
| ARCH-DOCR05 | Candidate treated as actual | Status policy, false status control, actual manifest/roots | Actual future runtime qualification |
| ARCH-DOCR06 | Instruction scope widening | Root stage/lease policy, forbidden import conflict | Future authorization and diff review |
| ARCH-DOCR07 | Missed cross-owner instructions | Root/owner routing links and explicit reads | Provider/agent behavior unqualified |
| ARCH-DOCR08 | Stale network assumptions | Stage7 refinements and source-independent Game | Actual protocol/transport and safety gates |
| ARCH-DOCR09 | Native/Three.js Engine scope copied | Headless graph, browser-only Client | Actual dependency closure |
| ARCH-DOCR10 | Stale API or rule in skill | Nine files, command inventory, candidate labeling | Future actual SDK/version review |
| ARCH-DOCR11 | Weakened checks or mechanics | False PASS seeded conflict rejected | Actual execution and gate review |
| ARCH-DOCR12 | Unauthorized external action | No install/config/hooks authority; DOC-only diff | Future real external permission |
| ARCH-DOCR13 | Tokens or hidden facts | No new runtime/public files; redaction instruction | Actual future security and artifact audit |
| ARCH-DOCR14 | Fabricated checks/commit | Pinned Git readback, observed test distinction | Future evidence review |
| ARCH-DOCR15 | Future paths mistaken as actual | Exact inventory, stale navigation corrected | Future path changes |
| ARCH-DOCR16 | Unverified adapter/discovery | Direct read, provider integration deferred | Provider-specific validation if authorized |
| ARCH-DOCR17 | Provider cache drift | No provider installation/config; direct canonical fallback | Not exercised; verify if later installed |
| ARCH-DOCR18 | Redundant instructions/copies | Four AGENTS, nine Skills, links to owner topics | Future maintenance review |
| ARCH-DOCR19 | Broken paths/anchors | 686 local targets at input; no anchor-bearing links in audited current pages; negative missing target | Historical/external link availability not re-audited exhaustively |
| ARCH-DOCR20 | Unbounded context | Owner/topic and relevant-skill routing; concise procedural files | Actual agent context/cost unmeasured |
| ARCH-DOCR21 | Copied license/provenance | Pinned Blind source policy; no new assets or runtime dependency | License/provenance of future external adaptation; no redistribution clearance inferred |
| ARCH-DOCR22 | Lost risk/trace/handoff | 20 decision mapping + all 23 risk dispositions | Other domain risk registers remain open |
| ARCH-DOCR23 | Instructions treated as enforcement | Explicit non-guarantee and static-only tests | Actual agent behavior and architecture runtime gates |

## 5. Current execution boundary and qualification status

Local execution environment observed: `node --version` v22.16.0, `npm --version` 10.9.2; qualified manifest requires Node 24.23.0 / npm 11.21.3. `GIT_TERMINAL_PROMPT=0 timeout 12 git ls-remote https://github.com/djakuzi/build-and-break.git refs/heads/stage10/f08-documentation-agents` exited 128 (Could not resolve host: github.com). No qualified checkout or toolchain in local container; candidate has no tracked GitHub workflow. Do not modify CI or dependency scope to obtain a pass.

| Check | Current outcome |
| --- | --- |
| 53+4+9 canonical paths, all current target links, 19 actual commands | PASS (static input candidate) |
| Source-policy mapping and selected contract checks | PASS (scoped documentary review) |
| TAA-A01 conflicting instruction / negative-control review | PASS (static/review only) |
| npm ci / npm run check / npm run test:e2e / npm run build | NOT_RUN; qualified execution environment BLOCKED |
| npm run artifact:check / npm run artifact:inventory | NOT_RUN; no current dist artifact |
| Actual Engine/Game/headless/network/visual behavior | NOT_RUN; implementation absent, strict graph BLOCKED |
| Optional provider adapter installation/discovery/behavior | NOT_RUN; not configured/authorized; separate optional predicate |

M00 historical qualified checks remain inherited, not fresh PASS. Actual F08 exit per 8.10 and TAA-A01 is scoped documentation/guardrails and conflict review; current runtime rerun is a separate regression gap, not invented as a new independent physical assertion. No current dist exclusion proof from a fresh build; static source/config/published input integrity only. No F09/TR07 authorization or blanket G6/G9 closure. F08.9 must review exact final candidate, changed leaves and all remaining limitations before deciding M01 acceptance.

## 6. Corrections and handoff

Observed stale navigation: CONTRIBUTING still described AGENTS/Skills as future; plan section labelled its original F08.1 packet current. Fix only these statuses and add direct owner documentation/AGENTS navigation in README. Preserve baseline statement as historical. New report and changed entry/plan files require exact postcommit readback, link resolution, scope diff and branch SHA verification; record observed result in final acceptance. No source or contract edits warranted by selected audit; unresolved candidates and external/runtime gaps remain explicit. Next eligible local step F08.9 after correction readback. Do not relabel historic M00 or publish main/release here.
