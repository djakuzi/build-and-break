# 5.22 — Tech Stack Review

**Проект:** Rivet Paradox.
**Дата аудита:** 2026-12-06.
**Статус:** документальный итог этапа 5; практическая пригодность и release acceptance не подтверждены.
**Основания:** [Tech Stack Plan](00-tech-stack-plan.md), [Project Plan](../00-project-plan.md), [Concept](../01-concept-design.md), [GDD Review](../02-game-design/19-gdd-review.md), [MVP](../02-game-design/17-mvp.md), [ADD Review](../03-art-direction/16-art-direction-review.md), [UI/UX Review](../04-ui-ux/18-ui-ux-review.md).

## 1. Audit method and scope

Read all 22 existing stage5 documents from main (plan plus 21 substeps), count decision headings and accepted markers, inspect risk tables and relative file references. Check cross-stage consistency and version overrides, recheck selected public package/licensing sources; reuse concrete tagged-manifest evidence from 5.19/5.20. Compare Git baseline stage4 ff097205e51593b11f57e6c738febcbf6e90c0d1 to stage5 pre-review f00f33cbe6c332b22a7881c5a83bd12347d624ec: 22 commits, 22 added files, +6835/-0, no outside changes. Internal relative Markdown targets (all 21 substeps and plan, 22 distinct earlier-stage documents) retrieved successfully. Not a comprehensive external link/anchor check, dependency audit, installation, prototype, or runtime benchmark. All existing source documents remain immutable historical decisions; this review is canonical summary.

## 2. Index and audit counts

| Substep | Document | ID prefix | Decisions / markers | Risk records | Critical | Lines |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 5.1 | [01-technical-requirements.md](01-technical-requirements.md) | TS-TR | 18 / 18 | 10 | 0 | 333 |
| 5.2 | [02-target-platform.md](02-target-platform.md) | TS-TP | 16 / 16 | 10 | 0 | 315 |
| 5.3 | [03-programming-language.md](03-programming-language.md) | TS-PL | 16 / 16 | 8 | 0 | 282 |
| 5.4 | [04-game-engine-strategy.md](04-game-engine-strategy.md) | TS-GE | 16 / 16 | 9 | 0 | 296 |
| 5.5 | [05-rendering-engine.md](05-rendering-engine.md) | TS-RE | 20 / 20 | 10 | 0 | 348 |
| 5.6 | [06-physics-engine.md](06-physics-engine.md) | TS-PE | 24 / 24 | 12 | 4 | 356 |
| 5.7 | [07-ecs-and-game-core-libraries.md](07-ecs-and-game-core-libraries.md) | TS-EC | 18 / 18 | 10 | 2 | 289 |
| 5.8 | [08-mathematics.md](08-mathematics.md) | TS-MA | 20 / 20 | 10 | 1 | 317 |
| 5.9 | [09-simulation-technologies.md](09-simulation-technologies.md) | TS-ST | 20 / 20 | 12 | 4 | 318 |
| 5.10 | [10-frontend-framework.md](10-frontend-framework.md) | TS-FF | 18 / 18 | 10 | 0 | 291 |
| 5.11 | [11-ui-and-styling.md](11-ui-and-styling.md) | TS-US | 18 / 18 | 10 | 0 | 313 |
| 5.12 | [12-state-management.md](12-state-management.md) | TS-SM | 18 / 18 | 10 | 2 | 301 |
| 5.13 | [13-input-technologies.md](13-input-technologies.md) | TS-IN | 18 / 18 | 10 | 2 | 307 |
| 5.14 | [14-audio-technologies.md](14-audio-technologies.md) | TS-AU | 18 / 18 | 10 | 0 | 306 |
| 5.15 | [15-assets-and-resource-pipeline.md](15-assets-and-resource-pipeline.md) | TS-AP | 20 / 20 | 12 | 2 | 339 |
| 5.16 | [16-storage-and-serialization.md](16-storage-and-serialization.md) | TS-SS | 20 / 20 | 12 | 4 | 343 |
| 5.17 | [17-networking-technologies.md](17-networking-technologies.md) | TS-NT | 20 / 20 | 14 | 5 | 338 |
| 5.18 | [18-localization-and-accessibility.md](18-localization-and-accessibility.md) | TS-LA | 18 / 18 | 10 | 2 | 312 |
| 5.19 | [19-development-toolchain.md](19-development-toolchain.md) | TS-DT | 20 / 20 | 12 | 3 | 365 |
| 5.20 | [20-testing-and-diagnostics.md](20-testing-and-diagnostics.md) | TS-TD | 20 / 20 | 12 | 4 | 359 |
| 5.21 | [21-performance-and-deployment.md](21-performance-and-deployment.md) | TS-PD | 20 / 20 | 12 | 4 | 341 |
| Total before review | 21 substeps | — | 396 / 396 | 225 | 39 | 6769 |
| Plan | [00-tech-stack-plan.md](00-tech-stack-plan.md) | — | 0 | 0 | 0 | 66 |
| 5.22 | This review | TS-RV | 12 / 12 | No duplicate records added | — | See Git |

Risk count from actual risk tables only; excludes decision rows and cross-reference rows in 5.20. 225 records, not 225 independent defects. 39 explicitly Critical/Критический, not reassessment of all other risks. All 396 prior decision IDs distinct, all markers match; 12 additional review decisions make 408. Prior progress 21/22 and 6835 lines before this review. No historical document rewritten.

## 3. Canonical runtime and asset stack

| Area | Selection / candidate version | License / status | Source |
| --- | --- | --- | --- |
| Platform | Desktop Web, WebGL2, JS/WASM, HTTPS | Browser APIs; actual compatibility open | 5.2 |
| Language | TypeScript 6.0.3, ESM, strict | Apache-2.0, dev compiler; supersedes TS7 | 5.3/5.19 |
| Engine | Custom Game Core + specialized libraries | Own domain; license not selected | 5.4 |
| Render | three@0.187.0 (r187), WebGLRenderer | MIT; actual GPU gate | 5.5 |
| Physics | @dimforge/rapier3d-compat@0.21.0 | Apache-2.0; conditional feasibility | 5.6 |
| ECS | bitecs@0.4.0 | MPL-2.0; conditional graph/history | 5.7 |
| Math | gl-matrix@3.4.4 | MIT; right-handed Y-up, SI, XYZW | 5.8 |
| Simulation | Fixed step, 60Hz candidate, accumulator | Own scheduling; main-thread first | 5.9 |
| Frontend | vue@3.5.47, Composition API, SFC | MIT | 5.10 |
| Styling | Native CSS, custom tokens, Grid/Flexbox | Browser/own UI | 5.11 |
| UI primitives | reka-ui@2.12.0 | MIT | 5.11 |
| Icons | @lucide/vue@1.88.0 | ISC + applicable MIT notices | 5.11 |
| State | pinia@4.1.0, local Vue reactivity | MIT; UI only | 5.12 |
| Required Pinia peer | @vue/devtools-api@8.2.1 | MIT upstream; verify exact package | 5.19 |
| Input | Browser APIs, action mapping, Pointer Lock | No additional dependency | 5.13 |
| Audio | Web Audio, GainNode/PannerNode | No additional dependency | 5.14 |
| Authoring | Blender 4.5.17 LTS | GPL tool; offline | 5.15 |
| Assets | GLB/glTF2, GLTFLoader, PBR, PNG/JPEG, WAV/MP3 candidate | Asset provenance separately | 5.15 |
| Storage | IndexedDB + idb@8.0.4; LocalStorage prefs | ISC; browser quota risk | 5.16 |
| Validation | zod@4.6.7 | MIT; structural validation only | 5.16 |
| Data | Versioned Blueprint JSON, domain + native checkpoint candidate | Own data; version/restore gates | 5.16 |
| Network | trystero@0.27.0 + RTCDataChannel | MIT; conditional delivery/connectivity | 5.17 |
| Signaling | Nostr public relays, STUN | External service terms/availability open | 5.17 |
| Localization | vue-i18n@11.4.25 + Intl | MIT; English/Russian candidates | 5.18 |
| Font | Inter 4.1 local WOFF2 | SIL OFL-1.1 | 5.18 |
| Accessibility | Native HTML, Reka, WAI-ARIA, WCAG2.2 AA reference | Not compliance claim | 5.18 |
| Hosting | GitHub Pages static dist | Terms/plan/quotas, no mandatory paid services | 5.21 |

13 explicit runtime npm packages including required Pinia peer; types/dev tools separately. No installed package list, no lockfile, not claim latest versions. No additional compulsory engine, router, state library, compression codec, backend or network service beyond selected public discovery/STUN for multiplayer.

## 4. Canonical development and testing stack

| Tool | Candidate | License / qualification |
| --- | --- | --- |
| Node.js | 24.23.0 LTS | MIT upstream plus bundled notices |
| npm | 11.21.3 bundled | Artistic-2.0 upstream; bundled notices |
| TypeScript | 6.0.3 | Apache-2.0 |
| Vite | 8.4.1 | MIT; bundled Rolldown/Oxc and platform dependencies |
| @vitejs/plugin-vue | 6.1.1 | MIT |
| vue-tsc | 3.4.0 | MIT |
| @types/three | 0.187.0 | MIT candidate, exact package check |
| @types/node | 24.x candidate | MIT candidate; patch in 9 |
| ESLint | 10.16.0 | MIT |
| typescript-eslint | 8.74.0 | MIT |
| eslint-plugin-vue | 10.13.0 | MIT |
| Prettier | 3.10.2 | MIT |
| eslint-config-prettier | 10.1.9 | MIT candidate |
| Vitest / coverage-v8 | 5.1.0 / 5.1.0 | MIT |
| @playwright/test | 1.65.2 | Apache-2.0 |
| @vue/test-utils | 2.6.0 | MIT; matching compiler-dom peer |
| jsdom | 31.0.1 | MIT |
| fast-check | 4.10.2 | MIT |
| @axe-core/playwright | 4.14.1 | MPL-2.0; matching axe-core candidate, dev only |
| Git / GitHub Actions | Platform tool | Git GPL-2.0; Actions platform terms |
| glTF Validator | Version at authorized setup | Apache-2.0 upstream candidate; verify exact distribution |

Other peer/tool patches (vue-eslint-parser, @eslint/js, globals, Vue compiler peers, test/browser binaries) resolve only when needed in 9. Exact license text, transitive dependencies and notices not fully audited. Development tools not assumed in shipped browser bundle. Optional KTX tools, glTF Transform, Audacity, browser mode, i18n precompile, workers, fake-indexeddb, Vue Router only after demonstrated need. No mandatory additional dependency or paid service.

## 5. Review decisions

| ID | Area | Direction |
| --- | --- | --- |
| TS-RV01 | Documentary closure | Close design stage after auditable documentation |
| TS-RV02 | Canonical stack | Single documented baseline with conditional gates |
| TS-RV03 | Game independence | Preserve source-agnostic Game as mandatory invariant |
| TS-RV04 | Mechanical feasibility | Rapier conditional, structural mechanics first |
| TS-RV05 | State and serialization | Independent checkpoints and validated portable descriptions |
| TS-RV06 | Networking feasibility | Conditional direct P2P transport and explicit failure |
| TS-RV07 | Dependency compatibility | Metadata review plus future clean-install gate |
| TS-RV08 | License compliance | Per-package and asset obligations |
| TS-RV09 | Performance validation | Preliminary budgets and measured acceptance |
| TS-RV10 | Deployment constraints | Static HTTPS and no mandatory expenses |
| TS-RV11 | Risk handoff | Traceable gates and stage assignments |
| TS-RV12 | Review outcome | Complete stage5 documentation, not runtime acceptance |

### 5.22.1. Documentary closure (TS-RV01)

- A. Ignore missing docs.
- B. Reopen all prior choices.
- C. Declare implementation done.
- D. Close design stage after auditable documentation.

**Принято:** D. All 21 prior substeps and plan read from main; 396 unique decision headings and matching D markers, 225 risk records (not deduplicated failure modes), 39 explicitly critical. Internal relative Markdown file targets resolved; external sources selectively rechecked, not all URLs or anchors. Git compare from stage4 end ff097205 to f00f33c confirms 22 commits/files +6835/-0, only additions in stage5 directory. Review records 12 additional decisions, no fabricated runtime verification. Historical progress summaries remain historical.

### 5.22.2. Canonical stack (TS-RV02)

- A. Use latest of everything.
- B. Install alternatives together.
- C. Ignore superseding choices.
- D. Single documented baseline with conditional gates.

**Принято:** D. Canonical inventory below supersedes earlier candidate compiler version only as agreed fallback (TS-PL03, TS-FF05, TS-DT04). TypeScript 6.0.3 initial, not TS7; Node24/npm, Vue3/Vite8, Three/Rapier/bitECS/glMatrix, other selected packages. No competing renderer/physics/ECS/store/transport by default. Exact version candidates not lockfile; install only at authorized foundation. Optional tools remain optional. Do not use future release claims instead of actual pinned metadata.

### 5.22.3. Game independence (TS-RV03)

- A. Network authority inside Game.
- B. Vue owns world.
- C. Renderer determines physics.
- D. Preserve source-agnostic Game as mandatory invariant.

**Принято:** D. Game owns participants, domain identity, actions, rules, simulation, state, controlled update/capture/restore, bounded history. No UI/DOM/Three.js/Pinia/transport/storage/device/locale/host-client flags or wall-clock coupling. Permitted specialized libraries subject to architecture and actual package import graph, no assumption that declarations are browser-free. External application owns session, scheduling, I/O, persistence, presentation and network roles. Local menus not global pause; independent state ownership not a choice of network authority. Headless and multiple independent instances required later.

### 5.22.4. Mechanical feasibility (TS-RV04)

- A. Assume physics API solves structural load.
- B. Remove breakable links to fit engine.
- C. Implement own solver now.
- D. Rapier conditional, structural mechanics first.

**Принято:** D. Rapier 3D + Game-owned structural graph and approximate load model, compound aggregation, local merge/split, energy-aware motors, local gravity, independent identity. Rapier JS native contact events do not prove joint reaction API; inside compound no separate solver joint. Test own-weight, torque, mechanism load, cycles/alternate paths, inertia/momentum, stable constraints and performance before commitment to production. JoltPhysics.js reserve after JS API/size/license checks; other candidates in 5.6, no parallel install. If failing GDD mechanics, explicitly reconsider library/model with owner, do not silently downgrade.

### 5.22.5. State and serialization (TS-RV05)

- A. Blueprint equals full world.
- B. Native physics snapshot as untrusted wire data.
- C. Promise deterministic rollback.
- D. Independent checkpoints and validated portable descriptions.

**Принято:** D. Blueprint versioned JSON describes reusable configuration, not live identity/resources/damage. Snapshot contains coherent domain continuation plus candidate native Rapier bytes for exact compatible build; no arbitrary remote WASM restore. ECS handles transient; domain graph, IDs, time, controller/state/physics mapping validated. Bounded internal history, restore failure preserves coherent state where feasible; test subsequent ticks. No mandatory persistence of entire match, cross-platform deterministic replay or rollback chosen. Network representation and policies in 7.

### 5.22.6. Networking feasibility (TS-RV06)

- A. Require paid TURN.
- B. Claim public relay SLA.
- C. Embed network roles in core.
- D. Conditional direct P2P transport and explicit failure.

**Принято:** D. Trystero 0.27.0 + RTCDataChannel, Nostr signaling, documented default STUN; direct path conditional. Pinned package endpoints/terms, discovery, actual cross-network connectivity, admission, delivery control, queue behavior unverified. Raw WebRTC/PeerJS reserve, no mandatory TURN or paid service; cannot guarantee all NATs. If required connectivity/delivery fails, revisit alternatives or obtain explicit approval for changed infrastructure/requirements. Stage7 chooses protocol/authority, not this review. Solo no network init after resources available.

### 5.22.7. Dependency compatibility (TS-RV07)

- A. Treat range check as passing install.
- B. Force npm install despite peers.
- C. Use two compiler versions.
- D. Metadata review plus future clean-install gate.

**Принято:** D. Carry range checks from 5.19/5.20, recheck published candidate listings for Three/@types, Rapier, bitECS, glMatrix, Lucide, idb and Zod. Current typescript-eslint docs confirm TS >=4.8.4 <6.1.0; TS6.0.3 retained. Pinia required devtools-api candidate 8.2.1; Vue compiler and VTU peers resolve compatible 3.5.47 family. Exact package tarballs, transitive engines/licenses/advisories, optional native binaries, SFC typecheck, WASM and CSP behavior still untested; no force/legacy-peer-deps. Resolve remaining metadata before install at9, lock exact deps, repeat checks before release.

### 5.22.8. License compliance (TS-RV08)

- A. MIT label means no notices.
- B. MPL means entire game must be MPL.
- C. GPL editor automatically licenses artwork.
- D. Per-package and asset obligations.

**Принято:** D. Runtime licenses inventory below; verify actual tarball and transitive files. MPL-2.0 bitECS: supply corresponding covered source incl modifications and inform recipients how to obtain it; file-level obligations, not automatically whole game; minified JS executable form. axe adapter/core test-only, assess if redistributed. MIT/ISC copyright and permission notices; Apache-2.0 license, applicable NOTICE/modified-file obligations; Lucide ISC and applicable Feather MIT. Inter OFL-1.1 notices and reserved name restrictions on modified/subset files; prefer official WOFF2. Blender GPL tool not automatically artwork license; external assets separate provenance. No final project license or legal certification selected; owner decides distribution license before release.

### 5.22.9. Performance validation (TS-RV09)

- A. Treat candidate targets as measurements.
- B. Reduce rules under load.
- C. Set hard 600-part cap.
- D. Preliminary budgets and measured acceptance.

**Принято:** D. Retain 5.21 W1/W2/W3 profiles 100/300/600 placed parts; not caps. Low 30 FPS/720p and Target60/1080p, fixed 60Hz candidate; Target tick p95 5ms incl physics, CPU-side 512MiB estimate, GPU 256MiB estimate, 20MiB first solo transfer, dist 100MiB. Main-thread first, optional whole-Game Worker only evidence. Network <=64KiB/s per direction hypothesis, not protocol. Test real fixtures/hardware with 5.20 method; no FPS or memory guarantee. Optimize without changing rules, essential cues, hidden-state access or time.

### 5.22.10. Deployment constraints (TS-RV10)

- A. Assume Pages live.
- B. Provision cloud service.
- C. Enable automatic deployment now.
- D. Static HTTPS and no mandatory expenses.

**Принято:** D. GitHub Pages static dist, candidate project base, no mandatory backend/DB/server/CDN/TURN. Published limits 1GB site, soft100GB/month; actual visibility/plan/terms and deployment not checked. No config/service/billing changes. Reviewed artifact, no secrets/client keys, preserve storage/version compatibility; actual CI/CD 14, release15. No cold-cache offline guarantee. If terms or quotas incompatible, request decision before infrastructure change.

### 5.22.11. Risk handoff (TS-RV11)

- A. Close risks on documentation.
- B. Count overlapping records as unique defects.
- C. Push all validation to release.
- D. Traceable gates and stage assignments.

**Принято:** D. 225 recorded risks stay open as source register; 39 explicitly critical grouped below, some overlapping; compiler mismatch mitigated by fallback but installation gate open. No new duplicate risk IDs; review findings map to existing risks. Architecture6 addresses boundaries/ownership/invariants, Networking7 model and delivery, Roadmap8 prioritizes feasibility, Foundation9 compatibility/install, Production11 authorized prototypes, Audit12 boundaries/security, Testing13 verification, CI14 and Release15 distribution. No practical implementation before approved stages. Critical feasibility failures require explicit review, not a workaround hidden in code.

### 5.22.12. Review outcome (TS-RV12)

- A. Claim game ready.
- B. Continue automatically to architecture.
- C. Require tests during documentation stage.
- D. Complete stage5 documentation, not runtime acceptance.

**Принято:** D. All required documents, decisions, traceability and declared limitations checked at documentary level. No blocking contradiction requiring immediate owner decision for architecture planning; conditional choices and unresolved evidence remain gates before implementation/release. Stage5 complete on verified commit of this review; next stage6 only under user's separate approval. No source code, dependencies, config, CI, assets, service accounts, infrastructure or prototypes modified. Overall 6/17 stages complete by count (35.29%), not percent of game work. Stop marker only in final chat after commit verification.

## 6. Requirements traceability

| Agreed requirement | Design trace | Remaining evidence |
| --- | --- | --- |
| Desktop browser 3D and static Pages | TP05, RE01/02, DT14, PD15/16 | Browser/GPU/build/actual deploy |
| Solo without network init after resources | TR04, NT04, AP17 | Actual network-free start/play |
| Two players via code/link; no account/backend/mandatory costs | NT01/05/07/08/09/10, PD16/17 | Real peers, provider terms, stage7 |
| Game independent of UI/renderer/network/storage | TR03, GE03/05/10, FF03, SM04, SS03, NT03, TD03 | Architecture and transitive graph/headless |
| Physical modular building, joints, destruction | PE08–13, EC09/10, MA14 | Real structural load, merge/split, graph |
| Energy/signals, motor/vehicle/local gravity | PE10/18/19, EC11 | Mechanism scenarios, energy correctness |
| Stable component identity, not physical handle | GE07, EC03, PE08, IN14 | Reuse/churn and restore |
| Fixed step independent of FPS | TR07, ST01–09, PD03/04 | Correct timing/substeps/backlog |
| Capture/update/restore/internal history | GE09, SS16–18, TD07 | Coherent restore and next-step tests |
| Blueprint reusable description, validation | SS05–12/15, TD12 | Round trip, compatibility, no duplication |
| Experimental Industrial and functional feedback | RE10–15, US, AU, AP | Assets and actual scene QA |
| Local settings, accessibility, localization | SM, IN, AU, SS04, LA | Browser/device, locale, manual audit |
| Strict TypeScript/Vue preference | PL, FF, DT04–11 | Clean install, SFC/core typecheck |
| Testability, lifecycle and performance | TR13–18, TD, PD | Actual metrics and release gates |

IDs abbreviated by omitting TS-; see linked source register. This mapping is a technology-level trace, not full GDD feature acceptance.

## 7. Cross-document consistency and findings

| Finding | Resolution / remaining gate |
| --- | --- |
| TS7 candidate vs typed lint/SFC support | Resolved direction by TS6.0.3 fallback in 5.19; no old document edit. Actual install remains. |
| Pinia peer previously unknown | 5.19 tagged manifest confirms ^8.2.1; 8.2.1 candidate. |
| Node 24 vs Trystero workspace Node 26 | Published package source engines >=22 vs upstream developer workspace >=26, no contradiction on declared ranges; verify tarball. |
| Rapier upstream repository migration | JS repo archived/migrated into dimforge/rapier/typescript; use current upstream and pinned npm release, no change of package choice. |
| Native snapshot vs untrusted network data | Keep local/controlled exact-build payload distinct; network representation still 7. |
| Fixed 60Hz vs Low 30FPS | Multiple fixed ticks/callback, independent presentation, no dynamic rule change. |
| History memory vs total budget | 32MiB subset of CPU-side budget, transient allocations separately. |
| 24 component types / W1–W3 / import ceilings | Distinct catalog, workload and defensive parser bounds; none establishes gameplay instance cap. |
| P2P and no own backend | Public discovery/STUN are external dependencies, no universal direct connection or no-cost SLA. TURN only optional after decision. |
| Internal relative links | All 22 distinct earlier-stage file targets and stage5 targets fetched successfully; no missing file found. External URLs not exhaustively tested. |
| Licenses and supply chain | No known documentary license blocker if obligations met; bitECS source/notice plan required. No actual transitive audit. |
| Performance and accessibility | Candidate budgets/WCAG reference only; no measured FPS, conformance or system requirement claim. |

No unresolved contradiction requires changing agreed product scope at this documentary stage. Conditional feasibility failures may require separate owner decision before implementation.

## 8. Critical risk handoff (39 source records, all open)

| Group | Critical IDs | Evidence gate / stage |
| --- | --- | --- |
| Mechanics and load paths | TS-PER01, TS-PER03, TS-ECR04, TS-MAR03, TS-PDR02 | Structural graph/load, cycles, continuity, mass/COM/inertia; 6/8/11/13 |
| Recovery | TS-PER05, TS-ECR03, TS-STR05, TS-SSR03, TS-SSR04, TS-TDR02 | Full state, mapping, failure-safe restore and next step; 6/7/11/13 |
| Performance | TS-PER12, TS-STR01, TS-PDR01, TS-PDR03 | Actual reference profiles, tick and workload; 8/11/13 |
| Step and input | TS-STR03, TS-STR04, TS-INR01, TS-INR02 | Single-consumption, ordering, focus/recovery; 6/7/11/13 |
| Core and presentation boundaries | TS-SMR01, TS-SMR02, TS-APR02, TS-NTR04, TS-LAR01, TS-DTR03, TS-TDR04 | No second authority/proxies/browser/network roles/locale/asset rules; 6/9/12/13 |
| Data and asset validity | TS-APR01, TS-SSR01, TS-SSR02, TS-NTR05, TS-LAR02 | Asset transforms, untrusted input, numeric and contextual validation; 6/7/11/13 |
| Direct P2P and discovery | TS-NTR01, TS-NTR02, TS-DTR11, TS-TDR03 | Actual distinct machines/networks, relay terms, no mandatory expense; 7/8/11/13 |
| Delivery and network load | TS-NTR03, TS-PDR04 | Requirements before transport selection; controlled and actual paths; 7/11/13 |
| Test/typing fidelity | TS-DTR02, TS-TDR01 | SFC/core checks and real WASM rather than mocks; 9/11/13 |

Group sizes 5+6+4+4+7+5+4+2+2=39. All other 186 risk records remain in linked source documents and open; do not infer that all are distinct or minor. Earlier TS-PLR01/TS-FFR01 mitigated at design level by fallback, not empirically closed. No risk ID reused for a new risk. Follow-up issue prioritization in Roadmap.

## 9. Explicitly deferred decisions

Architecture6: modules, public contracts, state/entity/graph schema, lifecycle, scheduler details, allowed dependency graph, ownership, resource managers, UI integration. Networking7: authority, full/delta state, safe state interchange, delivery semantics, tick/rates, prediction/reconciliation/rollback, disconnect/admission/rejoin. Roadmap8: scope order, real reference devices, test thresholds and feasibility gates. Foundation9: exact lockfile, configs, peer resolution, security/licensing and build setup. Stage10 documentation/agents per project plan. Production11: authorized implementation and risk-first prototypes only after required approval. Audit12, Testing13, CI/CD14, Release15, Final Documentation16 remain. Do not auto-start stage6 in this response.

## 10. Sources and limits of evidence

Prior 21 documents contain source registers and dated version evidence; 5.19 and 5.20 include tagged manifest range checks. Selected rechecks 2026-12-06:

| Source | Evidence |
| --- | --- |
| [typescript-eslint supported versions](https://typescript-eslint.io/users/dependency-versions/) | TS range supports 6.0 not 7.0 |
| [Three npm](https://www.npmjs.com/package/three), [types](https://www.npmjs.com/package/@types/three) | 0.187.0 candidates |
| [Rapier npm](https://www.npmjs.com/package/@dimforge/rapier3d-compat), [upstream](https://github.com/dimforge/rapier), [JS migration](https://github.com/dimforge/rapier.js) | 0.21.0, Apache-2.0, repo migration |
| [bitECS npm](https://www.npmjs.com/package/bitecs), [repo](https://github.com/NateTheGreatt/bitECS) | 0.4.0, MPL-2.0 |
| [glMatrix npm](https://www.npmjs.com/package/gl-matrix) | 3.4.4 |
| [Lucide npm](https://www.npmjs.com/package/@lucide/vue), [license](https://lucide.dev/license) | 1.88.0, ISC/applicable MIT |
| [idb npm](https://www.npmjs.com/package/idb), [Zod npm](https://www.npmjs.com/package/zod) | 8.0.4 / 4.6.7 |
| [Vue Devtools repo](https://github.com/vuejs/devtools) | MIT upstream, exact tarball still verify |
| [MPL 2.0](https://www.mozilla.org/en-US/MPL/2.0/), [FAQ](https://www.mozilla.org/en-US/MPL/2.0/FAQ/) | Covered source/notice and executable distribution |
| [Inter license](https://github.com/rsms/inter/blob/master/LICENSE.txt) | OFL and reserved name |
| [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Previously checked in 5.21, account not verified |

Public indexed package listings and upstream source do not establish exact tarball integrity, transitive tree, security or actual execution. No installation, audit scan, device/network test or license certification. All final notices and source distribution conditions must be verified before release.

## 11. Final documentary acceptance

| Check | Result |
| --- | --- |
| 22 planned pre-review files | Verified main |
| 396 prior decision IDs and accepted markers | Verified unique, counts match |
| 225 risk records, 39 critical | Verified source table counts, all open |
| Relative document file targets | Verified existing; external links/anchors not exhaustive |
| Version consistency | TS6 fallback and required Pinia peer documented |
| License directions | Documented; full transitive/asset audit pending |
| Unchanged prior stages and no implementation changes | Verified Git diff before review |
| Final review | 12 decisions, verify commit and final diff after write |
| Stage5 completion | Documented selection complete after final Git verification |
| Runtime readiness | NOT verified |

Review independently selects canonical summary, risk grouping and handoff policy within approved scope. No new gameplay feature or change of user constraints. Final totals 22/22 substeps, 23 documents with plan, 408 decisions (396 + 12 review). 225 prior risk records, 39 critical; no new duplicate IDs. Overall project 6/17 stages by count =35.29%, not implementation progress. Next stage6 Architecture after user approval. No tests, benchmarks, dependencies, code, configs, assets, CI, infrastructure, services or billing changed.

