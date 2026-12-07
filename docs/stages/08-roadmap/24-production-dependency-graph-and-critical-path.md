# Rivet Paradox — Production Dependency Graph & Critical Path

## 8.24 — Production Dependency Graph & Critical Path

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 9ee8e627a2ec23e2104484de1f232884f93e867d.  
**Status:** Static plan only; no work executed, no qualification passed.  
**Sources:** [00-roadmap-plan](00-roadmap-plan.md), [01-scope-and-acceptance-baseline](01-scope-and-acceptance-baseline.md), [02-delivery-strategy-and-milestone-model](02-delivery-strategy-and-milestone-model.md), [03-risk-prioritization-and-evidence-model](03-risk-prioritization-and-evidence-model.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [10-foundation-and-toolchain-qualification-plan](10-foundation-and-toolchain-qualification-plan.md), [11-physics-and-structural-feasibility-plan](11-physics-and-structural-feasibility-plan.md), [12-gameplay-prototype-plan](12-gameplay-prototype-plan.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [14-transport-and-infrastructure-feasibility-plan](14-transport-and-infrastructure-feasibility-plan.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md), [16-game-foundation-and-headless-slice](16-game-foundation-and-headless-slice.md), [17-client-and-presentation-foundation](17-client-and-presentation-foundation.md), [18-construction-physics-and-control-slice](18-construction-physics-and-control-slice.md), [19-energy-signals-combat-and-destruction](19-energy-signals-combat-and-destruction.md), [20-early-shared-vertical-slice](20-early-shared-vertical-slice.md), [21-singleplayer-and-blueprint-completion](21-singleplayer-and-blueprint-completion.md), [22-multiplayer-and-arena-completion](22-multiplayer-and-arena-completion.md), [23-mvp-content-ui-audio-and-polish](23-mvp-content-ui-audio-and-polish.md).

## 1. Scope and graph semantics

Consolidate exact package rows8.10–23 and Q01–20 from8.9, with milestone skeleton8.2. Distinguish M outcome boundaries, Q scoped evidence barriers, WP verifiable deliverables. All22 MVP-S,14 AC,24 catalog candidates and individual risk obligations retained. 8.25 adds iteration/DoR/DoD and per-package scope/risk/changed-path ownership; 8.26 estimates; 8.27/28 detail audit/CI/release packages;8.29/30 revalidate. No execution authorization, source/lock/config/asset/CI/Blind modification, provider activation or publication.

Alternatives: strict all-prior-stage ordering (reject unnecessary dependencies); no explicit inter-package edges (reject implicit safety/ownership holes); exact source aliases, typed hard edges, scoped partial evidence boundaries and conditional profile graph (accept). Graph describes integration/qualification exit order, not scheduling every preparatory activity or staffing. Stage9 F01–07, Stage10 F08, Stage11 all remaining actual production experiments/integration. No Stage11 work before actual Stage10 readiness and authorized stage transition. No calendar, duration, capacity or cost assumptions.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-PDG01 | Separate graph layers Q/M/WP |
| ROAD-PDG02 | Stable human-readable WP alias register |
| ROAD-PDG03 | Preserve every source package and internal edge |
| ROAD-PDG04 | Scoped gate evidence not WP DONE |
| ROAD-PDG05 | Controlled lab lifecycle split |
| ROAD-PDG06 | Thin Q05 and Q06 separate |
| ROAD-PDG07 | Q09 split from final Q15 |
| ROAD-PDG08 | Prototype minimum leaves independent of full foundation |
| ROAD-PDG09 | Recurring F10 instance model |
| ROAD-PDG10 | Conditional Delta two variants |
| ROAD-PDG11 | Actual hard edge and soft preference distinction |
| ROAD-PDG12 | Authorized stage and external predicates |
| ROAD-PDG13 | Graph reachability and topological validation |
| ROAD-PDG14 | Logical chain not duration critical path |
| ROAD-PDG15 | Owner conflict and invalidation policy |
| ROAD-PDG16 | Downstream audit/release placeholders |

## 3. Canonical alias register

Stable human-readable WP-AREA-OUTCOME keys, original local IDs retained as aliases in every earlier assertion/source. Rows extracted from exact pinned documents, no inferred package based on title. 162 original packages, one explicit split subpackage TR10-LAB, total 163 registered rows (incl recurring F10 and conditional SS07). Owner roles not named staff. Existing planning WP-SCOPE-BASELINE, WP-DELIVERY-MODEL and other Stage8 planning artifacts not production package nodes. Status DRAFT means no practical evidence; conditional and recurring labels are graph classification, not pass or execution status. Q nodes are zero-effort evidence milestones, not WPs. Source outputs and actual detailed exit criteria remain binding; exact canonical WP IDs are new planning decisions, not edits to original IDs. Source predecessor field is unmodified; graph additions in section5.

| Source group | Original packages | Original hard edge pairs |
| --- | ---: | ---: |
| [8.10](10-foundation-and-toolchain-qualification-plan.md) / F | 10 | 12 |
| [8.11](11-physics-and-structural-feasibility-plan.md) / PH | 12 | 23 |
| [8.12](12-gameplay-prototype-plan.md) / GP | 9 | 9 |
| [8.13](13-domain-contract-and-input-safety-plan.md) / DC | 12 | 20 |
| [8.14](14-transport-and-infrastructure-feasibility-plan.md) / TR | 11 | 12 |
| [8.15](15-state-sync-and-performance-feasibility-plan.md) / SS | 12 | 16 |
| [8.16](16-game-foundation-and-headless-slice.md) / HF | 12 | 14 |
| [8.17](17-client-and-presentation-foundation.md) / CF | 12 | 17 |
| [8.18](18-construction-physics-and-control-slice.md) / CP | 12 | 19 |
| [8.19](19-energy-signals-combat-and-destruction.md) / ED | 12 | 15 |
| [8.20](20-early-shared-vertical-slice.md) / SV | 12 | 11 |
| [8.21](21-singleplayer-and-blueprint-completion.md) / SB | 12 | 19 |
| [8.22](22-multiplayer-and-arena-completion.md) / MA | 12 | 16 |
| [8.23](23-mvp-content-ui-audio-and-polish.md) / MP | 12 | 17 |
| Total | 162 | 220 |

| Local alias | Canonical WP | Stage | Owner | Output | Classification | Original predecessor aliases | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | WP-FOUND-ENVIRONMENT | 9 | Foundation | Inventory and environment manifest | DRAFT | — | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F02 | WP-FOUND-LOCK | 9 | Foundation / license review | Reviewed dependency resolution + lock | DRAFT | F01 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F03 | WP-FOUND-CONTEXTS | 9 | Foundation / Engine / Game | Context configs and minimal compile fixtures | DRAFT | F02 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F04 | WP-FOUND-BOUNDARY-CHECKER | 9 | Architecture | Resolver and boundary checker qualification | DRAFT | F03 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F05 | WP-FOUND-STATIC-BOOTSTRAP | 9 | Client / Foundation | Minimal static bootstrap and build artifact | DRAFT | F03 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F06 | WP-FOUND-TEST-RUNNER | 9 | Verification | Independent test runner smoke | DRAFT | F03,F04 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F07 | WP-FOUND-LOCAL-CHECK | 9 | Foundation / Verification | Local check contract and evidence bundle | DRAFT | F04,F05,F06 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F08 | WP-FOUND-AGENT-GUARDRAILS | 10 | Documentation / AI | Scoped implementation guardrails | DRAFT | F07 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F09 | WP-FOUND-HEADLESS-QUALIFICATION | 11 | Engine / Game / Architecture | Real Headless Game boundary qualification | DRAFT | F08 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| F10 | WP-FOUND-SLICE-QUALIFICATION | 11 | Domain owners | Per-slice dependency qualification | RECURRING | F09 | [8.10](10-foundation-and-toolchain-qualification-plan.md) |
| PH01 | WP-PHYS-NATIVE-WORLDS | 11 | Engine Physics | Pinned native API and independent worlds | DRAFT | — | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH02 | WP-PHYS-SHAPE-MASS | 11 | Engine Math / Physics | Shape, frame, mass and query fixture | DRAFT | PH01 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH03 | WP-PHYS-STEP-CONTACT | 11 | Engine Physics / Game Time | Step, contacts and force fixture | DRAFT | PH01,PH02 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH04 | WP-PHYS-DRIVE-WORK | 11 | Engine Physics / Machines | Constraint and drive capabilities | DRAFT | PH02,PH03 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH05 | WP-PHYS-GRAPH-PARTITION | 11 | Game Construction | Graph partition oracle | DRAFT | PH02 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH06 | WP-PHYS-MERGE-SPLIT | 11 | Game Structure / Physics | Closed dynamic split and merge | DRAFT | PH03,PH05 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH07 | WP-PHYS-INCIDENT-REMAP | 11 | Game Structure / Machines | Incident constraint and functional remap | DRAFT | PH04,PH06 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH08 | WP-PHYS-LOAD-MODEL | 11 | Game Structural Load | Tree and cyclic equilibrium prototype | DRAFT | PH03,PH05 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH09 | WP-PHYS-FAILURE-REBUILD | 11 | Game Damage / Construction | Load-driven failure and P8 rebuild | DRAFT | PH07,PH08 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH10 | WP-PHYS-CHECKPOINT-FAULT | 11 | Game State / Physics | Checkpoint and failure injection | DRAFT | PH06,PH07 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH11 | WP-PHYS-SMALL-SCALING | 11 | Performance / Engine | Small workload and scaling investigation | DRAFT | PH04,PH06,PH08,PH10 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| PH12 | WP-PHYS-DOSSIER | 11 | Verification / domain owners | Scoped physics qualification dossier | DRAFT | PH09,PH10,PH11 | [8.11](11-physics-and-structural-feasibility-plan.md) |
| GP01 | WP-PROTO-SCENARIO | 11 | Game / Verification | Prototype scenario contract | DRAFT | — | [8.12](12-gameplay-prototype-plan.md) |
| GP02 | WP-PROTO-CATALOG-YARD | 11 | Game Definitions / Environment | Catalog subset and test yard | DRAFT | GP01 | [8.12](12-gameplay-prototype-plan.md) |
| GP03 | WP-PROTO-INPUT-VIEW | 11 | Game / Core / Presentation | Minimal real input and read presentation | DRAFT | GP01 | [8.12](12-gameplay-prototype-plan.md) |
| GP04 | WP-PROTO-BUILD | 11 | Game Construction | Player construction and editing | DRAFT | GP02,GP03 | [8.12](12-gameplay-prototype-plan.md) |
| GP05 | WP-PROTO-SEAT-SIGNALS | 11 | Game Character / Machines / Control | Seat, control and signal graph | DRAFT | GP04 | [8.12](12-gameplay-prototype-plan.md) |
| GP06 | WP-PROTO-POWERED-MOTION | 11 | Game Energy / Machines / Physics | Powered ground motion | DRAFT | GP05 | [8.12](12-gameplay-prototype-plan.md) |
| GP07 | WP-PROTO-BREAK-IMPROVE | 11 | Game Damage / Structure | Damage and recovery loop | DRAFT | GP06 | [8.12](12-gameplay-prototype-plan.md) |
| GP08 | WP-PROTO-PLAYER-OBSERVATION | 11 | Game / UX / Verification | End-to-end player observations | DRAFT | GP07 | [8.12](12-gameplay-prototype-plan.md) |
| GP09 | WP-PROTO-DOSSIER | 11 | Verification / Architecture | Prototype disposition | DRAFT | GP08 | [8.12](12-gameplay-prototype-plan.md) |
| DC01 | WP-DOMAIN-LEAF-INVENTORY | 11 | Game owners / Architecture | Exact leaf inventory and owner approval matrix | DRAFT | — | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC02 | WP-DOMAIN-CONFIG-COMMAND | 11 | Definitions / Modes / Construction | Closed config, catalog, command and permission leaves | DRAFT | DC01 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC03 | WP-DOMAIN-HELD-BINDING | 11 | Participants / Control / Machines | Held/neutral stream and binding contract | DRAFT | DC01 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC04 | WP-DOMAIN-RESULT-EVENT | 11 | Game Core / Match | Admission, committed results, reasons and scoped events | DRAFT | DC02,DC03 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC05 | WP-DOMAIN-SCOPED-STATE | 11 | Game State / Match Sync | Scoped projection and dependency-closure leaves; Full-first | DRAFT | DC02,DC04 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC06 | WP-DOMAIN-COMPLETE-LEAF-PREP | 11 | Blueprint / Modes / Session | Portable Blueprint, public config and mode result leaves, later profile enable | DRAFT | DC02,DC05 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC07 | WP-DOMAIN-STRICT-THIN-CODEC | 11 | Protocol / Verification | Strict schema/owner negative fixtures and exact byte limits for thin profile | DRAFT | DC03,DC04,DC05 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC08 | WP-DOMAIN-NEUTRAL-PROOF | 11 | Game Control / Core Input | Actual semantic neutral/revocation and local cancellation proof | DRAFT | DC03,DC04 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC09 | WP-DOMAIN-LEASE-FIFO | 11 | Authority Match / Verification | Lease timing, accepted FIFO and safe tick fence experiments | DRAFT | DC07,DC08 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC10 | WP-DOMAIN-SAFE-END-RECOVERY | 11 | Match Recovery / Game State | Nonadvancing end and conditional safe recovery activation fixtures | DRAFT | DC09 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC11 | WP-DOMAIN-INPUT-FAULTS | 11 | Verification | Host-local, remote-model, Solo parity, fault and evidence review | DRAFT | DC09,DC10 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| DC12 | WP-DOMAIN-DOSSIER | 11 | Architecture / all owners | Thin gate dossier; complete leaf obligations handed to Q09/Q16/Q17 | DRAFT | DC07,DC11 | [8.13](13-domain-contract-and-input-safety-plan.md) |
| TR01 | WP-TRANSPORT-SDK-AUDIT | 11 | Core Transport / Foundation | Pinned published SDK audit | DRAFT | — | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR02 | WP-TRANSPORT-LAB-HARNESS | 11 | Core Transport / Verification | Controlled transport harness | DRAFT | TR01 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR03 | WP-TRANSPORT-ENDPOINT-LIFECYCLE | 11 | Core Transport | Group/endpoint lifecycle and origin | DRAFT | TR02 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR04 | WP-TRANSPORT-INLINE-DELIVERY | 11 | Core Transport | Exact inline delivery | DRAFT | TR03 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR05 | WP-TRANSPORT-BACKPRESSURE | 11 | Core Transport / Match Scheduler | Backpressure and custody | DRAFT | TR04 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR06 | WP-TRANSPORT-HOL-BULK | 11 | Performance / Verification | HOL and bulk feasibility | DRAFT | TR05 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR07 | WP-TRANSPORT-PROVIDER-REVIEW | 11 | Infrastructure / Privacy | Dated provider approval dossier | DRAFT | — | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR08 | WP-TRANSPORT-APPROVED-PROFILE | 11 | Core Transport / Config | Explicit approved profile | DRAFT | TR01,TR07 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR09 | WP-TRANSPORT-PHYSICAL-ROUTES | 11 | Verification / Core Transport | Physical route matrix | DRAFT | TR06,TR08 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR10 | WP-TRANSPORT-ROUTE-LIFECYCLE | 11 | Core Transport / Verification | Lifecycle and interruption qualification | DRAFT | TR06,TR09 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| TR11 | WP-TRANSPORT-DOSSIER | 11 | Architecture / Verification | Decision and alternatives dossier | DRAFT | TR10 | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |
| SS01 | WP-SYNC-FIXTURE | 11 | Game State / Definitions | Exact scoped fixture manifest and independent fact oracle | DRAFT | — | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS02 | WP-SYNC-PROJECTION | 11 | Game Projection | Actual P11 per-recipient projection, immutable ownership and revocation tests | DRAFT | SS01 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS03 | WP-SYNC-FULL-CODEC | 11 | Match Codec / Verification | Strict Full codec, identity, scope and exact UTF-8 size fixtures | DRAFT | SS02 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS04 | WP-SYNC-LIMITED-APPLY | 11 | Game Limited / Match | Actual independent Limited candidate apply and faults, 704 evidence | DRAFT | SS03 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS05 | WP-SYNC-RESYNC | 11 | Match Sync / Control | Resync classification, bounded full repair and safe input fence | DRAFT | SS04 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS06 | WP-SYNC-WORKLOAD-PREP | 11 | Performance / Game / Art | W0–W3 authored workload and headless/codec baseline measurements | DRAFT | SS04 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS07 | WP-SYNC-DELTA | 11 | Match Sync | Exact-base Delta, pin/ACK and expiry qualification if needed/enabled | CONDITIONAL | SS03,SS04,SS05 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS08 | WP-SYNC-CADENCE | 11 | Presentation / Match | Cadence adaptation, freshness and visual continuity | DRAFT | SS05,SS06 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS09 | WP-SYNC-BROWSER-BENCH | 11 | Performance / Client | Actual browser CPU/GPU/memory, local shared and burst benchmarks | DRAFT | SS06,SS08 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS10 | WP-SYNC-REMOTE-W2 | 11 | Core Transport / Match / Verification | Actual remote W1/W2 on Q14 route, byte/cadence/HOL and full refresh qualification | DRAFT | SS09 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS11 | WP-SYNC-FAIRNESS-SOAK | 11 | Verification / Modes | Paired role fairness and actual lifecycle/soak dossier | DRAFT | SS10 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| SS12 | WP-SYNC-DOSSIER | 11 | Architecture / all owners | Scoped qualification decisions and production handoff | DRAFT | SS05,SS11 | [8.15](15-state-sync-and-performance-feasibility-plan.md) |
| HF01 | WP-GAME-SEAM-MANIFEST | 11 | Architecture / Foundation | Freeze minimum supported fixture and public contract | DRAFT | — | [8.16](16-game-foundation-and-headless-slice.md) |
| HF02 | WP-GAME-MATH-TIME | 11 | Engine Math / Time | Pure numeric primitives | DRAFT | HF01 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF03 | WP-GAME-ECS | 11 | Engine ECS | Private actual backend and independent worlds | DRAFT | HF01 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF04 | WP-GAME-PHYSICS-SEAM | 11 | Engine Physics | Qualified actual physics seam | DRAFT | HF02 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF05 | WP-GAME-DEFINITIONS | 11 | Game Definitions / Modes | Owned config, definitions and minimum scenario | DRAFT | HF01 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF06 | WP-GAME-WORLD-LIFECYCLE | 11 | Game World | Semantic identity, resource mapping and lifecycle | DRAFT | HF03,HF04,HF05 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF07 | WP-GAME-COMMAND-FIFO | 11 | Game Participants / Commands | Semantic admissions, bindings and owned FIFO | DRAFT | HF06 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF08 | WP-GAME-TICK | 11 | Game Systems / Core | One synchronous P0–P11 tick | DRAFT | HF07 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF09 | WP-GAME-CHECKPOINT | 11 | Game State / History | Trusted checkpoint and bounded history | DRAFT | HF08 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF10 | WP-GAME-LIMITED | 11 | Game Projection / Limited | Actual scoped factory and complete replacement | DRAFT | HF08 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF11 | WP-GAME-REGRESSION | 11 | Game / Verification | Headless end-to-end regression suite | DRAFT | HF09,HF10 | [8.16](16-game-foundation-and-headless-slice.md) |
| HF12 | WP-GAME-HANDOFF | 11 | Architecture / Client handoff | S0/Q10 dossier and stable narrow public seam | DRAFT | HF11 | [8.16](16-game-foundation-and-headless-slice.md) |
| CF01 | WP-CLIENT-SEAM-MANIFEST | 11 | Architecture / Client | Q10 seam and actual path manifest | DRAFT | — | [8.17](17-client-and-presentation-foundation.md) |
| CF02 | WP-CLIENT-PLATFORM | 11 | Core Platform | Explicit browser tools and scheduling primitives | DRAFT | CF01 | [8.17](17-client-and-presentation-foundation.md) |
| CF03 | WP-CLIENT-INPUT | 11 | Core Input / App | Normalized keyboard/mouse actions and contexts | DRAFT | CF02 | [8.17](17-client-and-presentation-foundation.md) |
| CF04 | WP-CLIENT-MEDIA | 11 | Core Media / Assets | Minimal manifest and owned asset leases | DRAFT | CF02 | [8.17](17-client-and-presentation-foundation.md) |
| CF05 | WP-CLIENT-RENDERER | 11 | Core Renderer | Actual WebGL2 renderer and viewport lifetime | DRAFT | CF02,CF04 | [8.17](17-client-and-presentation-foundation.md) |
| CF06 | WP-CLIENT-PRESENTATION | 11 | Presentation | Scoped visual registry and camera | DRAFT | CF05 | [8.17](17-client-and-presentation-foundation.md) |
| CF07 | WP-CLIENT-SOLO-RUNNER | 11 | Match | Direct Solo thin coordinator and runner | DRAFT | CF01,CF02,CF03,CF06 | [8.17](17-client-and-presentation-foundation.md) |
| CF08 | WP-CLIENT-PREFERENCES | 11 | App Settings / Core Storage | Bounded preferences and effective values | DRAFT | CF02 | [8.17](17-client-and-presentation-foundation.md) |
| CF09 | WP-CLIENT-BOOT | 11 | App Setup / Vue | Minimal boot, router, providers and stores | DRAFT | CF03,CF07,CF08 | [8.17](17-client-and-presentation-foundation.md) |
| CF10 | WP-CLIENT-VIEWPORT | 11 | App Features / UI | Stable playable viewport and minimal feedback | DRAFT | CF09 | [8.17](17-client-and-presentation-foundation.md) |
| CF11 | WP-CLIENT-REGRESSION | 11 | Verification / all owners | Actual browser and lifecycle regressions | DRAFT | CF10 | [8.17](17-client-and-presentation-foundation.md) |
| CF12 | WP-CLIENT-HANDOFF | 11 | Architecture / Game / Client | Q11/M04 handoff | DRAFT | CF11 | [8.17](17-client-and-presentation-foundation.md) |
| CP01 | WP-BUILD-SUBSET | 11 | Game Definitions / Architecture | Frozen RP-P01 subset and owner contracts | DRAFT | — | [8.18](18-construction-physics-and-control-slice.md) |
| CP02 | WP-BUILD-YARD | 11 | Game Environment / Modes / World | Local test yard and rules | DRAFT | CP01 | [8.18](18-construction-physics-and-control-slice.md) |
| CP03 | WP-BUILD-CHARACTER | 11 | Game Character / Interaction | Operator locomotion and semantic interaction | DRAFT | CP02 | [8.18](18-construction-physics-and-control-slice.md) |
| CP04 | WP-BUILD-PLACEMENT | 11 | Game Construction / Definitions | Placement resolver and scoped preview | DRAFT | CP01,CP02 | [8.18](18-construction-physics-and-control-slice.md) |
| CP05 | WP-BUILD-ATOMIC-EDIT | 11 | Game Construction / World / Resources | Atomic semantic place/edit/remove/install | DRAFT | CP03,CP04 | [8.18](18-construction-physics-and-control-slice.md) |
| CP06 | WP-BUILD-COMPOUND | 11 | Game Structure / Physics | Rigid multigraph and compound integration | DRAFT | CP05 | [8.18](18-construction-physics-and-control-slice.md) |
| CP07 | WP-BUILD-ARTICULATION | 11 | Game Construction / Machines | Articulated constraints and passive wheel assembly | DRAFT | CP06 | [8.18](18-construction-physics-and-control-slice.md) |
| CP08 | WP-BUILD-SEAT | 11 | Game Character / Participants / Machines | Seat and bounded control binding | DRAFT | CP03,CP07 | [8.18](18-construction-physics-and-control-slice.md) |
| CP09 | WP-BUILD-EFFORT-SEAM | 11 | Game Machines / Energy interface | Mechanical capability and demand/effort seam | DRAFT | CP07,CP08 | [8.18](18-construction-physics-and-control-slice.md) |
| CP10 | WP-BUILD-WORKSPACE | 11 | App / Match / Presentation | Build workspace, selection and connection UI | DRAFT | CP04,CP05,CP07 | [8.18](18-construction-physics-and-control-slice.md) |
| CP11 | WP-BUILD-LOCAL-FIXTURE | 11 | Game / Client / Verification | Assembled local machine fixture | DRAFT | CP08,CP09,CP10 | [8.18](18-construction-physics-and-control-slice.md) |
| CP12 | WP-BUILD-HANDOFF | 11 | Verification / Architecture | Construction/control integration dossier | DRAFT | CP11 | [8.18](18-construction-physics-and-control-slice.md) |
| ED01 | WP-EFFECT-PROFILE | 11 | Architecture / Game owners | Freeze exact M05 enabled leaves and fixture | DRAFT | — | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED02 | WP-EFFECT-ENERGY-GRAPH | 11 | Energy / Definitions | Electrical ports, directed links, stores and sources | DRAFT | ED01 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED03 | WP-EFFECT-ALLOCATION | 11 | Energy | Bounded routing, demand and reservation | DRAFT | ED02 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED04 | WP-EFFECT-SETTLEMENT | 11 | Energy / Machines / Physics | Actual work, settlement and protection | DRAFT | ED03 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED05 | WP-EFFECT-SIGNALS | 11 | Signals / Automation | Typed links, committed samples and controller state | DRAFT | ED01 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED06 | WP-EFFECT-POWERED-CONTROL | 11 | Automation / Machines / Participants | Powered control and arbitration | DRAFT | ED04,ED05 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED07 | WP-EFFECT-FIELD | 11 | Anomalies / Environment / Physics | Environmental gravity field fixture | DRAFT | ED01 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED08 | WP-EFFECT-COMBAT | 11 | Combat / Interaction / Modes | Minimum legal character and machine effect | DRAFT | ED04,ED06 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED09 | WP-EFFECT-DAMAGE-LOAD | 11 | Damage / Structure | Condition and load evidence | DRAFT | ED07,ED08 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED10 | WP-EFFECT-DESTRUCTION | 11 | Construction / Damage / World | P8 bounded destruction and repair integration | DRAFT | ED09 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED11 | WP-EFFECT-LOCAL-MACHINE | 11 | Game / Match / App / Presentation | Integrated local playable machine | DRAFT | ED06,ED10 | [8.19](19-energy-signals-combat-and-destruction.md) |
| ED12 | WP-EFFECT-HANDOFF | 11 | Verification / Architecture | Q12/M05 qualification and handoff | DRAFT | ED11 | [8.19](19-energy-signals-combat-and-destruction.md) |
| SV01 | WP-SHARED-PROFILE | 11 | Architecture / Match | Freeze exact enabled thin profile and Q12/Q06/Q09 evidence | DRAFT | — | [8.20](20-early-shared-vertical-slice.md) |
| SV02 | WP-SHARED-PROTOCOL | 11 | Match Protocol | Actual closed registry subset, strict codec/routing and bounded queues | DRAFT | SV01 | [8.20](20-early-shared-vertical-slice.md) |
| SV03 | WP-SHARED-LOCAL-TRANSPORT | 11 | Core Transport | Actual scheduled Local pair, owned bytes and settlement/fault contract | DRAFT | SV02 | [8.20](20-early-shared-vertical-slice.md) |
| SV04 | WP-SHARED-ADMISSION-START | 11 | Match Session / Authority | Restricted admission, lobby/start transaction and inactive Full candidate in controlled Local harness | DRAFT | SV03 | [8.20](20-early-shared-vertical-slice.md) |
| SV05 | WP-SHARED-INITIAL-STATE | 11 | Match Sync / Player | Two independent Limited factories, scoped initial state and both startup barriers | DRAFT | SV04 | [8.20](20-early-shared-vertical-slice.md) |
| SV06 | WP-SHARED-AUTHORITY | 11 | Match Authority / Player | Actual command/held/result ledger and single runner, causal scheduling | DRAFT | SV05 | [8.20](20-early-shared-vertical-slice.md) |
| SV07 | WP-SHARED-FULL-SYNC | 11 | Match Sync / Presentation | Full-first ordinary publish/apply, events, scope and bounded resync | DRAFT | SV06 | [8.20](20-early-shared-vertical-slice.md) |
| SV08 | WP-SHARED-LOCAL-RECOVERY | 11 | Match / Game / Verification | Interruption, actual safe neutral proof or end, Local recovery and cleanup | DRAFT | SV07 | [8.20](20-early-shared-vertical-slice.md) |
| SV09 | WP-SHARED-LOCAL-QUALIFICATION | 11 | Verification | Actual two-player Local fixture and Q13 dossier | DRAFT | SV08 | [8.20](20-early-shared-vertical-slice.md) |
| SV10 | WP-SHARED-REMOTE-INTEGRATION | 11 | Core Transport / Session / App | Approved Q07/Q08 actual remote profile and invitation/admission wiring | DRAFT | SV09 | [8.20](20-early-shared-vertical-slice.md) |
| SV11 | WP-SHARED-PHYSICAL-QUALIFICATION | 11 | Match / Verification | Same gameplay on two physical computers; same-route and verified replacement recovery or safe end | DRAFT | SV10 | [8.20](20-early-shared-vertical-slice.md) |
| SV12 | WP-SHARED-HANDOFF | 11 | Architecture / Performance | M06 dossier, preliminary measurements and Q15/Q16 handoff | DRAFT | SV11 | [8.20](20-early-shared-vertical-slice.md) |
| SB01 | WP-SOLO-LEAF-MANIFEST | 11 | Architecture / all domain owners | Complete required leaf inventory and accepted Q14/Q10 evidence | DRAFT | — | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB02 | WP-SOLO-MODE | 11 | Game Modes / Environment / Match | Complete Solo Sandbox lifecycle/rules | DRAFT | SB01 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB03 | WP-SOLO-BLUEPRINT-CONTRACT | 11 | Game Blueprint / Definitions | Portable flat description and pure compatibility | DRAFT | SB01 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB04 | WP-SOLO-CAPTURE-PREVIEW | 11 | Game Blueprint / Projection | Scoped capture, draft validation and preview | DRAFT | SB03 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB05 | WP-SOLO-RECREATE | 11 | Game Construction / Resources / Blueprint | Atomic recreation via ordinary FIFO | DRAFT | SB02,SB04 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB06 | WP-SOLO-FILE-CODEC | 11 | Core File / App Domain | Bounded portable file codec | DRAFT | SB03 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB07 | WP-SOLO-LIBRARY-DB | 11 | Core Storage / App Stores | IndexedDB library and revision transactions | DRAFT | SB06 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB08 | WP-SOLO-LIBRARY-UI | 11 | App Features / Match / Presentation | Library/editor/import/export/recreate workflows | DRAFT | SB04,SB05,SB07 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB09 | WP-SOLO-HISTORY | 11 | Game State / History | Complete trusted continuation and retention | DRAFT | SB02,SB05 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB10 | WP-SOLO-MAINTENANCE | 11 | Match / App / Verification | Controlled Solo maintenance and complete scenario | DRAFT | SB08,SB09 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB11 | WP-SOLO-SHARED-READINESS | 11 | Domain / Match Protocol | Complete contract parity and shared Blueprint readiness | DRAFT | SB05,SB06,SB09 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| SB12 | WP-SOLO-HANDOFF | 11 | Architecture / Verification | Q16/M07 qualification dossier | DRAFT | SB10,SB11 | [8.21](21-singleplayer-and-blueprint-completion.md) |
| MA01 | WP-ARENA-PROFILE | 11 | Architecture / all owners | Freeze complete Q16/Q15 compatible profiles | DRAFT | — | [8.22](22-multiplayer-and-arena-completion.md) |
| MA02 | WP-ARENA-PHASES | 11 | Game Modes / Participants / Environment | Arena config, spawn and phase state | DRAFT | MA01 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA03 | WP-ARENA-BUDGET | 11 | Modes / Resources / Construction | Competitive budget and permission policy | DRAFT | MA02 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA04 | WP-ARENA-OBJECTIVES | 11 | Combat / Damage / Modes | Actual terminal objective and mode outcomes | DRAFT | MA02,MA03 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA05 | WP-ARENA-LOBBY | 11 | Match Session / Core Transport / App | Complete create/join/admission/lobby lifecycle | DRAFT | MA01 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA06 | WP-ARENA-SHARED-SANDBOX | 11 | Match Authority / Player / Game | Complete shared Sandbox and command integration | DRAFT | MA03,MA05 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA07 | WP-ARENA-STATE-RESULT | 11 | Match Sync / Presentation | Complete phase, resource, scoped result/state/event integration | DRAFT | MA04,MA06 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA08 | WP-ARENA-RECOVERY-END | 11 | Match Session / Authority / Player | Recovery, interruption and terminal lifecycle | DRAFT | MA07 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA09 | WP-ARENA-APP-WORKFLOWS | 11 | App / UI / Match | Ordinary complete shared user workflows | DRAFT | MA05,MA07,MA08 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA10 | WP-ARENA-SECURITY | 11 | Verification / Security | Local and browser adversarial matrix | DRAFT | MA09 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA11 | WP-ARENA-PHYSICAL-W2 | 11 | Verification / Performance / Transport | Physical two-device acceptance and W1/W2 requalification | DRAFT | MA10 | [8.22](22-multiplayer-and-arena-completion.md) |
| MA12 | WP-ARENA-HANDOFF | 11 | Architecture / Game / App | Q17 M08 dossier and M09 handoff | DRAFT | MA11 | [8.22](22-multiplayer-and-arena-completion.md) |
| MP01 | WP-CONTENT-MANIFEST | 11 | Architecture / all owners | Actual Q17 baseline, complete scope and content manifest | DRAFT | — | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP02 | WP-CONTENT-CATALOG | 11 | Game Definitions / Construction / Machines | 24 candidate positions mapped to qualified semantic definitions or relations | DRAFT | MP01 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP03 | WP-CONTENT-RP01 | 11 | Environment / Modes / Physics | One RP-01 authored world, valid geometry/spawn/phase/field and balance fixtures | DRAFT | MP01,MP02 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP04 | WP-CONTENT-ESSENTIAL-ASSETS | 11 | Assets / Art / Media | Reusable model/material/marking manifest and essential readable assets | DRAFT | MP02,MP03 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP05 | WP-CONTENT-GAMEPLAY | 11 | Game / Match / Verification | Actual all22 integrated mechanics, three mode scenarios and complete contract evidence | DRAFT | MP02,MP03 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP06 | WP-CONTENT-UI | 11 | App Features / Match / Presentation | All required UI workflows, correct pending/committed/unknown states and contextual input | DRAFT | MP04,MP05 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP07 | WP-CONTENT-MVP-REVIEW | 11 | Verification / Architecture | M09 integrated candidate and per-feature acceptance ledger | DRAFT | MP06 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP08 | WP-CONTENT-ART | 11 | Art / Presentation / Renderer | Final required art, animation, VFX and quality profiles | DRAFT | MP07 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP09 | WP-CONTENT-AUDIO | 11 | Audio / Media / Presentation | Bounded required audio cues, activation, voice/lease lifecycle | DRAFT | MP07 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP10 | WP-CONTENT-ACCESSIBILITY | 11 | App / Design System / Accessibility | Settings, localization, keyboard, contrast, comfort and readable diagnostics | DRAFT | MP07 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP11 | WP-CONTENT-FINAL-PERFORMANCE | 11 | Performance / all owners | Final-content W1/W2, delivery, usability and lifecycle requalification | DRAFT | MP08,MP09,MP10 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| MP12 | WP-CONTENT-HANDOFF | 11 | Verification / Architecture | Q18 integrated artifact dossier and Q19 audit handoff | DRAFT | MP11 | [8.23](23-mvp-content-ui-audio-and-polish.md) |
| TR10-LAB | WP-TRANSPORT-LAB-LIFECYCLE | 11 | Core Transport / Verification | Controlled actual lifecycle/custody and close proof, before external routes | DRAFT | — | [8.14](14-transport-and-infrastructure-feasibility-plan.md) |

TR10 retains original aggregate exit; canonical WP-TRANSPORT-ROUTE-LIFECYCLE includes actual authorized physical lifecycle and the controlled lab subartifact. TR10-LAB is one new explicit child deliverable, not an additional protocol/gate. F10 recurring template produces an actual instance per required slice/revision, with F09 and the specific dependency qualification of that slice; never one global completed node. SS07 exists only in enabled Delta graph; Full-only variant does not require it. All existing source trial/assertion IDs unchanged, join via local aliases. 8.25 can split further only by explicit parent/child coverage and alias migration; no renumbering silently.

## 4. Q and milestone boundaries

Canonical Q graph preserved exactly from8.9 (32 edge pairs). Q19/Q20 are reserved downstream handoff nodes, not executable or estimated packages in8.24. Evidence edges require actual compatible scoped PASS/approved outcome per original gate, never just completion of a document or experiment with negative finding. Q05/06/07/09 split boundaries described below.

| Q | Outcome | Canonical Q predecessors | Required actual package evidence |
| --- | --- | --- | --- |
| Q01 | Toolchain/headless contract | — | WP-FOUND-HEADLESS-QUALIFICATION |
| Q02 | Native physics small fixture | Q01 | WP-PHYS-DRIVE-WORK |
| Q03 | Structural graph / merge-split | Q02 | WP-PHYS-DOSSIER |
| Q04 | Gameplay prototype | Q03 | WP-PROTO-DOSSIER |
| Q05 | Exact semantic schema subset | Q01 | WP-DOMAIN-STRICT-THIN-CODEC |
| Q06 | Safe input transition | Q05 | WP-DOMAIN-INPUT-FAULTS |
| Q07 | Transport adapter conformance | Q01 | WP-TRANSPORT-HOL-BULK, WP-TRANSPORT-LAB-LIFECYCLE |
| Q08 | Infrastructure approval and route qualification | Q07 | WP-TRANSPORT-DOSSIER |
| Q09 | Scoped state codec and atomic apply | Q03,Q05 | WP-SYNC-RESYNC |
| Q10 | Headless game foundation | Q03,Q05,Q06,Q09 | WP-GAME-HANDOFF |
| Q11 | Client and presentation foundation | Q10 | WP-CLIENT-HANDOFF |
| Q12 | Local playable machine | Q04,Q11 | WP-EFFECT-HANDOFF |
| Q13 | Shared Local thin slice | Q12,Q06,Q09 | WP-SHARED-LOCAL-QUALIFICATION |
| Q14 | Shared Remote thin slice | Q13,Q07,Q08 | WP-SHARED-HANDOFF |
| Q15 | W1/W2 full-first qualification | Q09,Q12,Q14 | WP-SYNC-DOSSIER |
| Q16 | Complete domain contracts / Solo + Blueprint | Q14,Q10 | WP-SOLO-HANDOFF |
| Q17 | Complete shared modes and Arena | Q16,Q15 | WP-ARENA-HANDOFF |
| Q18 | MVP content and integration | Q17 | WP-CONTENT-HANDOFF |
| Q19 | Actual audit and risk evidence | Q18 | Reserved; 8.27/28 detailed packages |
| Q20 | CI / release qualification | Q19 | Reserved; 8.27/28 detailed packages |

Each Q gate also checks full source-required evidence closure and actual scope, fixture, artifact revision and negative controls. Example PH04 alone not Q02 pass unless actual PH01–04 closure; Q06 safe-ending branch not successful recovery proof. G1–4/G9 BLOCKED; G5–8/G10 NOT_RUN at planning time. No aggregate gate promoted. External conditions (approval, hardware, tester access, actual supported capability, provider terms, release permission) are predicates not automatically fulfilled by graph reachability.

| M | Actual exit / scope |
| --- | --- |
| M00 | F07 actual Stage9 foundation scoped checks |
| M01 | F08 actual Stage10 agent/docs readiness |
| M02 | Q01–03/05–09 appropriate technical experiments, early SS06/08/09 investigations; independent technical branches and scoped exits; Q15 integrated later |
| M03 | Q04 prototype actual loop and user evidence |
| M04 | Q10 and Q11, actual Game and client foundation; M03 Q04 additionally required by HF01 |
| M05 | CP12 partial construction handoff then ED12/Q12 integrated local machine |
| M06 | Q13 Local, Q14 Remote; separate actual scope |
| M07 | Q16 complete applicable domain/Solo/Blueprint |
| M08 | Q17 shared modes; Q15 actual W1/W2 prerequisite |
| M09 | MP07 all22 integrated candidate |
| M10 | MP12/Q18 final required content and regression |
| M11/M12 | Q19 audit and testing; details8.27; no implied pass |
| M13/M14 | Q20 CI and authorized release; details8.28; AC02 publication remains |
| M15 | Final actual release documentation after M14; details8.28 |

Coarse M02→M03→M04 skeleton is planning outcome order, not all M02 branches as global hard predecessors. Q04 can run on qualified Q03 and its own exact minimum leaf/safety subset while independent remote qualification proceeds. M04 actual integration requires Q04 and Q10 prerequisites. M06 before M07 exit retained, but genuinely independent Solo/Blueprint pure prep can proceed under exact compatible contracts. M07 does not wait Q15, M08 does. No extra M02 final milestone barrier creating cycles with Q09 or Q15.

## 5. Hard cross-package edges and conditional branch

Internal source predecessor pairs listed in section3 and extracted from actual tables. A requiresArtifact edge requires actual compatible output as named by source; if source demands qualification, that exact evidence remains required even if row label is artifact. No weakening original exit. Explicit cross edges below added based on source DoR/exit, including redundant direct evidence edges for readability/traceability. Do not treat transitive reduction as deletion of required proof. Canonical Q→Q pairs section4, package→Q evidence edges section4, plus these links form complete graph. Use local aliases as compact immutable graph endpoints resolved by section3. Q19/Q20 no incoming work-package edges yet; they are reserved outcome boundaries.

| From | To | Type | Reason |
| --- | --- | --- | --- |
| Q01 | PH01 | requiresEvidence | native actual headless seam |
| Q01 | DC01 | requiresEvidence | semantic actual headless seam |
| Q01 | TR01 | requiresEvidence | pinned adapter actual boundary |
| F08 | TR07 | requiresArtifact | authorized Stage11 policy work; independent of Q01 |
| Q02 | PH06 | requiresEvidence | native merge/split after Q02; PH05 pure graph prep earlier |
| Q03 | GP01 | requiresEvidence | actual prototype structural basis |
| Q05 | DC09 | requiresEvidence | strict thin schema before lease experiments |
| TR06 | TR10-LAB | requiresArtifact | controlled actual lifecycle after lab conformance |
| TR10-LAB | TR10 | requiresEvidence | retain controlled cleanup evidence in aggregate TR10 |
| Q07 | TR09 | requiresEvidence | controlled lab evidence before authorized physical probe |
| Q03 | SS01 | requiresEvidence | qualified structural fixture |
| Q05 | SS01 | requiresEvidence | exact semantic state leaves |
| Q04 | HF01 | requiresEvidence | M03 disposition before M04 integration |
| Q03 | HF01 | requiresEvidence | structural evidence |
| Q05 | HF01 | requiresEvidence | domain subset |
| Q06 | HF01 | requiresEvidence | safe input |
| Q09 | HF01 | requiresEvidence | actual scoped apply |
| DC12 | HF01 | requiresArtifact | thin dossier and retained restrictions |
| Q10 | CF01 | requiresEvidence | public headless seam |
| Q06 | CF01 | requiresEvidence | actual safe input |
| Q04 | CP01 | requiresEvidence | prototype disposition |
| Q11 | CP01 | requiresEvidence | actual client seam |
| CP12 | ED01 | requiresEvidence | construction/control dossier |
| Q12 | SV01 | requiresEvidence | actual local machine |
| Q06 | SV01 | requiresEvidence | actual input safety |
| Q09 | SV01 | requiresEvidence | actual scoped codec/apply |
| Q07 | SV10 | requiresEvidence | adapter controlled conformance |
| Q08 | SV10 | requiresEvidence | approved physical route |
| Q12 | SS10 | requiresEvidence | actual local machine workload |
| Q14 | SS10 | requiresEvidence | actual Remote gameplay route |
| Q14 | SB01 | requiresEvidence | M06 actual exit |
| Q10 | SB01 | requiresEvidence | actual public Game seam |
| DC06 | SB01 | requiresArtifact | complete leaf preparation, not earlier thin gate |
| Q16 | MA01 | requiresEvidence | complete domain/Solo |
| Q15 | MA01 | requiresEvidence | actual integrated W1/W2 |
| Q17 | MP01 | requiresEvidence | complete shared modes |

| From | To | Type | Predicate |
| --- | --- | --- | --- |
| SS07 | SS10 | conditional | Delta enabled |
| SS07 | SS12 | conditional | Delta enabled |

SS07 internal predecessors SS03/04/05 included only when branch enabled. Full-only correctness first; if actual Full profile cannot meet required scope/cadence/bytes, explicit profile review selects qualified Delta or holds exit. Unresolved predicate means blocked relevant profile, not false. Delta branch preserves exact base ACK/retention/full equality and all safety rules, no mandatory fallback by assumption. TR10-LAB after TR06 actual controlled evidence, Q07 before TR09 public route; TR11 later reports both scoped results and can invalidate earlier evidence if findings conflict. TR07 provider approval preparation after F08 independent of Q01, SDK and exact profile approval joins TR08; TR02 lab requires explicit lab authorization, not public approval. Neither permits public traffic until TR08 approved AND Q07 actual controlled proof. Q08 actual physical route and lifecycle required for Q14; no silent paid TURN/fallback. Q07 scoped lab close proof not entire real Internet lifecycle.

DC07 thin Q05 exit independent of DC06 wider prep, DC08–11 actual Q06, DC12 combined dossier before HF01. DC06 handed to SB01 full leaf readiness, not a prerequisite Q05. SS05 Q09 exit independent of SS06–12, SS09 preliminary actual compatible browser/Local harness not full Q13; SS10 requires Q12/Q14 integrated actual gameplay. Q06 applicable safety at SS05/GP/CP etc must be actual scoped proof before effect; no full wider gate retroactive dependency if local fixture explicitly qualifies same required invariant. HF01 Q04 ensures no M04 before actual M03; Q01 minimal actual native/headless seam and Q09 minimal independent Limited apply prior to HF integration are not complete Game foundation. F09 does not depend on complete PH or DC packages. F10 is a repeated per-slice evidence task; all used native/SDK/client dependencies actually qualified, no one-off global readiness claim.

### External predicates and non-edge prerequisites

- F01–07 actual clean repo, compatible locked versions, license/manifest/source proof and available environment; actual Stage9/10 readiness.
- GP01/03/05 actual minimum owner-approved command/state/input/control leaves and actual safe transition before use, no unresolved enabled leaf, actual tester availability GP08.
- PH04/08/09 actual native work/load observations, no fabricated bound or zero-load inference; fail holds dependent output.
- TR02 isolated approved lab; TR07/08 dated operator-specific permission/profile, no implicit terms acceptance; TR09/10 actual two physical computers and approved route, no external action in Stage8.
- SS09 actual browser/Local measurement harness appropriate to scoped preliminary fixture; SS10/MA11/MP11 actual physical route/hardware and exact workload/codec revisions; actual W2 and human observation not inferred.
- Q06/Q13/Q14/Q17 actual neutral/revoked evidence or safe nonadvancing end; successful eligible recovery separate, no hidden tick, no skipped accepted FIFO.
- MP04/08/09/10 actual asset/typography/audio provenance and accessible cues; final legal/release gate not currently cleared.
- Q19/20 later audit/CI/authorized release, no public deployment implied.

## 6. Graph audit and counts

Algorithm: parse exact source tables (prefix and sequential local IDs, actual predecessor cell), verify unique aliases/canonical IDs, every endpoint exists, no self/duplicate edge, compare Q graph from exact source, remove recurring template and disabled SS07 for Full, include conditional edges for Delta. Deterministic Kahn topological sort with lexicographic local-ID tie break; cycle if sorted count differs. Forward/reverse reachability to Q18 for all active WPs; Q19/Q20 reserved sinks downstream. Root only F01 in both variants. Count direct edges, including redundant explicit evidence pairs; not transitive closure. All source rows preserved. Source hard edge count is recomputed from actual table, not prose totals; 220 original pairs incl F09→F10 and SS07 predecessors. New hard cross pairs 36, package→Q pairs 19, Q→Q pairs 32; two Delta-only extra pairs. Active Full excludes F10 and SS07 plus incident edges; Delta excludes F10 only. Source grouping counts above are authoritative for this static graph; prior reported counts may reflect different counting conventions and must be reconciled in8.30, not silently copied.

| Validation | Full-only | Delta enabled |
| --- | ---: | ---: |
| Active WPs (incl lab split) | 161 | 162 |
| Q nodes (incl2 reserved) | 20 | 20 |
| Total active nodes | 181 | 182 |
| Direct active hard edges | 303 | 308 |
| Kahn sorted nodes | 181 | 182 |
| Cycles / missing endpoints / self edges / duplicate pairs | 0 | 0 |
| Active WP not ancestor of Q18 | 0 | 0 |
| Topological levels incl Q nodes | 115 | 115 |
| Longest logical WP count to Q18 | 102 | 102 |

Full roots F01; sinks Q20. Delta roots F01; sinks Q20. Q20 is only graph sink, not an executable task. All active WPs reach Q18; no practical completion, no actual ready queue yet. Every actual owner exit and external prerequisite still necessary. Cycle check is for declared graph; future refined edges and predicates must be revalidated.

### Reproducible order (aliases)

Full-only topological order (one valid order, not execution schedule):

```text
F01 → F02 → F03 → F04 → F05 → F06 → F07 → F08 → F09 → Q01 → DC01 → DC02 → DC03 → DC04 → DC05 → DC06 → DC07 → DC08 → PH01 → PH02 → PH03 → PH04 → PH05 → PH08 → Q02 → PH06 → PH07 → PH09 → PH10 → PH11 → PH12 → Q03 → GP01 → GP02 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → Q05 → DC09 → DC10 → DC11 → DC12 → Q06 → SS01 → SS02 → SS03 → SS04 → SS05 → Q09 → HF01 → HF02 → HF03 → HF04 → HF05 → HF06 → HF07 → HF08 → HF09 → HF10 → HF11 → HF12 → Q10 → CF01 → CF02 → CF03 → CF04 → CF05 → CF06 → CF07 → CF08 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP04 → CP05 → CP06 → CP07 → CP08 → CP09 → CP10 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED05 → ED06 → ED07 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SS06 → SS08 → SS09 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → Q13 → TR01 → TR02 → TR03 → TR04 → TR05 → TR06 → TR07 → TR08 → TR10-LAB → Q07 → TR09 → TR10 → TR11 → Q08 → SV10 → SV11 → SV12 → Q14 → SB01 → SB02 → SB03 → SB04 → SB05 → SB06 → SB07 → SB08 → SB09 → SB10 → SB11 → SB12 → Q16 → SS10 → SS11 → SS12 → Q15 → MA01 → MA02 → MA03 → MA04 → MA05 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP05 → MP06 → MP07 → MP08 → MP09 → MP10 → MP11 → MP12 → Q18 → Q19 → Q20
```

Delta enabled topological order:

```text
F01 → F02 → F03 → F04 → F05 → F06 → F07 → F08 → F09 → Q01 → DC01 → DC02 → DC03 → DC04 → DC05 → DC06 → DC07 → DC08 → PH01 → PH02 → PH03 → PH04 → PH05 → PH08 → Q02 → PH06 → PH07 → PH09 → PH10 → PH11 → PH12 → Q03 → GP01 → GP02 → GP03 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → Q05 → DC09 → DC10 → DC11 → DC12 → Q06 → SS01 → SS02 → SS03 → SS04 → SS05 → Q09 → HF01 → HF02 → HF03 → HF04 → HF05 → HF06 → HF07 → HF08 → HF09 → HF10 → HF11 → HF12 → Q10 → CF01 → CF02 → CF03 → CF04 → CF05 → CF06 → CF07 → CF08 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP04 → CP05 → CP06 → CP07 → CP08 → CP09 → CP10 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED05 → ED06 → ED07 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SS06 → SS07 → SS08 → SS09 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → Q13 → TR01 → TR02 → TR03 → TR04 → TR05 → TR06 → TR07 → TR08 → TR10-LAB → Q07 → TR09 → TR10 → TR11 → Q08 → SV10 → SV11 → SV12 → Q14 → SB01 → SB02 → SB03 → SB04 → SB05 → SB06 → SB07 → SB08 → SB09 → SB10 → SB11 → SB12 → Q16 → SS10 → SS11 → SS12 → Q15 → MA01 → MA02 → MA03 → MA04 → MA05 → MA06 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP05 → MP06 → MP07 → MP08 → MP09 → MP10 → MP11 → MP12 → Q18 → Q19 → Q20
```

## 7. Logical chains, parallel branches and leverage

Unit weight=1 per actual WP including TR10-LAB, Q nodes weight0; recurring F10 excluded (instances estimated later). For each node d(v)=w(v)+max predecessor d (root w); compute longest to Q18, not elapsed time. Tie break by local ID; retain all tied-path node membership via forward/reverse dynamic programming, no unique critical path claim. Redundant Q evidence edges may create equivalent graph paths; do not count as separate work. Q19/Q20 zero-weight placeholders excluded from target. No CPM dates, float, resources or person-days. 8.26 adds estimated work/uncertainty/capacity and then schedule sensitivity; no actual durations available.

**Full-only: 102 WP nodes along one longest logical chain (Q nodes displayed but not counted).**

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP02 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB08 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA04 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18
```

**Delta enabled: 102 WP nodes along one longest logical chain.**

```text
F01 → F02 → F03 → F04 → F06 → F07 → F08 → F09 → Q01 → PH01 → PH02 → PH03 → PH04 → Q02 → PH06 → PH07 → PH10 → PH11 → PH12 → Q03 → GP01 → GP02 → GP04 → GP05 → GP06 → GP07 → GP08 → GP09 → Q04 → HF01 → HF02 → HF04 → HF06 → HF07 → HF08 → HF09 → HF11 → HF12 → Q10 → CF01 → CF02 → CF04 → CF05 → CF06 → CF07 → CF09 → CF10 → CF11 → CF12 → Q11 → CP01 → CP02 → CP03 → CP05 → CP06 → CP07 → CP08 → CP09 → CP11 → CP12 → ED01 → ED02 → ED03 → ED04 → ED06 → ED08 → ED09 → ED10 → ED11 → ED12 → Q12 → SV01 → SV02 → SV03 → SV04 → SV05 → SV06 → SV07 → SV08 → SV09 → SV10 → SV11 → SV12 → Q14 → SB01 → SB03 → SB04 → SB05 → SB08 → SB10 → SB12 → Q16 → MA01 → MA02 → MA03 → MA04 → MA07 → MA08 → MA09 → MA10 → MA11 → MA12 → Q17 → MP01 → MP02 → MP03 → MP04 → MP06 → MP07 → MP08 → MP11 → MP12 → Q18
```

Nodes on any maximum-WP-count path in Full-only (113 WPs plus Q nodes; ties allowed): F01, F02, F03, F04, F06, F07, F08, F09, Q01, PH01, PH02, PH03, PH04, Q02, PH06, PH07, PH10, PH11, PH12, Q03, GP01, GP02, GP03, GP04, GP05, GP06, GP07, GP08, GP09, Q04, HF01, HF02, HF04, HF06, HF07, HF08, HF09, HF10, HF11, HF12, Q10, CF01, CF02, CF04, CF05, CF06, CF07, CF09, CF10, CF11, CF12, Q11, CP01, CP02, CP03, CP04, CP05, CP06, CP07, CP08, CP09, CP11, CP12, ED01, ED02, ED03, ED04, ED06, ED08, ED09, ED10, ED11, ED12, Q12, SV01, SV02, SV03, SV04, SV05, SV06, SV07, SV08, SV09, SV10, SV11, SV12, Q14, SB01, SB03, SB04, SB05, SB06, SB07, SB08, SB09, SB10, SB11, SB12, Q16, MA01, MA02, MA03, MA04, MA06, MA07, MA08, MA09, MA10, MA11, MA12, Q17, MP01, MP02, MP03, MP04, MP05, MP06, MP07, MP08, MP09, MP10, MP11, MP12, Q18.

Nodes on any maximum-WP-count path in Delta (113 WPs plus Q nodes): F01, F02, F03, F04, F06, F07, F08, F09, Q01, PH01, PH02, PH03, PH04, Q02, PH06, PH07, PH10, PH11, PH12, Q03, GP01, GP02, GP03, GP04, GP05, GP06, GP07, GP08, GP09, Q04, HF01, HF02, HF04, HF06, HF07, HF08, HF09, HF10, HF11, HF12, Q10, CF01, CF02, CF04, CF05, CF06, CF07, CF09, CF10, CF11, CF12, Q11, CP01, CP02, CP03, CP04, CP05, CP06, CP07, CP08, CP09, CP11, CP12, ED01, ED02, ED03, ED04, ED06, ED08, ED09, ED10, ED11, ED12, Q12, SV01, SV02, SV03, SV04, SV05, SV06, SV07, SV08, SV09, SV10, SV11, SV12, Q14, SB01, SB03, SB04, SB05, SB06, SB07, SB08, SB09, SB10, SB11, SB12, Q16, MA01, MA02, MA03, MA04, MA06, MA07, MA08, MA09, MA10, MA11, MA12, Q17, MP01, MP02, MP03, MP04, MP05, MP06, MP07, MP08, MP09, MP10, MP11, MP12, Q18.

Impact below is count of distinct transitive downstream active WPs, not risk severity or duration. External blockers with no large graph count can still be release-critical.

| Q barrier | Full-only downstream WPs | Delta downstream WPs |
| --- | ---: | ---: |
| Q01 | 151 | 152 |
| Q02 | 122 | 123 |
| Q03 | 116 | 117 |
| Q04 | 99 | 99 |
| Q05 | 111 | 112 |
| Q06 | 99 | 99 |
| Q07 | 45 | 45 |
| Q08 | 42 | 42 |
| Q09 | 99 | 99 |
| Q10 | 87 | 87 |
| Q11 | 75 | 75 |
| Q12 | 51 | 51 |
| Q13 | 39 | 39 |
| Q14 | 39 | 39 |
| Q15 | 24 | 24 |
| Q16 | 24 | 24 |
| Q17 | 12 | 12 |
| Q18 | 0 | 0 |
| Q19 | 0 | 0 |
| Q20 | 0 | 0 |

### Parallelization and joins

| Branch | Independent activity | Required join / restraint |
| --- | --- | --- |
| Foundation | F04 boundary checker and F05 static bootstrap after F03, F06 requires F04 | F07 actual checks then F08 |
| Early feasibility | PH01, DC01, TR01 after Q01; TR07 after F08 | Q03 and Q05 before SS01; remote approval not required for headless |
| Prototype | GP02/03 parallel after GP01 | GP04 joins, actual local subset and real player observation |
| Headless | HF02/03/05 independent; HF04 after HF02 | HF06 actual world join; HF09/10 after HF08; HF11 joins |
| Client | CF03 input / CF04 media / CF08 preferences after CF02 | CF05/06 render, CF07 runner, CF09 join |
| Local machine | CP03/04 after yard; CP10 can run after qualified build/constraint seam | CP11/12 then ED01; ED02/05/07 branch |
| Energy/control | ED02–04 and ED05 then ED06; ED07 field parallel | ED09 load/damage, ED10/11/12 actual Q12 |
| Shared / perf | Q13 local independent of TR public branch; SS06/08/09 early prep | SV10 requires Q07/Q08 and SV09; Q14 opens SS10 and SB01 separately |
| Solo/Blueprint | SB02 and SB03; file codec/library and live graph branches | SB08/09/11 and SB12 join, Q15 independent |
| Arena | MA02/03/04 rules and MA05 session | MA06/07 join, actual recovery, physical W2 |
| Content | MP04 asset minimum and MP05 gameplay after definitions/world | MP06/07 M09, MP08/09/10 independent polish, MP11/12 final |

No parallel write assumption: exact owner/path lease, public schema/definition revision and shared fixture ownership agreed before editing; same file/public boundary changes serialized or reconciled in reviewed integration branch. Independent pure fixtures or asset authoring may begin with exact entry contract before upstream final exit when explicitly separated as preparatory work; cannot mark original package ready/done early or consume unqualified output. 8.25 defines specific iteration and path ownership; 8.26 resource capacity. Avoid artificial Host/remote or UI/physics coupling.

## 8. Execution readiness and failure policy

All production packages DRAFT / NOT_RUN; F10 template and SS07 conditional never implicit ready. Stage9 actual authorized F01 first. Compute ready candidates only after actual compatible hard predecessor outputs AND evidence predicates AND stage authority AND profile selection AND ownership/fixture availability. A completed experiment with FAIL/UNKNOWN may satisfy reporting artifact but cannot satisfy positive evidence gate. Record gate instance revision, artifact digest, scope and exact assertion IDs; no aggregate gate promotion. Failed or stale predecessor invalidates downstream affected evidence, hold reachable dependent exits; independent verified work remains possible. Required missing native load/work -> hold Q02/03/04/12 path; Q05 missing leaf blocks Q09/HF, not unrelated provider research; public provider unavailable -> Q08/Q14/Q15/Q16/Q17/Q18 exits held, no Local substitution, Q13 and independent prep possible. Safe end qualifies its own branch not reconnect. W2 failure holds Q15/Q17 and later final Q18; no forced W1 or reduced scope. Failed M09 holds M10 integration, no polished substitute. External conditions cannot be solved by fabricating evidence.

Keep typed requiresArtifact, requiresEvidence, sequencePreference and conditional; preferred ordering and resource contention do not become graph edges without rationale. Graph revision changes log edge, source/owner, reason, affected gates/risks and reachable descendants, rerun both variants and invalidate applicable evidence; 8.26 change control. Exact row-level risk mapping not yet complete; retain all original2695 risk rows and Stage8 planning risks, candidate assertions remain PARTIAL/NOT_RUN/BLOCKED. 8.25/27/29 complete mapping and DoD, 8.30 final audit. No risk closed by DAG validation.

## 9. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-PDGR01 | Global coarse milestone gate creates artificial dependency | Critical | Exact package and scoped evidence edges, independent preparatory work |
| ROAD-PDGR02 | Q05 depends on DC12/Q06 or complete Blueprint | Critical | Separate DC07 thin exit and DC06 prep |
| ROAD-PDGR03 | Q07 controlled evidence depends on public approval | Critical | TR10-LAB split and Q07 before TR09 |
| ROAD-PDGR04 | Q09 waits SS12/Q15 | Critical | SS05 independent exit |
| ROAD-PDGR05 | Q04 needs completed HF/Q05/Q06 | Critical | Actual minimal leaf/safety subset in prototype |
| ROAD-PDGR06 | F10 recurring check modeled as one universal prerequisite | Critical | Per-slice instance, no global completion |
| ROAD-PDGR07 | Conditional Delta creates unnoticed cycle or false readiness | Critical | Both graph variants validated, unresolved predicate blocks profile |
| ROAD-PDGR08 | Local source table predecessor omitted during normalization | Critical | Extract actual rows and all original edge pairs |
| ROAD-PDGR09 | Gate pass inferred from document or WP DONE | Critical | Separate evidence status and exact scope revision |
| ROAD-PDGR10 | Deferred Q19/Q20 placeholders treated as runnable work | Critical | Future detailed packages 8.27/28, not in current ready set |
| ROAD-PDGR11 | Physical route/provider blocks independent code work | High | Explicit branch, no unauthorized activation |
| ROAD-PDGR12 | Longest node count reported as elapsed critical path | High | Unit weight logical chain only; estimate8.26 |
| ROAD-PDGR13 | Renaming IDs breaks assertion links | High | Stable local→canonical alias and revision control |
| ROAD-PDGR14 | Parallel writes collide at shared owner/public interface | Critical | Owner/path custody and integration gate; resource schedule later |
| ROAD-PDGR15 | Mandatory candidate content or risk disappears on graph trim | Critical | Reachability and scope trace, final individual evidence mapping |

All open. No code/tests/lock/config/services/assets/Blind modified. Decisions made here: canonical WP names, explicit TR10-LAB split and cross evidence joins, unit-weight method and conditional graph classification. Actual source tables parsed, not all source prose totals independently reconciled; exact execution durations, staffing, device/provider availability and evidence remain unknown. Next **8.25 — Iteration Backlog & Definition of Done**.
