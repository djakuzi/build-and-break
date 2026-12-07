# Rivet Paradox — Cross-Domain Risk Dependencies & Gates

## 8.9 — Cross-Domain Risk Dependencies & Gates

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main d815933a1bf164e49b6340ed36a6f54497fe8872.  
**Status:** dependency and gate planning; no implementation, practical qualification or risk closure.  
**Sources:** [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [07-network-risk-backlog-foundation-and-protocol](07-network-risk-backlog-foundation-and-protocol.md), [08-network-risk-backlog-sync-and-recovery](08-network-risk-backlog-sync-and-recovery.md), [scope](01-scope-and-acceptance-baseline.md), [delivery](02-delivery-strategy-and-milestone-model.md), [evidence model](03-risk-prioritization-and-evidence-model.md), [plan](00-roadmap-plan.md), [architecture review](../06-architecture/42-architecture-review.md), [network review](../07-networking/52-networking-architecture-review.md).

## 1. Consolidation and alternatives

Read the five actual committed backlog files at the pinned revision. Recount definition rows with source-specific severity layouts: Russian/English categories, Art review without severity, 7.45 security severity-before-risk layout. Source-qualified risk key retains repository + original document + original ID; only canonical lookup changes for 7.46. No original document or prior backlog is rewritten. Cross-domain links below are intentionally representative, not an exhaustive pairwise causal graph for all 2,695 rows. The complete source-specific inventory and candidate assertions remain in 8.4–8.8 and must be carried forward, not replaced by clusters.

| Alternative | Decision |
| --- | --- |
| Deduplicate similar wording or IDs | Reject: lose source and separate oracle obligations |
| Sort all rows by severity | Reject as sole policy: due and dependency impact differ |
| Require every G1–G10 globally before any work | Reject: unrelated work blocked and cyclic planning |
| Scoped gate instances + linked failure modes + explicit hard prerequisites | Accept: preserve individual trace and support parallel investigation |

| Backlog | Source rows | Critical | Other |
| --- | ---: | ---: | ---: |
| [8.4](04-design-and-technology-risk-backlog.md) | 252 | 39 | 213 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | 593 | 406 | 187 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | 334 | 240 | 94 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | 807 | 685 | 122 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | 709 | 584 | 125 |
| Total | 2695 | 1954 | 741 |

221 unnumbered source question sections retained separately (189 GDD,15 Art,17 UX, according to 8.4 inventory; not a fresh source-heading recount here). 1,954 individual critical candidate assertions are PARTIAL, not executed. Of 741 others, 27 named GDD/Art/UX entries already have row-specific closure routes; 714 require further individual refinement beyond family route. All original risks remain OPEN. Roadmap's own 135 pre-8.9 risks are separate, not part of the 2,695 denominator. No aggregate assertion execution coverage claimed.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-XDG01 | Lossless consolidation |
| ROAD-XDG02 | Canonical identity and historical aliases |
| ROAD-XDG03 | Independent severity and dependency priority |
| ROAD-XDG04 | Shared failure-mode links without deduplication |
| ROAD-XDG05 | Scoped gate instances |
| ROAD-XDG06 | Acyclic qualification dependency graph |
| ROAD-XDG07 | Independent foundation branches |
| ROAD-XDG08 | Actual neutralization or safe end |
| ROAD-XDG09 | Full-first scoped evidence |
| ROAD-XDG10 | Early shared Local and Remote separation |
| ROAD-XDG11 | Per-risk closure and invalidation |
| ROAD-XDG12 | Permission and scope-preserving failure policy |

## 3. Qualification dependency model

Q01–Q20 are planning-level qualification/delivery checkpoints, NOT final WP IDs, gate IDs or a change to M00–M15. Each hard prerequisite below applies to the stated exit evidence, not every preparatory planning activity. Stage9 locked tooling and Stage10 agent/documentation guardrails must precede authorized Stage11 production experiments (M02 onward). Stage8 only specifies plans. Within Q08, terms/profile approval can proceed independently of SDK testing; real connection requires both approved profile and relevant adapter conformance. Within Q15, headless/codec benchmarks may run before Q14; only integrated W2 remote qualification requires Q14. Within Q16, owner schema/Blueprint design may start earlier; completion of Solo follows early shared proof. No circular dependency on complete G3/G5/G7 to begin a thin slice.

| Checkpoint | Output | Plan | Milestone | Owner | Gate instance / family | Hard predecessor(s) | Exit evidence target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q01 | Toolchain/headless contract | 8.10 | M00/M02 | Foundation | G6 | — | Locked actual build, declaration closure, two independent headless instances; negative import tests |
| Q02 | Native physics small fixture | 8.11 | M02 | Engine | G5-small | Q01 | Native bodies/constraints, finite state and declared mass/inertia tolerances |
| Q03 | Structural graph / merge-split | 8.11 | M02 | Engine / Game Structure | G5-structure | Q02 | Alternate path and final-edge split, no partial P11 publication; native continuity |
| Q04 | Gameplay prototype | 8.12 | M03 | Game / UX | G3/G5-small | Q03 | Build/test/use/break/improve through minimum control, actual playable observations |
| Q05 | Exact semantic schema subset | 8.13 | M02 | Game domain owners / Match | G3-thin | Q01 | Concrete supported kinds, strict owner predicates and bounded fixtures; unsupported default deny |
| Q06 | Safe input transition | 8.13 | M02 | Game Control / Match | G4-thin | Q05 | Actual neutral/revoked proof or nonadvancing end; pending FIFO and P11 fault tests |
| Q07 | Transport adapter conformance | 8.14 | M02 | Core Transport | G1 | Q01 | Pinned public API: ordered exact inline, identity, backpressure, HOL and actual release; controlled local evidence first |
| Q08 | Infrastructure approval and route qualification | 8.14 | M02 | Core Transport / privacy | G2 | Q07 | Approved profile before external calls; physical device route, no mandatory paid/account service |
| Q09 | Scoped state codec and atomic apply | 8.15/16 | M02/M04 | Game State / Match Sync | G3-thin/G5-small | Q03,Q05 | Full projection (not checkpoint), strict candidate validation and actual Limited apply |
| Q10 | Headless game foundation | 8.16 | M04 | Game / Engine | G6-integration | Q03,Q05,Q06,Q09 | Actual P11 ownership, independent instances, committed commands and controlled history |
| Q11 | Client and presentation foundation | 8.17 | M04 | Core / App / Presentation | G6/G8-local | Q10 | Browser lifecycle, action contexts, no visual canonical writer, cleanup |
| Q12 | Local playable machine | 8.18/19 | M05 | Game / Client | G5-small/G3-thin | Q04,Q11 | Build, drive, break, integrated minimum energy/signal/destruction; exact feature boundaries |
| Q13 | Shared Local thin slice | 8.20 | M06 | Match / Game | G7-local | Q12,Q06,Q09 | Two Player Matches, one Authority, common protocol via Local Transport; safe failure |
| Q14 | Shared Remote thin slice | 8.20 | M06 | Match / Core Transport | G7-remote | Q13,Q07,Q08 | Same scoped gameplay on two physical computers, actual delivery, recovery/end |
| Q15 | W1/W2 full-first qualification | 8.15/20/22 | M02/M06/M08 | Performance / Engine / Match | G5-W1/W2 | Q09,Q12,Q14 | Authored W1/W2 CPU/heap/native/size/cadence/HOL with real network; W3 exploratory |
| Q16 | Complete domain contracts / Solo + Blueprint | 8.21 | M07 | Game / Storage / App | G3-complete/G6 | Q14,Q10 | All applicable command/state/config/Blueprint leaves; atomic import/restore; transport-free Solo |
| Q17 | Complete shared modes and Arena | 8.22 | M08 | Match / Game Modes | G4/G7/G8 | Q16,Q15 | All shared scenarios, terminal rules and safe reconnect/end, physical devices |
| Q18 | MVP content and integration | 8.23 | M09/M10 | App / Art / Audio / Game | G5/G7/G8 | Q17 | All22 MVP items, all14 AC planned/observed as applicable; W2 on final content |
| Q19 | Actual audit and risk evidence | 8.27 | M11/M12 | Verification / all owners | G8/G9 | Q18 | Per-risk exact assertions, 100 lifecycle cycles / 30min soak, scope/security, actual tests |
| Q20 | CI / release qualification | 8.28 | M13/M14 | CI / Release | G10 | Q19 | Same candidate artifact, CI and audit proof, approved publication; separate final docs M15 |

Topological order verified: Q01 → Q02 → Q03 → Q04 → Q05 → Q06 → Q07 → Q08 → Q09 → Q10 → Q11 → Q12 → Q13 → Q14 → Q15 → Q16 → Q17 → Q18 → Q19 → Q20. This is one valid order, not a serial schedule. The graph has 20 nodes and 32 hard edges. No durations, staffing or calendar critical path asserted.

The early independent branches after Q01 are native physics Q02→Q03, domain Q05→Q06, and adapter Q07 with Q08 approval work. Minimum gameplay Q04 can prove usability without a remote provider. Q09 joins semantic and structural contracts. Q13 proves local common protocol before Q14 remote proof. Q15 final remote performance cannot be replaced by local codec evidence. A negative result stops the dependent exit checkpoint, not unrelated permitted work; any partial prep is separately labeled, never an early PASS.

## 4. Gate register and stop/go

| Family | Meaning | Current | Evidence checkpoint(s) | Holds | Required proof | Failure disposition |
| --- | --- | --- | --- | --- | --- | --- |
| G1 | Actual transport | BLOCKED | Q07 | Q14/Q17 | Pinned adapter inline ordering, source identity, size, custody, HOL and real delivery evidence | Adapter rework or reviewed alternative; independent physics continues |
| G2 | Infrastructure | BLOCKED | Q08 | Q14/Q17 | Approved endpoints, terms/privacy/limits, no mandatory account/paid service; physical route proof | No unapproved provider or automatic TURN; hold remote |
| G3 | Domain schemas | BLOCKED | Q05/Q09/Q16 | Q10/Q13/Q17 | Owner-approved concrete command, held, result, projection, delta if enabled, event, config, Blueprint, reason leaves + strict runtime fixtures | Disable unsupported leaves; block dependent feature, no scope removal |
| G4 | Safe recovery | BLOCKED | Q06 | Q13/Q14/Q17 | Actual neutral/revoked proof or explicit nonadvancing end; exact pending FIFO, P11, fault and fresh input | End safely if proof unavailable, never hidden tick |
| G5 | W2 feasibility | NOT_RUN | Q02/Q03/Q15 | Q17/Q18 | Separate small/structure/W1/W2/Full/conditional Delta evidence; real budgets; W3 exploratory | Optimize or review design; no unauthorized truncation or cap |
| G6 | Source independence | NOT_RUN | Q01/Q10/Q11 | Q13/Q16 | Actual imports, declarations, SFC, dynamic closure, headless independent games and transport-free Solo | Fix boundaries before integrating dependent layers |
| G7 | Shared vertical slice | NOT_RUN | Q13/Q14/Q17 | Q16/Q18 | Separate Local and physical Remote evidence; one Authority, actual P11, scoped state, Sandbox/Arena acceptance | Hold shared milestone; Local cannot substitute for Remote |
| G8 | Cleanup/security | NOT_RUN | Q07/Q11/Q17/Q19 | Q20 | Strict parse/fuzz, identity/scope, browser lifecycle,100 cycles and30min soak, actual resource quarantine/release | Quarantine unresolved custody and deny unsafe path; rework |
| G9 | Risk evidence | BLOCKED | Q19 | Q20 | All applicable row-level scenario/assertion/oracle/current evidence or explicitly authorized residual disposition | Unmapped/missing evidence stays open; no inferred pass |
| G10 | Release | NOT_RUN | Q20 | M14 | Stage12/13/14 audit/test/CI on same release artifact plus explicit release permission | No publication; preserve candidate and findings |

All ten aggregate gates retain the 7.52 status. Sub-instance names above are planning labels, not new gate meanings. Q checkpoints are NOT_RUN or BLOCKED as appropriate, no actual PASS. G4 fail-closed terminal behavior is required; safe termination is not evidence that reconnect/continuation works. If safe continuation cannot be qualified, review the design and keep the applicable recovery acceptance blocked. G9 requires current artifact and scope, independent oracle, exact outcome, no missing risk disguised as accepted. Release requires explicit permission; no spend, account or service activation implied.

## 5. Cross-domain failure-mode links

These edges connect source risks to shared evidence obligations. They are many-to-many, not aliases or duplicate removal. The shared fixture must expose each row's own condition; a single cluster result cannot close every member automatically.

| Cluster | Failure mode | Due checkpoints | Source risk IDs (canonical) | Shared evidence direction |
| --- | --- | --- | --- | --- |
| X01 | Source neutrality and actual build | Q01,Q10,Q11 | TS-NTR04,ARCH-PRR01,ARCH-PRR11,NET-REQR04 | Actual source/declaration closure and headless/solo negative transport factory; no Game role or SDK |
| X02 | Native physics and structural continuity | Q02,Q03,Q04,Q12 | R-GDD01,ARCH-PRR05,ARCH-STRUCTR02 | Alternative link, last link, native merge/split and fault oracle; independent mass/COM/inertia tolerances |
| X03 | Commit, ownership and history | Q05,Q09,Q10,Q16 | R-GDD05,ARCH-PRR04,ARCH-PRR06,ARCH-PRR07,ARCH-HISTR05 | One effect at P11; rejected restore no mutation; no shared mutable/native history; committed result not undone by delivery |
| X04 | Input and safe recovery | Q06,Q13,Q14,Q17 | UX-R02,ARCH-INPUTR06,NET-INPR16,NET-INPR17,NET-RECOR22 | Non-neutral input + interrupted pending release, actual safe proof or no advancing resume |
| X05 | Transport and infrastructure | Q07,Q08,Q14 | R-GDD04,TS-NTR01,TS-NTR02,TS-NTR03,TS-TDR03,NET-TRYR01 | Ordered delivery and real routes on distinct devices; approved profile; local offer != remote receipt != commit |
| X06 | Projection and state resync | Q05,Q09,Q13,Q14 | R-GDD03,ARCH-PROJR02,NET-SYNCR02,NET-RESR01 | Full-first scope, exact candidate validity, reject malformed current frame, no hidden data or native restore |
| X07 | Capacity and native custody | Q07,Q15,Q18,Q19 | R-GDD02,AD-R02,AD-R03,NET-RSRCR01,NET-PERFR02,NET-PERFR30 | Measure actual SDK/heap custody, encoded Full size and cadence; no truncation or assumption that logical queues cap native memory |
| X08 | Presentation / browser lifecycle | Q11,Q12,Q18,Q19 | AD-R04,UX-R03,ARCH-RENDERR01,ARCH-SETUPR04,NET-BROWR02 | Read-only projection, no stale visuals/input, actual cleanup and fresh session |
| X09 | Arena, persistence and content rules | Q05,Q16,Q17,Q18 | R-GDD06,UX-R05,UX-R07,AD-R05 | Exact phase/budget/terminal/spawn rules, atomic Blueprint and RP-01 scenario; no unknown winner |
| X10 | Security and release evidence | Q07,Q08,Q19,Q20 | NET-SECR03,NET-REVR14,R-GDD09,AD-R07,TS-DTR08 | Artifact-specific security and source evidence, exact per-risk oracle, license/name review before publication |

### Representative exact source locators

| Canonical ID | Original ID | Source | Source line | Severity |
| --- | --- | --- | ---: | --- |
| TS-NTR04 | TS-NTR04 | [source](../05-tech-stack/17-networking-technologies.md) | 320 | Critical |
| ARCH-PRR01 | ARCH-PRR01 | [source](../06-architecture/01-architecture-principles.md) | 331 | Critical |
| ARCH-PRR11 | ARCH-PRR11 | [source](../06-architecture/01-architecture-principles.md) | 341 | Critical |
| NET-REQR04 | NET-REQR04 | [source](../07-networking/01-networking-requirements.md) | 407 | Critical |
| R-GDD01 | R-GDD01 | [source](../02-game-design/19-gdd-review.md) | 166 | High |
| ARCH-PRR05 | ARCH-PRR05 | [source](../06-architecture/01-architecture-principles.md) | 335 | Critical |
| ARCH-STRUCTR02 | ARCH-STRUCTR02 | [source](../06-architecture/17-structural-graph-and-assemblies.md) | 494 | Critical |
| R-GDD05 | R-GDD05 | [source](../02-game-design/19-gdd-review.md) | 170 | High |
| ARCH-PRR04 | ARCH-PRR04 | [source](../06-architecture/01-architecture-principles.md) | 334 | Critical |
| ARCH-PRR06 | ARCH-PRR06 | [source](../06-architecture/01-architecture-principles.md) | 336 | Critical |
| ARCH-PRR07 | ARCH-PRR07 | [source](../06-architecture/01-architecture-principles.md) | 337 | Critical |
| ARCH-HISTR05 | ARCH-HISTR05 | [source](../06-architecture/26-state-history-and-recovery.md) | 400 | Critical |
| UX-R02 | UX-R02 | [source](../04-ui-ux/18-ui-ux-review.md) | 152 | High |
| ARCH-INPUTR06 | ARCH-INPUTR06 | [source](../06-architecture/29-input-and-action-architecture.md) | 406 | Critical |
| NET-INPR16 | NET-INPR16 | [source](../07-networking/29-command-results-and-input-recovery.md) | 241 | Critical |
| NET-INPR17 | NET-INPR17 | [source](../07-networking/29-command-results-and-input-recovery.md) | 242 | Critical |
| NET-RECOR22 | NET-RECOR22 | [source](../07-networking/42-reconnection-and-session-recovery.md) | 265 | Critical |
| R-GDD04 | R-GDD04 | [source](../02-game-design/19-gdd-review.md) | 169 | High |
| TS-NTR01 | TS-NTR01 | [source](../05-tech-stack/17-networking-technologies.md) | 317 | Critical |
| TS-NTR02 | TS-NTR02 | [source](../05-tech-stack/17-networking-technologies.md) | 318 | Critical |
| TS-NTR03 | TS-NTR03 | [source](../05-tech-stack/17-networking-technologies.md) | 319 | Critical |
| TS-TDR03 | TS-TDR03 | [source](../05-tech-stack/20-testing-and-diagnostics.md) | 342 | Critical |
| NET-TRYR01 | NET-TRYR01 | [source](../07-networking/08-trystero-integration.md) | 428 | Critical |
| R-GDD03 | R-GDD03 | [source](../02-game-design/19-gdd-review.md) | 168 | High |
| ARCH-PROJR02 | ARCH-PROJR02 | [source](../06-architecture/27-participant-state-and-external-projections.md) | 422 | Critical |
| NET-SYNCR02 | NET-SYNCR02 | [source](../07-networking/30-state-synchronization-architecture.md) | 236 | Critical |
| NET-RESR01 | NET-RESR01 | [source](../07-networking/36-state-validation-and-resynchronization.md) | 224 | Critical |
| R-GDD02 | R-GDD02 | [source](../02-game-design/19-gdd-review.md) | 167 | High |
| AD-R02 | AD-R02 | [source](../03-art-direction/16-art-direction-review.md) | 156 | Unclassified |
| AD-R03 | AD-R03 | [source](../03-art-direction/16-art-direction-review.md) | 157 | Unclassified |
| NET-RSRCR01 | NET-RESR01 | [source](../07-networking/46-network-resource-protection-and-diagnostics.md) | 233 | Critical |
| NET-PERFR02 | NET-PERFR02 | [source](../07-networking/47-network-performance-and-infrastructure-budgets.md) | 215 | Critical |
| NET-PERFR30 | NET-PERFR30 | [source](../07-networking/47-network-performance-and-infrastructure-budgets.md) | 243 | High |
| AD-R04 | AD-R04 | [source](../03-art-direction/16-art-direction-review.md) | 158 | Unclassified |
| UX-R03 | UX-R03 | [source](../04-ui-ux/18-ui-ux-review.md) | 153 | High |
| ARCH-RENDERR01 | ARCH-RENDERR01 | [source](../06-architecture/30-renderer-and-presentation.md) | 413 | Critical |
| ARCH-SETUPR04 | ARCH-SETUPR04 | [source](../06-architecture/37-application-lifecycle-and-setup.md) | 348 | Critical |
| NET-BROWR02 | NET-BROWR02 | [source](../07-networking/44-browser-lifecycle-and-network-cleanup.md) | 222 | Critical |
| R-GDD06 | R-GDD06 | [source](../02-game-design/19-gdd-review.md) | 171 | Medium |
| UX-R05 | UX-R05 | [source](../04-ui-ux/18-ui-ux-review.md) | 155 | High |
| UX-R07 | UX-R07 | [source](../04-ui-ux/18-ui-ux-review.md) | 157 | High |
| AD-R05 | AD-R05 | [source](../03-art-direction/16-art-direction-review.md) | 159 | Unclassified |
| NET-SECR03 | NET-SECR03 | [source](../07-networking/45-network-security-and-privacy.md) | 202 | Critical |
| NET-REVR14 | NET-REVR14 | [source](../07-networking/52-networking-architecture-review.md) | 396 | Critical |
| R-GDD09 | R-GDD09 | [source](../02-game-design/19-gdd-review.md) | 174 | Unclassified |
| AD-R07 | AD-R07 | [source](../03-art-direction/16-art-direction-review.md) | 161 | Unclassified |
| TS-DTR08 | TS-DTR08 | [source](../05-tech-stack/19-development-toolchain.md) | 353 | High |

## 6. Priority and due rules

PRIO-0 = investigate before affected foundational gate, not all Critical. PRIO-1 = verify before nearest affected slice; PRIO-2 = integrated qualification before relevant milestone; PRIO-3 = later due/release review, never exempt. Unknown mandatory dependency receives investigation before dependent work. Source severity never changes automatically. The following effective noncritical blockers are promoted or explicitly retained as early candidates, not reclassified: R-GDD01/02/03/04/05 (physics/performance/authority/transport/restore), AD-R02/03 (visual workload/assets), UX-R02 (input), TS-DTR08 (supply chain/permissions; verify before relevant install or release), NET-PERFR30 (provider terms, before profile approval). R-GDD06 and UX-R05 require owner rules before affected Arena contracts; R-GDD09 and AD-R07 remain release blockers even though late due. Exact source details in 8.4/8.8. Treat optional Delta, prediction, extrapolation or historical compensation as conditional/negative fixtures only, not new features.

### Existing early investigation candidates (241)

Recounted and resolved all 241 explicitly listed architecture/network early seeds (51 +45 +67 +78). Retain their source-specific routes and use Q/G gates to prioritize, not a new assertion of 241 independent blockers. Technology/design early routes are in 8.4 and are not added to this count.

- [8.5](05-architecture-risk-backlog-core-and-game.md): ARCH-PRR01, ARCH-PRR05, ARCH-PRR07, ARCH-PRR10, ARCH-PRR11, ARCH-RPR01, ARCH-RPR03, ARCH-MDR01, ARCH-MDR02, ARCH-MDR03, ARCH-MDR09, ARCH-ENGR05, ARCH-ENGR09, ARCH-ENGR12, ARCH-MATHR07, ARCH-ECSR03, ARCH-ECSR07, ARCH-PHYR01, ARCH-PHYR02, ARCH-PHYR03, ARCH-PHYR05, ARCH-PHYR06, ARCH-PHYR10, ARCH-PHYR14, ARCH-PHYR15, ARCH-GAMER01, ARCH-GAMER10, ARCH-GAMER11, ARCH-PCER04, ARCH-SYSR06, ARCH-SYSR12, ARCH-CHARR02, ARCH-BUILDR16, ARCH-STRUCTR02, ARCH-STRUCTR09, ARCH-STRUCTR10, ARCH-STRUCTR15, ARCH-STRUCTR17, ARCH-MACHR04, ARCH-MACHR05, ARCH-ENERR13, ARCH-DMGR04, ARCH-DMGR13, ARCH-STATER06, ARCH-STATER10, ARCH-STATER11, ARCH-STATER16, ARCH-HISTR16, ARCH-PROJR02, ARCH-PROJR03, ARCH-PROJR12.
- [8.6](06-architecture-risk-backlog-client-and-integration.md): ARCH-CORER03, ARCH-CORER05, ARCH-CORER06, ARCH-INPUTR06, ARCH-INPUTR11, ARCH-INPUTR14, ARCH-INPUTR17, ARCH-INPUTR21, ARCH-RENDERR01, ARCH-RENDERR02, ARCH-RENDERR13, ARCH-RENDERR17, ARCH-MEDIAR05, ARCH-MEDIAR07, ARCH-MEDIAR11, ARCH-STORER08, ARCH-STORER11, ARCH-STORER12, ARCH-STORER20, ARCH-MATCHR01, ARCH-MATCHR03, ARCH-MATCHR07, ARCH-MATCHR10, ARCH-MATCHR13, ARCH-MATCHR16, ARCH-MATCHR17, ARCH-APPR02, ARCH-APPR16, ARCH-FEATR05, ARCH-FEATR07, ARCH-UIR15, ARCH-SETUPR04, ARCH-SETUPR14, ARCH-SETUPR15, ARCH-SETUPR19, ARCH-STYLER04, ARCH-TESTR03, ARCH-TESTR07, ARCH-TESTR12, ARCH-TESTR18, ARCH-TESTR21, ARCH-DOCR06, ARCH-TREER10, ARCH-REVR02, ARCH-REVR04.
- [8.7](07-network-risk-backlog-foundation-and-protocol.md): NET-REQR04, NET-REQR05, NET-REQR06, NET-REQR13, NET-REQR19, NET-PRR01, NET-AUTHR01, NET-AUTHR09, NET-AUTHR17, NET-TRUSTR17, NET-TRUSTR24, NET-EXECR06, NET-EXECR10, NET-TRR15, NET-TRR16, NET-TRR18, NET-TRR19, NET-RTCR01, NET-RTCR07, NET-RTCR12, NET-RTCR20, NET-TRYR01, NET-TRYR09, NET-TRYR14, NET-TRYR15, NET-TRYR18, NET-TRYR19, NET-TRYR20, NET-TRYR25, NET-TRYR27, NET-SIGR01, NET-SIGR07, NET-SIGR27, NET-ICER09, NET-ICER27, NET-LIFER13, NET-LIFER18, NET-LIFER24, NET-DELR01, NET-DELR06, NET-DELR10, NET-DELR13, NET-IDR23, NET-INVR26, NET-ADMR11, NET-ADMR25, NET-COMPR06, NET-COMPR08, NET-COMPR21, NET-STARTR17, NET-SERR08, NET-SERR09, NET-SERR15, NET-SEQR07, NET-SEQR10, NET-RELR08, NET-QUER01, NET-QUER25, NET-QUER26, NET-TIMER10, NET-TIMER18, NET-CMDR19, NET-CMDR25, NET-SCHR18, NET-INPR16, NET-INPR17, NET-INPR27.
- [8.8](08-network-risk-backlog-sync-and-recovery.md): NET-SYNCR02, NET-SYNCR05, NET-SYNCR11, NET-SYNCR15, NET-SYNCR28, NET-FULLR10, NET-FULLR13, NET-FULLR24, NET-DELTAR01, NET-DELTAR10, NET-DELTAR21, NET-DELTAR23, NET-ENTR01, NET-ENTR18, NET-STRUCTR05, NET-STRUCTR12, NET-STRUCTR25, NET-GAMER12, NET-GAMER15, NET-GAMER18, NET-RESR01, NET-RESR02, NET-RESR09, NET-RESR21, NET-LATR15, NET-LATR19, NET-VISR01, NET-VISR05, NET-PREDR18, NET-LAGR01, NET-FAILR06, NET-FAILR13, NET-FAILR15, NET-FAILR16, NET-RECOR01, NET-RECOR05, NET-RECOR09, NET-RECOR11, NET-RECOR22, NET-RECOR23, NET-RECOR25, NET-STOPR01, NET-STOPR11, NET-STOPR14, NET-STOPR22, NET-BROWR02, NET-BROWR15, NET-BROWR16, NET-BROWR22, NET-SECR03, NET-SECR11, NET-SECR19, NET-SECR27, NET-RSRCR01, NET-RSRCR06, NET-RSRCR13, NET-RSRCR15, NET-RSRCR17, NET-RSRCR32, NET-PERFR02, NET-PERFR03, NET-PERFR06, NET-PERFR09, NET-PERFR11, NET-PERFR14, NET-PERFR18, NET-INTR01, NET-INTR25, NET-CONR01, NET-CONR17, NET-TREER04, NET-TESTR01, NET-TESTR12, NET-TESTR20, NET-REVR04, NET-REVR06, NET-REVR10, NET-REVR14.

## 7. Scope, recovery and performance precedence

- All22 MVP scope items and14 AC remain mandatory; three scenarios and common semantic mechanics. No removal because a prototype is reduced.
- Engine/Game never know networking roles, transport, SDK, browser or protocol; single Full Authority and separate Limited Game per player. Solo direct semantic API; no transport initialization.
- Fixed 60Hz simulation; only actual P11 authoritative commit; queued release or transport acceptance does not prove semantic effect. No hidden ticks, no automatic rollback after partial native/domain fault.
- Trusted checkpoint/history distinct from untrusted Blueprint and scoped Full/Delta. Full-first; qualify actual W1/W2; W3 exploratory. Delta needs separate evidence and change review where applicable.
- Review 7.52 supersessions: ordinary sender burst32 KiB/32 messages; transfer2.5 MiB, staging4 MiB; new wire counter only for new binding generation, semantic ordinal survives; no TimingHint; mandatory InputLeaseRef; separate Startup/Recovery barriers; 603/604 after actual active Run recovery;100 lifecycle cycles.
- No Host migration or mandatory paid TURN; approved route profile before provider use. No registration requirement. No actual conformance, provider terms, device reachability, or performance asserted here.

## 8. Full source-family index (row count reconciliation)

The original backlog tables remain the authoritative detailed risk and assertion routes. The index below recounts actual definition rows grouped by the source heading; link points to original source when parsed, otherwise the containing backlog. All noncritical rows and unresolved questions remain inputs. No family count is a proof of mitigation.

| Backlog | Source section | Rows | Critical | Other |
| --- | --- | ---: | ---: | ---: |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.1 01-technical-requirements.md](../05-tech-stack/01-technical-requirements.md) | 10 | 0 | 10 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.2 02-target-platform.md](../05-tech-stack/02-target-platform.md) | 10 | 0 | 10 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.3 03-programming-language.md](../05-tech-stack/03-programming-language.md) | 8 | 0 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.4 04-game-engine-strategy.md](../05-tech-stack/04-game-engine-strategy.md) | 9 | 0 | 9 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.5 05-rendering-engine.md](../05-tech-stack/05-rendering-engine.md) | 10 | 0 | 10 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.6 06-physics-engine.md](../05-tech-stack/06-physics-engine.md) | 12 | 4 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.7 07-ecs-and-game-core-libraries.md](../05-tech-stack/07-ecs-and-game-core-libraries.md) | 10 | 2 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.8 08-mathematics.md](../05-tech-stack/08-mathematics.md) | 10 | 1 | 9 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.9 09-simulation-technologies.md](../05-tech-stack/09-simulation-technologies.md) | 12 | 4 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.10 10-frontend-framework.md](../05-tech-stack/10-frontend-framework.md) | 10 | 0 | 10 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.11 11-ui-and-styling.md](../05-tech-stack/11-ui-and-styling.md) | 10 | 0 | 10 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.12 12-state-management.md](../05-tech-stack/12-state-management.md) | 10 | 2 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.13 13-input-technologies.md](../05-tech-stack/13-input-technologies.md) | 10 | 2 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.14 14-audio-technologies.md](../05-tech-stack/14-audio-technologies.md) | 10 | 0 | 10 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.15 15-assets-and-resource-pipeline.md](../05-tech-stack/15-assets-and-resource-pipeline.md) | 12 | 2 | 10 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.16 16-storage-and-serialization.md](../05-tech-stack/16-storage-and-serialization.md) | 12 | 4 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.17 17-networking-technologies.md](../05-tech-stack/17-networking-technologies.md) | 14 | 5 | 9 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.18 18-localization-and-accessibility.md](../05-tech-stack/18-localization-and-accessibility.md) | 10 | 2 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.19 19-development-toolchain.md](../05-tech-stack/19-development-toolchain.md) | 12 | 3 | 9 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.20 20-testing-and-diagnostics.md](../05-tech-stack/20-testing-and-diagnostics.md) | 12 | 4 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [5.21 21-performance-and-deployment.md](../05-tech-stack/21-performance-and-deployment.md) | 12 | 4 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [8. Named GDD review risks](../02-game-design/19-gdd-review.md) | 9 | 0 | 9 |
| [8.4](04-design-and-technology-risk-backlog.md) | [10. Named Art Direction review risks](../03-art-direction/16-art-direction-review.md) | 8 | 0 | 8 |
| [8.4](04-design-and-technology-risk-backlog.md) | [12. Named UI/UX review risks](../04-ui-ux/18-ui-ux-review.md) | 10 | 0 | 10 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.1 01-architecture-principles.md](../06-architecture/01-architecture-principles.md) | 14 | 8 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.2 02-repository-and-package-architecture.md](../06-architecture/02-repository-and-package-architecture.md) | 12 | 4 | 8 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.3 03-module-and-dependency-architecture.md](../06-architecture/03-module-and-dependency-architecture.md) | 14 | 7 | 7 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.4 04-contracts-and-ownership.md](../06-architecture/04-contracts-and-ownership.md) | 16 | 10 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.5 05-engine-core.md](../06-architecture/05-engine-core.md) | 14 | 9 | 5 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.6 06-mathematics-and-geometry.md](../06-architecture/06-mathematics-and-geometry.md) | 16 | 8 | 8 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.7 07-ecs-architecture.md](../06-architecture/07-ecs-architecture.md) | 18 | 11 | 7 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.8 08-physics-architecture.md](../06-architecture/08-physics-architecture.md) | 24 | 15 | 9 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.9 09-time-and-simulation-infrastructure.md](../06-architecture/09-time-and-simulation-infrastructure.md) | 18 | 9 | 9 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.10 10-game-core-and-public-api.md](../06-architecture/10-game-core-and-public-api.md) | 22 | 14 | 8 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.11 11-game-world-and-entities.md](../06-architecture/11-game-world-and-entities.md) | 20 | 13 | 7 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.12 12-game-definitions-and-catalog.md](../06-architecture/12-game-definitions-and-catalog.md) | 20 | 11 | 9 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.13 13-participants-commands-and-events.md](../06-architecture/13-participants-commands-and-events.md) | 22 | 15 | 7 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.14 14-game-systems-and-execution.md](../06-architecture/14-game-systems-and-execution.md) | 24 | 17 | 7 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.15 15-character-and-world-interaction.md](../06-architecture/15-character-and-world-interaction.md) | 24 | 16 | 8 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.16 16-construction-architecture.md](../06-architecture/16-construction-architecture.md) | 24 | 17 | 7 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.17 17-structural-graph-and-assemblies.md](../06-architecture/17-structural-graph-and-assemblies.md) | 28 | 22 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.18 18-machines-and-mechanical-systems.md](../06-architecture/18-machines-and-mechanical-systems.md) | 26 | 20 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.19 19-energy-architecture.md](../06-architecture/19-energy-architecture.md) | 28 | 20 | 8 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.20 20-signals-and-automation.md](../06-architecture/20-signals-and-automation.md) | 26 | 20 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.21 21-combat-damage-and-destruction.md](../06-architecture/21-combat-damage-and-destruction.md) | 28 | 22 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.22 22-anomalies-and-field-systems.md](../06-architecture/22-anomalies-and-field-systems.md) | 25 | 19 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.23 23-environment-modes-and-resources.md](../06-architecture/23-environment-modes-and-resources.md) | 27 | 21 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.24 24-blueprint-architecture.md](../06-architecture/24-blueprint-architecture.md) | 26 | 20 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.25 25-game-state-and-snapshots.md](../06-architecture/25-game-state-and-snapshots.md) | 28 | 22 | 6 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.26 26-state-history-and-recovery.md](../06-architecture/26-state-history-and-recovery.md) | 24 | 17 | 7 |
| [8.5](05-architecture-risk-backlog-core-and-game.md) | [6.27 27-participant-state-and-external-projections.md](../06-architecture/27-participant-state-and-external-projections.md) | 25 | 19 | 6 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.28 28-client-core-and-platform.md](../06-architecture/28-client-core-and-platform.md) | 20 | 12 | 8 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.29 29-input-and-action-architecture.md](../06-architecture/29-input-and-action-architecture.md) | 26 | 21 | 5 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.30 30-renderer-and-presentation.md](../06-architecture/30-renderer-and-presentation.md) | 25 | 17 | 8 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.31 31-assets-resources-and-audio.md](../06-architecture/31-assets-resources-and-audio.md) | 25 | 19 | 6 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.32 32-storage-and-serialization.md](../06-architecture/32-storage-and-serialization.md) | 26 | 20 | 6 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.33 33-match-and-session-architecture.md](../06-architecture/33-match-and-session-architecture.md) | 25 | 19 | 6 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.34 34-application-layers-and-domain.md](../06-architecture/34-application-layers-and-domain.md) | 21 | 16 | 5 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.35 35-features-and-application-stores.md](../06-architecture/35-features-and-application-stores.md) | 25 | 20 | 5 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.36 36-shared-ui-and-design-system.md](../06-architecture/36-shared-ui-and-design-system.md) | 22 | 15 | 7 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.37 37-application-lifecycle-and-setup.md](../06-architecture/37-application-lifecycle-and-setup.md) | 24 | 19 | 5 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.38 38-code-style-and-module-organization.md](../06-architecture/38-code-style-and-module-organization.md) | 21 | 12 | 9 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.39 39-testing-diagnostics-and-verification.md](../06-architecture/39-testing-diagnostics-and-verification.md) | 28 | 21 | 7 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.40 40-documentation-and-ai-architecture.md](../06-architecture/40-documentation-and-ai-architecture.md) | 23 | 14 | 9 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.41 41-complete-project-structure.md](../06-architecture/41-complete-project-structure.md) | 15 | 10 | 5 |
| [8.6](06-architecture-risk-backlog-client-and-integration.md) | [6.42 42-architecture-review.md](../06-architecture/42-architecture-review.md) | 8 | 5 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.1 01-networking-requirements.md](../07-networking/01-networking-requirements.md) | 26 | 22 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.2 02-networking-architecture-principles.md](../07-networking/02-networking-architecture-principles.md) | 24 | 20 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.3 03-network-authority.md](../07-networking/03-network-authority.md) | 25 | 19 | 6 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.4 04-trust-model-and-network-topology.md](../07-networking/04-trust-model-and-network-topology.md) | 27 | 21 | 6 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.5 05-network-execution-architecture.md](../07-networking/05-network-execution-architecture.md) | 28 | 24 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.6 06-transport-abstraction.md](../07-networking/06-transport-abstraction.md) | 28 | 24 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.7 07-webrtc-architecture.md](../07-networking/07-webrtc-architecture.md) | 30 | 23 | 7 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.8 08-trystero-integration.md](../07-networking/08-trystero-integration.md) | 29 | 24 | 5 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.9 09-signaling-and-peer-discovery.md](../07-networking/09-signaling-and-peer-discovery.md) | 27 | 23 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.10 10-ice-stun-and-turn.md](../07-networking/10-ice-stun-and-turn.md) | 27 | 20 | 7 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.11 11-connection-lifecycle.md](../07-networking/11-connection-lifecycle.md) | 28 | 24 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.12 12-transport-delivery-and-backpressure.md](../07-networking/12-transport-delivery-and-backpressure.md) | 29 | 25 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.13 13-network-identity.md](../07-networking/13-network-identity.md) | 28 | 23 | 5 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.14 14-room-and-invitation-architecture.md](../07-networking/14-room-and-invitation-architecture.md) | 27 | 22 | 5 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.15 15-admission-and-handshake.md](../07-networking/15-admission-and-handshake.md) | 30 | 27 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.16 16-compatibility-architecture.md](../07-networking/16-compatibility-architecture.md) | 28 | 23 | 5 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.17 17-lobby-architecture.md](../07-networking/17-lobby-architecture.md) | 27 | 24 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.18 18-session-start-and-lifecycle.md](../07-networking/18-session-start-and-lifecycle.md) | 28 | 24 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.19 19-protocol-architecture.md](../07-networking/19-protocol-architecture.md) | 29 | 26 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.20 20-message-contracts-and-registry.md](../07-networking/20-message-contracts-and-registry.md) | 29 | 26 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.21 21-serialization-and-runtime-validation.md](../07-networking/21-serialization-and-runtime-validation.md) | 29 | 27 | 2 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.22 22-routing-sequencing-and-correlation.md](../07-networking/22-routing-sequencing-and-correlation.md) | 28 | 25 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.23 23-reliability-and-idempotency.md](../07-networking/23-reliability-and-idempotency.md) | 27 | 24 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.24 24-protocol-queues-and-transfer-policies.md](../07-networking/24-protocol-queues-and-transfer-policies.md) | 30 | 27 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.25 25-network-time-architecture.md](../07-networking/25-network-time-architecture.md) | 27 | 23 | 4 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.26 26-clock-synchronization.md](../07-networking/26-clock-synchronization.md) | 27 | 22 | 5 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.27 27-command-routing-and-admission.md](../07-networking/27-command-routing-and-admission.md) | 29 | 26 | 3 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.28 28-command-scheduling-and-ordering.md](../07-networking/28-command-scheduling-and-ordering.md) | 28 | 23 | 5 |
| [8.7](07-network-risk-backlog-foundation-and-protocol.md) | [7.29 29-command-results-and-input-recovery.md](../07-networking/29-command-results-and-input-recovery.md) | 28 | 24 | 4 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.30 30-state-synchronization-architecture.md](../07-networking/30-state-synchronization-architecture.md) | 29 | 26 | 3 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.31 31-participant-state-and-full-snapshot.md](../07-networking/31-participant-state-and-full-snapshot.md) | 28 | 25 | 3 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.32 32-delta-snapshot-and-baselines.md](../07-networking/32-delta-snapshot-and-baselines.md) | 27 | 24 | 3 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.33 33-entity-and-component-synchronization.md](../07-networking/33-entity-and-component-synchronization.md) | 28 | 25 | 3 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.34 34-structural-and-physics-synchronization.md](../07-networking/34-structural-and-physics-synchronization.md) | 29 | 26 | 3 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.35 35-gameplay-state-and-event-synchronization.md](../07-networking/35-gameplay-state-and-event-synchronization.md) | 29 | 26 | 3 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.36 36-state-validation-and-resynchronization.md](../07-networking/36-state-validation-and-resynchronization.md) | 28 | 25 | 3 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.37 37-latency-and-network-adaptation.md](../07-networking/37-latency-and-network-adaptation.md) | 28 | 20 | 8 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.38 38-snapshot-interpolation-and-extrapolation.md](../07-networking/38-snapshot-interpolation-and-extrapolation.md) | 28 | 22 | 6 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.39 39-client-prediction-and-reconciliation.md](../07-networking/39-client-prediction-and-reconciliation.md) | 28 | 22 | 6 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.40 40-lag-compensation-and-host-advantage.md](../07-networking/40-lag-compensation-and-host-advantage.md) | 29 | 22 | 7 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.41 41-connection-failure-architecture.md](../07-networking/41-connection-failure-architecture.md) | 30 | 25 | 5 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.42 42-reconnection-and-session-recovery.md](../07-networking/42-reconnection-and-session-recovery.md) | 32 | 28 | 4 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.43 43-match-interruption-and-host-failure.md](../07-networking/43-match-interruption-and-host-failure.md) | 32 | 27 | 5 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.44 44-browser-lifecycle-and-network-cleanup.md](../07-networking/44-browser-lifecycle-and-network-cleanup.md) | 32 | 26 | 6 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.45 45-network-security-and-privacy.md](../07-networking/45-network-security-and-privacy.md) | 36 | 30 | 6 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.46 46-network-resource-protection-and-diagnostics.md](../07-networking/46-network-resource-protection-and-diagnostics.md) | 40 | 32 | 8 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.47 47-network-performance-and-infrastructure-budgets.md](../07-networking/47-network-performance-and-infrastructure-budgets.md) | 36 | 26 | 10 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.48 48-complete-network-integration.md](../07-networking/48-complete-network-integration.md) | 36 | 31 | 5 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.49 49-complete-protocol-and-public-contracts.md](../07-networking/49-complete-protocol-and-public-contracts.md) | 36 | 30 | 6 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.50 50-complete-networking-project-structure.md](../07-networking/50-complete-networking-project-structure.md) | 30 | 23 | 7 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.51 51-network-testing-architecture.md](../07-networking/51-network-testing-architecture.md) | 34 | 26 | 8 |
| [8.8](08-network-risk-backlog-sync-and-recovery.md) | [7.52 52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md) | 24 | 17 | 7 |

## 9. Open mapping obligations and handoff

- 8.10: exact locked toolchain, actual graph/negative fixtures, foundation entry/exit and dependency constraints (Q01/G6).
- 8.11: native physics and structural independent oracle, exact tolerances, workloads, failure policy (Q02/Q03/G5).
- 8.12: playable prototype scope and UX observations (Q04).
- 8.13: exact semantic leaves, authority-neutral input/safety contract and actual no-advance/end proof plan (Q05/Q06/G3/G4).
- 8.14: pinned adapter API, approved infrastructure and device matrix, native custody/cleanup (Q07/Q08/G1/G2/G8).
- 8.15: scoped state fixtures and Full-first W1/W2 performance plan; split preliminary codec and final remote evidence (Q09/Q15/G5).
- 8.16–23: concrete production outputs and per-risk assertions before dependent milestones; complete material open questions without silently merging.
- 8.24/25/29: resolve Q checkpoints to actual WP IDs, hard/soft dependencies, owner, fixture versions, exact gates and due assertions; audit unmapped rows from full backlog.
- 8.27: actual evidence plan per assertion and review status; 8.30: verify unresolved mapping and handoff. Preserve all ROAD risks separately.

8.9 has not produced executable fixtures, fully individual closure for 714 family-routed noncritical rows, item-by-item mapping of221 sections, or exhaustive inter-risk edge enumeration. The exact source rows and locators remain in the five backlogs. No risk state, G9 or practical evidence status promoted. Any unresolvable prerequisite blocks the affected WP; no automatic waiver or silent change to MVP. Re-evaluate evidence if implementation, artifact, provider, fixture, oracle, workload or contract changes.

## 10. Planning verification

- Five committed backlog files fetched at pinned revision.
- Recounted 2695 definition rows; severity-specific parsing verified against expected 1954 Critical and source totals.
- 2695 canonical IDs unique after explicit 7.46 normalization; original ID preserved.
- 241 explicit seeds unique and resolve in their respective backlog.
- Every representative cluster ID resolves to actual source row.
- 20-node qualification graph validates known predecessor and topological order; no cycle.
- All10 gate families represented with baseline statuses, proof and hold policy.
- Family totals derived directly from parsed rows; no duplicate removal.
- No actual tests or evidence recorded; source and infrastructure untouched by this planning artifact.

## 11. New planning risks

| ID | Risk | Severity | Mitigation | Gate / due step |
| --- | --- | --- | --- | --- |
| ROAD-XDGR01 | Cross-domain family link drops original row | Critical | Source-qualified key and immutable row denominator | 8.24/29/30 |
| ROAD-XDGR02 | Historical NET-RES alias resolves to wrong owner | Critical | Explicit 7.36/7.46 origin, canonical mapping | 8.24/27 |
| ROAD-XDGR03 | Gate family pass inferred from a small fixture | Critical | Scoped instance and versioned evidence | 8.10–15/27 |
| ROAD-XDGR04 | Remote service tests precede provider approval | Critical | No external activation until profile approval; separate local test | 8.14 |
| ROAD-XDGR05 | Source dependency leaks through declarations or dynamic import | Critical | Actual resolver/declaration negative tests | 8.10/16 |
| ROAD-XDGR06 | Physics oracle uses same broken transform implementation | Critical | Independent fixture and predefined tolerances | 8.11 |
| ROAD-XDGR07 | Semantic schema and snapshot dependencies form planning cycle | Critical | Thin owner schemas before codec; full closure after shared slice | 8.13/15/24 |
| ROAD-XDGR08 | Neutralization inferred from queued release | Critical | Actual safe proof or nonadvancing end | 8.13/20 |
| ROAD-XDGR09 | Local slice mistaken for remote qualification | Critical | Separate device evidence and gate instances | 8.14/20 |
| ROAD-XDGR10 | Performance failure hides mandatory scope reduction | Critical | Preserve scope and measure authored workload | 8.15/23 |
| ROAD-XDGR11 | High or unclassified effective blocker delayed by severity | Critical | Promote dependency priority without altering source | 8.10–28 |
| ROAD-XDGR12 | Early seed list mistaken for exhaustive independent blockers | High | Retain all rows and re-evaluate due gates | 8.24/29 |
| ROAD-XDGR13 | Question headings counted as individual resolved assertions | High | Enumerate material items and track exact locator | 8.10–23 |
| ROAD-XDGR14 | Provisional Q identifiers interpreted as final WP IDs | High | Resolve actual WPs in 8.24/25/29 | 8.24/25 |
| ROAD-XDGR15 | Acyclic graph treated as measured calendar critical path | High | No durations; later effort/critical-path review | 8.24/26 |
| ROAD-XDGR16 | Old evidence reused after changed dependency, profile or oracle | High | Invalidate affected evidence and reopen risk | 8.26/27 |
| ROAD-XDGR17 | Planning review mistaken for release authorization | Critical | Separate Stage8 and approved later execution | 8.28/30 |
| ROAD-XDGR18 | Roadmap risks excluded from future verification | High | Separate ROAD register and due-stage assertions | 8.27/30 |

All open. Next **8.10 — Foundation & Toolchain Qualification Plan**.
