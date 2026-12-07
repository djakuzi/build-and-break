# Rivet Paradox — Effort Estimation & Change Control

## 8.26 — Effort Estimation & Change Control

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 58e09eb3e30499d9043357ad99e596413e627ed8.  
**Status:** Relative planning estimate only; no actual work or measurements; all production WPs DRAFT / NOT_RUN.  
**Sources:** [8.0 plan](00-roadmap-plan.md), [8.2 delivery](02-delivery-strategy-and-milestone-model.md), [8.3 evidence](03-risk-prioritization-and-evidence-model.md), [8.9 gates](09-cross-domain-risk-dependencies-and-gates.md), [8.24 DAG](24-production-dependency-graph-and-critical-path.md), [8.25 backlog](25-iteration-backlog-and-definition-of-done.md), [8.10](10-foundation-and-toolchain-qualification-plan.md), [8.11](11-physics-and-structural-feasibility-plan.md), [8.12](12-gameplay-prototype-plan.md), [8.13](13-domain-contract-and-input-safety-plan.md), [8.14](14-transport-and-infrastructure-feasibility-plan.md), [8.15](15-state-sync-and-performance-feasibility-plan.md), [8.16](16-game-foundation-and-headless-slice.md), [8.17](17-client-and-presentation-foundation.md), [8.18](18-construction-physics-and-control-slice.md), [8.19](19-energy-signals-combat-and-destruction.md), [8.20](20-early-shared-vertical-slice.md), [8.21](21-singleplayer-and-blueprint-completion.md), [8.22](22-multiplayer-and-arena-completion.md), [8.23](23-mvp-content-ui-audio-and-polish.md).

## 1. Scope and decisions

Estimate each registered WP8.24/25 from its actual planned owner/output and evidence burden. Preserve source exit criteria, all22 MVP-S,14 AC,24 catalog candidates and every risk. Alternative hours/person-days without calibrated capacity (reject); unweighted package count as schedule (reject); a single confidence-free number (reject); bounded relative sizing plus explicit uncertainty, separate external predicates and graph sensitivity (accept). No cost, date, staff/headcount or elapsed time estimate; no probability model. Stage12–16 future detailed packages IT19–23 absent, estimate after8.27/28 and reconcile8.29. No source/tests/lock/CI/asset/provider/Blind mutation or empirical trial at Stage8.

| ID | Decision |
| --- | --- |
| ROAD-ECC01 | Single dimensionless relative sizing scale |
| ROAD-ECC02 | Three deterministic effort scenarios |
| ROAD-ECC03 | Estimate exact finite aliases and separate recurring instance |
| ROAD-ECC04 | Scope includes tests and evidence |
| ROAD-ECC05 | No external wait or calendar conversion |
| ROAD-ECC06 | Uncertainty separate from risk severity |
| ROAD-ECC07 | Full-only and Delta weighted graph sensitivity |
| ROAD-ECC08 | TR10 residual physical scope avoids double count |
| ROAD-ECC09 | 13-point review and split rule |
| ROAD-ECC10 | Bounded spike attempt policy |
| ROAD-ECC11 | Actual executor WIP and ownership leases |
| ROAD-ECC12 | Risk-first ready queue ordering |
| ROAD-ECC13 | Material change classification and approval |
| ROAD-ECC14 | Dependency/evidence invalidation and rebaseline |
| ROAD-ECC15 | Actual calibration after verified work |
| ROAD-ECC16 | Later audit/release sizing deferred |

## 2. Estimation model (revision E1)

Relative effort points RP (not Rivet Paradox currency, story velocity, days or monetary value). Same comparative scale across owner roles solely for this provisional register. Size includes analysis of exact owner contracts, necessary implementation or experiment, independent positive/negative/fault fixtures, affected checks and evidence/handoff per DoD8.25. Excludes external waiting/approval time, staffing assumptions, future audit/release packages, uninstantiated F10, unknown new scope and unbounded corrective work. No assumption one point equals time or identical productivity. Compare like outcomes, actual owner review before READY. No automatic multiplication by risk severity/number of tests/files. Physical tests include preparation, actual authorized execution/observation and dossier; required wall-clock soak/timeouts remain source-specific and are not estimates.

| Base RP | Relative anchor |
| ---: | --- |
| 1 | Very small bounded review/correction or one isolated proof |
| 2 | Small inventory/contract record with narrow checks (F01 anchor) |
| 3 | Bounded dossier or small single-owner artifact |
| 5 | Focused owner implementation or experiment with independent negative controls (PH05/GP04 anchors) |
| 8 | Multi-boundary owner integration, substantial runtime/negative evidence |
| 13 | Broad/high-coupling integration, complex native/safety or physical qualification (PH04/HF08/SV08 anchors); split/review before execution |
| 21 | Upper scenario exposure only; not an authorized single task base |

Base chosen explicitly per WP, not mechanically from title length, risk count or assertion count. Qualitative uncertainty L bounded, M material integration detail, H unresolved contract/feasibility/physical/ownership or extensive verification. Distinct from PRIO/source severity and actual gate states; H not probability. For base scale [1,2,3,5,8,13,21], low scenario L stays base, M/H one lower band (floor1); high L/M one higher, H two higher (cap21). High cap is bounded planning exposure, not worst-case guarantee; inability to meet mandatory evidence can remain unbounded BLOCKED. All-low/all-high simultaneous deterministic scenarios are sensitivity envelopes, not statistical percentiles, confidence intervals, expected values or promised schedule. Unknown external availability recorded separately, never zero or included as fake RP. Actual candidate estimates revised against exact fixture, capability and task split. All base13 (36 Full-only packages) and any upper21 require split or explicit bounded investigation/review before READY; source WP remains aggregate outcome, new child mapping and coverage preserve acceptance. No infinite retries or oversize assignment by default.

## 3. Complete per-package estimates

Local aliases resolve exactly to canonical WP-AREA-OUTCOME, owner/output and original prerequisites in8.24; iteration and path/DoR in8.25. Each row is an estimate revision E1, not a new WP. Dominant driver code below supplies rationale category; read exact original package output and exit for specific work. Flags may overlap; primary category does not remove other evidence. External predicate column lists salient additional unknown availability, not exhaustive; all original predicates still apply. No direct assertion gaps silently resolved: F08,GP01,DC03,DC12,SS01,ED01,TR10-LAB require exact independent oracle/allocation before READY. F10 recurring estimate per scoped instance only; SS07 conditional; TR10 estimate residual actual physical lifecycle and aggregate review after separately sized controlled TR10-LAB, no duplicate lab work. Other reused qualified artifacts counted only incremental consumer integration/revalidation, not rebuild entire predecessor. Rework beyond predeclared task scope not in baseline.

| Driver | Primary rationale |
| --- | --- |
| T | toolchain / source boundary |
| K | artifact / dependency review |
| D | contract or evidence dossier |
| N | native physics / actual continuation |
| G | semantic owner / graph integration |
| C | authored content / definition compatibility |
| U | browser / presentation / storage |
| S | exact schema / scope / codec |
| Y | input / lifecycle / recovery safety |
| R | SDK / route custody |
| X | external approval / actual physical route |
| B | measurement / capacity / optimization |
| H | human observation / accessibility |
| V | multi-owner verification and integration |

| Alias | Iteration | Low RP | Base RP | High RP | Uncertainty | Driver | Salient external predicate |
| --- | --- | ---: | ---: | ---: | --- | --- | --- |
| F01 | IT00 | 2 | 2 | 3 | L | T | — |
| F02 | IT00 | 3 | 5 | 13 | H | K | artifact/license availability |
| F03 | IT00 | 3 | 5 | 8 | M | T | — |
| F04 | IT00 | 5 | 8 | 21 | H | T | — |
| F05 | IT00 | 2 | 3 | 5 | M | T | — |
| F06 | IT00 | 2 | 3 | 5 | M | T | — |
| F07 | IT00 | 3 | 5 | 8 | M | V | — |
| F08 | IT01 | 8 | 13 | 21 | H | D | owner review/tool compatibility; provider adapters optional |
| F09 | IT02 | 5 | 8 | 21 | H | N | — |
| F10 | IT-R | 2 | 3 | 8 | H | V | — |
| PH01 | IT03 | 3 | 5 | 13 | H | N | — |
| PH02 | IT03 | 3 | 5 | 13 | H | N | — |
| PH03 | IT03 | 3 | 5 | 13 | H | N | — |
| PH04 | IT03 | 8 | 13 | 21 | H | N | — |
| PH05 | IT03 | 3 | 5 | 8 | M | G | — |
| PH06 | IT03 | 8 | 13 | 21 | H | N | — |
| PH07 | IT03 | 5 | 8 | 21 | H | G | — |
| PH08 | IT03 | 8 | 13 | 21 | H | N | — |
| PH09 | IT03 | 5 | 8 | 21 | H | N | — |
| PH10 | IT03 | 5 | 8 | 21 | H | N | — |
| PH11 | IT03 | 3 | 5 | 13 | H | B | — |
| PH12 | IT03 | 2 | 3 | 5 | M | D | — |
| GP01 | IT06 | 1 | 2 | 3 | M | D | — |
| GP02 | IT06 | 2 | 3 | 5 | M | C | — |
| GP03 | IT06 | 3 | 5 | 13 | H | U | — |
| GP04 | IT06 | 3 | 5 | 13 | H | G | — |
| GP05 | IT06 | 3 | 5 | 13 | H | G | — |
| GP06 | IT06 | 5 | 8 | 21 | H | N | — |
| GP07 | IT06 | 5 | 8 | 21 | H | N | — |
| GP08 | IT06 | 3 | 5 | 13 | H | H | actual first-time testers |
| GP09 | IT06 | 2 | 3 | 5 | M | D | — |
| DC01 | IT04 | 3 | 5 | 13 | H | S | — |
| DC02 | IT04 | 3 | 5 | 13 | H | S | — |
| DC03 | IT04 | 5 | 8 | 21 | H | S | — |
| DC04 | IT04 | 5 | 8 | 21 | H | S | — |
| DC05 | IT04 | 5 | 8 | 21 | H | S | — |
| DC06 | IT04 | 5 | 8 | 21 | H | S | — |
| DC07 | IT04 | 5 | 8 | 21 | H | S | — |
| DC08 | IT04 | 5 | 8 | 21 | H | Y | — |
| DC09 | IT04 | 8 | 13 | 21 | H | Y | — |
| DC10 | IT04 | 8 | 13 | 21 | H | Y | — |
| DC11 | IT04 | 5 | 8 | 21 | H | V | — |
| DC12 | IT04 | 2 | 3 | 5 | M | D | — |
| TR01 | IT05 | 3 | 5 | 13 | H | K | — |
| TR02 | IT05 | 5 | 8 | 21 | H | R | authorized isolated signaling lab |
| TR03 | IT05 | 5 | 8 | 21 | H | R | — |
| TR04 | IT05 | 3 | 5 | 13 | H | R | — |
| TR05 | IT05 | 5 | 8 | 21 | H | R | — |
| TR06 | IT05 | 5 | 8 | 21 | H | R | — |
| TR07 | IT05 | 3 | 5 | 13 | H | X | dated operator permission/terms/privacy |
| TR08 | IT05 | 3 | 5 | 13 | H | X | approved exact profile |
| TR09 | IT05 | 5 | 8 | 21 | H | X | approved route + two devices |
| TR10 | IT05 | 5 | 8 | 21 | H | R | permitted physical lifecycle volume |
| TR11 | IT05 | 2 | 3 | 5 | M | D | — |
| SS01 | IT07 | 2 | 3 | 5 | M | S | — |
| SS02 | IT07 | 5 | 8 | 21 | H | S | — |
| SS03 | IT07 | 5 | 8 | 21 | H | S | — |
| SS04 | IT07 | 5 | 8 | 21 | H | S | — |
| SS05 | IT07 | 5 | 8 | 21 | H | Y | — |
| SS06 | IT14 | 5 | 8 | 21 | H | B | — |
| SS07 | IT14 | 8 | 13 | 21 | H | S | — |
| SS08 | IT14 | 3 | 5 | 13 | H | B | — |
| SS09 | IT14 | 5 | 8 | 21 | H | B | reference browser/device |
| SS10 | IT14 | 8 | 13 | 21 | H | B | Q14 approved route + devices |
| SS11 | IT14 | 8 | 13 | 21 | H | B | role-swapped devices + permitted soak |
| SS12 | IT14 | 3 | 5 | 8 | M | D | — |
| HF01 | IT08 | 2 | 3 | 5 | M | D | — |
| HF02 | IT08 | 3 | 5 | 8 | M | T | — |
| HF03 | IT08 | 3 | 5 | 13 | H | N | — |
| HF04 | IT08 | 5 | 8 | 21 | H | N | — |
| HF05 | IT08 | 3 | 5 | 8 | M | S | — |
| HF06 | IT08 | 5 | 8 | 21 | H | G | — |
| HF07 | IT08 | 5 | 8 | 21 | H | S | — |
| HF08 | IT08 | 8 | 13 | 21 | H | G | — |
| HF09 | IT08 | 8 | 13 | 21 | H | N | — |
| HF10 | IT08 | 5 | 8 | 21 | H | S | — |
| HF11 | IT08 | 5 | 8 | 21 | H | V | — |
| HF12 | IT08 | 2 | 3 | 5 | M | D | — |
| CF01 | IT09 | 1 | 2 | 3 | M | D | — |
| CF02 | IT09 | 3 | 5 | 8 | M | U | — |
| CF03 | IT09 | 5 | 8 | 21 | H | Y | — |
| CF04 | IT09 | 3 | 5 | 13 | H | U | — |
| CF05 | IT09 | 5 | 8 | 21 | H | U | — |
| CF06 | IT09 | 5 | 8 | 21 | H | U | — |
| CF07 | IT09 | 5 | 8 | 21 | H | Y | — |
| CF08 | IT09 | 3 | 5 | 8 | M | U | — |
| CF09 | IT09 | 3 | 5 | 8 | M | U | — |
| CF10 | IT09 | 3 | 5 | 8 | M | U | — |
| CF11 | IT09 | 5 | 8 | 21 | H | V | — |
| CF12 | IT09 | 2 | 3 | 5 | M | D | — |
| CP01 | IT10 | 2 | 3 | 5 | M | S | — |
| CP02 | IT10 | 3 | 5 | 8 | M | C | — |
| CP03 | IT10 | 5 | 8 | 21 | H | G | — |
| CP04 | IT10 | 5 | 8 | 21 | H | G | — |
| CP05 | IT10 | 8 | 13 | 21 | H | G | — |
| CP06 | IT10 | 8 | 13 | 21 | H | N | — |
| CP07 | IT10 | 8 | 13 | 21 | H | N | — |
| CP08 | IT10 | 5 | 8 | 21 | H | Y | — |
| CP09 | IT10 | 5 | 8 | 21 | H | N | — |
| CP10 | IT10 | 5 | 8 | 21 | H | U | — |
| CP11 | IT10 | 5 | 8 | 21 | H | V | — |
| CP12 | IT10 | 2 | 3 | 5 | M | D | — |
| ED01 | IT11 | 2 | 3 | 5 | M | S | — |
| ED02 | IT11 | 5 | 8 | 21 | H | G | — |
| ED03 | IT11 | 8 | 13 | 21 | H | G | — |
| ED04 | IT11 | 8 | 13 | 21 | H | N | — |
| ED05 | IT11 | 5 | 8 | 21 | H | G | — |
| ED06 | IT11 | 5 | 8 | 21 | H | Y | — |
| ED07 | IT11 | 5 | 8 | 21 | H | N | — |
| ED08 | IT11 | 5 | 8 | 21 | H | G | — |
| ED09 | IT11 | 8 | 13 | 21 | H | N | — |
| ED10 | IT11 | 8 | 13 | 21 | H | N | — |
| ED11 | IT11 | 8 | 13 | 21 | H | V | — |
| ED12 | IT11 | 2 | 3 | 5 | M | D | — |
| SV01 | IT12 | 2 | 3 | 5 | M | S | — |
| SV02 | IT12 | 5 | 8 | 21 | H | S | — |
| SV03 | IT12 | 3 | 5 | 13 | H | R | — |
| SV04 | IT12 | 5 | 8 | 21 | H | R | — |
| SV05 | IT12 | 5 | 8 | 21 | H | S | — |
| SV06 | IT12 | 8 | 13 | 21 | H | Y | — |
| SV07 | IT12 | 8 | 13 | 21 | H | S | — |
| SV08 | IT12 | 8 | 13 | 21 | H | Y | — |
| SV09 | IT12 | 5 | 8 | 21 | H | V | — |
| SV10 | IT13 | 5 | 8 | 21 | H | R | Q07/Q08 profile and actual provider |
| SV11 | IT13 | 8 | 13 | 21 | H | X | two physical devices and verified route |
| SV12 | IT13 | 3 | 5 | 8 | M | D | — |
| SB01 | IT15 | 5 | 8 | 21 | H | S | — |
| SB02 | IT15 | 3 | 5 | 13 | H | G | — |
| SB03 | IT15 | 5 | 8 | 21 | H | S | — |
| SB04 | IT15 | 5 | 8 | 21 | H | G | — |
| SB05 | IT15 | 8 | 13 | 21 | H | G | — |
| SB06 | IT15 | 5 | 8 | 21 | H | S | — |
| SB07 | IT15 | 5 | 8 | 21 | H | U | — |
| SB08 | IT15 | 5 | 8 | 21 | H | U | — |
| SB09 | IT15 | 8 | 13 | 21 | H | N | — |
| SB10 | IT15 | 5 | 8 | 21 | H | Y | — |
| SB11 | IT15 | 5 | 8 | 21 | H | S | — |
| SB12 | IT15 | 3 | 5 | 8 | M | D | — |
| MA01 | IT16 | 2 | 3 | 5 | M | S | — |
| MA02 | IT16 | 5 | 8 | 21 | H | G | — |
| MA03 | IT16 | 3 | 5 | 13 | H | G | — |
| MA04 | IT16 | 5 | 8 | 21 | H | G | — |
| MA05 | IT16 | 8 | 13 | 21 | H | R | — |
| MA06 | IT16 | 8 | 13 | 21 | H | G | — |
| MA07 | IT16 | 8 | 13 | 21 | H | S | — |
| MA08 | IT16 | 8 | 13 | 21 | H | Y | — |
| MA09 | IT16 | 5 | 8 | 21 | H | U | — |
| MA10 | IT16 | 5 | 8 | 21 | H | V | — |
| MA11 | IT16 | 8 | 13 | 21 | H | X | physical devices/profile and permitted lifecycle |
| MA12 | IT16 | 3 | 5 | 8 | M | D | — |
| MP01 | IT17 | 3 | 5 | 8 | M | D | — |
| MP02 | IT17 | 8 | 13 | 21 | H | C | — |
| MP03 | IT17 | 8 | 13 | 21 | H | C | — |
| MP04 | IT17 | 8 | 13 | 21 | H | C | asset provenance/license |
| MP05 | IT17 | 8 | 13 | 21 | H | V | — |
| MP06 | IT17 | 8 | 13 | 21 | H | U | — |
| MP07 | IT17 | 3 | 5 | 8 | M | D | — |
| MP08 | IT18 | 8 | 13 | 21 | H | C | asset provenance/license |
| MP09 | IT18 | 5 | 8 | 21 | H | U | audio provenance/actual browser |
| MP10 | IT18 | 5 | 8 | 21 | H | H | locale/accessibility review/testers |
| MP11 | IT18 | 8 | 13 | 21 | H | B | devices/routes/testers and content profile |
| MP12 | IT18 | 3 | 5 | 8 | M | D | — |
| TR10-LAB | IT05 | 3 | 5 | 13 | H | R | authorized controlled actual SDK lab |

All 163 registered aliases estimated exactly once. 161 active Full-only finite packages, 162 Delta; F10 separate one template 2/3/8 RP per compatible scoped instance. Actual instance count/edges unresolved, do not multiply by invented slice count; instantiate against exact dependency and scope per8.24 and add once. SS07 conditional 8/13/21 RP. TR10-LAB included in both variants. All Q nodes zero cost in weighted model (evidence work belongs in WPs), no release effort at Q19/20 placeholders. Estimate doesn't remove requirement for actual F10 or future packages.

## 4. Rollup by iteration and branch

Full-only active finite package subtotal; exclude SS07 and F10, exclude reserved IT19–23. No claim cost to complete game.

| Iteration | WP count | Low RP | Base RP | High RP | H uncertainty |
| --- | ---: | ---: | ---: | ---: | ---: |
| IT00 | 7 | 20 | 31 | 63 | 2 |
| IT01 | 1 | 8 | 13 | 21 | 1 |
| IT02 | 1 | 5 | 8 | 21 | 1 |
| IT03 | 12 | 56 | 91 | 191 | 10 |
| IT04 | 12 | 59 | 95 | 220 | 11 |
| IT05 | 12 | 47 | 76 | 196 | 11 |
| IT06 | 9 | 27 | 44 | 107 | 6 |
| IT07 | 5 | 22 | 35 | 89 | 4 |
| IT08 | 12 | 54 | 87 | 186 | 8 |
| IT09 | 12 | 43 | 70 | 158 | 6 |
| IT10 | 12 | 61 | 98 | 207 | 9 |
| IT11 | 12 | 69 | 111 | 220 | 10 |
| IT12 | 9 | 49 | 79 | 165 | 8 |
| IT13 | 3 | 16 | 26 | 50 | 2 |
| IT14 | 6 | 32 | 52 | 105 | 5 |
| IT15 | 12 | 62 | 100 | 231 | 11 |
| IT16 | 12 | 68 | 110 | 215 | 10 |
| IT17 | 7 | 46 | 75 | 121 | 5 |
| IT18 | 5 | 29 | 47 | 92 | 4 |
| Total | 161 | 773 | 1248 | 2658 | 124 |

Delta-enabled adds SS07 to IT14: +8/13/21 RP and one H package. Full-only base band distribution 1 RP=0, 2 RP=3, 3 RP=17, 5 RP=39, 8 RP=66, 13 RP=36. Uncertainty L=1, M=36, H=124. 13-base packages (review/split candidates): F08, PH04, PH06, PH08, DC09, DC10, SS10, SS11, HF08, HF09, CP05, CP06, CP07, ED03, ED04, ED09, ED10, ED11, SV06, SV07, SV08, SV11, SB05, SB09, MA05, MA06, MA07, MA08, MA11, MP02, MP03, MP04, MP05, MP06, MP08, MP11. No assumption equal calendar cost or every H simultaneously fails. External approval, devices, users, capability, rework and future tasks may dominate actual schedule.

| Variant | Active finite WP | Low total RP | Base total RP | High total RP |
| --- | ---: | ---: | ---: | ---: |
| Full-only | 161 | 773 | 1248 | 2658 |
| Delta enabled | 162 | 781 | 1261 | 2679 |

No percent implementation readiness from totals. Actual completed work can be reported separately by verified WP and scoped evidence; do not make points a productivity metric or incentivize lowering criteria.

## 5. Weighted dependency sensitivity (not CPM dates)

Reopen exact8.24 graph: 307 stored unconditional direct pairs including template,2 Delta-only; same 20 Q nodes, exclude F10 and inactive SS07 for Full, Q19/Q20 reserved, target Q18. Kahn sort; all endpoints/aliases resolved; 181/182 active nodes, 303/308 direct edges, both acyclic. Recomputed unit chain102 both matches8.24. For each variant and scenario w(v)=RP for active WP,0 for Q; d(v)=w(v)+max d(pred) or w(v) at root. Longest weighted chain to Q18 and one deterministic tie-broken path (lexicographic local alias). Reverse longest suffix b(v), weighted path membership d(v)+b(v)=d(Q18); relative slack d(Q18)−d(v)−b(v) is only structural RP difference, not time float. Do not infer optimal scheduling or exact person-hours from sum/max. Unlimited-resource weighted precedence analogy, not actual makespan (unknown capacity, owner serialization and external waiting). Gate evidence dependencies remain true even if zero weight.

| Scenario | Full-only weighted chain RP | Delta weighted chain RP |
| --- | ---: | ---: |
| All-low | 500 | 500 |
| Base | 808 | 808 |
| All-high | 1631 | 1631 |
| Unit WP count | 102 | 102 |

Base Full chain covers 102 WPs, base Delta 102; conditional branch changes chosen base longest path: no. All-high Full chosen path differs from base: yes. No duration claim. A zero-weight Q may yield equivalent routes; count work nodes once. External blocker not on weighted path still mandatory. Actual capacity and recurring work unmodeled, future estimates may change chain. Paths below exact recomputation (aliases, Q shown):

### Flo — 500 RP

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB09 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18
```

### Fb — 808 RP

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB09 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18
```

### Fhi — 1631 RP

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB08 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA04 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18
```

### Dlo — 500 RP

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB09 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18
```

### Db — 808 RP

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB09 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18
```

### Dhi — 1631 RP

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB08 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA04 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18
```

Base Full WPs on any maximum path (106): F01, F02, F03, F04, F06, F07, F08, F09, PH01, PH02, PH03, PH04, PH06, PH07, PH10, PH11, PH12, GP01, GP03, GP04, GP05, GP06, GP07, GP08, GP09, HF01, HF02, HF04, HF06, HF07, HF08, HF09, HF11, HF12, CF01, CF02, CF04, CF05, CF06, CF07, CF09, CF10, CF11, CF12, CP01, CP02, CP03, CP04, CP05, CP06, CP07, CP08, CP09, CP11, CP12, ED01, ED02, ED03, ED04, ED06, ED08, ED09, ED10, ED11, ED12, SV01, SV02, SV03, SV04, SV05, SV06, SV07, SV08, SV09, SV10, SV11, SV12, SB01, SB03, SB04, SB05, SB09, SB10, SB11, SB12, MA01, MA02, MA05, MA03, MA06, MA07, MA08, MA09, MA10, MA11, MA12, MP01, MP02, MP03, MP04, MP05, MP06, MP07, MP08, MP11, MP12.

Base Delta WPs on any maximum path (106): F01, F02, F03, F04, F06, F07, F08, F09, PH01, PH02, PH03, PH04, PH06, PH07, PH10, PH11, PH12, GP01, GP03, GP04, GP05, GP06, GP07, GP08, GP09, HF01, HF02, HF04, HF06, HF07, HF08, HF09, HF11, HF12, CF01, CF02, CF04, CF05, CF06, CF07, CF09, CF10, CF11, CF12, CP01, CP02, CP03, CP04, CP05, CP06, CP07, CP08, CP09, CP11, CP12, ED01, ED02, ED03, ED04, ED06, ED08, ED09, ED10, ED11, ED12, SV01, SV02, SV03, SV04, SV05, SV06, SV07, SV08, SV09, SV10, SV11, SV12, SB01, SB03, SB04, SB05, SB09, SB10, SB11, SB12, MA01, MA02, MA05, MA03, MA06, MA07, MA08, MA09, MA10, MA11, MA12, MP01, MP02, MP03, MP04, MP05, MP06, MP07, MP08, MP11, MP12.

Base Full WPs on paths within candidate5 RP of maximum (includes ties; RP sensitivity not time float): F01(0), F02(0), F03(0), F04(0), F06(0), F07(0), F08(0), F09(0), PH01(0), PH02(0), PH03(0), PH04(0), PH06(0), PH07(0), PH09(5), PH10(0), PH11(0), PH12(0), GP01(0), GP02(2), GP03(0), GP04(0), GP05(0), GP06(0), GP07(0), GP08(0), GP09(0), HF01(0), HF02(0), HF04(0), HF06(0), HF07(0), HF08(0), HF09(0), HF10(5), HF11(0), HF12(0), CF01(0), CF02(0), CF04(0), CF05(0), CF06(0), CF07(0), CF09(0), CF10(0), CF11(0), CF12(0), CP01(0), CP02(0), CP03(0), CP04(0), CP05(0), CP06(0), CP07(0), CP08(0), CP09(0), CP11(0), CP12(0), ED01(0), ED02(0), ED03(0), ED04(0), ED06(0), ED08(0), ED09(0), ED10(0), ED11(0), ED12(0), SV01(0), SV02(0), SV03(0), SV04(0), SV05(0), SV06(0), SV07(0), SV08(0), SV09(0), SV10(0), SV11(0), SV12(0), SB01(0), SB03(0), SB04(0), SB05(0), SB08(5), SB09(0), SB10(0), SB11(0), SB12(0), MA01(0), MA02(0), MA05(0), MA03(0), MA04(5), MA06(0), MA07(0), MA08(0), MA09(0), MA10(0), MA11(0), MA12(0), MP01(0), MP02(0), MP03(0), MP04(0), MP05(0), MP06(0), MP07(0), MP08(0), MP09(5), MP10(5), MP11(0), MP12(0).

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
| MP07 | 777 | 777 |
| Q18 | 808 | 808 |

These prefix weights are not total completed work at that gate. Compare both independent branches at joins (Q14→Q15 and Q16 then Q17; Q01 physical/domain/transport). Do not impose global M02/IT14 order or change source DAG to reduce points. If future actual duration/capacity estimates exist, perform resource-constrained scheduling separately (actual available executor time, role skills, review/ownership and devices, waits explicitly); no calendar calculated in8.26.

## 6. Readiness, WIP and prioritization

Carry8.2/8.3/25: actual stage permission, exact scoped hard prerequisites, profile, owner, path allowlist, actual fixtures/oracle, environmental/approval predicates first. Nonready HOLD regardless of size or priority. Rank ready candidates lexicographically by current PRIO-0..3, blocking reach/consequence, source severity/exposure/uncertainty, nearest mandatory gate, stable alias; weighted chain membership is secondary sensitivity evidence not permission to bypass safety. Work smaller slice only when exact child contract and independent exit, no bypass required scope. Prioritize actual experiment disproving assumption before implementing dependent breadth. No speculative whole tree.

Default one active primary implementation/experiment/integration WP per actually available executor (including VERIFYING, not just editing). No assumed count, no auto claim parallel agents as staff. Additional independent spike track only with explicitly available separate capacity and owner/path/fixture lease; no shared lock/schema/definition/public API/fixture writer overlap. Review/integration consumes real capacity; reserve it before starting other tasks. Exact changed-path lease from8.25; handoff releases only after known safe settlement/review. BLOCKED item leaves runnable queue; preserve artifacts, pending actual custody/quarantine and any required locks; cannot falsely release to allow a conflicting task. Candidate at most one suspended primary packet per executor pending explicit disposition, do not accumulate unlimited partial edits. No arbitrary global WIP count without actual capacity; do not start if review unavailable. No unapproved branching/merge/push/force-reset. Ready queue recomputed after actual gate/permission/evidence change. Independent authorized work can proceed; shared milestone not passed while mandatory branch held.

## 7. Bounded experiments and re-estimation

Before actual experiment READY declare exact hypothesis, source refs, measured variables, fixture/oracle/tolerance, required tier, allowed files/dependencies, execution environment/approval, attempt count, maximum actual elapsed resource time agreed from available authorized capacity and safety (not set by RP), stop criteria, owner, evidence output and alternative decision. Preserve earlier source protocol deadlines, sample sizes/soak and rate limits; do not confuse experimental timebox with simulation/network timeouts. E1 candidate per failure hypothesis: one baseline run plus up to two bounded corrective iterations per8.11/12/14; each materially changed correction recorded with actual observation, no mandatory retry if invariant fails or permission missing. Required repeat samples within a planned trial separate from corrective iterations. Actual per-source more restrictive cap wins. Stop immediately on unsafe mutation/unknown integrity/unapproved egress, impossible proof or required resource unavailable. Record negative evidence and hold dependent gate; if unresolved after cap, compare alternatives on same fixture, seek required owner decision, split/re-estimate or mark BLOCKED. No endless tuning, fabricated negative→pass or lowered criteria.

Re-estimation at DoR concrete file/fixture/leaf closure; after first actual measured attempt; on dependency/definition/solver/SDK/asset/schema/profile change, failed assertion, newly discovered mandatory risk or scope split; at verified WP completion record actual effort observations if available. Compare estimated bands to actual bounded work (counts and voluntarily recorded active effort, separate wait); record evidence/uncertainty, do not convert to velocity until comparable actual data and capacity known. Candidate calibration after first5 comparable completed WPs in same owner/work type or 3 actual completed bounded experiments for relevant class; if insufficient, keep uncertainty, no automatic new time rate. Never infer speed from commits/lines/points. Any band change revises estimate; >one band or upper exposure21 triggers decomposition/review, not automatic acceptance. A discovered safety/security failure forces immediate hold irrespective of point change. Preserve E1 and append revision delta/reason; do not edit historical estimates to fit. Recompute both enabled variants, totals and chain affected. Unresolved conditional Delta selection blocks relevant profile, not silently choose cheaper branch.

## 8. Change control

Change classes determine actual approval boundary, not generic ask for routine edits:

| Class | Example | Required disposition |
| --- | --- | --- |
| C0 observation | Failed fixture, updated actual evidence, typo in nonnormative report | Record evidence, preserve source IDs, no semantic change |
| C1 bounded implementation | Owner-local fix within approved contract, exact paths, no new dependency or scope | Authorized WP owner review and affected checks; update evidence/re-estimate if changed |
| C2 cross-owner contract | New public leaf/revision, ownership, path/import or state/phase semantics, fixture/definition compatibility | Document alternatives, affected owners/consumers and tests; explicit reviewed decision before changed contract |
| C3 scope / feasibility | Native solver/SDK/provider/profile replacement, required rule/budget or acceptance change, deferred-feature request | Hold affected branch, review same independent oracle and architecture/scope; explicit authorized material decision; no silent mandatory cut |
| C4 external / release / cost | Provider terms/traffic, spending, install/trust beyond current authorization, CI publication, external release | Explicit permission and exact approved profile/stage; no implicit approval from plan |

User delegation of routine planning/implementation choices is not permission for new spending, external activation or release. No material source conflict silently resolved by newest document; source links/supersession explicit. Critical fail/blocked cannot be waived by changing estimate or acceptance. Required MVP changes require explicit revision of baseline/acceptance and downstream owner/evidence review, not mere backlog reorder. Preserve source risk ID and historical result even after supersession; residual acceptance only explicit applicable authority and never bypass mandatory invariant. No unapproved package install or provider test during design.

Change record template (planning):

```yaml
changeId: CHG-<unique>
status: PROPOSED
baselineCommit: <actual>
wpRevisions: []
sourceDecisionRefs: []
class: C0-C4
reasonAndObservedEvidence: []
alternatives: []
selectedDisposition: <hold|rework|review|approved-change>
affectedOwnersAndAllowedPaths: []
scopeAndAcceptanceRefs: []
riskAndAssertionRefs: []
changedEdgesAndPredicates: []
invalidatedGateInstances: []
estimateBeforeAfter: []
verificationPlan: []
requiredApprovalAndActualDecision: <not-yet-approved>
supersessionRefs: []
```

Flow: capture actual evidence/change reason; classify and identify source/owner/consumer and affected contract; compare alternatives including no change; hold affected tasks; exact review/authorization; version source/current contract and WP/estimate, preserve old evidence; recompute hard DAG with conditional branches and active F10 instances; source/import/actual runtime dependencies plus transitive graph impact; mark evidence stale via existing status/revision rules (new applicable instance NOT_RUN/BLOCKED, old observations retained); run affected positive/negative/fault/regression; review diff and record actual results. No invented PASS/approval, no mutation outside exact allowed paths. Precommit rejection distinct from actual postcommit error; rollback only actual known safe procedure, no fake restored state. No global risk closed by graph/estimate change. Replan independent branches when external hold, no automatic mode/scope downgrade.

### Analytical examples (not actual changes)

- PH04 qualified native work unavailable: retain failed actual bounded fixture, hold Q02→Q03→Q04/Q09 and applicable descendants; DC/TR independent eligible prep continues. Review supported motor/energy model or reserve backend under same oracle and approved dependency review; no free motor effort. Re-estimate affected owner tasks and rerun graph, not add fictitious completion.
- SS07 chosen only after actual Full-only budget issue and exact conditional qualification: include actual delta edges and estimate, Q15 waits actual required evidence; compare Full-only and Delta RP totals but safety and required complete scope govern choice. No invented Delta availability.
- Public route approval missing TR07/08: explicit external hold, no external traffic/paid fallback. Q13 independent actual Local may proceed, Q14/Q15/Q16 and downstream exits blocked by current graph; compatible Solo pure prep separate bounded child only. No final Solo-only MVP acceptance.
- MP02 definition revision changes mount geometry: C2/C3 depending semantics, recheck actual geometry/physical/Blueprint/codec/scene/projection and final W2; exact affected evidence revisions, not global rerun without rationale and not reuse stale success.

## 9. Verification and handoff

Exact alias register 163, estimate assignments 163, iterations 163; no missing/duplicate. Both graph variants checked against stored 8.24 counts and unit chain; low/base/high computed independently using same actual graph, Q19/20 no future effort assumed. Full-only 161 finite nodes (181 incl Q), Delta 162 (182 incl Q), zero cycles; totals from exact per-row values. All 161 Full finite sizes within1–13 base scale, uncertainty and scenario bounds explicit; F10 per-instance not counted; SS07 only conditional. Actual per-source estimates are planning judgment, not measured development speed. 8.27/28 add later WPs and risk-specific evidence,8.29 recompute full register and graph/estimates including any splits/instance counts known;8.30 verify. Actual durations/capacity/staffing/cost and external availability unknown; no calendar or completion promise. All qualification gates remain prior NOT_RUN/BLOCKED, no risk closed, no code/tests/lock/assets/CI/services/Blind changes.

## 10. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-ECCR01 | Relative points converted to promised dates or budget | High | Dimensionless assumptions, no velocity/capacity yet |
| ROAD-ECCR02 | Unknown external wait treated as effort or zero time | Critical | Separate blocking predicate, never estimate unavailable route/permission |
| ROAD-ECCR03 | Unbounded native spike and repetitive tuning | Critical | One baseline plus bounded corrective attempts; review alternative |
| ROAD-ECCR04 | Gate weight double counts evidence work | High | Q zero, package actual evidence included; split overlap review |
| ROAD-ECCR05 | TR10-LAB double counts original aggregate work | High | Estimate TR10 residual physical work only, lab separate |
| ROAD-ECCR06 | F10 unknown instance count hidden in total | Critical | Per-slice explicit instance, no finite assumed count |
| ROAD-ECCR07 | Disabled Delta effort appears in Full baseline | High | Two graph scenarios, unresolved branch holds gate |
| ROAD-ECCR08 | All-high envelope sold as confidence interval | High | Deterministic sensitivity, no probability |
| ROAD-ECCR09 | WIP increased because agents appear available | Critical | Actual executor capacity/ownership, one primary task each |
| ROAD-ECCR10 | Blocked task releases uncertain native or write custody | Critical | Explicit settlement/quarantine, preserve ownership |
| ROAD-ECCR11 | Split package drops source risk/acceptance | Critical | Parent/child exact coverage and dependency recheck |
| ROAD-ECCR12 | Change to lock/schema invalidates unseen consumers | Critical | Source graph and reachability plus evidence revision |
| ROAD-ECCR13 | Failure hidden by renaming or changing acceptance | Critical | Immutable old evidence and explicit change records |
| ROAD-ECCR14 | Local-only or low workload accepted as release alternative | Critical | No mandatory scope cut or weakened gate |
| ROAD-ECCR15 | Stale point totals after new audit/release WPs | High | Rebaseline at8.29 and after measured work |
| ROAD-ECCR16 | Estimation missing evidence gaps/unknown mandatory leaf | Critical | Preserve DRAFT, re-estimate at concrete oracle |

All open. Next **8.27 — Testing, Audit & Acceptance Plan**.
