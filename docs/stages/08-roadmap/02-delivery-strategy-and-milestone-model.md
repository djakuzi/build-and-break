# Rivet Paradox — Delivery Strategy & Milestone Model

## 8.2 — Delivery Strategy & Milestone Model

**Date:** 2026-12-07  
**Status:** planning model and proposed milestone skeleton; no implementation or practical qualification.  
**Pinned baseline:** djakuzi/build-and-break main d4ab8dd391c07bb6dd64f8b907ffece2f932647c.  
**Plan:** [Roadmap plan](00-roadmap-plan.md), [Scope baseline](01-scope-and-acceptance-baseline.md).

## 1. Evidence and alternatives

Reopened [00-project-plan.md](../00-project-plan.md), [08-roadmap/00-roadmap-plan.md](../08-roadmap/00-roadmap-plan.md), [08-roadmap/01-scope-and-acceptance-baseline.md](../08-roadmap/01-scope-and-acceptance-baseline.md), [05-tech-stack/22-tech-stack-review.md](../05-tech-stack/22-tech-stack-review.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md). Project plan §5/5.1 defines stage order and eight preliminary Production phases, explicitly exercises multi-participant support before completing Solo. Stage7 G1–G10 retain their meanings. All22 MVP features,14 AC,24 candidate catalog entries,15 deferred and5 excluded remain as8.1. Actual pinned repository179 README/docs blobs, no application source. No external facts required.

| Strategy | Advantage | Main drawback | Decision |
| --- | --- | --- | --- |
| Horizontal layer-first | Stable local subsystem contracts | Integration/physics usability late, broad speculative scaffolding | Reject as primary |
| Complete Solo then network | Early single-user polish | Semantic projection, authority and safety discovered late | Reject |
| Broad parallel implementation | Potential throughput with staffed teams | Unvalidated shared prerequisites, unknown capacity, high integration cost | Reject as default |
| Risk-first narrow vertical slices | Early evidence and usable increments | Requires explicit dependency/fixture discipline and review | Accept |

Risk-first is not blanket permission to prototype in Stage8. It changes scheduling and evidence order, not Game mechanics or product acceptance.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| ROAD-DEL01 | Strategy | Risk-first incremental vertical slices |
| ROAD-DEL02 | Stage sequencing | Retain canonical project stages and eight Production intents |
| ROAD-DEL03 | Milestone semantics | Outcome and evidence, not a folder checklist |
| ROAD-DEL04 | Work package identity | Stable WP key, typed planning record |
| ROAD-DEL05 | Dependency semantics | Hard prerequisite vs evidence vs ordering |
| ROAD-DEL06 | Experiments | Hypothesis before execution; no automatic promotion |
| ROAD-DEL07 | Evidence model | Separate planning, implementation, qualification, release |
| ROAD-DEL08 | Incremental gate instances | Gate scope and artifact pinned |
| ROAD-DEL09 | Stop/go | No downstream implementation with unmet hard prerequisite |
| ROAD-DEL10 | Vertical slice | Three progressively stronger evidence tiers |
| ROAD-DEL11 | Parallelism and integration | Bounded WIP and short reviewed increments |
| ROAD-DEL12 | Definition of ready/done | Explicit entry/exit checklists |
| ROAD-DEL13 | Change and progress | Versioned baseline, no invented time |
| ROAD-DEL14 | Handoff | Canonical model for subsequent planning |

## 3. Decisions

### 8.2.1. Strategy (ROAD-DEL01)

**Принято:** Compare layer-first, Solo-first/late network, broad parallel and risk-first. Choose narrow working slice with early semantic/physics and transport experiments, explicit evidence and integration. No all-file scaffold or late network retrofit. Preserve scope and boundaries.

### 8.2.2. Stage sequencing (ROAD-DEL02)

**Принято:** M00–M15 proposed stable milestone labels; M02–M10 map eight original Production phases with MVP/polish separated and early shared milestone inserted inside vertical slice before Solo completion. Stage8 plan only,9 foundation,10 docs,11 authorized experiments and implementation,12 audit,13 tests,14 final CI,15 release permission,16 docs.

### 8.2.3. Milestone semantics (ROAD-DEL03)

**Принято:** Each milestone declares entry prerequisites, target outcome, owner, exit assertions, applicable gate instances, artifact and failure disposition. Milestone completion is not final gate closure. Phase ordinal is not effort estimate. Exact detailed WP DAG and critical chain deferred8.24/29.

### 8.2.4. Work package identity (ROAD-DEL04)

**Принято:** Use human-readable WP-<AREA>-<OUTCOME> keys, unique across roadmap; preserve WP-SCOPE-BASELINE. Assign owner role not named staff; split packages when unrelated outcomes or different risk gates. Planning WPs distinct from production WPs; later detailed keys may refine aggregate placeholders through explicit mapping, never silently reuse.

### 8.2.5. Dependency semantics (ROAD-DEL05)

**Принято:** hard: input artifact/contract required; evidence: required passed scoped gate instance; sequence: scheduling preference, not blocker. All hard/evidence dependencies resolve exact WP/instance and artifact revision; cannot satisfy from a later downstream milestone. Conditional branches explicit predicates/default fail closed, no arbitrary OR to bypass requirements. Soft order not a DAG edge. Actual final graph later.

### 8.2.6. Experiments (ROAD-DEL06)

**Принято:** Each authorized future spike isolates unknown, fixture, actual environment, bounded resources, independent oracle, outcome and cleanup. Negative result valid experiment evidence, not passing feasibility; choose accepted alternative/revise or block dependent package. Test-only code not production API; promotion requires normal architecture/quality review. No experiments during8.

### 8.2.7. Evidence model (ROAD-DEL07)

**Принято:** WP execution state independent of evidence status. DRAFT/READY/IN_PROGRESS/VERIFYING/BLOCKED/DONE for work; NOT_RUN/PASS/FAIL/BLOCKED/NOT_APPLICABLE for assertions. DONE plan means document verified, DONE experiment can disprove hypothesis, required feasibility gate still FAIL. N/A only justified optional scope, never mandatory acceptance bypass.

### 8.2.8. Incremental gate instances (ROAD-DEL08)

**Принято:** G1–G10 retain7.52 meanings. Instance=(GateId, scope/profile, build/contract revision, oracle revision); partial thin slice evidence cannot close aggregate W2/full feature/physical release gate. Reuse only justified unchanged assumptions, invalidate affected evidence on changes. No aggregate global gate marked passed early.

### 8.2.9. Stop/go (ROAD-DEL09)

**Принято:** GO when all applicable hard entries and required scoped evidence pass, permission present. HOLD if absent/unknown; REWORK on failure with alternative or corrective package; ESCALATE material scope/cost/provider/architecture change; cancel superseded task with trace, never silently remove requirement. Independent work may continue only if no failed dependency and compatible with unchanged constraints.

### 8.2.10. Vertical slice (ROAD-DEL10)

**Принято:** Headless actual Game semantic slice; local playable machine with actual UI; shared encoded Local path followed by qualified remote thin slice before full Solo completion. Local passing does not prove remote. Minimal subset closes only its scoped oracles, full 22/14 remains mandatory. No network-specific Game API or fake P11.

### 8.2.11. Parallelism and integration (ROAD-DEL11)

**Принято:** Default one active primary implementation WP per available executor, independent spike tracks only with known capacity, no assumed team. Narrow touched-path ownership and public contract revision, integrate coherent tested change, no speculative mass files; do not combine unrelated cleanup. Risk findings may reorder independent work, hard edges retained.

### 8.2.12. Definition of ready/done (ROAD-DEL12)

**Принято:** Ready: scope, source, owner, inputs, permissions, affected invariants, fixture/oracle and failure path. Done: required artifact, tests/evidence at intended tier, no known blocking regression, cleanup, docs and trace, reviewed diff. A blocked task never becomes done by report or elapsed time; experiment DONE distinct from product PASS.

### 8.2.13. Change and progress (ROAD-DEL13)

**Принято:** Track actual completed deliverables, passed acceptance rows and qualified gate instances separately; no percentage of game from task count. 8.26 relative sizing and uncertainty later. Explicit change records and impact/retest, no automatic cost/release permission, no dates assumed.

### 8.2.14. Handoff (ROAD-DEL14)

**Принято:** WP-DELIVERY-MODEL verified document only. 8.3 specifies risk/evidence prioritization; 8.4–9 row-level mapping; 8.10–23 package decomposition;8.24–30 dependency graph, DoD, relative sizing and final review. No source, tests, dependencies or services changed.

## 4. Milestone skeleton

A milestone is a verified outcome boundary, not a fixed duration or completed folder list. Mxx labels are proposed stable planning identifiers. Predecessors below are a conservative coarse scheduling skeleton, not the final per-WP dependency graph or duration-based critical path. Independent technical tracks within M02 may proceed in parallel when prerequisites and capacity allow. An unresolved remote gate must not block genuinely independent Solo/core work, but M06 and downstream shared acceptance remain incomplete; no permission to declare M07 the completed MVP or postpone all remote qualification until after Solo. Stage9 foundation and10 agent docs must precede authorized11 production experiments. A milestone's referenced gates are scoped instances relevant to that outcome, not a declaration that the full aggregate gate must already pass. G4 baseline may qualify safe fail-closed ending without successful recovery; successful recovery variant requires actual proof.

| Milestone | Outcome | Stage | Coarse predecessor | Deliverable | Exit evidence | Detail step | Gate families |
| --- | --- | ---: | --- | --- | --- | --- | --- |
| M00 | Foundation | 9 | - | Minimal verified workspace/build, locked candidate stack, basic CI and source boundary harness | Build/typecheck and headless smoke in actual environment; unresolved install stops dependent work | 8.10 | G6 |
| M01 | Documentation & agent guardrails | 10 | M00 | Versioned owner/public-boundary rules, task and evidence templates, AGENTS.md | Actual instructions reviewed against approved scope, no contradictory permissions | 8.25/28 | G6/G9 |
| M02 | Technical risk experiments | 11 | M01 | Isolated physics/topology/checkpoint, transport/custody, semantic contract and safety, state size experiments | Predeclared fixture/oracle; qualified or explicitly rejected hypothesis, no production promotion by default | 8.11/13/14/15 | G1/G2/G3/G4/G5/G6 |
| M03 | Gameplay prototype | 11 | M02 | Small build–test–use–break–improve interaction with actual physics and control | Normal user can perform core loop; bounded teardown; specific feasibility evidence for used mechanics | 8.12 | G3/G5/G6 |
| M04 | Game foundation | 11 | M03 | Headless Game public seam, one actual P11 runner, minimal client shell and controlled state | Independent instances, actual command/result, checkpoint and headless boundary tests | 8.16/17 | G3/G6 |
| M05 | Local playable machine slice | 11 | M04 | Small complete ground machine, energy/signal and breakable structure, basic presentation | Build from scratch, drive, consume power, break/split; actual domain facts and no debug substitute | 8.18/19 | G3/G5 |
| M06 | Early shared vertical slice | 11 | M05 | Two independent player instances on encoded Local path, then qualified remote thin scenario | Same Full authority, actual P11 once and scoped projections; physical computers for remote evidence; not full MVP | 8.20 | G1/G2/G3/G4/G6/G7/G8 |
| M07 | Singleplayer completion | 11 | M06 | Full Solo Sandbox loop, Blueprint and controlled state, ordinary UX | All Solo applicable scope rows and AC03/06–11 evidence at intended tier; no transport acquisition | 8.21 | G3/G5/G6/G8 |
| M08 | Multiplayer completion | 11 | M07 | Shared Sandbox and Arena, admission/start, actual recovery or safe end, normal UI | Actual two-computer scenarios, complete authorized scope, actual terminal result; no fake recovery | 8.22 | G1/G2/G3/G4/G5/G7/G8 |
| M09 | MVP integration | 11 | M08 | All22 features, required content, integrated candidate catalog and three scenarios | Every feature evidence, AC except later-stage publication/qualification gates tracked; integrated candidate artifact | 8.23/25 | G3/G5/G7/G9 |
| M10 | Content & polish | 11 | M09 | Required art/UI/audio/accessibility/settings, performance and bug fixes within scope | No mandatory functionality missing; no new feature creep; repeated scope/quality regression | 8.23/25 | G5/G8/G9 |
| M11 | Code quality audit | 12 | M10 | Actual source/declaration graph, ownership, security and defect audit | No unresolved blocking findings; fixes reviewed and tests repeated | 8.27 | G6/G8/G9 |
| M12 | Testing & audit | 13 | M11 | Functional, physical remote, browser, load, safety and individual risk evidence | All applicable required evidence passes; AC02 publication remains pending; approved residual dispositions only | 8.27 | G1/G2/G3/G4/G5/G6/G7/G8/G9 |
| M13 | Final CI/CD | 14 | M12 | Reproducible audited artifact, final gates and release workflow | Actual clean build, test pipeline and artifact provenance, no automatic public deployment | 8.28 | G10 |
| M14 | Release | 15 | M13 | Authorized GitHub Pages release and smoke | Explicit permission, exact audited artifact, AC02/14 and final all14/all22/DoD; no known critical defect | 8.28 | G10 |
| M15 | Final documentation | 16 | M14 | Actual setup, operation, limitations, extension and final report | Documentation matches published version and evidence; outstanding nonblocking limitations explicit | 8.28 | G9/G10 |

M02 technical risks and M03 prototype correspond to project phases1–2; M04 foundation phase3; M05/M06 vertical slice phase4; M07 Solo phase5; M08 shared completion phase6; M09 MVP phase7; M10 content/polish phase8. M09 is integrated candidate, not published product. Required art/UX/audio and all acceptance remain before release; some polish happens earlier as necessary for a usable slice. W3 exploratory only, no new gameplay limit. M11–15 retain separate project stages12–16. Actual release permission not granted.

## 5. Work package contract

Proposed planning notation, not TypeScript implementation. Each package has one primary coherent outcome, may contain bounded subtasks with separate assertions. Split if different independent outcomes, owners, risky unknowns or evidence tiers. One primary owner role responsible for integration and cleanup, contributors identified later; no assumed personnel.

| Field | Required meaning |
| --- | --- |
| id / revision | Unique stable WP-AREA-OUTCOME, version on material change |
| title / kind | planning, experiment, implementation, verification, audit, release, documentation |
| stage / milestone | Exact target and authorized execution boundary |
| owner / contributors | Responsible role and required collaborators; not staff estimate |
| sourceRefs | Pinned path, section/decision IDs and controlling supersession |
| scopeRefs / acceptanceRefs | MVP-S and MVP-AC affected; justify none where truly unrelated |
| riskRefs / gateInstances | Qualified source/canonical risk keys and exact scoped gate targets |
| prerequisites | Typed edges, required artifact revision or scoped evidence, conditional predicate |
| inputs / outputs | Versioned inputs and observable deliverables; no hidden shared state |
| boundaries / paths | Allowed source areas and justified path changes; no speculative scaffolding |
| entryCriteria / exitCriteria | Observable assertions, fixture, expected outcome, intended evidence tier |
| evidenceRefs | Build, contract, fixture, test ID, actual artifact/observation, status |
| failureDisposition | Hold, rework, review alternative or block dependent work; no scope deletion |
| resource / timebox | Explicit experiment limits; sizing and uncertainty later8.26; no guessed dates |
| permissions / status | Actual permission scope, execution status independent of evidence |
| changeHistory | Supersession, impact, invalidated evidence and review record |

Example skeleton for future work (not source and not completed):

```text
WP-PHY-SPLIT-FEASIBILITY
kind: experiment; stage: 11; milestone: M02
owner: Engine + Game Structure (one accountable package role assigned later)
sources: 5.22 / 6.42; MVP-S06,S07,S08; MVP-AC08,AC09
entry: foundation and guardrails verified, exact fixture and tolerance approved
hypothesis: actual link removal yields coherent split of disconnected groups
oracle: real native bodies/identity and declared pose/momentum tolerances,
        actual resource release; no invented solver-force evidence
exit: reproducible result and disposition (hypothesis supported or rejected)
on fail: block dependent split production work; compare approved alternative
gate: G5 scoped structural feasibility, not full W2 qualification
status: DRAFT; assertions NOT_RUN
```

8.11 owns exact experiment parameters and oracle tolerances. No duplicate implementation commitment from this example.

## 6. Dependency model

| Edge kind | Meaning | Validation |
| --- | --- | --- |
| requiresArtifact | Hard dependency on exact output or contract | Exists, compatible revision, owner and actual verified output |
| requiresEvidence | Hard dependency on scoped assertion/gate evidence | Required tier PASS with applicable artifact/profile |
| sequencePreference | Preferred order for efficiency or lower churn | Can reorder; excluded from hard DAG |
| conditional | Explicit predicate on approved alternative/profile, with hard requirements within branch | Closed selection; unresolved predicate blocks; cannot skip mandatory requirement |

No implicit dependency from adjacency in a table, no global "all earlier tasks" prerequisite for independent work. Coarse milestone labels do not substitute for exact WP edges. At8.24 verify all actual package IDs, no self edges/cycles, no hidden conditional cycles and reachable required outputs. Review graph again at8.29/30. Do not calculate time-based critical path without effort/capacity estimates. A blocked branch may allow independent tasks but does not advance its own milestone.

```mermaid
flowchart TD
 F[9 Foundation] --> A[10 Agent and documentation rules]
 A --> P[11 Physics and gameplay risk experiments]
 A --> T[11 Transport and custody experiments]
 A --> S[11 Semantic contract and safety experiments]
 P --> H[Headless Game and playable machine]
 S --> H
 H --> L[Shared Local encoded slice]
 T --> R[Qualified remote thin slice]
 L --> R
 R --> C[Solo completion milestone]
 C --> M[Shared Sandbox and Arena completion]
 M --> V[Integrated MVP and polish]
 V --> Q[12/13 Actual audit and testing]
 Q --> CI[14 Final CI]
 CI --> RE[15 Authorized release]
 RE --> D[16 Final documentation]
```

Simplified scheduling picture; arrows represent outcome prerequisites for the displayed milestones, not all package edges. Independent work can start earlier if exact hard dependencies are met; transport qualification is not a prerequisite for independent headless mechanics. G1/G2 no approval currently.

## 7. Gate and evidence semantics

Gate instance identity is (existing GateId, declared scope/profile, build/contract revision, oracle revision). Same gate can have many scopes, e.g. G5 tiny split fixture and G5 W2 real device/profile. Reuse only if evidence is valid for exact affected contract and assumptions; record impact. Partial success never closes full gate. G4 actual safe end baseline separate from recovery success; G7 Local vs physical remote separate. Gate evidence always linked to test/fixture and actual observation, not design checks. Source risk identity canonical 7.52 RSRC alias and source-qualified key unchanged.

| Assertion status | Meaning |
| --- | --- |
| NOT_RUN | Planned, no actual evidence |
| PASS | Actual required evidence satisfies declared oracle |
| FAIL | Observed failure of oracle |
| BLOCKED | Missing prerequisite, environment, permission or contract |
| NOT_APPLICABLE | Explicit approved scope reason, never mandatory bypass |

| WP execution status | Meaning |
| --- | --- |
| DRAFT | Package incomplete or not yet scheduled |
| READY | Entry criteria and applicable permission satisfied |
| IN_PROGRESS | Authorized bounded work active |
| VERIFYING | Deliverable exists, required checks in progress |
| BLOCKED | Cannot proceed until named prerequisite resolved |
| DONE | Package-specific exit oracle satisfied, evidence linked |
| SUPERSEDED | Explicit replacement mapping; requirements retained |

An experiment can be DONE with a FAIL feasibility assertion if its exit deliverable is a reproducible negative result and disposition. Dependent production remains blocked; a failed oracle cannot become PASS by marking WP complete. Planning document DONE never implies tested code. Aggregate release gate G10 needs actual evidence from all mandatory scope/AC and release authorization, not summed milestone statuses.

## 8. Entry / exit and stop-go policy

Ready checklist: exact scoped outcome, owner, source and controlling revision, dependencies resolved, permitted execution stage, required environment/permission, bounded experiment plan where applicable, independent oracle, risk and cleanup. No start of dependency install/prototype during8. Done checklist: actual output with intended artifact identity; intended tier assertions; no known blocking regressions; ownership/cleanup; required documentation and risk/AC trace; reviewed changes. A planning package instead requires source grounding, static checks, actual saved document and readback/diff, not code tests.

| Decision | Trigger | Required action |
| --- | --- | --- |
| GO | All hard entries, permissions and scoped gate evidence satisfied | Start only declared package |
| HOLD | Required evidence unknown, blocked or not run | Record blocker/owner; no dependent action |
| REWORK | Actual assertion fails | Isolate failure and revise bounded package; retain failed evidence |
| REVIEW ALTERNATIVE | Candidate fails feasibility | Compare approved alternatives; verify before adoption |
| ESCALATE | Material change to scope, safety, architecture, cost, privacy or permission | Explicit decision record and review; no silent change |
| SUPERSEDE | Package made obsolete by accepted change | Link replacement and impacted risk/AC, preserve evidence |

Risk-first prioritization orders ready work, never permits violation of hard dependency. One primary active implementation package per available executor by default; capacity unknown, so no promised simultaneous work. Independent tracks allowed with explicit interfaces and ownership. Bounded timebox per spike defined later, no repeated unlimited attempts or fake ETA.

## 9. Incremental vertical slices

| Slice | Minimum actual result | Explicitly not proved |
| --- | --- | --- |
| S0 headless | One public semantic command, actual P11 and coherent state in independent instance | UI, network or complete physics/content |
| S1 local playable | Normal user assembles and drives small machine, observes power/signal and break/split | Full catalog, all modes, W2 or remote |
| S2 shared Local | Host-local and Guest-style Player on same encoded path, one Full authority, scoped apply and actual outcome | Native WebRTC/provider/physical routes |
| S3 shared Remote | Two distinct physical computers on qualified profile; legal action from each and actual scoped outcome | Full Sandbox/Arena, all recovery or W2 |
| S4 complete candidate | All mandatory mechanics, three modes/scenarios, normal UI and relevant tests | Final audit, publication and permission |

Scope size expands without bypassing Game public API, actual P11, accepted FIFO, neutralization safety or ownership rules. No debug mutation for normal-player evidence. Earlier thin prototypes not substitutes for AC04/05 or actual final two-mode acceptance. Maintain source-neutral Game and transport-free Solo.

## 10. Planning package handoff

Aggregate planning keys below reserve responsibility and outputs, not production code WPs. WP-SCOPE-BASELINE retains meaning from8.1. Later detailed planning packages explicitly refine aggregate keys and can add distinct IDs; exact dependencies and WPs consolidated8.24–29.

| Planning key | Step | Owner role | Prerequisite | Output / exit |
| --- | --- | --- | --- | --- |
| WP-SCOPE-BASELINE | 8.1 | Roadmap planning | MVP/AC immutable baseline | Planning document verified |
| WP-DELIVERY-MODEL | 8.2 | Roadmap planning | WP-SCOPE-BASELINE | This document; model validation and saved diff |
| WP-RISK-MODEL | 8.3 | Roadmap planning | WP-DELIVERY-MODEL | Qualified risk key, prioritization, scenario/assertion/evidence contract |
| WP-RISK-BACKLOG | 8.4–9 | Domain owners / Roadmap | WP-RISK-MODEL | Individual critical mapping, all other records retained, explicit gaps |
| WP-FEASIBILITY-PLAN | 8.10–15 | Technical/domain owners | WP-RISK-BACKLOG | Specific future experiments, prerequisites and failure dispositions |
| WP-PRODUCTION-PLAN | 8.16–23 | Game / Client / Match owners | WP-FEASIBILITY-PLAN | Small playable slices and feature/AC mapping |
| WP-DELIVERY-INTEGRATION | 8.24–30 | Roadmap / verification | WP-PRODUCTION-PLAN | Final package DAG, estimates/DoD, audit and Foundation handoff |

WP-DELIVERY-MODEL entry: verified8.1 and pinned project/architecture reviews; exit: accepted strategy, milestone mapping, WP contract, evidence and stop-go policy, static checks and saved doc diff; failure: source conflict or unresolved planning contradiction blocks corresponding model; downstream8.3. Document is the only deliverable this step.

## 11. Verification

- source links: PASS (planning structure only)
- milestone IDs: PASS (planning structure only)
- predecessors resolve: PASS (planning structure only)
- coarse graph acyclic: PASS (planning structure only)
- stage order: PASS (planning structure only)
- shared before Solo: PASS (planning structure only)
- release after final CI: PASS (planning structure only)
- all existing gates referenced: PASS (planning structure only)
- planning WP identities: PASS (planning structure only)
- decision/risk IDs: PASS (planning structure only)
- no application source: PASS (planning structure only)

No actual source, prototype, tests, performance, dependency installation, CI setup, provider activation, spending or deployment. All existing practical gates remain NOT_RUN/BLOCKED, no pass inferred. Final dependency graph and effort estimates remain8.24/26/29.

## 12. Open risks

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| ROAD-DELR01 | Layer-first implementation delays integration | Critical | Small actual vertical slice exits | 8.16–20/11 |
| ROAD-DELR02 | Networking retrofitted after full Solo | Critical | Early shared M06 before M07 | 8.20/24 |
| ROAD-DELR03 | Local transport taken as remote proof | Critical | Separate scoped G1/G2/G7 evidence | 8.14/20/13 |
| ROAD-DELR04 | Candidate experiment promoted without review | Critical | Separate spike result and production acceptance | 8.10–15/11 |
| ROAD-DELR05 | Failed feasibility marked passed because spike completed | Critical | Separate work and assertion statuses | 8.3/27 |
| ROAD-DELR06 | Partial gate instance closes aggregate gate | Critical | Scope/profile/artifact-specific evidence | 8.3/27 |
| ROAD-DELR07 | Missing hard dependency bypassed | Critical | Explicit dependency types and GO criteria | 8.24/29 |
| ROAD-DELR08 | Cyclic package prerequisite graph | Critical | Actual final DAG validation | 8.24/30 |
| ROAD-DELR09 | Unapproved provider or spend | Critical | Permission and G2 separate | 8.14/28 |
| ROAD-DELR10 | Thin prototype replaces required scope | Critical | 22 feature and14 AC unchanged | 8.25/29 |
| ROAD-DELR11 | Safety proof fabricated for recovery | Critical | Actual G4 evidence or safe end | 8.13/22 |
| ROAD-DELR12 | Old evidence reused after breaking change | Critical | Impact and invalidation rules | 8.26/27 |
| ROAD-DELR13 | Test-only API reaches release | Critical | Actual production artifact and architecture audit | 11/12/14 |
| ROAD-DELR14 | Milestone counts mistaken for workload progress | High | Separate scope, evidence and stage metrics | 8.26 |
| ROAD-DELR15 | Overlarge package hides failure cause | High | One coherent outcome and split rules | 8.25 |
| ROAD-DELR16 | Speculative scaffolding increases complexity | High | Justified working path delta | 11 |
| ROAD-DELR17 | Unstated staffing assumed in parallel plan | High | Executor capacity and WIP rule | 8.26 |
| ROAD-DELR18 | Soft sequencing treated as mandatory dependency | High | Separate preference from hard graph | 8.24 |
| ROAD-DELR19 | Repeated failed attempts consume unbounded work | High | Explicit stop/review budget per spike | 8.10–15 |
| ROAD-DELR20 | Documentation marked done without repository proof | High | Readback and diff for planning tasks | 8.30 |

All risks open. Next **8.3 — Risk Prioritization & Evidence Model**.
