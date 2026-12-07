# Rivet Paradox — Complete Roadmap & Milestone Register

## 8.29 — Complete Roadmap & Milestone Register

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main a8a1ba2b151b31ccb230c275d2d1006dd67b1664.  
**Status:** Consolidated design-only implementation roadmap. Stage9–16 WPs DRAFT / NOT_RUN; no permission to begin new stage or publish.  
**Sources:** [8.0 roadmap plan](00-roadmap-plan.md), [8.01](01-scope-and-acceptance-baseline.md), [8.02](02-delivery-strategy-and-milestone-model.md), [8.09](09-cross-domain-risk-dependencies-and-gates.md), [8.24](24-production-dependency-graph-and-critical-path.md), [8.25](25-iteration-backlog-and-definition-of-done.md), [8.26](26-effort-estimation-and-change-control.md), [8.27](27-testing-audit-and-acceptance-plan.md), [8.28](28-ci-release-and-final-documentation-plan.md), [project plan](../00-project-plan.md), [6.41 tree](../06-architecture/41-complete-project-structure.md), [7.52 review](../07-networking/52-networking-architecture-review.md). Source subplans resolved through exact 8.24 canonical aliases; this register consolidates, not supersedes their detailed owner contracts/oracles.

## 1. Decisions and reconciliation

Alternative separate lists with implicit handoff (reject); regenerate IDs and duplicate full owner specifications (reject); source-linked canonical register, two complete DAG variants and exact trace/estimate rollup (accept). Retain source IDs, 22 mandatory features,14 AC,24 catalog candidates,15 deferred/5 excluded and every individual risk. No change to code/config/lock/CI/asset/provider/Blind or release. All practical evidence remains pending.

| ID | Decision |
| --- | --- |
| ROAD-CMR01 | Complete canonical WP register from exact sources |
| ROAD-CMR02 | Preserve original aliases and source-specific exits |
| ROAD-CMR03 | Complete Q19/Q20 producer joins and FD03 target |
| ROAD-CMR04 | Two complete graph variants and stage iteration checks |
| ROAD-CMR05 | Recompute E1 estimates across all finite packages |
| ROAD-CMR06 | Keep F10 and corrective child count separate |
| ROAD-CMR07 | Canonical scope and AC exact wording/status |
| ROAD-CMR08 | Distinguish scope impact tags from source acceptance |
| ROAD-CMR09 | Consolidate assertion references without cross-product |
| ROAD-CMR10 | Carry individual risk and question obligations |
| ROAD-CMR11 | Document Stage9 CI scope reconciliation |
| ROAD-CMR12 | Separate prepublication eligibility from actual Q20 |
| ROAD-CMR13 | Freeze final planning baseline for8.30 |
| ROAD-CMR14 | No practical readiness or release permission inferred |

Explicit reconciliations:
- Stage9 project plan literal basic CI vs8.10 no workflow until Stage14: F07 is local CI-ready contract and actual nonmutating verification by default. Literal early workflow only reviewed authorized exception; not silently considered done. 8.28 decision preserved; 8.30 report.
- M02/M03 milestone skeleton is outcome sequencing, not a global edge requiring every technical branch before prototype. Actual scoped Q04 after Q03 and minimum approved domain/safety subset. HF01 retains Q04 plus required Q05/06/09. Q05 != Q06, Q07 controlled lab != Q08 approved remote, Q09 != Q15, M07 Q16 independent of Q15 until Q17.
- Q19/Q20 formerly reserved now actual TA10/RL05 producer edges. RL05 computes actual Q20/G10 release disposition from applicable current G1–9, authorized exact artifact/CI/publication and AC02/14 smoke; wording all G1–10 current must not require prior G10 PASS to publish or to compute itself. Prepublication eligibility is separate, never PASS. FD03 final documentation follows Q20; no cyclic gate.
- Exact original AC statuses 8 NOT_RUN, 6 BLOCKED, 0 PASS; previous 8.27 conversational aggregate 7/7 was incorrect, source rows correct and unchanged.
- Exact 8.25 candidate scope/AC impact tags are not normative requirement-to-AC mapping; exact original8.1 feature oracle and AC suffix retained separately. Later audit/release tags below are planning impact only, including pending AC02/14, not pass or extra acceptance.
- Prior line and risk aggregate counts subject to actual full review8.30. No inferred approval of candidate packages, providers, hardware, asset or native functionality.

## 2. Milestone register

Original16 M IDs, stage, planned predecessor skeleton, deliverable and actual exit preserved; final concrete exit aliases from8.24/27/28. All NOT_RUN; M00 does not require full Q01 actual Stage11 qualification, F07 local smoke only. M02 scoped experiments may disprove hypothesis; required dependent evidence still blocks. Q19/20 explicit later exits.

| M | Name | Stage | Original milestone predecessor | Deliverable | Actual exit / source criteria | Concrete exit alias | Gates |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M00 | Foundation | 9 | - | Minimal verified workspace/build, locked candidate stack, basic CI and source boundary harness | Actual locked local foundation checks and build (F07); Q01 actual headless Stage11 | F07 | G6 |
| M01 | Documentation & agent guardrails | 10 | M00 | Versioned owner/public-boundary rules, task and evidence templates, AGENTS.md | Actual instructions reviewed against approved scope, no contradictory permissions | F08 | G6/G9 |
| M02 | Technical risk experiments | 11 | M01 | Isolated physics/topology/checkpoint, transport/custody, semantic contract and safety, state size experiments | Predeclared fixture/oracle; qualified or explicitly rejected hypothesis, no production promotion by default | scoped Q01–03/05–09; early SS06/08/09 | G1/G2/G3/G4/G5/G6 |
| M03 | Gameplay prototype | 11 | M02 | Small build–test–use–break–improve interaction with actual physics and control | Normal user can perform core loop; bounded teardown; specific feasibility evidence for used mechanics | Q04 | G3/G5/G6 |
| M04 | Game foundation | 11 | M03 | Headless Game public seam, one actual P11 runner, minimal client shell and controlled state | Independent instances, actual command/result, checkpoint and headless boundary tests | Q11 | G3/G6 |
| M05 | Local playable machine slice | 11 | M04 | Small complete ground machine, energy/signal and breakable structure, basic presentation | Build from scratch, drive, consume power, break/split; actual domain facts and no debug substitute | Q12 | G3/G5 |
| M06 | Early shared vertical slice | 11 | M05 | Two independent player instances on encoded Local path, then qualified remote thin scenario | Same Full authority, actual P11 once and scoped projections; physical computers for remote evidence; not full MVP | Q14 | G1/G2/G3/G4/G6/G7/G8 |
| M07 | Singleplayer completion | 11 | M06 | Full Solo Sandbox loop, Blueprint and controlled state, ordinary UX | All Solo applicable scope rows and AC03/06–11 evidence at intended tier; no transport acquisition | Q16 | G3/G5/G6/G8 |
| M08 | Multiplayer completion | 11 | M07 | Shared Sandbox and Arena, admission/start, actual recovery or safe end, normal UI | Actual two-computer scenarios, complete authorized scope, actual terminal result; no fake recovery | Q17 | G1/G2/G3/G4/G5/G7/G8 |
| M09 | MVP integration | 11 | M08 | All22 features, required content, integrated candidate catalog and three scenarios | Every feature evidence, AC except later-stage publication/qualification gates tracked; integrated candidate artifact | MP07 | G3/G5/G7/G9 |
| M10 | Content & polish | 11 | M09 | Required art/UI/audio/accessibility/settings, performance and bug fixes within scope | No mandatory functionality missing; no new feature creep; repeated scope/quality regression | Q18 | G5/G8/G9 |
| M11 | Code quality audit | 12 | M10 | Actual source/declaration graph, ownership, security and defect audit | No unresolved blocking findings; fixes reviewed and tests repeated | QA07 | G6/G8/G9 |
| M12 | Testing & audit | 13 | M11 | Functional, physical remote, browser, load, safety and individual risk evidence | All applicable required evidence passes; AC02 publication remains pending; approved residual dispositions only | Q19 | G1/G2/G3/G4/G5/G6/G7/G8/G9 |
| M13 | Final CI/CD | 14 | M12 | Reproducible audited artifact, final gates and release workflow | Actual clean build, test pipeline and artifact provenance, no automatic public deployment | CI05 | G10 |
| M14 | Release | 15 | M13 | Authorized GitHub Pages release and smoke | Explicit permission, exact audited artifact, AC02/14 and final all14/all22/DoD; no known critical defect | Q20 | G10 |
| M15 | Final documentation | 16 | M14 | Actual setup, operation, limitations, extension and final report | Documentation matches published version and evidence; outstanding nonblocking limitations explicit | FD03 | G9/G10 |

## 3. Complete iteration and estimate register

24 IT groups and IT-R recurring template. Counts include conditional SS07 in registered column, exclude F10 from finite totals. E1 estimates from8.26, later base/U from8.27/28 with exact same scale bounds. No timebox/staffing/cost. Iteration index nondecreasing across all active hard pairs, not execution schedule; independent prep under exact source predicates. Stage authority separate. Every group exit requires actual evidence8.25 and source subplan; group not automatically ready. All registered WPs DRAFT including conditional/template until instantiated.

| Iteration | Stage | M | Outcome | Registered WP | Full finite WP | Low RP | Base RP | High RP | Actual exit |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| IT00 | 9 | M00 | Foundation | 7 | 7 | 20 | 31 | 63 | F07 |
| IT01 | 10 | M01 | Documentation & AI | 1 | 1 | 8 | 13 | 21 | F08 |
| IT02 | 11 | M02 | Actual headless seam | 1 | 1 | 5 | 8 | 21 | Q01 |
| IT03 | 11 | M02 | Native physics / structure | 12 | 12 | 56 | 91 | 191 | Q02,Q03 |
| IT04 | 11 | M02 | Domain & input safety | 12 | 12 | 59 | 95 | 220 | Q05,Q06 |
| IT05 | 11 | M02 | Transport & infrastructure | 12 | 12 | 47 | 76 | 196 | Q07,Q08 |
| IT06 | 11 | M03 | Gameplay prototype | 9 | 9 | 27 | 44 | 107 | Q04 |
| IT07 | 11 | M02/M04 | Scoped state seam | 5 | 5 | 22 | 35 | 89 | Q09 |
| IT08 | 11 | M04 | Headless Game | 12 | 12 | 54 | 87 | 186 | Q10 |
| IT09 | 11 | M04 | Client foundation | 12 | 12 | 43 | 70 | 158 | Q11 |
| IT10 | 11 | M05 | Construction / control | 12 | 12 | 61 | 98 | 207 | CP12 |
| IT11 | 11 | M05 | Energy / damage | 12 | 12 | 69 | 111 | 220 | Q12 |
| IT12 | 11 | M06 | Shared Local | 9 | 9 | 49 | 79 | 165 | Q13 |
| IT13 | 11 | M06 | Shared Remote | 3 | 3 | 16 | 26 | 50 | Q14 |
| IT14 | 11 | M02/M06/M08 | Performance & sync | 7 | 6 | 32 | 52 | 105 | Q15 |
| IT15 | 11 | M07 | Solo & Blueprint | 12 | 12 | 62 | 100 | 231 | Q16 |
| IT16 | 11 | M08 | Shared modes & Arena | 12 | 12 | 68 | 110 | 215 | Q17 |
| IT17 | 11 | M09 | MVP integration | 7 | 7 | 46 | 75 | 121 | MP07 |
| IT18 | 11 | M10 | Content & polish | 5 | 5 | 29 | 47 | 92 | Q18 |
| IT19 | 12 | M11 | Code quality audit | 7 | 7 | 40 | 65 | 121 | QA07 |
| IT20 | 13 | M12 | Testing & risk audit | 10 | 10 | 74 | 120 | 210 | Q19 |
| IT21 | 14 | M13 | Final CI/CD | 5 | 5 | 26 | 42 | 92 | CI05 |
| IT22 | 15 | M14 | Release | 5 | 5 | 18 | 29 | 73 | Q20 |
| IT23 | 16 | M15 | Final documentation | 3 | 3 | 11 | 18 | 29 | FD03 |
| IT-R | 11 onward | Relevant scope | Recurring F10 | 1 | — | 2 | 3 | 8 | Per actual compatible instance, not subtotal |
| Total finite Full | 9–16 | M00–15 | Excludes F10/SS07 | 193 | 191 | 942 | 1522 | 3183 | FD03 |

| Stage | Registered WP | Full finite WP | Low RP | Base RP | High RP |
| --- | ---: | ---: | ---: | ---: | ---: |
| 9 | 7 | 7 | 20 | 31 | 63 |
| 10 | 1 | 1 | 8 | 13 | 21 |
| 11 | 155 | 153 | 745 | 1204 | 2574 |
| 12 | 7 | 7 | 40 | 65 | 121 |
| 13 | 10 | 10 | 74 | 120 | 210 |
| 14 | 5 | 5 | 26 | 42 | 92 |
| 15 | 5 | 5 | 18 | 29 | 73 |
| 16 | 3 | 3 | 11 | 18 | 29 |

SS07 conditional Delta adds8/13/21 RP and one finite WP; F10 2/3/8 per real instance, unknown count and exact edges. Corrective children from QA06/TA09 and other failed experiments/split13s, newly discovered scope, external wait/permission, resource capacity unknown and not priced. Stage12–16 baseline included for first time, but no claim finite total is upper bound. E1 all-low/high deterministic sensitivities, not probabilistic bounds, not calendar CPM.

## 4. Canonical WP register

193 unique aliases/canonical WP IDs, no new package in8.29. First163 exact8.24/25/26, 17 from8.27,13 from8.28. Source exact rows govern owner/output/entry/exit/oracle/allowed path. Local predecessors copied, cross and Q edges next section. Owner role not staffed resource. DoR/DoD8.25; 8.26 sizing/change controls. Later path codes reuse8.25 categories: CI = exact approved .github/workflows and necessary root script/config, RELEASE = actual approved artifact/config/target action (no broad write), exact allowlist/owner before READY. Slash-separated path codes are upper bounds not permission. All future WPs DRAFT, recurring/conditional classifications separate. No scope deletion.

| Alias | Canonical WP | Stage / iteration | Owner | Output | Direct stored predecessors | Path family | E1 low/base/high RP | U | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | WP-FOUND-ENVIRONMENT | 9 / IT00 | Foundation | Inventory and environment manifest | — | ENV | 2/2/3 | L | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F02 | WP-FOUND-LOCK | 9 / IT00 | Foundation / license review | Reviewed dependency resolution + lock | F01 | LOCK | 3/5/13 | H | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F03 | WP-FOUND-CONTEXTS | 9 / IT00 | Foundation / Engine / Game | Context configs and minimal compile fixtures | F02 | CFG | 3/5/8 | M | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F04 | WP-FOUND-BOUNDARY-CHECKER | 9 / IT00 | Architecture | Resolver and boundary checker qualification | F03 | CHECK | 5/8/21 | H | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F05 | WP-FOUND-STATIC-BOOTSTRAP | 9 / IT00 | Client / Foundation | Minimal static bootstrap and build artifact | F03 | BOOT | 2/3/5 | M | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F06 | WP-FOUND-TEST-RUNNER | 9 / IT00 | Verification | Independent test runner smoke | F03,F04 | TEST | 2/3/5 | M | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F07 | WP-FOUND-LOCAL-CHECK | 9 / IT00 | Foundation / Verification | Local check contract and evidence bundle | F04,F05,F06 | CHECK | 3/5/8 | M | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F08 | WP-FOUND-AGENT-GUARDRAILS | 10 / IT01 | Documentation / AI | Scoped implementation guardrails | F07 | DOC | 8/13/21 | H | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F09 | WP-FOUND-HEADLESS-QUALIFICATION | 11 / IT02 | Engine / Game / Architecture | Real Headless Game boundary qualification | F08 | HEAD | 5/8/21 | H | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F10 | WP-FOUND-SLICE-QUALIFICATION | 11 / IT-R | Domain owners | Per-slice dependency qualification | F09 | DOSSIER | 2/3/8 | H | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| PH01 | WP-PHYS-NATIVE-WORLDS | 11 / IT03 | Engine Physics | Pinned native API and independent worlds | — | PHYS | 3/5/13 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH02 | WP-PHYS-SHAPE-MASS | 11 / IT03 | Engine Math / Physics | Shape, frame, mass and query fixture | PH01 | PHYS | 3/5/13 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH03 | WP-PHYS-STEP-CONTACT | 11 / IT03 | Engine Physics / Game Time | Step, contacts and force fixture | PH01,PH02 | PHYS | 3/5/13 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH04 | WP-PHYS-DRIVE-WORK | 11 / IT03 | Engine Physics / Machines | Constraint and drive capabilities | PH02,PH03 | PHYS | 8/13/21 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH05 | WP-PHYS-GRAPH-PARTITION | 11 / IT03 | Game Construction | Graph partition oracle | PH02 | STRUCT | 3/5/8 | M | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH06 | WP-PHYS-MERGE-SPLIT | 11 / IT03 | Game Structure / Physics | Closed dynamic split and merge | PH03,PH05 | STRUCT | 8/13/21 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH07 | WP-PHYS-INCIDENT-REMAP | 11 / IT03 | Game Structure / Machines | Incident constraint and functional remap | PH04,PH06 | STRUCT | 5/8/21 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH08 | WP-PHYS-LOAD-MODEL | 11 / IT03 | Game Structural Load | Tree and cyclic equilibrium prototype | PH03,PH05 | STRUCT | 8/13/21 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH09 | WP-PHYS-FAILURE-REBUILD | 11 / IT03 | Game Damage / Construction | Load-driven failure and P8 rebuild | PH07,PH08 | STRUCT | 5/8/21 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH10 | WP-PHYS-CHECKPOINT-FAULT | 11 / IT03 | Game State / Physics | Checkpoint and failure injection | PH06,PH07 | STRUCT | 5/8/21 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH11 | WP-PHYS-SMALL-SCALING | 11 / IT03 | Performance / Engine | Small workload and scaling investigation | PH04,PH06,PH08,PH10 | BENCH | 3/5/13 | H | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH12 | WP-PHYS-DOSSIER | 11 / IT03 | Verification / domain owners | Scoped physics qualification dossier | PH09,PH10,PH11 | DOSSIER | 2/3/5 | M | [8.11](11-physics-and-structural-feasibility-plan.md) |
| GP01 | WP-PROTO-SCENARIO | 11 / IT06 | Game / Verification | Prototype scenario contract | — | PROTOD | 1/2/3 | M | [8.12](12-gameplay-prototype-plan.md) |
| GP02 | WP-PROTO-CATALOG-YARD | 11 / IT06 | Game Definitions / Environment | Catalog subset and test yard | GP01 | PROTOD | 2/3/5 | M | [8.12](12-gameplay-prototype-plan.md) |
| GP03 | WP-PROTO-INPUT-VIEW | 11 / IT06 | Game / Core / Presentation | Minimal real input and read presentation | GP01 | PROTUI | 3/5/13 | H | [8.12](12-gameplay-prototype-plan.md) |
| GP04 | WP-PROTO-BUILD | 11 / IT06 | Game Construction | Player construction and editing | GP02,GP03 | PROTMECH | 3/5/13 | H | [8.12](12-gameplay-prototype-plan.md) |
| GP05 | WP-PROTO-SEAT-SIGNALS | 11 / IT06 | Game Character / Machines / Control | Seat, control and signal graph | GP04 | PROTMECH | 3/5/13 | H | [8.12](12-gameplay-prototype-plan.md) |
| GP06 | WP-PROTO-POWERED-MOTION | 11 / IT06 | Game Energy / Machines / Physics | Powered ground motion | GP05 | PROTMECH | 5/8/21 | H | [8.12](12-gameplay-prototype-plan.md) |
| GP07 | WP-PROTO-BREAK-IMPROVE | 11 / IT06 | Game Damage / Structure | Damage and recovery loop | GP06 | PROTMECH | 5/8/21 | H | [8.12](12-gameplay-prototype-plan.md) |
| GP08 | WP-PROTO-PLAYER-OBSERVATION | 11 / IT06 | Game / UX / Verification | End-to-end player observations | GP07 | BENCH | 3/5/13 | H | [8.12](12-gameplay-prototype-plan.md) |
| GP09 | WP-PROTO-DOSSIER | 11 / IT06 | Verification / Architecture | Prototype disposition | GP08 | DOSSIER | 2/3/5 | M | [8.12](12-gameplay-prototype-plan.md) |
| DC01 | WP-DOMAIN-LEAF-INVENTORY | 11 / IT04 | Game owners / Architecture | Exact leaf inventory and owner approval matrix | — | LEAF | 3/5/13 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC02 | WP-DOMAIN-CONFIG-COMMAND | 11 / IT04 | Definitions / Modes / Construction | Closed config, catalog, command and permission leaves | DC01 | LEAF | 3/5/13 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC03 | WP-DOMAIN-HELD-BINDING | 11 / IT04 | Participants / Control / Machines | Held/neutral stream and binding contract | DC01 | INPUT | 5/8/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC04 | WP-DOMAIN-RESULT-EVENT | 11 / IT04 | Game Core / Match | Admission, committed results, reasons and scoped events | DC02,DC03 | LEAF | 5/8/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC05 | WP-DOMAIN-SCOPED-STATE | 11 / IT04 | Game State / Match Sync | Scoped projection and dependency-closure leaves; Full-first | DC02,DC04 | SYNC | 5/8/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC06 | WP-DOMAIN-COMPLETE-LEAF-PREP | 11 / IT04 | Blueprint / Modes / Session | Portable Blueprint, public config and mode result leaves, later profile enable | DC02,DC05 | LEAF | 5/8/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC07 | WP-DOMAIN-STRICT-THIN-CODEC | 11 / IT04 | Protocol / Verification | Strict schema/owner negative fixtures and exact byte limits for thin profile | DC03,DC04,DC05 | LEAF | 5/8/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC08 | WP-DOMAIN-NEUTRAL-PROOF | 11 / IT04 | Game Control / Core Input | Actual semantic neutral/revocation and local cancellation proof | DC03,DC04 | INPUT | 5/8/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC09 | WP-DOMAIN-LEASE-FIFO | 11 / IT04 | Authority Match / Verification | Lease timing, accepted FIFO and safe tick fence experiments | DC07,DC08 | INPUT | 8/13/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC10 | WP-DOMAIN-SAFE-END-RECOVERY | 11 / IT04 | Match Recovery / Game State | Nonadvancing end and conditional safe recovery activation fixtures | DC09 | INPUT | 8/13/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC11 | WP-DOMAIN-INPUT-FAULTS | 11 / IT04 | Verification | Host-local, remote-model, Solo parity, fault and evidence review | DC09,DC10 | TEST | 5/8/21 | H | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC12 | WP-DOMAIN-DOSSIER | 11 / IT04 | Architecture / all owners | Thin gate dossier; complete leaf obligations handed to Q09/Q16/Q17 | DC07,DC11 | DOSSIER | 2/3/5 | M | [8.13](13-domain-contract-and-input-safety-plan.md) |
| TR01 | WP-TRANSPORT-SDK-AUDIT | 11 / IT05 | Core Transport / Foundation | Pinned published SDK audit | — | TRANS | 3/5/13 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR02 | WP-TRANSPORT-LAB-HARNESS | 11 / IT05 | Core Transport / Verification | Controlled transport harness | TR01 | TRANS | 5/8/21 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR03 | WP-TRANSPORT-ENDPOINT-LIFECYCLE | 11 / IT05 | Core Transport | Group/endpoint lifecycle and origin | TR02 | TRANS | 5/8/21 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR04 | WP-TRANSPORT-INLINE-DELIVERY | 11 / IT05 | Core Transport | Exact inline delivery | TR03 | TRANS | 3/5/13 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR05 | WP-TRANSPORT-BACKPRESSURE | 11 / IT05 | Core Transport / Match Scheduler | Backpressure and custody | TR04 | TRANS | 5/8/21 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR06 | WP-TRANSPORT-HOL-BULK | 11 / IT05 | Performance / Verification | HOL and bulk feasibility | TR05 | TRANS | 5/8/21 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR07 | WP-TRANSPORT-PROVIDER-REVIEW | 11 / IT05 | Infrastructure / Privacy | Dated provider approval dossier | — | PROVIDER | 3/5/13 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR08 | WP-TRANSPORT-APPROVED-PROFILE | 11 / IT05 | Core Transport / Config | Explicit approved profile | TR01,TR07 | PROVIDER | 3/5/13 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR09 | WP-TRANSPORT-PHYSICAL-ROUTES | 11 / IT05 | Verification / Core Transport | Physical route matrix | TR06,TR08 | BENCH | 5/8/21 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR10 | WP-TRANSPORT-ROUTE-LIFECYCLE | 11 / IT05 | Core Transport / Verification | Lifecycle and interruption qualification | TR06,TR09 | BENCH | 5/8/21 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR11 | WP-TRANSPORT-DOSSIER | 11 / IT05 | Architecture / Verification | Decision and alternatives dossier | TR10 | DOSSIER | 2/3/5 | M | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| SS01 | WP-SYNC-FIXTURE | 11 / IT07 | Game State / Definitions | Exact scoped fixture manifest and independent fact oracle | — | SYNC | 2/3/5 | M | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS02 | WP-SYNC-PROJECTION | 11 / IT07 | Game Projection | Actual P11 per-recipient projection, immutable ownership and revocation tests | SS01 | SYNC | 5/8/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS03 | WP-SYNC-FULL-CODEC | 11 / IT07 | Match Codec / Verification | Strict Full codec, identity, scope and exact UTF-8 size fixtures | SS02 | SYNC | 5/8/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS04 | WP-SYNC-LIMITED-APPLY | 11 / IT07 | Game Limited / Match | Actual independent Limited candidate apply and faults, 704 evidence | SS03 | SYNC | 5/8/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS05 | WP-SYNC-RESYNC | 11 / IT07 | Match Sync / Control | Resync classification, bounded full repair and safe input fence | SS04 | SYNC | 5/8/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS06 | WP-SYNC-WORKLOAD-PREP | 11 / IT14 | Performance / Game / Art | W0–W3 authored workload and headless/codec baseline measurements | SS04 | BENCH | 5/8/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS07 | WP-SYNC-DELTA | 11 / IT14 | Match Sync | Exact-base Delta, pin/ACK and expiry qualification if needed/enabled | SS03,SS04,SS05 | SYNC | 8/13/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS08 | WP-SYNC-CADENCE | 11 / IT14 | Presentation / Match | Cadence adaptation, freshness and visual continuity | SS05,SS06 | SYNC | 3/5/13 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS09 | WP-SYNC-BROWSER-BENCH | 11 / IT14 | Performance / Client | Actual browser CPU/GPU/memory, local shared and burst benchmarks | SS06,SS08 | BENCH | 5/8/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS10 | WP-SYNC-REMOTE-W2 | 11 / IT14 | Core Transport / Match / Verification | Actual remote W1/W2 on Q14 route, byte/cadence/HOL and full refresh qualification | SS09 | BENCH | 8/13/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS11 | WP-SYNC-FAIRNESS-SOAK | 11 / IT14 | Verification / Modes | Paired role fairness and actual lifecycle/soak dossier | SS10 | BENCH | 8/13/21 | H | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS12 | WP-SYNC-DOSSIER | 11 / IT14 | Architecture / all owners | Scoped qualification decisions and production handoff | SS05,SS11 | DOSSIER | 3/5/8 | M | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| HF01 | WP-GAME-SEAM-MANIFEST | 11 / IT08 | Architecture / Foundation | Freeze minimum supported fixture and public contract | — | HEAD | 2/3/5 | M | [8.16](16-game-foundation-and-headless-slice.md) |
| HF02 | WP-GAME-MATH-TIME | 11 / IT08 | Engine Math / Time | Pure numeric primitives | HF01 | MATH | 3/5/8 | M | [8.16](16-game-foundation-and-headless-slice.md) |
| HF03 | WP-GAME-ECS | 11 / IT08 | Engine ECS | Private actual backend and independent worlds | HF01 | ECS | 3/5/13 | H | [8.16](16-game-foundation-and-headless-slice.md) |
| HF04 | WP-GAME-PHYSICS-SEAM | 11 / IT08 | Engine Physics | Qualified actual physics seam | HF02 | PHYS | 5/8/21 | H | [8.16](16-game-foundation-and-headless-slice.md) |
| HF05 | WP-GAME-DEFINITIONS | 11 / IT08 | Game Definitions / Modes | Owned config, definitions and minimum scenario | HF01 | GAME | 3/5/8 | M | [8.16](16-game-foundation-and-headless-slice.md) |
| HF06 | WP-GAME-WORLD-LIFECYCLE | 11 / IT08 | Game World | Semantic identity, resource mapping and lifecycle | HF03,HF04,HF05 | GAME | 5/8/21 | H | [8.16](16-game-foundation-and-headless-slice.md) |
| HF07 | WP-GAME-COMMAND-FIFO | 11 / IT08 | Game Participants / Commands | Semantic admissions, bindings and owned FIFO | HF06 | GAME | 5/8/21 | H | [8.16](16-game-foundation-and-headless-slice.md) |
| HF08 | WP-GAME-TICK | 11 / IT08 | Game Systems / Core | One synchronous P0–P11 tick | HF07 | GAME | 8/13/21 | H | [8.16](16-game-foundation-and-headless-slice.md) |
| HF09 | WP-GAME-CHECKPOINT | 11 / IT08 | Game State / History | Trusted checkpoint and bounded history | HF08 | GAME | 8/13/21 | H | [8.16](16-game-foundation-and-headless-slice.md) |
| HF10 | WP-GAME-LIMITED | 11 / IT08 | Game Projection / Limited | Actual scoped factory and complete replacement | HF08 | SYNC | 5/8/21 | H | [8.16](16-game-foundation-and-headless-slice.md) |
| HF11 | WP-GAME-REGRESSION | 11 / IT08 | Game / Verification | Headless end-to-end regression suite | HF09,HF10 | TEST | 5/8/21 | H | [8.16](16-game-foundation-and-headless-slice.md) |
| HF12 | WP-GAME-HANDOFF | 11 / IT08 | Architecture / Client handoff | S0/Q10 dossier and stable narrow public seam | HF11 | DOSSIER | 2/3/5 | M | [8.16](16-game-foundation-and-headless-slice.md) |
| CF01 | WP-CLIENT-SEAM-MANIFEST | 11 / IT09 | Architecture / Client | Q10 seam and actual path manifest | — | CLIENT | 1/2/3 | M | [8.17](17-client-and-presentation-foundation.md) |
| CF02 | WP-CLIENT-PLATFORM | 11 / IT09 | Core Platform | Explicit browser tools and scheduling primitives | CF01 | CLIENT | 3/5/8 | M | [8.17](17-client-and-presentation-foundation.md) |
| CF03 | WP-CLIENT-INPUT | 11 / IT09 | Core Input / App | Normalized keyboard/mouse actions and contexts | CF02 | INPUT | 5/8/21 | H | [8.17](17-client-and-presentation-foundation.md) |
| CF04 | WP-CLIENT-MEDIA | 11 / IT09 | Core Media / Assets | Minimal manifest and owned asset leases | CF02 | MEDIA | 3/5/13 | H | [8.17](17-client-and-presentation-foundation.md) |
| CF05 | WP-CLIENT-RENDERER | 11 / IT09 | Core Renderer | Actual WebGL2 renderer and viewport lifetime | CF02,CF04 | MEDIA | 5/8/21 | H | [8.17](17-client-and-presentation-foundation.md) |
| CF06 | WP-CLIENT-PRESENTATION | 11 / IT09 | Presentation | Scoped visual registry and camera | CF05 | CLIENT | 5/8/21 | H | [8.17](17-client-and-presentation-foundation.md) |
| CF07 | WP-CLIENT-SOLO-RUNNER | 11 / IT09 | Match | Direct Solo thin coordinator and runner | CF01,CF02,CF03,CF06 | MATCH | 5/8/21 | H | [8.17](17-client-and-presentation-foundation.md) |
| CF08 | WP-CLIENT-PREFERENCES | 11 / IT09 | App Settings / Core Storage | Bounded preferences and effective values | CF02 | APP | 3/5/8 | M | [8.17](17-client-and-presentation-foundation.md) |
| CF09 | WP-CLIENT-BOOT | 11 / IT09 | App Setup / Vue | Minimal boot, router, providers and stores | CF03,CF07,CF08 | APP | 3/5/8 | M | [8.17](17-client-and-presentation-foundation.md) |
| CF10 | WP-CLIENT-VIEWPORT | 11 / IT09 | App Features / UI | Stable playable viewport and minimal feedback | CF09 | APP | 3/5/8 | M | [8.17](17-client-and-presentation-foundation.md) |
| CF11 | WP-CLIENT-REGRESSION | 11 / IT09 | Verification / all owners | Actual browser and lifecycle regressions | CF10 | TEST | 5/8/21 | H | [8.17](17-client-and-presentation-foundation.md) |
| CF12 | WP-CLIENT-HANDOFF | 11 / IT09 | Architecture / Game / Client | Q11/M04 handoff | CF11 | DOSSIER | 2/3/5 | M | [8.17](17-client-and-presentation-foundation.md) |
| CP01 | WP-BUILD-SUBSET | 11 / IT10 | Game Definitions / Architecture | Frozen RP-P01 subset and owner contracts | — | BUILD | 2/3/5 | M | [8.18](18-construction-physics-and-control-slice.md) |
| CP02 | WP-BUILD-YARD | 11 / IT10 | Game Environment / Modes / World | Local test yard and rules | CP01 | BUILD | 3/5/8 | M | [8.18](18-construction-physics-and-control-slice.md) |
| CP03 | WP-BUILD-CHARACTER | 11 / IT10 | Game Character / Interaction | Operator locomotion and semantic interaction | CP02 | BUILD | 5/8/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP04 | WP-BUILD-PLACEMENT | 11 / IT10 | Game Construction / Definitions | Placement resolver and scoped preview | CP01,CP02 | BUILD | 5/8/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP05 | WP-BUILD-ATOMIC-EDIT | 11 / IT10 | Game Construction / World / Resources | Atomic semantic place/edit/remove/install | CP03,CP04 | BUILD | 8/13/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP06 | WP-BUILD-COMPOUND | 11 / IT10 | Game Structure / Physics | Rigid multigraph and compound integration | CP05 | STRUCT | 8/13/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP07 | WP-BUILD-ARTICULATION | 11 / IT10 | Game Construction / Machines | Articulated constraints and passive wheel assembly | CP06 | BUILD | 8/13/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP08 | WP-BUILD-SEAT | 11 / IT10 | Game Character / Participants / Machines | Seat and bounded control binding | CP03,CP07 | INPUT | 5/8/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP09 | WP-BUILD-EFFORT-SEAM | 11 / IT10 | Game Machines / Energy interface | Mechanical capability and demand/effort seam | CP07,CP08 | BUILD | 5/8/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP10 | WP-BUILD-WORKSPACE | 11 / IT10 | App / Match / Presentation | Build workspace, selection and connection UI | CP04,CP05,CP07 | APP | 5/8/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP11 | WP-BUILD-LOCAL-FIXTURE | 11 / IT10 | Game / Client / Verification | Assembled local machine fixture | CP08,CP09,CP10 | PROTMECH | 5/8/21 | H | [8.18](18-construction-physics-and-control-slice.md) |
| CP12 | WP-BUILD-HANDOFF | 11 / IT10 | Verification / Architecture | Construction/control integration dossier | CP11 | DOSSIER | 2/3/5 | M | [8.18](18-construction-physics-and-control-slice.md) |
| ED01 | WP-EFFECT-PROFILE | 11 / IT11 | Architecture / Game owners | Freeze exact M05 enabled leaves and fixture | — | EFFECT | 2/3/5 | M | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED02 | WP-EFFECT-ENERGY-GRAPH | 11 / IT11 | Energy / Definitions | Electrical ports, directed links, stores and sources | ED01 | EFFECT | 5/8/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED03 | WP-EFFECT-ALLOCATION | 11 / IT11 | Energy | Bounded routing, demand and reservation | ED02 | EFFECT | 8/13/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED04 | WP-EFFECT-SETTLEMENT | 11 / IT11 | Energy / Machines / Physics | Actual work, settlement and protection | ED03 | EFFECT | 8/13/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED05 | WP-EFFECT-SIGNALS | 11 / IT11 | Signals / Automation | Typed links, committed samples and controller state | ED01 | EFFECT | 5/8/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED06 | WP-EFFECT-POWERED-CONTROL | 11 / IT11 | Automation / Machines / Participants | Powered control and arbitration | ED04,ED05 | EFFECT | 5/8/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED07 | WP-EFFECT-FIELD | 11 / IT11 | Anomalies / Environment / Physics | Environmental gravity field fixture | ED01 | EFFECT | 5/8/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED08 | WP-EFFECT-COMBAT | 11 / IT11 | Combat / Interaction / Modes | Minimum legal character and machine effect | ED04,ED06 | EFFECT | 5/8/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED09 | WP-EFFECT-DAMAGE-LOAD | 11 / IT11 | Damage / Structure | Condition and load evidence | ED07,ED08 | EFFECT | 8/13/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED10 | WP-EFFECT-DESTRUCTION | 11 / IT11 | Construction / Damage / World | P8 bounded destruction and repair integration | ED09 | EFFECT | 8/13/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED11 | WP-EFFECT-LOCAL-MACHINE | 11 / IT11 | Game / Match / App / Presentation | Integrated local playable machine | ED06,ED10 | PROTMECH | 8/13/21 | H | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED12 | WP-EFFECT-HANDOFF | 11 / IT11 | Verification / Architecture | Q12/M05 qualification and handoff | ED11 | DOSSIER | 2/3/5 | M | [8.19](19-energy-signals-combat-and-destruction.md) |
| SV01 | WP-SHARED-PROFILE | 11 / IT12 | Architecture / Match | Freeze exact enabled thin profile and Q12/Q06/Q09 evidence | — | MATCH | 2/3/5 | M | [8.20](20-early-shared-vertical-slice.md) |
| SV02 | WP-SHARED-PROTOCOL | 11 / IT12 | Match Protocol | Actual closed registry subset, strict codec/routing and bounded queues | SV01 | MATCH | 5/8/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV03 | WP-SHARED-LOCAL-TRANSPORT | 11 / IT12 | Core Transport | Actual scheduled Local pair, owned bytes and settlement/fault contract | SV02 | TRANS | 3/5/13 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV04 | WP-SHARED-ADMISSION-START | 11 / IT12 | Match Session / Authority | Restricted admission, lobby/start transaction and inactive Full candidate in controlled Local harness | SV03 | MATCH | 5/8/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV05 | WP-SHARED-INITIAL-STATE | 11 / IT12 | Match Sync / Player | Two independent Limited factories, scoped initial state and both startup barriers | SV04 | SYNC | 5/8/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV06 | WP-SHARED-AUTHORITY | 11 / IT12 | Match Authority / Player | Actual command/held/result ledger and single runner, causal scheduling | SV05 | MATCH | 8/13/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV07 | WP-SHARED-FULL-SYNC | 11 / IT12 | Match Sync / Presentation | Full-first ordinary publish/apply, events, scope and bounded resync | SV06 | SYNC | 8/13/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV08 | WP-SHARED-LOCAL-RECOVERY | 11 / IT12 | Match / Game / Verification | Interruption, actual safe neutral proof or end, Local recovery and cleanup | SV07 | MATCH | 8/13/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV09 | WP-SHARED-LOCAL-QUALIFICATION | 11 / IT12 | Verification | Actual two-player Local fixture and Q13 dossier | SV08 | TEST | 5/8/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV10 | WP-SHARED-REMOTE-INTEGRATION | 11 / IT13 | Core Transport / Session / App | Approved Q07/Q08 actual remote profile and invitation/admission wiring | SV09 | MATCH | 5/8/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV11 | WP-SHARED-PHYSICAL-QUALIFICATION | 11 / IT13 | Match / Verification | Same gameplay on two physical computers; same-route and verified replacement recovery or safe end | SV10 | BENCH | 8/13/21 | H | [8.20](20-early-shared-vertical-slice.md) |
| SV12 | WP-SHARED-HANDOFF | 11 / IT13 | Architecture / Performance | M06 dossier, preliminary measurements and Q15/Q16 handoff | SV11 | DOSSIER | 3/5/8 | M | [8.20](20-early-shared-vertical-slice.md) |
| SB01 | WP-SOLO-LEAF-MANIFEST | 11 / IT15 | Architecture / all domain owners | Complete required leaf inventory and accepted Q14/Q10 evidence | — | LEAF | 5/8/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB02 | WP-SOLO-MODE | 11 / IT15 | Game Modes / Environment / Match | Complete Solo Sandbox lifecycle/rules | SB01 | MODE | 3/5/13 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB03 | WP-SOLO-BLUEPRINT-CONTRACT | 11 / IT15 | Game Blueprint / Definitions | Portable flat description and pure compatibility | SB01 | BLUE | 5/8/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB04 | WP-SOLO-CAPTURE-PREVIEW | 11 / IT15 | Game Blueprint / Projection | Scoped capture, draft validation and preview | SB03 | BLUE | 5/8/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB05 | WP-SOLO-RECREATE | 11 / IT15 | Game Construction / Resources / Blueprint | Atomic recreation via ordinary FIFO | SB02,SB04 | BLUE | 8/13/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB06 | WP-SOLO-FILE-CODEC | 11 / IT15 | Core File / App Domain | Bounded portable file codec | SB03 | STORE | 5/8/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB07 | WP-SOLO-LIBRARY-DB | 11 / IT15 | Core Storage / App Stores | IndexedDB library and revision transactions | SB06 | STORE | 5/8/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB08 | WP-SOLO-LIBRARY-UI | 11 / IT15 | App Features / Match / Presentation | Library/editor/import/export/recreate workflows | SB04,SB05,SB07 | STORE | 5/8/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB09 | WP-SOLO-HISTORY | 11 / IT15 | Game State / History | Complete trusted continuation and retention | SB02,SB05 | GAME | 8/13/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB10 | WP-SOLO-MAINTENANCE | 11 / IT15 | Match / App / Verification | Controlled Solo maintenance and complete scenario | SB08,SB09 | MATCH | 5/8/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB11 | WP-SOLO-SHARED-READINESS | 11 / IT15 | Domain / Match Protocol | Complete contract parity and shared Blueprint readiness | SB05,SB06,SB09 | LEAF | 5/8/21 | H | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB12 | WP-SOLO-HANDOFF | 11 / IT15 | Architecture / Verification | Q16/M07 qualification dossier | SB10,SB11 | DOSSIER | 3/5/8 | M | [8.21](21-singleplayer-and-blueprint-completion.md) |
| MA01 | WP-ARENA-PROFILE | 11 / IT16 | Architecture / all owners | Freeze complete Q16/Q15 compatible profiles | — | LEAF | 2/3/5 | M | [8.22](22-multiplayer-and-arena-completion.md) |
| MA02 | WP-ARENA-PHASES | 11 / IT16 | Game Modes / Participants / Environment | Arena config, spawn and phase state | MA01 | MODE | 5/8/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA03 | WP-ARENA-BUDGET | 11 / IT16 | Modes / Resources / Construction | Competitive budget and permission policy | MA02 | MODE | 3/5/13 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA04 | WP-ARENA-OBJECTIVES | 11 / IT16 | Combat / Damage / Modes | Actual terminal objective and mode outcomes | MA02,MA03 | MODE | 5/8/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA05 | WP-ARENA-LOBBY | 11 / IT16 | Match Session / Core Transport / App | Complete create/join/admission/lobby lifecycle | MA01 | MATCH | 8/13/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA06 | WP-ARENA-SHARED-SANDBOX | 11 / IT16 | Match Authority / Player / Game | Complete shared Sandbox and command integration | MA03,MA05 | MATCH | 8/13/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA07 | WP-ARENA-STATE-RESULT | 11 / IT16 | Match Sync / Presentation | Complete phase, resource, scoped result/state/event integration | MA04,MA06 | SYNC | 8/13/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA08 | WP-ARENA-RECOVERY-END | 11 / IT16 | Match Session / Authority / Player | Recovery, interruption and terminal lifecycle | MA07 | MATCH | 8/13/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA09 | WP-ARENA-APP-WORKFLOWS | 11 / IT16 | App / UI / Match | Ordinary complete shared user workflows | MA05,MA07,MA08 | APP | 5/8/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA10 | WP-ARENA-SECURITY | 11 / IT16 | Verification / Security | Local and browser adversarial matrix | MA09 | TEST | 5/8/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA11 | WP-ARENA-PHYSICAL-W2 | 11 / IT16 | Verification / Performance / Transport | Physical two-device acceptance and W1/W2 requalification | MA10 | BENCH | 8/13/21 | H | [8.22](22-multiplayer-and-arena-completion.md) |
| MA12 | WP-ARENA-HANDOFF | 11 / IT16 | Architecture / Game / App | Q17 M08 dossier and M09 handoff | MA11 | DOSSIER | 3/5/8 | M | [8.22](22-multiplayer-and-arena-completion.md) |
| MP01 | WP-CONTENT-MANIFEST | 11 / IT17 | Architecture / all owners | Actual Q17 baseline, complete scope and content manifest | — | CONTENT | 3/5/8 | M | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP02 | WP-CONTENT-CATALOG | 11 / IT17 | Game Definitions / Construction / Machines | 24 candidate positions mapped to qualified semantic definitions or relations | MP01 | CONTENT | 8/13/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP03 | WP-CONTENT-RP01 | 11 / IT17 | Environment / Modes / Physics | One RP-01 authored world, valid geometry/spawn/phase/field and balance fixtures | MP01,MP02 | CONTENT | 8/13/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP04 | WP-CONTENT-ESSENTIAL-ASSETS | 11 / IT17 | Assets / Art / Media | Reusable model/material/marking manifest and essential readable assets | MP02,MP03 | ASSET | 8/13/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP05 | WP-CONTENT-GAMEPLAY | 11 / IT17 | Game / Match / Verification | Actual all22 integrated mechanics, three mode scenarios and complete contract evidence | MP02,MP03 | PROTMECH | 8/13/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP06 | WP-CONTENT-UI | 11 / IT17 | App Features / Match / Presentation | All required UI workflows, correct pending/committed/unknown states and contextual input | MP04,MP05 | APP | 8/13/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP07 | WP-CONTENT-MVP-REVIEW | 11 / IT17 | Verification / Architecture | M09 integrated candidate and per-feature acceptance ledger | MP06 | DOSSIER | 3/5/8 | M | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP08 | WP-CONTENT-ART | 11 / IT18 | Art / Presentation / Renderer | Final required art, animation, VFX and quality profiles | MP07 | ASSET | 8/13/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP09 | WP-CONTENT-AUDIO | 11 / IT18 | Audio / Media / Presentation | Bounded required audio cues, activation, voice/lease lifecycle | MP07 | MEDIA | 5/8/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP10 | WP-CONTENT-ACCESSIBILITY | 11 / IT18 | App / Design System / Accessibility | Settings, localization, keyboard, contrast, comfort and readable diagnostics | MP07 | POLISH | 5/8/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP11 | WP-CONTENT-FINAL-PERFORMANCE | 11 / IT18 | Performance / all owners | Final-content W1/W2, delivery, usability and lifecycle requalification | MP08,MP09,MP10 | BENCH | 8/13/21 | H | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP12 | WP-CONTENT-HANDOFF | 11 / IT18 | Verification / Architecture | Q18 integrated artifact dossier and Q19 audit handoff | MP11 | DOSSIER | 3/5/8 | M | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| TR10-LAB | WP-TRANSPORT-LAB-LIFECYCLE | 11 / IT05 | Core Transport / Verification | Controlled actual lifecycle/custody and close proof, before external routes | — | BENCH | 3/5/13 | H | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| QA01 | WP-AUDIT-BASELINE | 12 / IT19 | Architecture / Verification | Freeze actual candidate and evidence inventory | Q18 | DOSSIER | 3/5/8 | M | [8.27](27-testing-audit-and-acceptance-plan.md) |
| QA02 | WP-AUDIT-DEPENDENCIES | 12 / IT19 | Architecture / Foundation | Actual source/type/declaration/runtime boundaries | QA01 | CHECK | 5/8/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| QA03 | WP-AUDIT-SEMANTIC-INTEGRITY | 12 / IT19 | Game / Engine | Audit phase/identity/atomicity/native/energy/continuation | QA01 | GAME/PHYS | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| QA04 | WP-AUDIT-CLIENT-NETWORK | 12 / IT19 | Core / Match / App / Presentation | Audit protocol/scope/input/browser/storage/security | QA01 | MATCH/CLIENT/STORE | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| QA05 | WP-AUDIT-TEST-QUALITY | 12 / IT19 | Verification / owners | Audit test integrity, trace, fixtures and coverage | QA01 | TEST | 5/8/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| QA06 | WP-AUDIT-FINDINGS | 12 / IT19 | Owners / Architecture | Versioned findings and authorized corrective WPs | QA02,QA03,QA04,QA05 | DOSSIER | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| QA07 | WP-AUDIT-EXIT | 12 / IT19 | Architecture / Verification | M11 audit dossier and current candidate | QA06 | DOSSIER | 3/5/8 | M | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA01 | WP-TEST-TRACE-MANIFEST | 13 / IT20 | Verification / owners | Individual risk/assertion and fixture register | QA07 | DOSSIER | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA02 | WP-TEST-STATIC-UNIT | 13 / IT20 | Foundation / Engine / Game | Actual static, unit/property and headless tests | TA01 | TEST/CHECK | 5/8/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA03 | WP-TEST-GAMEPLAY | 13 / IT20 | Game / Engine / Verification | Actual mechanics and complete Solo | TA01 | TEST | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA04 | WP-TEST-BROWSER | 13 / IT20 | App / Core / Presentation | Production dist browser/UI/storage/media/accessibility | TA01 | TEST | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA05 | WP-TEST-LOCAL-PROTOCOL | 13 / IT20 | Match / Core / Game | Registry, actual Local and deterministic faults | TA01 | TEST | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA06 | WP-TEST-PHYSICAL-ROUTES | 13 / IT20 | Transport / Match / Verification | Actual approved SDK and two-device shared modes | TA05 | BENCH | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA07 | WP-TEST-PERFORMANCE | 13 / IT20 | Performance / owners | Final W1/W2, fairness, bytes, custody and soak | TA03,TA04,TA06 | BENCH | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA08 | WP-TEST-SECURITY | 13 / IT20 | Security / owners | Adversarial and ownership/fault regression | TA02,TA04,TA05 | TEST | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA09 | WP-TEST-RISK-DISPOSITION | 13 / IT20 | Verification / owners | Individual risk ledger and targeted retest | TA02,TA03,TA04,TA06,TA07,TA08 | DOSSIER | 8/13/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| TA10 | WP-TEST-ACCEPTANCE | 13 / IT20 | Verification / Product / Architecture | M12/Q19 dossier and exact artifact for CI | TA09 | DOSSIER | 5/8/21 | H | [8.27](27-testing-audit-and-acceptance-plan.md) |
| CI01 | WP-CI-BASELINE | 14 / IT21 | Foundation / Verification | Freeze audited artifact and CI contract | Q19 | DOSSIER | 3/5/8 | M | [8.28](28-ci-release-and-final-documentation-plan.md) |
| CI02 | WP-CI-TRUST-BOUNDARY | 14 / IT21 | CI / Security | Reviewed check workflow and action/permission manifest | CI01 | CI | 5/8/21 | H | [8.28](28-ci-release-and-final-documentation-plan.md) |
| CI03 | WP-CI-CHECK-MATRIX | 14 / IT21 | Verification / Foundation | Actual CI checks and supported build matrix | CI02 | CI/CHECK | 5/8/21 | H | [8.28](28-ci-release-and-final-documentation-plan.md) |
| CI04 | WP-CI-ARTIFACT-CUSTODY | 14 / IT21 | CI / Release / Verification | Immutable candidate artifact and provenance | CI03 | CI/DOSSIER | 8/13/21 | H | [8.28](28-ci-release-and-final-documentation-plan.md) |
| CI05 | WP-CI-RELEASE-REHEARSAL | 14 / IT21 | CI / Security / Release | Reviewed manual deployment workflow and M13 exit | CI04 | CI | 5/8/21 | H | [8.28](28-ci-release-and-final-documentation-plan.md) |
| RL01 | WP-RELEASE-PREFLIGHT | 15 / IT22 | Release / Network / Legal review | Current hosting, provider and provenance dossier | CI05 | RELEASE | 5/8/21 | H | [8.28](28-ci-release-and-final-documentation-plan.md) |
| RL02 | WP-RELEASE-AUTHORIZATION | 15 / IT22 | Release / authorized owner | Explicit artifact-bound publication decision | RL01 | RELEASE | 2/3/5 | M | [8.28](28-ci-release-and-final-documentation-plan.md) |
| RL03 | WP-RELEASE-PUBLISH | 15 / IT22 | Release / CI | Publish authorized exact immutable artifact | RL02 | RELEASE | 3/5/13 | H | [8.28](28-ci-release-and-final-documentation-plan.md) |
| RL04 | WP-RELEASE-LIVE-SMOKE | 15 / IT22 | Verification / Network / Release | Actual deployed artifact, browser and approved shared smoke | RL03 | RELEASE/BENCH | 5/8/21 | H | [8.28](28-ci-release-and-final-documentation-plan.md) |
| RL05 | WP-RELEASE-DISPOSITION | 15 / IT22 | Release / Architecture / Verification | M14/Q20 release dossier and incident/rollback readiness | RL04 | DOSSIER | 3/5/13 | H | [8.28](28-ci-release-and-final-documentation-plan.md) |
| FD01 | WP-FINAL-USER-GUIDE | 16 / IT23 | Product / App / Verification | Current user/setup/support guide | Q20 | DOC | 3/5/8 | M | [8.28](28-ci-release-and-final-documentation-plan.md) |
| FD02 | WP-FINAL-MAINTAINER-GUIDE | 16 / IT23 | Architecture / owners | Current maintainer/extension/operations documentation | Q20 | DOC | 5/8/13 | M | [8.28](28-ci-release-and-final-documentation-plan.md) |
| FD03 | WP-FINAL-PROJECT-HANDOFF | 16 / IT23 | Architecture / Verification / Release | M15 final report and handoff | FD01,FD02 | DOC | 3/5/8 | M | [8.28](28-ci-release-and-final-documentation-plan.md) |

## 5. Q/G barriers and hard dependency graph

Exact20 original Q checkpoints and32 Q→Q pairs. Original cross edges from8.24, plus 8.27/28 hard pairs through actual Q19/20 and FD03. Scope-specific evidence required, not aggregate DONE. Direct predecessor edge label requiresArtifact is not a waiver of source-required evidence; Q producer and Q→Q edges requiresEvidence. All actual Q NOT_RUN or BLOCKED by applicable source predicates; no Q PASS. Q02 source small fixture, Q05 thin exact schema, Q06 actual neutral/safe end vs successful recovery, Q07 lab and Q08 approved external separate, Q09 actual Limited apply not full performance, Q10/11 actual independence, Q12 local, Q13 Local, Q14 physical, Q15 W1/W2, Q16 complete leaves/Solo, Q17 complete shared, Q18 final content, Q19 audit, Q20 release. No global M02 barrier.

| Q | Source outcome | Canonical Q predecessors | Required actual producer aliases | Scoped evidence |
| --- | --- | --- | --- | --- |
| Q01 | Toolchain/headless contract | — | F09 | Locked actual build, declaration closure, two independent headless instances; negative import tests |
| Q02 | Native physics small fixture | Q01 | PH04 | Native bodies/constraints, finite state and declared mass/inertia tolerances |
| Q03 | Structural graph / merge-split | Q02 | PH12 | Alternate path and final-edge split, no partial P11 publication; native continuity |
| Q04 | Gameplay prototype | Q03 | GP09 | Build/test/use/break/improve through minimum control, actual playable observations |
| Q05 | Exact semantic schema subset | Q01 | DC07 | Concrete supported kinds, strict owner predicates and bounded fixtures; unsupported default deny |
| Q06 | Safe input transition | Q05 | DC11 | Actual neutral/revoked proof or nonadvancing end; pending FIFO and P11 fault tests |
| Q07 | Transport adapter conformance | Q01 | TR06,TR10-LAB | Pinned public API: ordered exact inline, identity, backpressure, HOL and actual release; controlled local evidence first |
| Q08 | Infrastructure approval and route qualification | Q07 | TR11 | Approved profile before external calls; physical device route, no mandatory paid/account service |
| Q09 | Scoped state codec and atomic apply | Q03,Q05 | SS05 | Full projection (not checkpoint), strict candidate validation and actual Limited apply |
| Q10 | Headless game foundation | Q03,Q05,Q06,Q09 | HF12 | Actual P11 ownership, independent instances, committed commands and controlled history |
| Q11 | Client and presentation foundation | Q10 | CF12 | Browser lifecycle, action contexts, no visual canonical writer, cleanup |
| Q12 | Local playable machine | Q04,Q11 | ED12 | Build, drive, break, integrated minimum energy/signal/destruction; exact feature boundaries |
| Q13 | Shared Local thin slice | Q12,Q06,Q09 | SV09 | Two Player Matches, one Authority, common protocol via Local Transport; safe failure |
| Q14 | Shared Remote thin slice | Q13,Q07,Q08 | SV12 | Same scoped gameplay on two physical computers, actual delivery, recovery/end |
| Q15 | W1/W2 full-first qualification | Q09,Q12,Q14 | SS12 | Authored W1/W2 CPU/heap/native/size/cadence/HOL with real network; W3 exploratory |
| Q16 | Complete domain contracts / Solo + Blueprint | Q14,Q10 | SB12 | All applicable command/state/config/Blueprint leaves; atomic import/restore; transport-free Solo |
| Q17 | Complete shared modes and Arena | Q16,Q15 | MA12 | All shared scenarios, terminal rules and safe reconnect/end, physical devices |
| Q18 | MVP content and integration | Q17 | MP12 | All22 MVP items, all14 AC planned/observed as applicable; W2 on final content |
| Q19 | Actual audit and risk evidence | Q18 | TA10 | Per-risk exact assertions, 100 lifecycle cycles / 30min soak, scope/security, actual tests |
| Q20 | CI / release qualification | Q19 | RL05 | Same candidate artifact, CI and audit proof, approved publication; separate final docs M15 |

| Gate | Name | Current status | Planned producer checkpoints | Consumer boundary | Actual requirement / failure disposition |
| --- | --- | --- | --- | --- | --- |
| G1 | Actual transport | BLOCKED | Q07 | Q14/Q17 | Pinned adapter inline ordering, source identity, size, custody, HOL and real delivery evidence; Adapter rework or reviewed alternative; independent physics continues |
| G2 | Infrastructure | BLOCKED | Q08 | Q14/Q17 | Approved endpoints, terms/privacy/limits, no mandatory account/paid service; physical route proof; No unapproved provider or automatic TURN; hold remote |
| G3 | Domain schemas | BLOCKED | Q05/Q09/Q16 | Q10/Q13/Q17 | Owner-approved concrete command, held, result, projection, delta if enabled, event, config, Blueprint, reason leaves + strict runtime fixtures; Disable unsupported leaves; block dependent feature, no scope removal |
| G4 | Safe recovery | BLOCKED | Q06 | Q13/Q14/Q17 | Actual neutral/revoked proof or explicit nonadvancing end; exact pending FIFO, P11, fault and fresh input; End safely if proof unavailable, never hidden tick |
| G5 | W2 feasibility | NOT_RUN | Q02/Q03/Q15 | Q17/Q18 | Separate small/structure/W1/W2/Full/conditional Delta evidence; real budgets; W3 exploratory; Optimize or review design; no unauthorized truncation or cap |
| G6 | Source independence | NOT_RUN | Q01/Q10/Q11 | Q13/Q16 | Actual imports, declarations, SFC, dynamic closure, headless independent games and transport-free Solo; Fix boundaries before integrating dependent layers |
| G7 | Shared vertical slice | NOT_RUN | Q13/Q14/Q17 | Q16/Q18 | Separate Local and physical Remote evidence; one Authority, actual P11, scoped state, Sandbox/Arena acceptance; Hold shared milestone; Local cannot substitute for Remote |
| G8 | Cleanup/security | NOT_RUN | Q07/Q11/Q17/Q19 | Q20 | Strict parse/fuzz, identity/scope, browser lifecycle,100 cycles and30min soak, actual resource quarantine/release; Quarantine unresolved custody and deny unsafe path; rework |
| G9 | Risk evidence | BLOCKED | Q19 | Q20 | All applicable row-level scenario/assertion/oracle/current evidence or explicitly authorized residual disposition; Unmapped/missing evidence stays open; no inferred pass |
| G10 | Release | NOT_RUN | Q20 | M14 | Stage12/13/14 audit/test/CI on same release artifact plus explicit release permission; No publication; preserve candidate and findings |

All hard edges reconstruct from §4 predecessors, Q source and producer table above and cross table below. Preserve original307 stored unconditional +30 from8.27 +15 from8.28 = 352 unconditional direct pairs (including recurring template),2 conditional. No dedup by transitive reduction. All exact endpoints resolve.

| From | To | Type |
| --- | --- | --- |
| Q01 | PH01 | requiresEvidence |
| Q01 | DC01 | requiresEvidence |
| Q01 | TR01 | requiresEvidence |
| F08 | TR07 | requiresArtifact |
| Q02 | PH06 | requiresEvidence |
| Q03 | GP01 | requiresEvidence |
| Q05 | DC09 | requiresEvidence |
| TR06 | TR10-LAB | requiresArtifact |
| TR10-LAB | TR10 | requiresEvidence |
| Q07 | TR09 | requiresEvidence |
| Q03 | SS01 | requiresEvidence |
| Q05 | SS01 | requiresEvidence |
| Q04 | HF01 | requiresEvidence |
| Q03 | HF01 | requiresEvidence |
| Q05 | HF01 | requiresEvidence |
| Q06 | HF01 | requiresEvidence |
| Q09 | HF01 | requiresEvidence |
| DC12 | HF01 | requiresArtifact |
| Q10 | CF01 | requiresEvidence |
| Q06 | CF01 | requiresEvidence |
| Q04 | CP01 | requiresEvidence |
| Q11 | CP01 | requiresEvidence |
| CP12 | ED01 | requiresEvidence |
| Q12 | SV01 | requiresEvidence |
| Q06 | SV01 | requiresEvidence |
| Q09 | SV01 | requiresEvidence |
| Q07 | SV10 | requiresEvidence |
| Q08 | SV10 | requiresEvidence |
| Q12 | SS10 | requiresEvidence |
| Q14 | SS10 | requiresEvidence |
| Q14 | SB01 | requiresEvidence |
| Q10 | SB01 | requiresEvidence |
| DC06 | SB01 | requiresArtifact |
| Q16 | MA01 | requiresEvidence |
| Q15 | MA01 | requiresEvidence |
| Q17 | MP01 | requiresEvidence |
| SS07 | SS10 | conditional (Delta enabled) |
| SS07 | SS12 | conditional (Delta enabled) |

SS07 removed with incident edges in Full-only; Delta enabled only qualified explicit profile. F10 excluded from finite graphs as template, actual instantiated scope revalidation mandatory before dependent exit. Unresolved conditional predicate blocks applicable profile, not silently choose false. Actual external approval, native API/work/load, strict leaf capability, physical devices, human testers, hosting/permissions/legal, artifact custody separately required and unknown. Graph completeness is for declared package constraints, not proof actual file dependencies or all eventual corrective work.

## 6. Complete DAG verification and weighted chains

Reconstruct both graphs from exact rows; unique endpoints, no self/duplicate edge, wave topological sort, each active node ancestor of FD03, iteration ordering check. Existing 8.24/26 Q18 chain unit102/base808 reproduced before adding later work. Q nodes zero effort, finite WPs exact RP, no actual time or resource-constrained schedule. Q20 release and FD03 final documentation separate targets.

| Metric | Full-only | Delta enabled |
| --- | ---: | ---: |
| Active finite WP | 191 | 192 |
| Q nodes | 20 | 20 |
| Total active nodes | 211 | 212 |
| Active direct hard edges | 348 | 353 |
| Topological levels | 137 | 137 |
| Cycles / missing / duplicate / self edges | 0 | 0 |
| Active nodes without path to FD03 | 0 | 0 |
| Reversed iteration edges | 0 | 0 |
| Unit longest WP count to FD03 | 124 | 124 |
| Root | F01 | F01 |
| Sink | FD03 | FD03 |

| Scenario | Full total RP | Delta total RP | Full weighted Q20 | Delta weighted Q20 | Full weighted FD03 | Delta weighted FD03 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Low | 942 | 950 | 611 | 611 | 619 | 619 |
| Base | 1522 | 1535 | 988 | 988 | 1001 | 1001 |
| High | 3183 | 3204 | 1980 | 1980 | 2001 | 2001 |

Weighted d(v)=w(v)+max d(pred) or root weight, exact graph, lexicographic alias tie-break. One maximum path per scenario, not unique critical chain or duration. External wait and actual capacity not modeled. Q19/Q20 old zero-weight placeholders now real producers; no double counting evidence work in Q. F10 separate.

### Full low — 619 RP to FD03

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB09 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18 → QA01 → QA03 → QA06 → QA07 → TA01 → TA05 → TA06 → TA07 → TA09 → TA10 → Q19 → CI01 → CI02 → CI03 → CI04 → CI05 → RL01 → RL02 → RL03 → RL04 → RL05 → Q20 → FD02 → FD03
```

### Full base — 1001 RP to FD03

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB09 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18 → QA01 → QA03 → QA06 → QA07 → TA01 → TA05 → TA06 → TA07 → TA09 → TA10 → Q19 → CI01 → CI02 → CI03 → CI04 → CI05 → RL01 → RL02 → RL03 → RL04 → RL05 → Q20 → FD02 → FD03
```

### Full high — 2001 RP to FD03

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB08 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA04 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18 → QA01 → QA02 → QA06 → QA07 → TA01 → TA05 → TA06 → TA07 → TA09 → TA10 → Q19 → CI01 → CI02 → CI03 → CI04 → CI05 → RL01 → RL02 → RL03 → RL04 → RL05 → Q20 → FD02 → FD03
```

### Delta low — 619 RP to FD03

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB09 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18 → QA01 → QA03 → QA06 → QA07 → TA01 → TA05 → TA06 → TA07 → TA09 → TA10 → Q19 → CI01 → CI02 → CI03 → CI04 → CI05 → RL01 → RL02 → RL03 → RL04 → RL05 → Q20 → FD02 → FD03
```

### Delta base — 1001 RP to FD03

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB09 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18 → QA01 → QA03 → QA06 → QA07 → TA01 → TA05 → TA06 → TA07 → TA09 → TA10 → Q19 → CI01 → CI02 → CI03 → CI04 → CI05 → RL01 → RL02 → RL03 → RL04 → RL05 → Q20 → FD02 → FD03
```

### Delta high — 2001 RP to FD03

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB08 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA04 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18 → QA01 → QA02 → QA06 → QA07 → TA01 → TA05 → TA06 → TA07 → TA09 → TA10 → Q19 → CI01 → CI02 → CI03 → CI04 → CI05 → RL01 → RL02 → RL03 → RL04 → RL05 → Q20 → FD02 → FD03
```

| Boundary | Full base longest prefix RP | Delta base longest prefix RP |
| --- | ---: | ---: |
| Q01 | 49 | 49 |
| Q02 | 77 | 77 |
| Q03 | 114 | 114 |
| Q04 | 155 | 155 |
| Q05 | 86 | 86 |
| Q06 | 120 | 120 |
| Q07 | 96 | 96 |
| Q08 | 115 | 115 |
| Q09 | 149 | 149 |
| Q10 | 224 | 224 |
| Q11 | 281 | 281 |
| Q12 | 458 | 458 |
| Q13 | 537 | 537 |
| Q14 | 563 | 563 |
| Q15 | 594 | 594 |
| Q16 | 626 | 626 |
| Q17 | 715 | 715 |
| Q18 | 808 | 808 |
| Q19 | 917 | 917 |
| Q20 | 988 | 988 |
| QA07 | 844 | 844 |
| CI05 | 959 | 959 |
| FD03 | 1001 | 1001 |

One valid complete topological order (not a serial mandate):

### Full-only
```text
F01 → F02 → F03 → F04 → F05 → F06 → F07 → F08 → F09 → TR07 → Q01 → DC01 → PH01 → TR01 → DC02 → DC03 → PH02 → TR02 → TR08 → DC04 → PH03 → PH05 → TR03 → DC05 → DC08 → PH04 → PH08 → TR04 → DC06 → DC07 → Q02 → TR05 → PH06 → Q05 → TR06 → DC09 → PH07 → TR10-LAB → DC10 → PH09 → PH10 → Q07 → DC11 → PH11 → TR09 → DC12 → PH12 → Q06 → TR10 → Q03 → TR11 → GP01 → Q08 → SS01 → GP02 → GP03 → SS02 → GP04 → SS03 → GP05 → SS04 → GP06 → SS05 → SS06 → GP07 → Q09 → SS08 → GP08 → SS09 → GP09 → Q04 → HF01 → HF02 → HF03 → HF05 → HF04 → HF06 → HF07 → HF08 → HF09 → HF10 → HF11 → HF12 → Q10 → CF01 → CF02 → CF03 → CF04 → CF08 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP04 → CP05 → CP06 → CP07 → CP08 → CP10 → CP09 → CP11 → CP12 → ED01 → ED02 → ED05 → ED07 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → Q13 → SV10 → SV11 → SV12 → Q14 → SB01 → SS10 → SB02 → SB03 → SS11 → SB04 → SB06 → SS12 → Q15 → SB05 → SB07 → SB08 → SB09 → SB10 → SB11 → SB12 → Q16 → MA01 → MA02 → MA05 → MA03 → MA04 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP05 → MP06 → MP07 → MP08 → MP09 → MP10 → MP11 → MP12 → Q18 → QA01 → QA02 → QA03 → QA04 → QA05 → QA06 → QA07 → TA01 → TA02 → TA03 → TA04 → TA05 → TA06 → TA08 → TA07 → TA09 → TA10 → Q19 → CI01 → CI02 → CI03 → CI04 → CI05 → RL01 → RL02 → RL03 → RL04 → RL05 → Q20 → FD01 → FD02 → FD03
```

### Delta enabled
```text
F01 → F02 → F03 → F04 → F05 → F06 → F07 → F08 → F09 → TR07 → Q01 → DC01 → PH01 → TR01 → DC02 → DC03 → PH02 → TR02 → TR08 → DC04 → PH03 → PH05 → TR03 → DC05 → DC08 → PH04 → PH08 → TR04 → DC06 → DC07 → Q02 → TR05 → PH06 → Q05 → TR06 → DC09 → PH07 → TR10-LAB → DC10 → PH09 → PH10 → Q07 → DC11 → PH11 → TR09 → DC12 → PH12 → Q06 → TR10 → Q03 → TR11 → GP01 → Q08 → SS01 → GP02 → GP03 → SS02 → GP04 → SS03 → GP05 → SS04 → GP06 → SS05 → SS06 → GP07 → Q09 → SS07 → SS08 → GP08 → SS09 → GP09 → Q04 → HF01 → HF02 → HF03 → HF05 → HF04 → HF06 → HF07 → HF08 → HF09 → HF10 → HF11 → HF12 → Q10 → CF01 → CF02 → CF03 → CF04 → CF08 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP04 → CP05 → CP06 → CP07 → CP08 → CP10 → CP09 → CP11 → CP12 → ED01 → ED02 → ED05 → ED07 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → Q13 → SV10 → SV11 → SV12 → Q14 → SB01 → SS10 → SB02 → SB03 → SS11 → SB04 → SB06 → SS12 → Q15 → SB05 → SB07 → SB08 → SB09 → SB10 → SB11 → SB12 → Q16 → MA01 → MA02 → MA05 → MA03 → MA04 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP05 → MP06 → MP07 → MP08 → MP09 → MP10 → MP11 → MP12 → Q18 → QA01 → QA02 → QA03 → QA04 → QA05 → QA06 → QA07 → TA01 → TA02 → TA03 → TA04 → TA05 → TA06 → TA08 → TA07 → TA09 → TA10 → Q19 → CI01 → CI02 → CI03 → CI04 → CI05 → RL01 → RL02 → RL03 → RL04 → RL05 → Q20 → FD01 → FD02 → FD03
```

## 7. Exact scope and acceptance register

Original source rows copied from8.1 without translating/redefining scope or AC relationship. Candidate owner impact tags next section independent. All evidence NOT_RUN/BLOCKED; no acceptance achieved. All22 scope items required even if not individually AC. AC03 transport-free after assets, no cold-cache offline promise. AC02/14 actual publication/profile confirmation Stage15. Three modes Solo Sandbox, Multiplayer Sandbox, Battle Arena1v1; one RP-01,24 candidate functional catalog positions (not24 rigid bodies),15 deferred/5 excluded exact8.1 §§7–8, no scope change. Source 72 reserved protocol messages and exact enabled manifest, Full-first conditional Delta. GDD/ADD/UX and architecture source remain normative per reviewed revisions.

| ID | Original item | Architecture | Owner | Planning step | Feature oracle | AC suffix |
| --- | --- | --- | --- | --- | --- | --- |
| MVP-S01 | Персонаж и управление. | 6.15/29 | Game + Core Input / Match | 8.16/17 | Normal movement and interaction via public commands; no direct ECS mutation | 01/05/06/13 |
| MVP-S02 | Камера от первого и третьего лица. | 6.30 | Presentation / Core Input | 8.17 | Switch first/third person through normal UI; identical gameplay permissions | 01/06/13 |
| MVP-S03 | Свободная строительная камера. | 6.30/16 | Presentation / Match / Game | 8.17/18 | Free build camera selects valid semantic target; Game checks placement | 06/13 |
| MVP-S04 | Размещение и соединение компонентов. | 6.16/17 | Game Construction / Engine | 8.18 | Place and connect from empty assembly; invalid overlap rejected atomically | 05/06 |
| MVP-S05 | Редактирование конструкции. | 6.16/17 | Game Construction | 8.18 | Edit/remove authorized part or relation, coherent graph update | 05/06 |
| MVP-S06 | Жёсткие физические тела. | 6.8/10 | Engine / Game Physics | 8.11/16/18 | Real collision and fixed step; stable fixture with declared tolerances | 06/09 |
| MVP-S07 | Разрушаемые соединения. | 6.17/21 | Game Structure / Damage / Engine | 8.11/19 | Break eligible link; actual topology and physical split when disconnected | 08/09 |
| MVP-S08 | Индивидуальные повреждения. | 6.21 | Game Damage | 8.19 | Damage recorded per component, not universal machine HP | 08 |
| MVP-S09 | Наземный транспорт. | 6.18 | Game Machines / Engine | 8.18/19 | Build and drive ground machine with actual work and control | 06/07 |
| MVP-S10 | Электрическая энергия. | 6.19 | Game Energy | 8.19 | Actual bounded power grant/use; depleted case | 07 |
| MVP-S11 | Управляющие сигналы. | 6.20 | Game Control | 8.19 | Map signals to actual actuator response with causal permission checks | 07 |
| MVP-S12 | Базовые боевые действия. | 6.21 | Game Combat / Damage | 8.19/22 | Legal hit commits damage; prohibited action no effect | 08/12 |
| MVP-S13 | Локальное гравитационное поле. | 6.22 | Game Anomalies / Engine | 8.19/23 | One local gravity field affects eligible body under actual rules | 01/06 |
| MVP-S14 | Один испытательный полигон. | 6.23; ADD review | Game Environment / Presentation / Assets | 8.23 | One authored RP-01 usable in all modes; collision and spawn validity | 01/06/12 |
| MVP-S15 | Sandbox. | 6.23/33 | Game Modes / Match | 8.20/21/22 | Solo and shared Sandbox loop, no mandatory winner | 03/04/05/06 |
| MVP-S16 | Battle Arena. | 6.23/33 | Game Modes / Match | 8.22 | Two players prepare and combat; actual terminal precedence; interruption not result | 04/05/12 |
| MVP-S17 | Одиночная игра без сети. | 6.33/37;7.48 | Match / App | 8.16/21 | Transport factory throws if called; actual Solo succeeds after assets available | 03/13 |
| MVP-S18 | P2P-игра двух игроков. | 7.3/18/48 | Core Transport / Match | 8.14/20/22 | Two physical computers, approved route, real shared action and scoped outcome | 04/05/14 |
| MVP-S19 | Подключение по коду или ссылке. | 7.14–18 | Match Session / App | 8.20/22 | Explicit create/join by code or link, admit one guest, no registration or router secret | 04/14 |
| MVP-S20 | Строительный бюджет. | 6.23 | Game Modes / Resources | 8.19/22 | Actual permitted cost debited once; insufficient budget denied | 06/12 |
| MVP-S21 | Сохранение и импорт Blueprint. | 6.24/32 | Game Blueprint / Core Storage / Match | 8.21 | Save/import/recreate with fresh IDs/current cost; invalid input rejected | 10 |
| MVP-S22 | Контролируемое получение и восстановление состояния. | 6.25–27 | Game State/History / Match | 8.16/21 | Trusted checkpoint continuation, scoped apply separately, failed candidate unchanged | 11/13 |

| ID | Original criterion | Owner | Evidence stage | Oracle | Gate | Status |
| --- | --- | --- | --- | --- | --- | --- |
| MVP-AC01 | Игра запускается в desktop-браузере. | App / Foundation | 9/11/13 | Actual static dist, desktop keyboard/mouse play, supported browser/device recorded | G6 | NOT_RUN |
| MVP-AC02 | Игра опубликована на GitHub Pages. | Release / CI | 14/15 | Authorized HTTPS GitHub Pages publish of audited artifact; base path, assets and smoke evidence | G10 | NOT_RUN |
| MVP-AC03 | Одиночная игра работает без сетевой инициализации или подключения второго участника. Для проверки работы при полностью отключённом интернете необходимо сначала обеспечить доступность приложения и его необходимых ресурсов; механизм офлайн-загрузки не выбран. | Match / Core | 11/13 | Transport factory throwing on call; assets available; full Solo loop no network init | G6 | NOT_RUN |
| MVP-AC04 | Два игрока могут подключиться с разных компьютеров в поддерживаемых сетевых условиях. | Match Session / Core Transport | 11/13 | Two distinct physical computers on approved supported route; actual join/admission/start; failures and unknowns recorded | G1/G2/G7 | BLOCKED |
| MVP-AC05 | Оба игрока могут взаимодействовать с общим игровым миром. | Authority / Game / Player Match | 11/13 | Both users act, actual P11 effects once, authorized projections observed; no leak | G3/G7 | BLOCKED |
| MVP-AC06 | Игрок может построить управляемую машину с нуля. | Game Construction / Physics / Machines | 11/13 | Normal player builds chassis/drive/control/energy from scratch and drives, no prebuilt substitute | G3/G5 | NOT_RUN |
| MVP-AC07 | Машина использует энергию и управляющие сигналы. | Game Energy / Control / Machines | 11/13 | Actual power grant/use and signal causality; depleted and invalid cases | G3 | BLOCKED |
| MVP-AC08 | Компоненты и соединения могут получать повреждения. | Game Damage / Structure | 11/13 | Actual part/link damage with causal evidence; prohibited action no effect | G3 | NOT_RUN |
| MVP-AC09 | Конструкция может физически разделяться. | Game Structure / Engine | 11/13 | Disconnected graph becomes actual physical bodies, continuity within predeclared tolerance | G5 | NOT_RUN |
| MVP-AC10 | Blueprint сохраняется и повторно создаётся. | Game Blueprint / Core Storage / App | 11/13 | Actual IDB/file roundtrip as designed; recreate new IDs/current cost; invalid candidate unchanged | G3/G8 | BLOCKED |
| MVP-AC11 | Game позволяет контролируемо получать и восстанавливать состояние. | Game State/History / Match | 11/13 | Trusted exact-build checkpoint and continuation; separate scoped apply; invalid candidate unchanged; no untrusted native checkpoint | G3/G6 | NOT_RUN |
| MVP-AC12 | Battle Arena корректно определяет завершение матча. | Game Modes / Match | 11/13 | Actual Arena prepare/combat/defeat/draw/deadline per finalized rules; interruption never invents outcome | G3/G4/G7 | BLOCKED |
| MVP-AC13 | Game не зависит от сетевой реализации. | Engine / Game / Architecture audit | 9/11/12/13 | Actual AST/SFC/type/declaration/reexport/dynamic graph and headless runtime; forbidden edges absent | G6 | NOT_RUN |
| MVP-AC14 | Нет обязательной регистрации и платной инфраструктуры. | Foundation / Match / Release | 11/13/15 | Approved no-mandatory-cost profile, actual no-account join, terms/privacy/limits review and supported routes | G2/G10 | BLOCKED |

8 NOT_RUN, 6 BLOCKED,0 PASS. Full acceptance no silent substitution of Local for physical Remote, no Solo-only MVP, no reduced W2 scope, no invented native/authority/recovery proof.

## 8. Package trace register and individual risks

8.25 exact candidate impact tags for first163 preserved; later30 assigned impact tags based on actual8.27/28 outputs, not source normative AC associations or closure. S= MVP-S; AC=MVP-AC. Exact source assertion and risk linkage for first163 remains8.25; seven new candidate gap assertions TAA-A01–07 from8.27 attached to their aliases but no individually resolved risk linkage/fixture/tier yet. QA/TA aggregate exit/suite links not new direct per-risk assertions. CR-A01–19 exact direct links in8.28. All individual risks retained in 8.27 Appendix A/B/C + risk delta below; no cross-product of risk/AC tags used as proof. Exact risk identity source-qualified, canonical7.46 alias NET-RSRCR,7.36 NET-RESR unchanged. Scope impact not authority to change code or tests.

| Alias | Scope impact | AC impact | Direct source assertion or suite/exit | Direct risk refs / disposition |
| --- | --- | --- | --- | --- |
| F01 | — | AC01,AC13 | FT-A01 | TS-DTR04,TS-PLR08 |
| F02 | — | AC01,AC13 | FT-A02,FT-A03 | TS-DTR04,TS-DTR05,TS-DTR08 |
| F03 | S17 | AC01,AC03,AC13 | FT-A04,FT-A05 | ARCH-MDR02,ARCH-RPR03,ARCH-RPR04,ARCH-STYLER04,TS-DTR02,TS-DTR03 |
| F04 | S17 | AC01,AC03,AC13 | FT-A05,FT-A06,FT-A07,FT-A08,FT-A09,FT-A10 | ARCH-MDR01,ARCH-MDR02,ARCH-MDR03,ARCH-RPR01,ARCH-RPR02,ARCH-RPR03,ARCH-RPR08,ARCH-STYLER02,ARCH-STYLER03,ARCH-STYLER04,ARCH-TESTR03,ARCH-TREER10,TS-DTR03 |
| F05 | S17 | AC01,AC03,AC13 | FT-A11,FT-A12 | ARCH-RPR06,ARCH-RPR10,TS-DTR06,TS-DTR07,TS-FFR07 |
| F06 | S17 | AC01,AC03,AC13 | FT-A13,FT-A14 | ARCH-TESTR01,ARCH-TESTR02 |
| F07 | S17 | AC01,AC03,AC13 | FT-A10,FT-A12,FT-A17 | ARCH-RPR08,ARCH-RPR10,ARCH-TREER10,TS-DTR07,TS-DTR09 |
| F08 | S17 | AC03,AC13 | —; package exit / coordination only; TAA-A01 | PARTIAL; no direct source assertion |
| F09 | S17,S22 | AC03,AC11,AC13 | FT-A14,FT-A15,FT-A16 | ARCH-PRR01,ARCH-PRR11,ARCH-RPR05,ARCH-TESTR01,TS-LAR01,TS-NTR04 |
| F10 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | FT-A18 | TS-DTR06 |
| PH01 | S06 | AC06,AC09,AC13 | PHY-A01,PHY-A02 | ARCH-PHYR07,ARCH-PHYR08,ARCH-PHYR14,TS-PER06,TS-PER09 |
| PH02 | S06 | AC06,AC09,AC13 | PHY-A03,PHY-A04,PHY-A05 | ARCH-MATHR01,ARCH-MATHR02,ARCH-MATHR03,ARCH-PHYR09,ARCH-PHYR10,ARCH-PHYR12,ARCH-STRUCTR05,ARCH-STRUCTR06,ARCH-STRUCTR07,ARCH-STRUCTR08 |
| PH03 | S06 | AC06,AC09,AC13 | PHY-A06,PHY-A07,PHY-A08 | ARCH-PHYR11,ARCH-PHYR13,ARCH-PHYR17,ARCH-PHYR18,ARCH-STRUCTR14,ARCH-TIMER04,TS-PER07,TS-PER08,TS-PER11,TS-STR03 |
| PH04 | S06,S09 | AC06,AC07,AC09,AC13 | PHY-A09,PHY-A10,PHY-A11 | ARCH-MACHR02,ARCH-MACHR04,ARCH-MACHR05,ARCH-MACHR06,ARCH-MACHR07,ARCH-MACHR08,ARCH-PHYR02,ARCH-PHYR16,ARCH-STRUCTR21,TS-PER02,TS-PER04 |
| PH05 | S04,S05,S07 | AC06,AC08,AC09 | PHY-A12 | ARCH-STRUCTR01,ARCH-STRUCTR02,ARCH-STRUCTR03,ARCH-STRUCTR04 |
| PH06 | S06,S07 | AC06,AC08,AC09,AC13 | PHY-A13,PHY-A14 | ARCH-MATHR07,ARCH-PHYR03,ARCH-STRUCTR09,ARCH-STRUCTR10,ARCH-STRUCTR11,TS-PER03 |
| PH07 | S04,S07,S09 | AC06,AC07,AC08,AC09 | PHY-A15 | ARCH-STRUCTR12,ARCH-STRUCTR22 |
| PH08 | S07,S08 | AC08,AC09 | PHY-A16,PHY-A17 | ARCH-PHYR01,ARCH-STRUCTR15,ARCH-STRUCTR16,ARCH-STRUCTR17,ARCH-STRUCTR18,ARCH-STRUCTR27,TS-PER01 |
| PH09 | S07,S08 | AC08,AC09 | PHY-A18 | ARCH-PHYR04,ARCH-STRUCTR19,ARCH-TIMER02 |
| PH10 | S22 | AC11,AC13 | PHY-A19,PHY-A20 | ARCH-HISTR05,ARCH-PHYR04,ARCH-PHYR05,ARCH-PHYR06,ARCH-STRUCTR13,TS-PER05 |
| PH11 | S06,S07,S09 | AC06,AC07,AC08,AC09,AC13 | PHY-A21 | ARCH-PHYR15,ARCH-STRUCTR20,ARCH-STRUCTR26,TS-PER12 |
| PH12 | S06,S07,S08,S09,S22 | AC06,AC07,AC08,AC09,AC11,AC13 | PHY-A22 | ARCH-STRUCTR23,ARCH-STRUCTR28 |
| GP01 | S01,S04,S05,S06,S07,S08,S09,S10,S11 | AC06,AC07,AC08,AC09,AC13 | —; package exit / coordination only; TAA-A02 | PARTIAL; no direct source assertion |
| GP02 | S04,S05,S06,S07,S08,S09,S10,S11 | AC06,AC07,AC08,AC09,AC13 | GP-A01 | R-GDD01 |
| GP03 | S01,S02,S03,S17 | AC01,AC03,AC06,AC13 | GP-A02,GP-A03 | ARCH-INPUTR01,ARCH-INPUTR03,ARCH-MATCHR03,ARCH-RENDERR01,UX-R02 |
| GP04 | S04,S05 | AC06,AC09 | GP-A04,GP-A05 | ARCH-BUILDR01,ARCH-BUILDR02,ARCH-BUILDR03,ARCH-BUILDR04,ARCH-BUILDR05,ARCH-STRUCTR01 |
| GP05 | S01,S09,S11 | AC06,AC07,AC13 | GP-A06,GP-A07 | ARCH-AUTOR01,ARCH-AUTOR02,ARCH-AUTOR04,ARCH-AUTOR05,ARCH-CHARR01,ARCH-MACHR01 |
| GP06 | S09,S10,S11 | AC06,AC07 | GP-A08,GP-A09 | ARCH-ENERR01,ARCH-ENERR02,ARCH-ENERR03,ARCH-MACHR02,ARCH-MACHR03,ARCH-MACHR04,ARCH-MACHR05 |
| GP07 | S05,S07,S08 | AC06,AC08,AC09 | GP-A10,GP-A11,GP-A12 | ARCH-BUILDR04,ARCH-DMGR03,ARCH-DMGR05,ARCH-PHYR13,ARCH-STRUCTR02,ARCH-STRUCTR09,ARCH-STRUCTR14,ARCH-STRUCTR22 |
| GP08 | S01,S04,S05,S06,S07,S08,S09,S10,S11 | AC06,AC07,AC08,AC09,AC13 | GP-A13,GP-A14,GP-A15 | ARCH-PHYR15,ARCH-SYSR02,ARCH-SYSR03,ARCH-SYSR04,R-GDD02,UX-R01,UX-R03 |
| GP09 | S01,S04,S05,S06,S07,S08,S09,S10,S11,S17 | AC03,AC06,AC07,AC08,AC09,AC13 | GP-A16 | ARCH-PRR11,ARCH-TESTR01 |
| DC01 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | DC-A01 | ARCH-DEFR03,NET-CMDR04,NET-MSGR02,NET-REVR05 |
| DC02 | S04,S05,S20 | AC06,AC09,AC12 | DC-A02,DC-A03 | ARCH-DEFR02,ARCH-DEFR06,ARCH-DEFR07,ARCH-PCER02,ARCH-PCER03,NET-CMDR05,NET-CMDR06,NET-CMDR07 |
| DC03 | S01,S09,S11 | AC06,AC07,AC13 | —; package exit / coordination only; TAA-A03 | PARTIAL; no direct source assertion |
| DC04 | S01,S04,S05,S18 | AC04,AC05,AC06,AC09,AC13,AC14 | DC-A03,DC-A05,DC-A06,DC-A07 | ARCH-PCER03,ARCH-PCER05,ARCH-PCER08,NET-CMDR05,NET-CMDR06,NET-CMDR07,NET-INPR01,NET-INPR03,NET-INPR04,NET-INPR05,NET-INPR06,NET-INPR08,NET-INPR09,NET-REVR04,NET-SECR21 |
| DC05 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | DC-A08 | ARCH-GAMER03,ARCH-GAMER04,NET-SECR19,NET-SECR20,NET-SECR23 |
| DC06 | S15,S16,S19,S21 | AC03,AC04,AC05,AC06,AC10,AC12,AC14 | DC-A09 | ARCH-DEFR09,NET-REVR16,NET-SECR24 |
| DC07 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | DC-A01,DC-A04,DC-A07 | ARCH-DEFR03,NET-CMDR04,NET-INPR03,NET-INPR08,NET-MSGR02,NET-REVR05,NET-SECR11,NET-SECR12,NET-SECR13,NET-SECR14,NET-SECR21 |
| DC08 | S01,S09,S11 | AC06,AC07,AC13 | DC-A10,DC-A11 | ARCH-INPUTR03,ARCH-INPUTR05,ARCH-INPUTR06,ARCH-INPUTR07,ARCH-INPUTR08,ARCH-PCER04,NET-INPR15 |
| DC09 | S01,S09,S18 | AC04,AC05,AC06,AC07,AC13,AC14 | DC-A06,DC-A12,DC-A13,DC-A14,DC-A15,DC-A16 | ARCH-GAMER08,ARCH-PCER07,ARCH-PCER09,ARCH-SYSR03,NET-INPR04,NET-INPR05,NET-INPR06,NET-INPR10,NET-INPR11,NET-INPR12,NET-INPR13,NET-INPR14,NET-INPR16,NET-INPR17,NET-INPR18,NET-INPR19,NET-INPR22,NET-INPR25,NET-RECOR22,NET-REVR04,NET-SCHR05,NET-SECR17 |
| DC10 | S01,S18 | AC04,AC05,AC06,AC13,AC14 | DC-A17,DC-A18 | NET-INPR27,NET-RECOR19,NET-RECOR20,NET-RECOR23,NET-RECOR24,NET-REVR06,NET-REVR13 |
| DC11 | S01,S17,S18 | AC03,AC04,AC05,AC06,AC13,AC14 | DC-A19,DC-A20 | ARCH-GAMER01,ARCH-MATCHR03,NET-CMDR01,NET-INPR23,NET-INPR24,NET-INPR26 |
| DC12 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | —; package exit / coordination only; TAA-A04 | PARTIAL; no direct source assertion |
| TR01 | S18,S19 | AC04,AC05,AC14 | TR-A01 | NET-TRYR01,NET-TRYR02,TS-NTR10 |
| TR02 | S18,S19 | AC04,AC05,AC14 | TR-A02 | NET-ICER09,NET-LIFER03,NET-PERFR18,NET-SIGR01 |
| TR03 | S18,S19 | AC04,AC05,AC14 | TR-A03,TR-A04 | NET-LIFER01,NET-LIFER06,NET-TRYR03,NET-TRYR04,NET-TRYR09,TS-NTR06 |
| TR04 | S18,S19 | AC04,AC05,AC14 | TR-A05,TR-A06 | NET-DELR01,NET-DELR02,NET-INPR01,TS-NTR03 |
| TR05 | S18,S19 | AC04,AC05,AC14 | TR-A07,TR-A08 | NET-DELR06,NET-DELR07,NET-DELR08,NET-DELR09,NET-PERFR14,NET-PERFR15,TS-NTR08 |
| TR06 | S18,S19 | AC04,AC05,AC14 | TR-A09,TR-A10 | NET-PERFR06,NET-PERFR08,NET-PERFR09,NET-PERFR10,NET-PERFR11 |
| TR07 | S18,S19 | AC04,AC05,AC14 | TR-A11,TR-A12 | NET-ICER06,NET-ICER07,NET-ICER08,NET-PERFR30,NET-SIGR01,TS-NTR02,TS-NTR09 |
| TR08 | S18,S19 | AC04,AC05,AC14 | TR-A02,TR-A12,TR-A13 | NET-ICER06,NET-ICER07,NET-ICER08,NET-ICER09,NET-LIFER03,NET-PERFR18,NET-SIGR01,NET-SIGR02,NET-SIGR03,NET-SIGR04,TS-NTR09 |
| TR09 | S18,S19 | AC04,AC05,AC14 | TR-A14,TR-A15 | NET-ICER01,NET-ICER02,NET-ICER03,NET-ICER04,NET-ICER05,R-GDD04,TS-NTR01,TS-TDR03 |
| TR10 | S18,S19 | AC04,AC05,AC14 | TR-A16,TR-A17,TR-A18 | NET-BROWR02,NET-BROWR05,NET-BROWR06,NET-LIFER02,NET-LIFER04,NET-LIFER05,NET-PERFR16,NET-SIGR06,NET-SIGR08,TS-NTR11,TS-NTR12,TS-NTR13,TS-TDR10 |
| TR11 | S18,S19 | AC04,AC05,AC14 | TR-A19,TR-A20 | NET-PERFR01,NET-REVR08,NET-REVR09,NET-REVR11,TS-NTR04,TS-NTR14,TS-TDR11 |
| SS01 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | —; package exit / coordination only; TAA-A05 | PARTIAL; no direct source assertion |
| SS02 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SS-A01,SS-A02,SS-A03 | ARCH-PROJR02,ARCH-PROJR03,ARCH-PROJR04,ARCH-PROJR05,ARCH-STATER05,NET-FULLR02,NET-FULLR03,NET-FULLR04,NET-SYNCR02,NET-SYNCR04,NET-SYNCR05 |
| SS03 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SS-A03,SS-A04,SS-A05 | ARCH-PROJR05,ARCH-PROJR06,ARCH-STATER01,ARCH-STATER05,NET-FULLR01,NET-FULLR04,NET-FULLR06,NET-FULLR07,NET-FULLR08,NET-SYNCR01,NET-SYNCR05,NET-SYNCR07,NET-SYNCR08 |
| SS04 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SS-A05,SS-A06,SS-A07 | ARCH-PROJR06,ARCH-PROJR07,ARCH-PROJR08,ARCH-STATER01,ARCH-STATER03,NET-FULLR01,NET-RESR08,NET-SYNCR01,NET-SYNCR03,NET-SYNCR06,R-GDD05 |
| SS05 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SS-A08 | NET-RESR01,NET-RESR02,NET-RESR03,NET-RESR04,NET-RESR07 |
| SS06 | S06,S09,S18 | AC04,AC05,AC06,AC07,AC09,AC13,AC14 | SS-A12,SS-A16 | AD-R02,AD-R03,NET-PERFR02,NET-PERFR04,NET-PERFR05,R-GDD02,TS-PDR01,TS-PDR02,TS-PDR03,TS-PDR04 |
| SS07 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SS-A09,SS-A10,SS-A11 | NET-DELTAR01,NET-DELTAR02,NET-DELTAR03,NET-DELTAR04,NET-DELTAR05,NET-DELTAR06,NET-DELTAR07,NET-DELTAR08,NET-PERFR03,NET-PERFR14,NET-PERFR15 |
| SS08 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SS-A14,SS-A15 | ARCH-PROJR08,NET-PERFR04,NET-PERFR06,NET-PERFR07,NET-PERFR11,NET-PERFR17,R-GDD03 |
| SS09 | S06,S18 | AC04,AC05,AC06,AC09,AC13,AC14 | SS-A16,SS-A17 | AD-R02,AD-R03,NET-PERFR12,NET-PERFR13,R-GDD02,TS-PDR01,TS-PDR02,TS-PDR03,TS-PDR05,TS-PDR06,TS-PDR07 |
| SS10 | S06,S18 | AC04,AC05,AC06,AC09,AC13,AC14 | SS-A12,SS-A13,SS-A18 | NET-PERFR02,NET-PERFR04,NET-PERFR05,NET-PERFR08,NET-PERFR09,NET-PERFR10,NET-PERFR16,NET-PERFR24,NET-PERFR28,TS-PDR04 |
| SS11 | S18 | AC04,AC05,AC14 | SS-A18,SS-A19 | NET-LAGR01,NET-LAGR03,NET-LAGR04,NET-PERFR16,NET-PERFR23,NET-PERFR24,NET-PERFR28,NET-PERFR29 |
| SS12 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SS-A20 | NET-PERFR01,NET-PERFR25,NET-PERFR26,NET-PERFR27 |
| HF01 | S01,S06,S17,S22 | AC03,AC06,AC09,AC11,AC13 | HF-A01 | ARCH-ECSR06,ARCH-ENGR02,ARCH-ENGR03,ARCH-GAMER01 |
| HF02 | S06 | AC06,AC09,AC13 | HF-A02 | ARCH-MATHR01,ARCH-MATHR02,ARCH-TIMER01,ARCH-TIMER03 |
| HF03 | S06 | AC06,AC09,AC13 | HF-A03 | ARCH-ECSR01,ARCH-ECSR02,ARCH-ECSR03,ARCH-ECSR04 |
| HF04 | S06 | AC06,AC09,AC13 | HF-A04 | ARCH-ENGR05,ARCH-ENGR06,ARCH-PHYR07,ARCH-PHYR08 |
| HF05 | S04,S15,S20 | AC03,AC04,AC05,AC06,AC12 | HF-A05 | ARCH-DEFR01,ARCH-DEFR02,ARCH-DEFR03,ARCH-DEFR06 |
| HF06 | S06,S17 | AC03,AC06,AC09,AC13 | HF-A06,HF-A07 | ARCH-COR07,ARCH-COR08,ARCH-GAMER06,ARCH-GAMER07,ARCH-WORLDR01,ARCH-WORLDR03,ARCH-WORLDR04,ARCH-WORLDR05 |
| HF07 | S01,S04,S05 | AC06,AC09,AC13 | HF-A08,HF-A09 | ARCH-PCER01,ARCH-PCER02,ARCH-PCER03,ARCH-PCER05,ARCH-PCER06,ARCH-SYSR03,ARCH-SYSR04 |
| HF08 | S01,S06,S08 | AC06,AC08,AC09,AC13 | HF-A09,HF-A10,HF-A11,HF-A12,HF-A13 | ARCH-COR04,ARCH-COR06,ARCH-ENGR07,ARCH-GAMER08,ARCH-HISTR02,ARCH-PCER04,ARCH-PCER06,ARCH-PCER07,ARCH-PCER08,ARCH-SYSR02,ARCH-SYSR03,ARCH-SYSR04,ARCH-SYSR08,ARCH-TIMER02,ARCH-TIMER04 |
| HF09 | S22 | AC11,AC13 | HF-A14,HF-A15,HF-A16,HF-A17 | ARCH-COR05,ARCH-HISTR01,ARCH-HISTR03,ARCH-HISTR04,ARCH-HISTR05,ARCH-HISTR06,ARCH-HISTR07,ARCH-HISTR08,ARCH-STATER01,ARCH-STATER02,ARCH-STATER03,ARCH-STATER04,ARCH-STATER05,ARCH-STATER06,ARCH-STATER07,ARCH-STATER08,ARCH-WORLDR02,R-GDD05 |
| HF10 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | HF-A18 | ARCH-GAMER02,ARCH-GAMER03,ARCH-PROJR02,ARCH-PROJR08 |
| HF11 | S06,S17,S22 | AC03,AC06,AC09,AC11,AC13 | HF-A01,HF-A19 | ARCH-COR02,ARCH-ECSR06,ARCH-ENGR02,ARCH-ENGR03,ARCH-GAMER01,ARCH-GAMER04,ARCH-GAMER05,TS-NTR04 |
| HF12 | S01,S06,S17,S22 | AC03,AC06,AC09,AC11,AC13 | HF-A20 | ARCH-PRR11,ARCH-TESTR01,TS-NTR14 |
| CF01 | S01,S02,S03,S17 | AC01,AC03,AC06,AC13 | CF-A01 | ARCH-APPR02,ARCH-CORER01,ARCH-CORER02,ARCH-RENDERR01 |
| CF02 | S01,S02,S03,S17 | AC01,AC03,AC06,AC13 | CF-A02 | ARCH-CORER03,ARCH-CORER04,ARCH-CORER05,ARCH-CORER06 |
| CF03 | S01,S02,S03 | AC01,AC06,AC13 | CF-A03,CF-A04,CF-A05 | ARCH-INPUTR01,ARCH-INPUTR02,ARCH-INPUTR03,ARCH-INPUTR04,ARCH-INPUTR05,ARCH-INPUTR06,ARCH-INPUTR07,ARCH-INPUTR08,ARCH-MATCHR03,ARCH-PCER04,ARCH-UIR03 |
| CF04 | S01,S02,S03,S14 | AC01,AC06,AC12,AC13 | CF-A06,CF-A07 | ARCH-MEDIAR01,ARCH-MEDIAR02,ARCH-MEDIAR03,ARCH-MEDIAR04,ARCH-MEDIAR05,ARCH-MEDIAR06,ARCH-MEDIAR07 |
| CF05 | S02,S03 | AC01,AC06,AC13 | CF-A08 | ARCH-CORER06,ARCH-RENDERR08,ARCH-RENDERR09 |
| CF06 | S02,S03 | AC01,AC06,AC13 | CF-A09,CF-A10 | ARCH-PROJR08,ARCH-RENDERR02,ARCH-RENDERR03,ARCH-RENDERR04,ARCH-RENDERR05,ARCH-RENDERR06,ARCH-RENDERR07 |
| CF07 | S01,S17,S22 | AC03,AC06,AC11,AC13 | CF-A05,CF-A11,CF-A12,CF-A13 | ARCH-CORER05,ARCH-GAMER01,ARCH-INPUTR08,ARCH-MATCHR01,ARCH-MATCHR02,ARCH-MATCHR03,ARCH-MATCHR06,ARCH-MATCHR07,ARCH-MATCHR08,ARCH-PCER04,ARCH-PCER07,ARCH-TIMER05,ARCH-TIMER08 |
| CF08 | S01,S02,S03,S17 | AC01,AC03,AC06,AC13 | CF-A14 | ARCH-STORER01,ARCH-STORER02,ARCH-STORER03,ARCH-STORER04,ARCH-STORER05 |
| CF09 | S17 | AC03,AC13 | CF-A15,CF-A16 | ARCH-APPR04,ARCH-APPR05,ARCH-APPR06,ARCH-SETUPR01,ARCH-SETUPR02,ARCH-SETUPR03,ARCH-SETUPR04,ARCH-SETUPR05,ARCH-SETUPR06,ARCH-SETUPR07 |
| CF10 | S01,S02,S03,S04,S05,S17 | AC01,AC03,AC06,AC09,AC13 | CF-A17,CF-A18 | ARCH-APPR07,ARCH-FEATR02,ARCH-FEATR03,ARCH-FEATR04,ARCH-FEATR05,ARCH-FEATR07,ARCH-UIR04,ARCH-UIR05,ARCH-UIR06,ARCH-UIR07 |
| CF11 | S01,S02,S03,S17,S22 | AC01,AC03,AC06,AC11,AC13 | CF-A01,CF-A19 | ARCH-APPR02,ARCH-COR07,ARCH-CORER01,ARCH-CORER02,ARCH-CORER07,ARCH-MATCHR07,ARCH-RENDERR01,ARCH-RENDERR15 |
| CF12 | S01,S02,S03,S17 | AC01,AC03,AC06,AC13 | CF-A20 | ARCH-PRR11,ARCH-TESTR01,TS-NTR04,TS-PDR07 |
| CP01 | S01,S04,S05,S06,S07,S08,S09 | AC06,AC07,AC08,AC09,AC13 | CP-A01 | ARCH-BUILDR16,ARCH-DEFR03,ARCH-MACHR25,TS-PER03 |
| CP02 | S04,S06,S15 | AC03,AC04,AC05,AC06,AC09,AC13 | CP-A02 | ARCH-MODER01,ARCH-MODER02,ARCH-MODER03,ARCH-MODER04 |
| CP03 | S01 | AC06,AC13 | CP-A03,CP-A04 | ARCH-CHARR02,ARCH-CHARR03,ARCH-CHARR04,ARCH-CHARR05,ARCH-CHARR06,ARCH-CHARR07,ARCH-CHARR08,ARCH-CHARR09 |
| CP04 | S03,S04 | AC06,AC13 | CP-A05,CP-A06 | ARCH-BUILDR01,ARCH-BUILDR02,ARCH-BUILDR03,ARCH-BUILDR04,ARCH-BUILDR13,ARCH-BUILDR17,ARCH-BUILDR18,ARCH-BUILDR23 |
| CP05 | S04,S05,S20 | AC06,AC09,AC12 | CP-A06,CP-A07,CP-A08 | ARCH-BUILDR03,ARCH-BUILDR04,ARCH-BUILDR06,ARCH-BUILDR07,ARCH-BUILDR08,ARCH-BUILDR09,ARCH-BUILDR10,ARCH-BUILDR13,ARCH-BUILDR23,ARCH-BUILDR24,ARCH-CHARR10,ARCH-CHARR11 |
| CP06 | S04,S06,S07 | AC06,AC08,AC09,AC13 | CP-A09,CP-A10,CP-A11 | ARCH-BUILDR05,ARCH-BUILDR11,ARCH-STRUCTR01,ARCH-STRUCTR02,ARCH-STRUCTR03,ARCH-STRUCTR04,ARCH-STRUCTR05,ARCH-STRUCTR06,ARCH-STRUCTR07,ARCH-STRUCTR08,ARCH-STRUCTR09,ARCH-STRUCTR10,ARCH-STRUCTR11,ARCH-STRUCTR13 |
| CP07 | S04,S06,S09 | AC06,AC07,AC09,AC13 | CP-A12,CP-A13 | ARCH-MACHR02,ARCH-MACHR03,ARCH-MACHR04,ARCH-MACHR09,ARCH-MACHR11,ARCH-MACHR12,ARCH-MACHR16,ARCH-STRUCTR12,ARCH-STRUCTR14 |
| CP08 | S01,S09,S11 | AC06,AC07,AC13 | CP-A14 | ARCH-CHARR12,ARCH-CHARR13,ARCH-MACHR14,ARCH-MACHR15,ARCH-MACHR17 |
| CP09 | S09,S10,S11 | AC06,AC07 | CP-A13,CP-A15 | ARCH-MACHR03,ARCH-MACHR04,ARCH-MACHR05,ARCH-MACHR06,ARCH-MACHR07,ARCH-MACHR08,ARCH-MACHR09,ARCH-MACHR11,ARCH-MACHR12,ARCH-MACHR13 |
| CP10 | S03,S04,S05 | AC06,AC09,AC13 | CP-A16 | ARCH-BUILDR12,ARCH-BUILDR14,ARCH-FEATR07,ARCH-INPUTR06 |
| CP11 | S01,S04,S05,S06,S07,S08,S09 | AC06,AC07,AC08,AC09,AC13 | CP-A17,CP-A18 | ARCH-CHARR15,ARCH-MACHR01,ARCH-MACHR20,ARCH-PCER04,ARCH-STATER04,ARCH-STRUCTR22,R-GDD01,R-GDD02 |
| CP12 | S01,S04,S05,S06,S07,S08,S09 | AC06,AC07,AC08,AC09,AC13 | CP-A18,CP-A19,CP-A20 | ARCH-BUILDR15,ARCH-CHARR15,ARCH-MACHR20,ARCH-MACHR22,ARCH-MACHR23,ARCH-PCER04,ARCH-PRR11,ARCH-STATER04,ARCH-STRUCTR26,ARCH-TESTR01,TS-NTR04,TS-PDR02,TS-PDR03 |
| ED01 | S07,S08,S09,S10,S11,S12,S13,S20 | AC06,AC07,AC08,AC09,AC12 | —; package exit / coordination only; TAA-A06 | PARTIAL; no direct source assertion |
| ED02 | S10 | AC07 | ED-A01 | ARCH-ENERR01,ARCH-ENERR02,ARCH-ENERR03,ARCH-ENERR04 |
| ED03 | S10 | AC07 | ED-A02,ED-A03 | ARCH-ENERR05,ARCH-ENERR06,ARCH-ENERR07,ARCH-ENERR09,ARCH-ENERR10,ARCH-ENERR21,ARCH-ENERR22 |
| ED04 | S09,S10 | AC06,AC07 | ED-A04,ED-A05,ED-A06 | ARCH-ENERR08,ARCH-ENERR11,ARCH-ENERR12,ARCH-ENERR13,ARCH-ENERR14,ARCH-ENERR15,ARCH-ENERR16,ARCH-ENERR17,ARCH-ENERR18,ARCH-ENERR19,ARCH-MACHR05,ARCH-MACHR06,ARCH-MACHR07 |
| ED05 | S11 | AC07 | ED-A07,ED-A08 | ARCH-AUTOR01,ARCH-AUTOR02,ARCH-AUTOR03,ARCH-AUTOR04,ARCH-AUTOR05,ARCH-AUTOR08,ARCH-AUTOR13,ARCH-AUTOR15 |
| ED06 | S09,S10,S11 | AC06,AC07 | ED-A09,ED-A10 | ARCH-AUTOR06,ARCH-AUTOR07,ARCH-AUTOR09,ARCH-AUTOR10,ARCH-AUTOR11,ARCH-AUTOR12,ARCH-AUTOR14,ARCH-AUTOR16,ARCH-AUTOR17 |
| ED07 | S13 | AC06 | ED-A11,ED-A12 | ARCH-ANOMR03,ARCH-ANOMR04,ARCH-ANOMR05,ARCH-ANOMR06,ARCH-ANOMR07,ARCH-ANOMR08,ARCH-ANOMR09,ARCH-ANOMR10,ARCH-ANOMR11,ARCH-ANOMR13,ARCH-ANOMR14,ARCH-ANOMR16 |
| ED08 | S12 | AC08,AC12 | ED-A13 | ARCH-DMGR01,ARCH-DMGR02,ARCH-DMGR03,ARCH-DMGR04,ARCH-DMGR05 |
| ED09 | S07,S08,S12 | AC08,AC09,AC12 | ED-A14,ED-A15 | ARCH-DMGR07,ARCH-DMGR08,ARCH-DMGR09,ARCH-DMGR10,ARCH-DMGR11,ARCH-DMGR12,ARCH-DMGR13,ARCH-DMGR14,ARCH-STRUCTR15,ARCH-STRUCTR16,ARCH-STRUCTR17,ARCH-STRUCTR18 |
| ED10 | S05,S07,S08 | AC06,AC08,AC09 | ED-A16,ED-A17 | ARCH-DMGR15,ARCH-DMGR16,ARCH-DMGR17,ARCH-DMGR18,ARCH-DMGR19,ARCH-DMGR20,ARCH-STRUCTR09,ARCH-STRUCTR10,ARCH-STRUCTR22 |
| ED11 | S01,S04,S05,S06,S07,S08,S09,S10,S11,S12,S13,S20 | AC06,AC07,AC08,AC09,AC12,AC13 | ED-A18,ED-A19 | ARCH-AUTOR19,ARCH-BUILDR07,ARCH-DMGR21,ARCH-DMGR22,ARCH-MACHR11,ARCH-MACHR17,ARCH-MODER04,ARCH-PCER04,ARCH-STATER04,R-GDD02 |
| ED12 | S04,S05,S06,S07,S08,S09,S10,S11,S12,S13,S20,S22 | AC06,AC07,AC08,AC09,AC11,AC12,AC13 | ED-A19,ED-A20 | ARCH-AUTOR19,ARCH-DMGR21,ARCH-DMGR22,ARCH-PCER04,ARCH-PRR11,ARCH-STATER04,ARCH-TESTR01,TS-NTR04,TS-PDR04 |
| SV01 | S15,S18,S19,S22 | AC03,AC04,AC05,AC06,AC11,AC13,AC14 | SV-A01 | NET-CMDR01,NET-PROTR02,NET-PROTR03,NET-PROTR04 |
| SV02 | S18,S19,S22 | AC04,AC05,AC11,AC13,AC14 | SV-A02 | NET-CMDR04,NET-PROTR05,NET-PROTR06,NET-PROTR07,NET-SEQR10 |
| SV03 | S18 | AC04,AC05,AC14 | SV-A03 | NET-PERFR06,NET-SEQR08,NET-SEQR09,NET-SEQR11,NET-SEQR17 |
| SV04 | S18,S19 | AC04,AC05,AC14 | SV-A04,SV-A05 | NET-ADMR01,NET-ADMR02,NET-ADMR06,NET-ADMR07,NET-IDR02,NET-IDR03,NET-STARTR01,NET-STARTR02,NET-STARTR03,NET-STARTR05,NET-STARTR07 |
| SV05 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SV-A06,SV-A07 | NET-STARTR08,NET-STARTR09,NET-STARTR10,NET-STARTR12,NET-STARTR14,NET-STARTR15,NET-STARTR16,NET-STARTR17,NET-STARTR18,NET-STARTR19,NET-STARTR20 |
| SV06 | S01,S04,S18 | AC04,AC05,AC06,AC13,AC14 | SV-A08,SV-A09,SV-A10 | NET-CMDR02,NET-CMDR03,NET-CMDR05,NET-CMDR06,NET-CMDR07,NET-INPR01,NET-INPR04,NET-INPR05,NET-INPR06,NET-INPR10,NET-INPR11,NET-INPR12,NET-INPR13,NET-RELR09,NET-RELR14,NET-RELR21 |
| SV07 | S18,S22 | AC04,AC05,AC11,AC13,AC14 | SV-A11,SV-A12 | NET-FAILR09,NET-FULLR04,NET-FULLR06,NET-FULLR07,NET-SYNCR01,NET-SYNCR02,NET-SYNCR03,NET-SYNCR04,NET-SYNCR05,NET-SYNCR06,NET-SYNCR07 |
| SV08 | S01,S18,S22 | AC04,AC05,AC06,AC11,AC13,AC14 | SV-A13,SV-A14,SV-A16 | NET-FAILR13,NET-FAILR14,NET-FAILR15,NET-FAILR16,NET-RECOR05,NET-RECOR15,NET-RECOR17,NET-RECOR18,NET-RECOR19,NET-RECOR20,NET-RECOR21,NET-RECOR22,NET-RECOR23,NET-RECOR24,NET-RECOR25,NET-SEQR20 |
| SV09 | S15,S18 | AC03,AC04,AC05,AC06,AC14 | SV-A01,SV-A19 | NET-CMDR01,NET-PERFR02,NET-PERFR04,NET-PERFR05,NET-PERFR07,NET-PROTR02,NET-PROTR03,NET-PROTR04,NET-STARTR11 |
| SV10 | S18,S19 | AC04,AC05,AC14 | SV-A04,SV-A17 | NET-ADMR01,NET-ADMR02,NET-ADMR06,NET-ADMR07,NET-IDR02,NET-IDR03,NET-PERFR01,NET-SECR01,NET-SECR02,NET-SECR05,NET-SECR06,NET-SECR07 |
| SV11 | S15,S18,S19 | AC03,AC04,AC05,AC06,AC14 | SV-A14,SV-A15,SV-A16,SV-A18,SV-A19 | NET-FAILR01,NET-FAILR05,NET-FAILR06,NET-FAILR20,NET-FAILR23,NET-FAILR24,NET-PERFR02,NET-PERFR04,NET-PERFR05,NET-PERFR07,NET-RECOR01,NET-RECOR02,NET-RECOR05,NET-RECOR07,NET-RECOR08,NET-RECOR09,NET-RECOR10,NET-RECOR11,NET-RECOR13,NET-RECOR15,NET-RECOR17,NET-RECOR18,NET-RECOR19,NET-RECOR20,NET-RECOR21,NET-RECOR24,NET-RECOR25,NET-SEQR20,NET-STARTR11 |
| SV12 | S15,S18,S19,S22 | AC03,AC04,AC05,AC06,AC11,AC13,AC14 | SV-A20 | NET-PERFR24,NET-PERFR28,NET-PERFR30,NET-RECOR03,NET-RECOR04 |
| SB01 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | SB-A01 | ARCH-BPR21,ARCH-MATCHR01,ARCH-PROJR01,ARCH-STORER01,NET-PROTR02 |
| SB02 | S15,S17,S20 | AC03,AC04,AC05,AC06,AC12,AC13 | SB-A02,SB-A03 | ARCH-MATCHR03,ARCH-MODER03,ARCH-MODER04,ARCH-MODER06,ARCH-MODER07,ARCH-MODER10,ARCH-MODER13,ARCH-MODER14,ARCH-MODER18,NET-PROTR04 |
| SB03 | S21 | AC10 | SB-A04,SB-A05,SB-A06 | ARCH-BPR01,ARCH-BPR02,ARCH-BPR03,ARCH-BPR04,ARCH-BPR05,ARCH-BPR06,ARCH-BPR07,ARCH-BPR08,ARCH-BPR10,ARCH-BPR12,ARCH-BPR13,ARCH-BPR14,ARCH-BPR20,ARCH-STORER15 |
| SB04 | S21 | AC10 | SB-A05,SB-A07 | ARCH-BPR05,ARCH-BPR06,ARCH-BPR07,ARCH-BPR08,ARCH-BPR15,ARCH-BPR16,ARCH-BPR20,ARCH-FEATR11,ARCH-FEATR12 |
| SB05 | S04,S20,S21 | AC06,AC10,AC12 | SB-A07,SB-A08 | ARCH-BPR09,ARCH-BPR15,ARCH-BPR16,ARCH-BPR17,ARCH-BPR18,ARCH-FEATR11,ARCH-FEATR12,ARCH-MODER15,ARCH-MODER16,ARCH-MODER17,ARCH-MODER19 |
| SB06 | S21 | AC10 | SB-A06,SB-A09 | ARCH-BPR11,ARCH-BPR12,ARCH-BPR13,ARCH-BPR14,ARCH-STORER02,ARCH-STORER11,ARCH-STORER12,ARCH-STORER13,ARCH-STORER15,ARCH-STORER18 |
| SB07 | S21 | AC10 | SB-A10,SB-A11 | ARCH-STORER05,ARCH-STORER06,ARCH-STORER07,ARCH-STORER08,ARCH-STORER09,ARCH-STORER10,ARCH-STORER16,ARCH-STORER17,ARCH-STORER19,ARCH-STORER20 |
| SB08 | S21 | AC10 | SB-A12 | ARCH-FEATR03,ARCH-FEATR07,ARCH-FEATR08,ARCH-FEATR15,ARCH-STORER14 |
| SB09 | S22 | AC11,AC13 | SB-A13,SB-A14,SB-A15,SB-A16,SB-A17 | ARCH-BPR19,ARCH-HISTR01,ARCH-HISTR02,ARCH-HISTR03,ARCH-HISTR04,ARCH-HISTR06,ARCH-HISTR07,ARCH-HISTR08,ARCH-HISTR09,ARCH-HISTR10,ARCH-HISTR11,ARCH-STATER01,ARCH-STATER02,ARCH-STATER03,ARCH-STATER04,ARCH-STATER05,ARCH-STATER06,ARCH-STATER07,ARCH-STATER08,ARCH-STATER09,ARCH-STATER10,ARCH-STATER11,ARCH-STATER12,ARCH-STATER13,ARCH-STATER14,ARCH-STATER15,ARCH-STATER16,ARCH-STATER17,ARCH-STATER18,ARCH-STATER19,ARCH-STATER21,ARCH-STATER22 |
| SB10 | S15,S17,S21,S22 | AC03,AC04,AC05,AC06,AC10,AC11,AC13 | SB-A02,SB-A18 | ARCH-FEATR06,ARCH-HISTR13,ARCH-HISTR14,ARCH-HISTR16,ARCH-HISTR17,ARCH-MATCHR03,ARCH-MATCHR13,ARCH-MATCHR15,ARCH-MODER06,ARCH-MODER07,ARCH-MODER10,NET-PROTR04 |
| SB11 | S16,S18,S21,S22 | AC04,AC05,AC10,AC11,AC12,AC13,AC14 | SB-A01,SB-A19 | ARCH-BPR21,ARCH-MATCHR01,ARCH-PROJR01,ARCH-PROJR02,ARCH-PROJR04,ARCH-PROJR06,ARCH-PROJR10,ARCH-STORER01,NET-FULLR02,NET-PROTR02,NET-SECR24 |
| SB12 | S15,S17,S20,S21,S22 | AC03,AC04,AC05,AC06,AC10,AC11,AC12,AC13 | SB-A20 | ARCH-HISTR15,ARCH-HISTR19,ARCH-MATCHR19,ARCH-PRR11,ARCH-TESTR01,TS-NTR04 |
| MA01 | S15,S16,S18,S19,S20,S21 | AC03,AC04,AC05,AC06,AC10,AC12,AC14 | MA-A01 | ARCH-MODER06,ARCH-PROJR01,NET-PERFR01,NET-PROTR02,NET-REVR07 |
| MA02 | S16 | AC04,AC05,AC12 | MA-A02,MA-A03 | ARCH-MODER01,ARCH-MODER03,ARCH-MODER04,ARCH-MODER07,ARCH-MODER08,ARCH-MODER09,ARCH-MODER10,ARCH-MODER13,ARCH-MODER14,ARCH-MODER21 |
| MA03 | S16,S20,S21 | AC04,AC05,AC06,AC10,AC12 | MA-A03,MA-A04 | ARCH-BPR17,ARCH-MODER04,ARCH-MODER07,ARCH-MODER13,ARCH-MODER14,ARCH-MODER15,ARCH-MODER16,ARCH-MODER17,ARCH-MODER18,ARCH-MODER19,ARCH-MODER21 |
| MA04 | S12,S16 | AC04,AC05,AC08,AC12 | MA-A05 | ARCH-MODER11,ARCH-MODER12,ARCH-MODER20,NET-GAMER10,NET-STOPR21 |
| MA05 | S18,S19 | AC04,AC05,AC14 | MA-A06,MA-A07,MA-A08 | NET-ADMR01,NET-ADMR02,NET-ADMR06,NET-ADMR07,NET-ADMR11,NET-ADMR12,NET-ADMR13,NET-ADMR15,NET-LOBR03,NET-LOBR08,NET-LOBR10,NET-LOBR26,NET-SECR05,NET-SECR06,NET-SECR07,NET-STARTR01,NET-STARTR15,NET-STARTR17,NET-STARTR18,NET-STARTR20,NET-STARTR22,NET-STARTR23 |
| MA06 | S15,S18,S21 | AC03,AC04,AC05,AC06,AC10,AC14 | MA-A09,MA-A10,MA-A11 | NET-CMDR03,NET-CMDR05,NET-CMDR07,NET-CMDR14,NET-CMDR17,NET-GAMER01,NET-GAMER02,NET-GAMER04,NET-GAMER07,NET-GAMER11,NET-GAMER12,NET-GAMER13,NET-GAMER14,NET-GAMER15,NET-GAMER16,NET-INPR06,NET-LAGR04,NET-LAGR05,NET-LAGR06 |
| MA07 | S16,S18,S22 | AC04,AC05,AC11,AC12,AC13,AC14 | MA-A12,MA-A13 | NET-GAMER17,NET-GAMER18,NET-LATR20,NET-LATR21,NET-LATR23,NET-PERFR02,NET-PERFR03,NET-PERFR04,NET-SECR19,NET-SECR20,NET-SECR21,NET-SECR22,NET-SYNCR05 |
| MA08 | S01,S16,S18,S22 | AC04,AC05,AC06,AC11,AC12,AC13,AC14 | MA-A14,MA-A15,MA-A16 | NET-FAILR13,NET-FAILR14,NET-FAILR15,NET-FAILR16,NET-GAMER25,NET-INPR18,NET-INTR27,NET-RECOR01,NET-RECOR02,NET-RECOR09,NET-RECOR10,NET-RECOR19,NET-RECOR22,NET-RECOR23,NET-RECOR24,NET-RECOR25,NET-RECOR27,NET-STOPR20,NET-STOPR22,NET-STOPR23,NET-STOPR24 |
| MA09 | S15,S16,S18,S19 | AC03,AC04,AC05,AC06,AC12,AC14 | MA-A16,MA-A17 | ARCH-MATCHR14,NET-BROWR24,NET-FAILR20,NET-FAILR23,NET-GAMER25,NET-INTR27,NET-INTR28,NET-SECR25,NET-STOPR20,NET-STOPR22,NET-STOPR23,NET-STOPR24 |
| MA10 | S15,S16,S18,S19 | AC03,AC04,AC05,AC06,AC12,AC14 | MA-A17,MA-A18 | ARCH-MATCHR14,NET-BROWR24,NET-FAILR20,NET-FAILR23,NET-INTR28,NET-SECR11,NET-SECR12,NET-SECR13,NET-SECR15,NET-SECR18,NET-SECR23,NET-SECR25,NET-SECR28 |
| MA11 | S15,S16,S18,S19 | AC03,AC04,AC05,AC06,AC12,AC14 | MA-A18,MA-A19,MA-A20 | NET-BROWR30,NET-FAILR24,NET-INTR35,NET-LAGR21,NET-LAGR24,NET-LAGR25,NET-LAGR26,NET-PERFR11,NET-PERFR12,NET-PERFR14,NET-PERFR16,NET-PERFR17,NET-REVR12,NET-SECR11,NET-SECR12,NET-SECR13,NET-SECR15,NET-SECR18,NET-SECR23,NET-SECR28,NET-TESTR08,NET-TESTR18 |
| MA12 | S15,S16,S18,S19,S20,S21 | AC03,AC04,AC05,AC06,AC10,AC12,AC14 | MA-A20 | NET-BROWR30,NET-FAILR24,NET-INTR35,NET-PERFR16,NET-REVR12,NET-TESTR08,NET-TESTR18 |
| MP01 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | MP-A01 | AD-R06,ARCH-DEFR03,R-GDD01,UX-R06 |
| MP02 | S04,S05,S06,S07,S08,S09,S10,S11,S12,S13 | AC06,AC07,AC08,AC09,AC12,AC13 | MP-A02 | ARCH-AUTOR01,ARCH-BUILDR16,ARCH-ENERR14,ARCH-MACHR06,ARCH-MACHR25 |
| MP03 | S13,S14,S15,S16 | AC01,AC03,AC04,AC05,AC06,AC12 | MP-A03,MP-A04 | AD-R05,ARCH-ANOMR03,ARCH-ANOMR08,ARCH-ANOMR14,ARCH-DMGR14,ARCH-MODER01,ARCH-MODER03,ARCH-MODER10,R-GDD06 |
| MP04 | S02,S03,S14 | AC01,AC06,AC12,AC13 | MP-A05,MP-A06 | AD-R07,ARCH-MEDIAR01,ARCH-MEDIAR02,ARCH-MEDIAR03,ARCH-MEDIAR04,ARCH-MEDIAR05,ARCH-MEDIAR06,ARCH-MEDIAR07,ARCH-RENDERR05,TS-PDR08 |
| MP05 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | MP-A04,MP-A07,MP-A08 | ARCH-ANOMR03,ARCH-ANOMR08,ARCH-ANOMR14,ARCH-DMGR14,ARCH-MACHR11,ARCH-MODER16,ARCH-STATER04,ARCH-STRUCTR09,NET-PERFR01,NET-RECOR23,NET-REVR07,NET-STOPR21,R-GDD02,R-GDD04 |
| MP06 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | MP-A09,MP-A10,MP-A11 | ARCH-FEATR04,ARCH-INPUTR06,ARCH-INPUTR07,ARCH-INPUTR08,ARCH-INPUTR11,ARCH-INPUTR14,ARCH-RENDERR08,ARCH-RENDERR16,ARCH-STORER08,NET-GAMER10,UX-R01,UX-R02,UX-R03,UX-R04,UX-R05,UX-R07 |
| MP07 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | MP-A01 | AD-R06,ARCH-DEFR03,R-GDD01,UX-R06 |
| MP08 | S01,S02,S03,S04,S05,S06,S07,S08,S09,S10,S11,S12,S13,S14 | AC01,AC06,AC07,AC08,AC09,AC12,AC13 | MP-A12,MP-A13 | AD-R01,AD-R02,AD-R03,AD-R04,ARCH-RENDERR03,ARCH-RENDERR06,ARCH-RENDERR14,ARCH-RENDERR15,ARCH-RENDERR20,TS-PDR05,TS-PDR09 |
| MP09 | S01,S08,S09,S10,S11,S12,S13 | AC06,AC07,AC08,AC12,AC13 | MP-A14,MP-A15 | AD-R08,ARCH-MEDIAR11,ARCH-MEDIAR12,ARCH-MEDIAR13,ARCH-MEDIAR14,ARCH-MEDIAR15,ARCH-MEDIAR16,ARCH-MEDIAR17,ARCH-MEDIAR18,ARCH-MEDIAR19 |
| MP10 | S01,S02,S03,S15,S16,S17,S18,S19,S20,S21,S22 | AC01,AC03,AC04,AC05,AC06,AC10,AC11,AC12,AC13,AC14 | MP-A10,MP-A16,MP-A17 | ARCH-INPUTR06,ARCH-INPUTR07,ARCH-INPUTR08,ARCH-INPUTR11,ARCH-INPUTR14,ARCH-UIR01,ARCH-UIR05,ARCH-UIR08,ARCH-UIR09,ARCH-UIR10,ARCH-UIR11,ARCH-UIR12,ARCH-UIR13,UX-R02,UX-R09,UX-R10 |
| MP11 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | MP-A06,MP-A08,MP-A13,MP-A18,MP-A19 | AD-R02,AD-R03,ARCH-MEDIAR04,ARCH-MEDIAR05,ARCH-MEDIAR06,ARCH-MEDIAR07,ARCH-MEDIAR08,ARCH-RENDERR13,ARCH-RENDERR15,ARCH-RENDERR20,NET-FAILR24,NET-PERFR01,NET-PERFR02,NET-PERFR04,NET-RECOR23,NET-REVR07,NET-STOPR21,R-GDD04,TS-PDR01,TS-PDR02,TS-PDR03,TS-PDR04,TS-PDR05,TS-PDR06,TS-PDR07,TS-PDR08,TS-PDR09,TS-PDR11,UX-R08 |
| MP12 | S01–S22 | AC01,AC03,AC04,AC05,AC06,AC07,AC08,AC09,AC10,AC11,AC12,AC13,AC14 | MP-A20 | ARCH-PRR11,ARCH-TESTR01,R-GDD07,R-GDD09,TS-PDR10,TS-PDR12 |
| TR10-LAB | S18,S19 | AC04,AC05,AC14 | TR10 scoped lifecycle child; allocate exact lab subset before READY; TAA-A07 | PARTIAL; inherit TR10 source evidence obligations, not whole physical pass |
| QA01 | S01–S22 | AC01–AC14 | 8.27 §3; exact source and evidence manifest | Individual applicable ledger/exit; no new direct risk closure |
| QA02 | S17,S22 | AC03,AC13 | TAA-S01; actual source and boundary audit | Individual applicable ledger/exit; no new direct risk closure |
| QA03 | S01,S04–S13,S20,S22 | AC05–AC09,AC11,AC12 | TAA-S02–05,S10; owner invariant audit | Individual applicable ledger/exit; no new direct risk closure |
| QA04 | S01–S03,S15–S22 | AC01,AC03–AC05,AC10–AC14 | TAA-S06–09,S11; actual client/network audit | Individual applicable ledger/exit; no new direct risk closure |
| QA05 | S01–S22 | AC01–AC14 | 8.27 §3; independent test quality and trace audit | Individual applicable ledger/exit; no new direct risk closure |
| QA06 | S01–S22 | AC01–AC14 | 8.27 §3; findings and authorized corrective child | Individual applicable ledger/exit; no new direct risk closure |
| QA07 | S01–S22 | AC01–AC14 | 8.27 M11 exit; audit dossier | Individual applicable ledger/exit; no new direct risk closure |
| TA01 | S01–S22 | AC01–AC14 | TAA-S13; individual oracle manifest | Individual applicable ledger/exit; no new direct risk closure |
| TA02 | S06,S17,S22 | AC03,AC06,AC09,AC11,AC13 | TAA-S01,S02 | Individual applicable ledger/exit; no new direct risk closure |
| TA03 | S01,S04–S16,S20–S22 | AC03,AC05–AC12 | TAA-S02–05,S10 | Individual applicable ledger/exit; no new direct risk closure |
| TA04 | S01–S03,S14–S17,S19,S21,S22 | AC01,AC03,AC06,AC10,AC13 | TAA-S05,S06 | Individual applicable ledger/exit; no new direct risk closure |
| TA05 | S01,S15,S16,S18–S22 | AC04,AC05,AC11–AC14 | TAA-S07,S08 | Individual applicable ledger/exit; no new direct risk closure |
| TA06 | S15,S16,S18–S20 | AC04,AC05,AC12,AC14 | TAA-S09,S10 | Individual applicable ledger/exit; no new direct risk closure |
| TA07 | S01–S22 | AC01,AC03–AC14 | TAA-S12 | Individual applicable ledger/exit; no new direct risk closure |
| TA08 | S01,S15–S22 | AC03–AC05,AC10–AC14 | TAA-S07,S11 | Individual applicable ledger/exit; no new direct risk closure |
| TA09 | S01–S22 | AC01–AC14 | TAA-S13; individual disposition | Individual applicable ledger/exit; no new direct risk closure |
| TA10 | S01–S22 | AC01–AC14 | TAA-S13; Q19; AC02/14 later release | Individual applicable ledger/exit; no new direct risk closure |
| CI01 | S01–S22 | AC01–AC14 | CR-A01 | TS-DTR05,TS-DTR12,TS-DTR04 |
| CI02 | S17–S19 | AC02,AC13,AC14 | CR-A02 | TS-DTR08,TS-DTR07 |
| CI03 | S01–S22 | AC01,AC03–AC14 | CR-A03,CR-A04 | TS-DTR02,TS-DTR03,ARCH-TESTR04,ARCH-TESTR20,TS-TDR09,TS-TDR11 |
| CI04 | S01–S22 | AC01,AC02,AC13,AC14 | CR-A05,CR-A06 | TS-DTR06,TS-DTR07,TS-TDR12,NET-TESTR23,TS-PDR03,ARCH-REVR01 |
| CI05 | S01–S22 | AC02,AC14 | CR-A07,CR-A08 | ARCH-DOCR02,NET-REVR01,TS-TDR10,NET-TESTR21 |
| RL01 | S14–S19 | AC02,AC04,AC14 | CR-A09,CR-A10,CR-A11 | R-GDD09,AD-R07,TS-R09,NET-PERFR01,NET-PERFR18,NET-PERFR21,NET-PERFR30,NET-PERFR31,TS-DTR08 |
| RL02 | S01–S22 | AC02,AC14 | CR-A12 | ARCH-DOCR02,ARCH-REVR01 |
| RL03 | S01–S22 | AC02 | CR-A13 | TS-DTR06,NET-REVR01 |
| RL04 | S01–S22 | AC01–AC14 | CR-A14,CR-A15 | R-GDD07,TS-TDR03,NET-REQR02,NET-REQR10,NET-PERFR22 |
| RL05 | S01–S22 | AC01–AC14 | CR-A16 | NET-TESTR22,NET-REVR01 |
| FD01 | S01–S22 | AC01–AC14 | CR-A17 | UX-R10,AD-R08 |
| FD02 | S01–S22 | AC01–AC14 | CR-A18 | ARCH-DOCR01,ARCH-DOCR03,ARCH-DOCR04,ARCH-DOCR10 |
| FD03 | S01–S22 | AC01–AC14 | CR-A19 | ARCH-REVR01,ARCH-REVR04,NET-REVR02 |

Original2695 unique risk obligations RA,1954 Critical,27 other individual source routes,714 noncritical REFINE,221 unnumbered sections with unresolved item-level review (not added to risk denominator). Original8.27 index 797 direct IDs via 276 exact assertions; seven TAA candidate additions,19 CR direct assertions => 302 distinct candidate assertion IDs, plus13 TAA suite groups counted separately. 42 direct CR risk IDs, 23 additional unique direct-linked original risks, total 820 of2695 with direct links, 1875 without (may still have source candidate oracles). None is actual pass, complete individual fixture/oracle design, or sufficient evidence. 714 REFINE and221 section reviews remain as source; candidate CR link alone does not promote REFINE. All critical candidate rows individually require exact owner/tier/oracle/fixture/tolerance and actual evidence. TAA gap additions do not resolve exact risk allocation yet; no false claim that 7 gaps are fully closed.

Roadmap risks: 534 prior through8.26 in 8.27 Appendix B,18 8.27 and20 8.28 =572 (456 Critical), plus 14 in8.29 =586 (465 Critical). Total numbered source+Roadmap 3281; no duplicates across namespaces, all open pending actual verification or explicit reviewed disposition. 8.30 risks added separately at review. Preserve exact RR-<ID> individual obligation and due gate, not family closure. Risk status, mapping status, assertion status and WP status independent. 8.27 index source line pinned to original baseline. Revalidate complete source rows/aliases and counts at8.30.

### Direct risk link delta from8.28

| Original risk | Existing 8.10–23 assertions | Added CR assertions |
| --- | --- | --- |
| AD-R07 | MP-A05 | CR-A09 |
| AD-R08 | MP-A15 | CR-A17 |
| ARCH-DOCR01 | — | CR-A18 |
| ARCH-DOCR02 | — | CR-A07,CR-A12 |
| ARCH-DOCR03 | — | CR-A18 |
| ARCH-DOCR04 | — | CR-A18 |
| ARCH-DOCR10 | — | CR-A18 |
| ARCH-REVR01 | — | CR-A06,CR-A12,CR-A19 |
| ARCH-REVR04 | — | CR-A19 |
| ARCH-TESTR04 | — | CR-A03 |
| ARCH-TESTR20 | — | CR-A04 |
| NET-PERFR01 | TR-A19,SS-A20,SV-A17,MA-A01,MP-A08 | CR-A10 |
| NET-PERFR18 | TR-A02 | CR-A10 |
| NET-PERFR21 | — | CR-A10 |
| NET-PERFR22 | — | CR-A15 |
| NET-PERFR30 | TR-A11,SV-A20 | CR-A10 |
| NET-PERFR31 | — | CR-A11 |
| NET-REQR02 | — | CR-A14 |
| NET-REQR10 | — | CR-A15 |
| NET-REVR01 | — | CR-A07,CR-A13,CR-A16 |
| NET-REVR02 | — | CR-A19 |
| NET-TESTR21 | — | CR-A08 |
| NET-TESTR22 | — | CR-A16 |
| NET-TESTR23 | — | CR-A05 |
| R-GDD07 | MP-A20 | CR-A14 |
| R-GDD09 | MP-A20 | CR-A09 |
| TS-DTR02 | FT-A04 | CR-A03 |
| TS-DTR03 | FT-A05 | CR-A03 |
| TS-DTR04 | FT-A01,FT-A02 | CR-A01 |
| TS-DTR05 | FT-A02 | CR-A01 |
| TS-DTR06 | FT-A11,FT-A18 | CR-A05,CR-A13 |
| TS-DTR07 | FT-A12 | CR-A02,CR-A05 |
| TS-DTR08 | FT-A03 | CR-A02,CR-A11 |
| TS-DTR12 | — | CR-A01 |
| TS-PDR03 | SS-A16,CP-A19,MP-A18 | CR-A06 |
| TS-R09 | — | CR-A09 |
| TS-TDR03 | TR-A14 | CR-A14 |
| TS-TDR09 | — | CR-A04 |
| TS-TDR10 | TR-A18 | CR-A08 |
| TS-TDR11 | TR-A19 | CR-A04 |
| TS-TDR12 | — | CR-A05 |
| UX-R10 | MP-A16 | CR-A17 |

### Roadmap risk delta through8.28

Original534 exact locators remain8.27 Appendix B. 38 new RR obligations resolved from8.27 §9 and8.28 §11; derive owner/fixture and due check before applicable READY. None closed.

| ID | Severity | Source |
| --- | --- | --- |
| ROAD-TAAR01 | Critical | 8.27 |
| ROAD-TAAR02 | Critical | 8.27 |
| ROAD-TAAR03 | Critical | 8.27 |
| ROAD-TAAR04 | Critical | 8.27 |
| ROAD-TAAR05 | High | 8.27 |
| ROAD-TAAR06 | Critical | 8.27 |
| ROAD-TAAR07 | Critical | 8.27 |
| ROAD-TAAR08 | Critical | 8.27 |
| ROAD-TAAR09 | High | 8.27 |
| ROAD-TAAR10 | Critical | 8.27 |
| ROAD-TAAR11 | Critical | 8.27 |
| ROAD-TAAR12 | Critical | 8.27 |
| ROAD-TAAR13 | Critical | 8.27 |
| ROAD-TAAR14 | Critical | 8.27 |
| ROAD-TAAR15 | Critical | 8.27 |
| ROAD-TAAR16 | Critical | 8.27 |
| ROAD-TAAR17 | Critical | 8.27 |
| ROAD-TAAR18 | High | 8.27 |
| ROAD-CRDR01 | High | 8.28 |
| ROAD-CRDR02 | Critical | 8.28 |
| ROAD-CRDR03 | Critical | 8.28 |
| ROAD-CRDR04 | Critical | 8.28 |
| ROAD-CRDR05 | Critical | 8.28 |
| ROAD-CRDR06 | Critical | 8.28 |
| ROAD-CRDR07 | Critical | 8.28 |
| ROAD-CRDR08 | High | 8.28 |
| ROAD-CRDR09 | Critical | 8.28 |
| ROAD-CRDR10 | Critical | 8.28 |
| ROAD-CRDR11 | Critical | 8.28 |
| ROAD-CRDR12 | Critical | 8.28 |
| ROAD-CRDR13 | High | 8.28 |
| ROAD-CRDR14 | High | 8.28 |
| ROAD-CRDR15 | Critical | 8.28 |
| ROAD-CRDR16 | Critical | 8.28 |
| ROAD-CRDR17 | Critical | 8.28 |
| ROAD-CRDR18 | Critical | 8.28 |
| ROAD-CRDR19 | Critical | 8.28 |
| ROAD-CRDR20 | High | 8.28 |

## 9. Execution sequence and outstanding conditions

First authorized actual WP F01 inventory, no dependency install before exact review F02. Stage9 F01–07, Stage10 F08, Stage11 F09/Q01 and independent risk-first branches, Stage12/13 after Q18, Stage14 after Q19, Stage15 after CI05 and exact permission, Stage16 after actual Q20. All currently DRAFT; F01 is first graph root, not automatically READY. Exact environment and repo state, actual scripts/permissions/allowed files/source docs and negative controls before action. All original G1–4/G9 BLOCKED; G5–8/G10 NOT_RUN. Missing actual native load/work, owner schemas, safe input, approved SDK and public route, physical devices/testers, W2 budgets, actual evidence, final assets/licenses/legal/hosting and explicit publication permission unresolved. No automatic provider default or paid TURN, no source changes or all-file scaffold. 8.25 DoR/DoD, 8.26 WIP/change control,8.27 failure/evidence,8.28 release and rollback remain. Risk-first independent allowed work if blocker; no gate, scope, physical or safety downgrade.

## 10. New planning risks

| ID | Risk | Severity | Candidate individual mitigation / oracle |
| --- | --- | --- | --- |
| ROAD-CMRR01 | Duplicate or missing package in consolidated register | Critical | Exact alias/WP bijection and source count |
| ROAD-CMRR02 | Q19 or Q20 treated as empty placeholder after later packages | Critical | Exact TA10/RL05 evidence producer edges |
| ROAD-CMRR03 | Release exit circularly requires its own G10 PASS | Critical | Prepublish eligibility vs postpublish Q20/G10 disposition |
| ROAD-CMRR04 | FD03 omitted as final graph target | High | All active finite nodes reach FD03; distinct release target |
| ROAD-CMRR05 | F10 or corrective work silently included/excluded as known total | High | Separate per-instance/unknown estimates; rebaseline actual |
| ROAD-CMRR06 | Conditional Delta branch counted as mandatory or implicit fallback | Critical | Two validated graphs and explicit predicate |
| ROAD-CMRR07 | IT label replaces actual typed prerequisites | Critical | Actual DAG and scoped source predicates |
| ROAD-CMRR08 | Earlier reported aggregate AC status conflicts with exact rows | High | Recount exact baseline and preserve row statuses |
| ROAD-CMRR09 | Scope impact tag mistaken for original requirement-to-AC trace | Critical | Retain exact8.1 mapping and separate candidate tags |
| ROAD-CMRR10 | Candidate assertion count claimed as closed individual risk coverage | Critical | Exact risk index and unresolved oracles; no gate promotion |
| ROAD-CMRR11 | Stage9 CI discrepancy silently resolved by changing historical plan | High | Explicit conservative local contract, unresolved literal workflow authorization |
| ROAD-CMRR12 | New roadmap risk omitted from audit obligation ledger | Critical | RR delta index and actual due gate review |
| ROAD-CMRR13 | Full estimate converted into completion date | High | RP scenario only; no external waiting/capacity |
| ROAD-CMRR14 | Documentation handoff inferred as implementation readiness | Critical | Stage9 separately authorized and actual DoR before READY |

All OPEN. Static audit: 193 aliases/unique WPs,24 IT+template,16 M,20 Q,10 G, 352 unconditional and2 conditional edge pairs, both complete DAG variants acyclic, all active nodes reach FD03, no reversed iteration pair. Exact scope/AC rows, original risk obligations and question locators checked by parsing pinned registers; source code/runtime/physical tests not performed. Re-estimates provisional, exact F10 and corrective child workload not included, external predicates unknown. Decisions taken here: canonical consolidation/trace tags for later WPs, gate exit interpretation, estimate/graph recomputation and explicit reconciliation, no unapproved new work. 8.30 full document/link/ID/requirement/risk/graph audit and Stage9 handoff remain. Next **8.30 — Roadmap Review & Foundation Handoff**.
