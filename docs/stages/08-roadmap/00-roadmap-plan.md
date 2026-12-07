# Rivet Paradox — Stage 8 Roadmap Plan

**Date:** 2026-12-07  
**Status:** Roadmap planning started; implementation not authorized by this plan.  
**Pinned baseline:** djakuzi/build-and-break main 1390a79c5c7f5557df77f79f1f0f0fa4b8b30665 (Stage7 final review).  
**Scope:** 30 sequential planning substeps in six blocks; 31 Markdown documents including this plan.  
**Source hierarchy:** [Project plan](../00-project-plan.md) and explicit accepted later refinements, [MVP](../02-game-design/17-mvp.md), [GDD review](../02-game-design/19-gdd-review.md), [Art review](../03-art-direction/16-art-direction-review.md), [UX review](../04-ui-ux/18-ui-ux-review.md), [Tech review](../05-tech-stack/22-tech-stack-review.md), [Architecture review](../06-architecture/42-architecture-review.md), [Networking review](../07-networking/52-networking-architecture-review.md), [Network testing](../07-networking/51-network-testing-architecture.md).

## Scope and delivery policy

Stage8 translates existing design into an executable sequence of future work. Compare horizontal layer-first delivery, late multiplayer integration and risk-first incremental vertical slices in 8.2; initial direction is risk-first, gameplay-first and early shared thin slice. No production source, scaffolds, dependency installation, CI setup, prototype execution, service account, live provider testing, deployment, or Blind mutation. Actual repo contains 177 blobs (README and documentation), no source. Stage7 design inventory: 1,604 projected paths, 72 reserved protocol IDs, 1,042 canonical decisions and 1,516 open risk rows. These are not implemented features or independent confirmed defects. Keep all22 included MVP items,14 acceptance criteria,15 deferred and5 excluded items; no new scope by default and no silent reduction. Preserve Solo independence, two physical computer shared acceptance, no mandatory paid/registration infrastructure, Game/Engine source neutrality. Explicitly record any proposed material change for future decision; user delegated planning details, not release or spending.

The existing Production8-phase outline in project plan §5.1 is retained as a high-level intent, with exact dependencies refined by this stage; support for multiple participants must be exercised before Singleplayer completion. Do not implement all 1,604 projected paths by default before proving a slice; each iteration creates only justified working paths and tests, with explicit architecture review if changing accepted design. Stage9 Foundation,10 Documentation & AI Agents,11 Production including authorized technical/gameplay prototypes,12 Code Quality Audit,13 Testing & Audit,14 CI/CD,15 Release after permission,16 Final Documentation. Stage8 planning only.

## Execution record

For each substep: read exact relevant source documents at a pinned revision, define alternatives and accepted planning choices, source-linked work packages, prerequisites, outputs, owner, specific acceptance oracle, failure/blocked disposition, downstream stage and open risks. Use unique ROAD-* decision families and separate risk IDs; use WP-* stable work package IDs and G1–G10 existing gate names, not new meanings. Keep a source-qualified risk key and canonical 7.46 NET-RSRC/NET-RSRCR mapping; retain all rows, do not collapse unrelated risks. Plan an individual scenario/assertion/oracle/evidence/status for critical source rows in 8.4–8.8, group identical verification objectives only with explicit row-to-assertion mapping; other source risks retained with owner/gate and a concrete closure plan. If mapping cannot be completed, record exact unresolved rows, not fabricated coverage. Stage6 review identifies 641 prior critical plus5 review critical, Stage5 39 critical; Stage7 1,269 critical and247 high. Recount source rows rather than assume counts. All practical gates start NOT_RUN/BLOCKED unless actual evidence exists. No actual test pass inferred.

One response per substep, save its Markdown on main, reread and verify Git diff, track actual counts. The plan itself does not complete 8.1. User's next continuation advances one substep. No unnecessary approval prompts for delegated planning decisions; material implementation, spending and release permissions remain outside scope. No calendar or staffing assumptions; estimate only transparent relative work/uncertainty pending real throughput.

## 1. Roadmap Foundation

| Step | File | Deliverable |
| --- | --- | --- |
| 8.1 | `01-scope-and-acceptance-baseline.md` | Trace MVP scope, all14 acceptance criteria, exclusions, actual repository status and contractual constraints. |
| 8.2 | `02-delivery-strategy-and-milestone-model.md` | Compare layer-first, risk-first and vertical-slice delivery; define work packages, evidence gates and stop/go policy. |
| 8.3 | `03-risk-prioritization-and-evidence-model.md` | Normalize source-qualified IDs, severity, dependency, exposure, uncertainty and evidence; define a reusable risk-to-assertion planning format. |
| 8.4 | `04-design-and-technology-risk-backlog.md` | Index GDD/ADD/UX/Stage5 risks; map individual critical entries to planned work, assertions and evidence; retain other risks. |

## 2. Architecture & Networking Risk Backlog

| Step | File | Deliverable |
| --- | --- | --- |
| 8.5 | `05-architecture-risk-backlog-core-and-game.md` | Stage6.1–27 individual risk planning for Engine/Game, state, safety and physics; source rows preserved. |
| 8.6 | `06-architecture-risk-backlog-client-and-integration.md` | Stage6.28–42 individual risk planning for App/Core/Match/Presentation, tooling and lifecycle; include review risks. |
| 8.7 | `07-network-risk-backlog-foundation-and-protocol.md` | Stage7.1–29 individual risk planning for authority, transport, admission, protocol, time, commands and safety. |
| 8.8 | `08-network-risk-backlog-sync-and-recovery.md` | Stage7.30–52 individual risk planning for state, latency, recovery, security, budgets and integration; canonical RSRC aliases. |
| 8.9 | `09-cross-domain-risk-dependencies-and-gates.md` | Reconcile linked risks without deleting records; map G1–G10, upstream blockers, mitigation order and unresolved evidence. |

## 3. Feasibility Planning

| Step | File | Deliverable |
| --- | --- | --- |
| 8.10 | `10-foundation-and-toolchain-qualification-plan.md` | Plan stage9 compatibility, exact dependencies, licenses, build/base path, minimal CI and headless boundaries; no install. |
| 8.11 | `11-physics-and-structural-feasibility-plan.md` | Plan native body/constraint experiments, compound topology, collision, damage/split continuity, physical budgets and checkpoint continuation. |
| 8.12 | `12-gameplay-prototype-plan.md` | Plan small actual build–control–test–break loop, camera/interaction and player feedback; explicit success/failure criteria. |
| 8.13 | `13-domain-contract-and-input-safety-plan.md` | Plan exact Game semantic leaves, scoped DTOs, result/reason contracts, actual neutral/revoked proof and fail-closed baseline. |
| 8.14 | `14-transport-and-infrastructure-feasibility-plan.md` | Plan pinned SDK conformance and approved provider review, actual routes, identity/custody/HOL; alternatives only on evidence; no provider activation. |
| 8.15 | `15-state-sync-and-performance-feasibility-plan.md` | Plan W0–W3 fixtures, Full-first/conditional Delta, bytes, CPU, heap, fairness, browser hardware and measured gates. |

## 4. Production Milestones

| Step | File | Deliverable |
| --- | --- | --- |
| 8.16 | `16-game-foundation-and-headless-slice.md` | Plan minimal Engine/Game capabilities and thin headless semantic loop, ownership, P11 and controlled state. |
| 8.17 | `17-client-and-presentation-foundation.md` | Plan Vue/App/Core/Match/Presentation shell, input, assets, camera, rendering, lifecycle and actual source boundary checks. |
| 8.18 | `18-construction-physics-and-control-slice.md` | Plan incremental building/links, dynamic structures, character and controlled movement; verify smallest real assembled machine. |
| 8.19 | `19-energy-signals-combat-and-destruction.md` | Plan energy, automation, combat and split dependencies; incremental domain and actual physics integration. |
| 8.20 | `20-early-shared-vertical-slice.md` | Plan first small actual two-participant session and scoped state path before full Singleplayer completion; distinguish Local and real remote evidence. |
| 8.21 | `21-singleplayer-and-blueprint-completion.md` | Plan complete Sandbox loop, persistence, Blueprint, controlled state/history and no network initialization. |
| 8.22 | `22-multiplayer-and-arena-completion.md` | Plan admission, Lobby, shared Sandbox, Arena rules, command/state integration, interruption/recovery and physical two-device acceptance. |
| 8.23 | `23-mvp-content-ui-audio-and-polish.md` | Plan RP-01, candidate catalog, required UI/UX, accessibility, localization, visual/audio and polish; preserve all included features. |

## 5. Delivery & Verification

| Step | File | Deliverable |
| --- | --- | --- |
| 8.24 | `24-production-dependency-graph-and-critical-path.md` | Consolidate work package DAG, parallelizable dependencies and critical chain; no duration-based critical path claim without estimates. |
| 8.25 | `25-iteration-backlog-and-definition-of-done.md` | Map packages to stages9–16, iteration entry/exit evidence, changed-path ownership and acceptance/risk links. |
| 8.26 | `26-effort-estimation-and-change-control.md` | Use bounded relative sizing, explicit assumptions and uncertainty, WIP/replanning gates; no invented calendar or staffing. |
| 8.27 | `27-testing-audit-and-acceptance-plan.md` | Plan continuous tests plus stages12/13, individual risk evidence, actual acceptance and fail/blocked policy. |
| 8.28 | `28-ci-release-and-final-documentation-plan.md` | Plan stage9 basic CI, stage14 release pipeline, stage15 explicit approval and stage16 handoff; no deployment. |

## 6. Final Roadmap Integration

| Step | File | Deliverable |
| --- | --- | --- |
| 8.29 | `29-complete-roadmap-and-milestone-register.md` | Consolidate milestone/work-package IDs, dependencies, deliverables, acceptance, gates and risk coverage; prevent duplicate work and scope loss. |
| 8.30 | `30-roadmap-review-and-foundation-handoff.md` | Audit all planned docs, unique IDs, links, requirement/risk trace, dependency graph, open blockers and stage9 entry plan. |

## Hard gate ordering

| Existing gate | Planning priority | Required later evidence |
| --- | --- | --- |
| G1 actual transport | Early feasibility | Pinned public SDK conformance, actual ordered units, identity/custody/HOL |
| G2 infrastructure | Early parallel planning | Approved viable no-mandatory-cost provider profile, physical route evidence |
| G3 domain schemas | Before dependent implementation | Closed semantic leaves, predicates and maximum serialized sizes |
| G4 safe recovery | Before recovery success claims | Actual coherent neutral/revoked proof and preserved accepted FIFO; otherwise fail closed |
| G5 W2 feasibility | Small fixture early, measured expansion | Full/Delta qualified state, CPU/heap/latency and real budgets |
| G6 source independence | Foundation onward | Actual AST/declaration/headless checks |
| G7 shared slice | Before full Solo completion | Actual two-participant interactions, physical devices for shared acceptance |
| G8 cleanup/security | Every iteration, full qualification later | Real resource custody,100 cycles/30min soak and security tests |
| G9 risk evidence | Throughout Roadmap and delivery | Individual assertion and actual evidence/status; no family-only closure |
| G10 release | Final gates | Audited artifact, CI, acceptance, explicit release permission |

G1–G4 and G9 blocked at Stage7 handoff; others not run. No fake pass or automatic fallback, no requirement downgrade. Roadmap exit requires traceable planned work, not actual gate closure.

## Completion criteria

- All30 substeps and31 documents saved and reread; final review and Git diff verified.
- Complete milestone register and acyclic dependency model with explicit prerequisite IDs, owner and entry/exit criteria.
- All14 MVP acceptance criteria and22 scope items traced to implementation and later verification; exclusions/deferred scope preserved.
- G1–G10 and all prior source risk families accounted for, critical row-level scenario/assertion/oracle/evidence plan audited, incomplete mappings explicitly disclosed.
- Foundation9/Documentation10/Production11/Audit12/Testing13/CI14/Release15/Final16 boundaries and handoff specified.
- No implementation, live experiments, dependency or service activation, or release during this stage. Open risks and blockers remain visible.

Next: **8.1 — Scope & Acceptance Baseline**.
