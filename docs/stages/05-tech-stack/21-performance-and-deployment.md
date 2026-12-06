# 5.21 — Performance & Deployment

**Проект:** Rivet Paradox.
**Дата исследования:** 2026-12-06.
**Статус:** предварительные бюджеты и направление deployment; практических измерений нет.
**Основания:** [Plan](00-tech-stack-plan.md), [Platform](02-target-platform.md), [Rendering](05-rendering-engine.md), [Physics](06-physics-engine.md), [Simulation](09-simulation-technologies.md), [Audio](14-audio-technologies.md), [Assets](15-assets-and-resource-pipeline.md), [Storage](16-storage-and-serialization.md), [Networking](17-networking-technologies.md), [Toolchain](19-development-toolchain.md), [Testing](20-testing-and-diagnostics.md), [MVP](../02-game-design/17-mvp.md).

## 1. Цель и ограничения

Определить проверяемые стартовые цели CPU/GPU, frame/tick, memory, workload, loading, transport и static hosting. Сохранить independent Game, desktop WebGL2, solo и two-player P2P, no mandatory paid infrastructure. Не утверждать минимальные системные требования, финальные gameplay caps, network authority/protocol, архитектуру или CI. Все численные цели, кроме арифметики и опубликованных ограничений платформы, — гипотезы. Не проводить тесты, не устанавливать зависимости, не менять конфигурацию или размещение.

## 2. Реестр решений

| ID | Область | Направление |
| --- | --- | --- |
| TS-PD01 | Performance Profiles | Tiered desktop reference profiles |
| TS-PD02 | Frame Budget | Independent CPU/GPU and frame budgets |
| TS-PD03 | Simulation Budget | Fixed 60 Hz candidate with explicit cost budget |
| TS-PD04 | Overload and Latency | Bounded catch-up and responsiveness checks |
| TS-PD05 | Workload Model | Representative construction workloads |
| TS-PD06 | Rendering Budget | Measured render complexity and visual equivalence |
| TS-PD07 | Quality Presets | Bounded WebGL2 quality presets |
| TS-PD08 | CPU Optimization | Profile-first targeted optimization |
| TS-PD09 | Memory Budget | Conservative memory accounting |
| TS-PD10 | History and Structural Mutations | Bounded state history and burst budget |
| TS-PD11 | Audio and UI Budget | Bounded presentation resources |
| TS-PD12 | Network Budget | Preliminary network workload envelope |
| TS-PD13 | Load Budget | Staged startup and transfer budgets |
| TS-PD14 | Resource Optimization | Size-aware static pipeline |
| TS-PD15 | Deployment Platform | GitHub Pages HTTPS static artifact |
| TS-PD16 | Hosting Limits and Cost | Explicit platform limits and zero-mandatory-cost gate |
| TS-PD17 | Traffic Planning | Separate static traffic and game transport |
| TS-PD18 | Release Integrity | Reviewed immutable release artifacts |
| TS-PD19 | Measurement and Acceptance | Repeatable profile and evidence gates |
| TS-PD20 | Scope and Review | Documented preliminary budgets only |

## 3. Решения

### 5.21.1. Performance Profiles (TS-PD01)

- A. Universal 60 FPS.
- B. One high-end reference.
- C. Mobile baseline.
- D. Tiered desktop reference profiles.

**Принято:** D. Сохранить 5.2 Low 4-core/8 GB/Iris Xe-Vega class/720p, Target 6-core/16 GB/GTX1650-RX570 or M1 class/1080p, High 8-core/16–32 GB/RTX3060-RX6600 class/1440p. Это ориентиры выбора реальных машин, не равенство GPU или verified system requirements. Цели Low 30 FPS, Target/High 60 FPS at stated presets, foreground. Зафиксировать actual CPU/GPU/driver/browser/OS, viewport CSS vs render buffer, refresh/thermal/power, доступность устройств в 8. No purchase or hardware equivalence claim.

### 5.21.2. Frame Budget (TS-PD02)

- A. Average FPS alone.
- B. GPU plus CPU time as one serial sum.
- C. Spend entire interval on solver.
- D. Independent CPU/GPU and frame budgets.

**Принято:** D. 60 FPS interval 16.667 ms, 30 FPS 33.333 ms. Main-thread Target nominal one-tick CPU budget: Game including physics 5 ms, render prep/submission 4 ms, input/UI 2 ms, other application work 2 ms, reserve 3.67 ms for browser/GC/variance. GPU candidate p95 <=12 ms Target, <=25 ms Low; GPU and CPU overlap, not sum; measure actual frame pacing. Target/High observed average >=58 FPS on 60Hz test display, p95 frame interval <=20 ms, p99 <=34 ms; Low >=29 FPS on capped 30 FPS profile, p95 <=37 ms, p99 <=67 ms. Record missed frames and >50ms stalls; these are provisional workload acceptance targets, not guaranteed FPS. Do not add separately computed p95s and call result total p95.

### 5.21.3. Simulation Budget (TS-PD03)

- A. Tie Game dt to FPS.
- B. Reduce tick rate dynamically.
- C. Skip mandatory rules under load.
- D. Fixed 60 Hz candidate with explicit cost budget.

**Принято:** D. 60 Hz candidate preserved; Game tick p95 <=5 ms Target/High and <=8 ms Low, p99 <=10/14 ms respectively, including physics and domain systems. Rapier step subset p95 <=3/5 ms (Target/Low), not additive with Game. Low 30 FPS often needs 2 ticks/render callback: 2×8 ms planning envelope, leaves ~17.33 ms before nominal 33.33 ms interval, actual multi-tick and tail costs separately measured. Compare 30/60/120 Hz and 1/2/4 substeps on identical rules/workload; lower tick rate only by explicit decision, never quality preset. No skipped logical ticks, no repeated action/force, no universal deterministic guarantee.

### 5.21.4. Overload and Latency (TS-PD04)

- A. Unlimited catch-up.
- B. Hide dropped time.
- C. Treat pointer movement as physical latency metric.
- D. Bounded catch-up and responsiveness checks.

**Принято:** D. Preserve 5.9 max 4 ticks/callback and 100ms incoming wall delta clamp candidate. Max count isn't CPU guarantee (4×5=20 ms planning example). Measure backlog, total CPU per callback, dropped external wall time, long tasks and recovery. Steady normal scenario candidate processed simulation time >=99% of elapsed foreground time, no growing backlog; do not pass by silently slowing Game. Local input event receipt to next visible result p95 <=50 ms Target and <=100 ms Low for defined immediate local test action, not end-to-end physical mouse/display latency or multiplayer confirmation. Long operations separately tagged. Multiplayer interruption and catch-up policy in 7. No universal background real-time.

### 5.21.5. Workload Model (TS-PD05)

- A. Limit world to 24 parts.
- B. Benchmark only empty scene.
- C. Treat same part count as same solver cost.
- D. Representative construction workloads.

**Принято:** D. 24 candidate component types in MVP is not instance limit. Candidate workloads W0 facility/operator no user assembly; W1 100 total placed components / 25 dynamic bodies / 12 active joints; W2 300 / 75 / 40 representative Target with two participants, active motors, energy/signal graph, local anomaly; W3 600 /150/80 exploratory stress; counts approximate test fixtures, not gameplay capacity or promised scene. Report colliders, active/sleeping bodies, contact pairs, graph edges, mechanisms, draw calls, solver settings, damage/break bursts and number of participants; distinguish all components vs visible vs dynamic. Low tests W1, Target/High W2, W3 finds failure envelope. Validate actual GDD-compatible fixture layouts in 8/11; no invented benchmark results.

### 5.21.6. Rendering Budget (TS-PD06)

- A. Draw calls alone determine FPS.
- B. Disable all effects to pass.
- C. Render every mesh separately.
- D. Measured render complexity and visual equivalence.

**Принято:** D. Initial W1/Low p95 <=150 draw calls, <=200k submitted triangles per frame; W2/Target <=300/500k; High W2 <=450/800k candidate. Count all relevant passes including shadows when available, verify renderer.info reset semantics. Counts are investigation thresholds, not correctness limits. Instancing, batching, culling, shared geometries/materials, selective LOD after measurement; avoid expensive synchronous GPU readback. No change to collider, visibility permissions, targetability or game rules. GPU time via optional asynchronous timer query, disjoint results excluded; fallback profiler/frame pacing with unknown GPU metric explicitly marked.

### 5.21.7. Quality Presets (TS-PD07)

- A. DPR always native.
- B. Change physics with graphics.
- C. Require WebGPU.
- D. Bounded WebGL2 quality presets.

**Принято:** D. WebGL2 baseline. For 3D buffer effective pixel ratio candidate Low 0.75, Medium 1.0, High min(devicePixelRatio,1.5), cap rendered pixels initially 1280×720 /1920×1080 /2560×1440 respectively preserving aspect ratio. Smaller viewports and zoom handled; CSS UI scale separate. Candidate shadow maps Low off or one 512, Medium one 1024, High up to 2048 where justified; lighting, AA, effects and LOD budget measured. Necessary readable cues survive presets, accessibility settings override nonessential effects. Automatic resolution scale optional with hysteresis and user control; never changes tick rate, physics, game info access or action result.

### 5.21.8. CPU Optimization (TS-PD08)

- A. Premature rewrite to WASM.
- B. Worker mandatory.
- C. Optimize by removing validations.
- D. Profile-first targeted optimization.

**Принято:** D. Use data-oriented storage and scoped scratch, selective dirty updates, bounded queues, avoid per-frame deep Vue state/copies and allocation churn; measure rather than assume. Main-thread first, whole-Game Dedicated Worker candidate if actual responsiveness/CPU contention requires it. Compare transfer/serialization/latency overhead; no mandatory SAB/isolation/threads. No changing structural model or deleting invariant checks to pass budgets. Escalate infeasible mechanics/technology explicitly in 8/11.

### 5.21.9. Memory Budget (TS-PD09)

- A. Assume device RAM is free app memory.
- B. Sum overlapping process and heap counters.
- C. Claim exact VRAM from renderer.info.
- D. Conservative memory accounting.

**Принято:** D. Candidate attributable CPU-side live data budget W1 256 MiB, W2 512 MiB, with W2 investigation peak 768 MiB during controlled load/restore. Includes JS owned data, WASM, decoded CPU assets, history, staging, queues without double counting; browser process/OS overhead tracked separately. Estimated GPU allocation W1 <=128 MiB, W2 <=256 MiB (High <=384 MiB), including textures, geometry and render targets; no guaranteed VRAM measurement and shared memory not additive with process metrics. JS heap/WASM allocated vs used, audio decoded, buffers and temporary copies measured/estimated separately. If metric unavailable report unknown not zero. Repeated 10 sessions/30 min soak candidate, bounded counts and no persistent growth beyond justified caches/high-water WASM; not demand heap returns to exact initial bytes.

### 5.21.10. History and Structural Mutations (TS-PD10)

- A. Store every tick indefinitely.
- B. Ignore snapshot temporary copies.
- C. Treat 32 MiB as full Game memory.
- D. Bounded state history and burst budget.

**Принято:** D. Preserve 5.16 checkpoint every 30 ticks at 60 Hz, max 20 and 32 MiB retained aggregate history candidate. Measure actual state size/capture cost p95 <=2 ms Target additional on capture path, restore p95 <=100 ms for W2 controlled operation, record UI stall/peak and next-step integrity. Capture included in tick tail when synchronous, not extra free time; spread only if coherent boundary guaranteed. Stress split/merge, mass destruction and graph recomputation separately, candidate W2 burst p99 frame <=67 ms over fixed burst window and recovery within 1 s without skipping Game actions. Numbers not final mechanical limits. No untrusted native snapshot restore or automatic live rollback.

### 5.21.11. Audio and UI Budget (TS-PD11)

- A. One source per entity.
- B. Update all UI at 60Hz.
- C. Use expensive effects by default.
- D. Bounded presentation resources.

**Принято:** D. Maintain 32 spatial +8 non-spatial voices candidate; compare 16/32/64 spatial. Decoded audio buffer budget candidate 24 MiB Low/48 MiB Target, includes retained shared buffers not compressed transfer; measure voice cost/glitches and peak decode. UI/inputs within 2ms nominal Target CPU allocation, selective HUD updates starting 10Hz for continuous diagnostics, immediate meaningful events with no loss, renderer independent; cadence not simulation or network rate. Measure layout/paint and actual feedback latency. No degrade essential visible/audio cues.

### 5.21.12. Network Budget (TS-PD12)

- A. Choose final protocol from bandwidth estimate.
- B. Unlimited reliable queues.
- C. Promise P2P SLA.
- D. Preliminary network workload envelope.

**Принято:** D. Stage 7 defines authority, state representation, rates and delivery. Candidate steady app payload <=64 KiB/s per direction per peer W2, burst <=256 KiB/s over 1s observation (excluding separately admitted bulk), aggregate pending outbound payload <=256 KiB and concurrent bulk receive <=4 MiB per 5.17 candidate. Measure actual transport bytes and queue age/retransmits/RTT separately; no universal packet limit or silent dropping required messages. Test controlled RTT 30/80/150/250ms, jitter 0/20/50ms, loss 0/1/3/5% applied at relevant transport/test adapter with defined semantics; not achieved latency or approved acceptance of all combinations. Candidate baseline connection setup p95 <=15s on tested viable networks, timeout/failure UX explicit, no universal direct connectivity; no mandatory TURN. Exact policy and budget refinement 7/8.

### 5.21.13. Load Budget (TS-PD13)

- A. Full game download before menu.
- B. Measure compressed file size only.
- C. Guarantee startup on every link.
- D. Staged startup and transfer budgets.

**Принято:** D. Cold menu bootstrap transfer <=2 MiB (HTML/JS/CSS/font/etc), cumulative first solo playable <=20 MiB incl code/WASM/mandatory assets, full published dist <=100 MiB raw files candidate; do not sum cumulative stages as independent. Network profile 25 Mbit/s down, 5 up, 50 ms RTT and Target machine: cold menu usable <=3s, first solo ready <=12s from navigation in scripted immediate selection; warm cached path <=5s solo ready candidate. 20 MiB ideal payload alone ~6.71s at 25 Mbit/s, excludes RTT/decode etc. Measure transferSize/encodedBodySize/decodedBodySize, actual readiness, WASM init and compile, shader first use, asset decode and peak memory separately. Cache hit not guaranteed. No cold-cache offline promise.

### 5.21.14. Resource Optimization (TS-PD14)

- A. Compress all assets blindly.
- B. Ship DCC masters.
- C. Duplicate models and texture copies.
- D. Size-aware static pipeline.

**Принято:** D. GLB, shared PNG/JPEG materials baseline, conditional KTX2/Meshopt after quality/decode/total size comparison incl decoders. Candidate dist allocation 10 MiB code/WASM/fonts/decoders, 70 MiB models/textures/UI, 15 MiB audio, 5 MiB reserve, all raw on-disk additive planning cap, not transfer compression guarantee. Offline authoring source excluded. Lazy optional resources; required assets ready before relevant session. Vite hashed imports, coherent release manifest, no mandatory CDN; use measured HTTP cache behavior, not assume control of Pages headers. Explicit disposal and no hidden background loading that defeats budgets.

### 5.21.15. Deployment Platform (TS-PD15)

- A. Backend host required.
- B. Publish source repo directly.
- C. Pay for dedicated server.
- D. GitHub Pages HTTPS static artifact.

**Принято:** D. Keep agreed GitHub Pages with Vite dist only, GitHub Actions custom workflow candidate; no backend/DB/server functions. Proposed project base /build-and-break/ and URL https://djakuzi.github.io/build-and-break/ conditional on actual Pages settings, not live URL. Root/custom-domain configuration separately verified. Avoid mandatory history rewrite, use static-safe navigation and invitation design in 6/7. No service worker required, no COOP/COEP assumption. Validate MIME/WASM/worker/assets, base, reload, HTTPS and real deployed artifact at 9/14/15. No Pages configuration change now.

### 5.21.16. Hosting Limits and Cost (TS-PD16)

- A. Assume unlimited free hosting.
- B. Treat 100GB as hard billing threshold.
- C. Use private Pages for free without verification.
- D. Explicit platform limits and zero-mandatory-cost gate.

**Принято:** D. GitHub Docs 2026-12-06: recommended source repo 1 GB; published site max 1 GB; soft bandwidth 100 GB/month; deployment timeout 10 min; soft 10 builds/hour except custom Actions workflow. Rate limits/429 possible. Public repo Pages on GitHub Free; private repo may need paid plan. Standard hosted Actions runners in public repos free subject to service terms, artifact/cache storage and plan limits separately verify. Pages not for primarily commercial SaaS/transactions; check intended distribution and terms, no assumption monetization approved. No repo visibility change, paid service, domain or billing configuration without explicit authorization. Dist target <=100 MiB; repo growth watch at 500 MiB candidate, not hard platform limit. No Git LFS pointers in published artifact.

### 5.21.17. Traffic Planning (TS-PD17)

- A. Count P2P bytes as Pages bandwidth.
- B. Assume all visitors cold full download.
- C. Promise number of users from soft limit.
- D. Separate static traffic and game transport.

**Принято:** D. 100 GB decimal soft monthly reference / 20 MiB cold solo ≈4768 equivalent cold loads ignoring headers/optional assets/updates; at 100 MiB full download ≈953. Internal planning alert at 70 GB equivalent ≈3337 cold solo loads, use conservative traffic model actual bytes/cache/release churn, not quota guarantee or available analytics. WebRTC P2P game bytes do not transit Pages in normal direct path; signaling and optional TURN separate providers/terms. 64 KiB/s per direction ×3600 ≈225 MiB/hour one direction, 450 MiB/h symmetric payload, excluding overhead; no mandatory TURN. Do not introduce third-party analytics for measurement; use available platform/build/resource timing evidence, estimates clearly labeled.

### 5.21.18. Release Integrity (TS-PD18)

- A. Deploy every untested build.
- B. Expose source maps and secrets.
- C. Delete storage on upgrade.
- D. Reviewed immutable release artifacts.

**Принято:** D. Candidate flow npm ci → independent typecheck/lint/format/tests → build → inspect dist/license/secret/size → upload Pages artifact → authorized deploy → smoke checks. Exact workflow/triggers/permissions/retention stage14; use least privilege (build read; deploy pages:write/id-token:write where required), protected release decision, no untrusted PR deployment. Track git commit/build/catalog/protocol versions, same artifact tested and published, incompatible peer versions rejected. Rollback redeploy known compatible artifact; DB migration compatibility assessed, not automatic reversal of user data. Do not promise cache invalidation or rollback atomic across clients. No CI files, deployments or config changes.

### 5.21.19. Measurement and Acceptance (TS-PD19)

- A. Pass based on best run.
- B. Use shared CI FPS as hard release gate.
- C. Treat all unknowns as pass.
- D. Repeatable profile and evidence gates.

**Принято:** D. Keep 5.20 production build, 3 runs, 10s warmup +60s steady measured candidate; add fixed burst window and 30 min soak/10 lifecycle cycles, report every run and aggregate sample definition, p50/p95/p99/max, stalls, backlog, actual workload/versions. Prefer repeatable controlled reference machine; CI smoke and sizes deterministic where applicable, performance variance reported. All normal profile targets proposed to hold across runs; stress W3 exploratory no guaranteed pass. If exceed budget profile root cause, optimize, retest, then explicitly reconsider scope/technology with user if required. No silent cap, rule downgrade, or extra costs. 8 fixes acceptance thresholds; 11/13 measure; 15 release.

### 5.21.20. Scope and Review (TS-PD20)

- A. Claim performance from calculations.
- B. Introduce new runtime dependencies.
- C. Set final game limits without tests.
- D. Documented preliminary budgets only.

**Принято:** D. No tests, benchmarks, actual device inventory, deployment or code changes. Candidate budgets are hypotheses subject to actual Game feasibility; not promised FPS, verified memory, supported component count, network SLA, loading guarantee or current hosting availability. Maintain Game independence from rendering, network, external timing/diagnostic and storage APIs. Stage 5.22 audits all decisions and unresolved risks, 6 architecture, 7 network model, 8 priorities, 9 setup, 11/13 implementation/verification, 14/15 CI and release. No extra mandatory packages or infrastructure selected.

## 4. Сводные профили (гипотезы)

| Metric | Low W1 | Target W2 | High W2 |
| --- | --- | --- | --- |
| Reference hardware class | 4-core/8GB/Iris Xe-Vega | 6-core/16GB/GTX1650-RX570 or M1 | 8-core/16–32GB/RTX3060-RX6600 |
| 3D buffer cap | 720p | 1080p | 1440p |
| FPS goal / measured mean threshold candidate | 30 / >=29 | 60 / >=58 | 60 / >=58 |
| Frame interval p95 / p99 | <=37 / 67 ms | <=20 / 34 ms | <=20 / 34 ms |
| Game fixed tick | 60 Hz | 60 Hz | 60 Hz |
| Game tick p95 / p99 | <=8 / 14 ms | <=5 / 10 ms | <=5 / 10 ms |
| Physics subset p95 | <=5 ms | <=3 ms | <=3 ms |
| GPU timing p95 (if available) | <=25 ms | <=12 ms | <=12 ms |
| Draw calls / submitted triangles p95 | <=150 / 200k | <=300 / 500k | <=450 / 800k |
| CPU-side live data estimate | <=256 MiB | <=512 MiB | <=512 MiB |
| GPU allocation estimate | <=128 MiB | <=256 MiB | <=384 MiB |
| Immediate local input-to-visible p95 | <=100 ms | <=50 ms | <=50 ms |

Low uses 30 FPS capped test presentation, 60 Hz Game; all profiles foreground, actual render resolution and display refresh documented. CPU/GPU durations overlap; frame intervals separately observed. Counters are diagnostics, not hard world caps. Memory metrics and unavailable timing explicitly marked; no universal VRAM/process accounting.

## 5. Workload and other candidate budgets

| Workload | Placed components / dynamic bodies / active joints | Purpose |
| --- | --- | --- |
| W0 | No user assembly | Facility/operator baseline |
| W1 | 100 / 25 / 12 | Low normal |
| W2 | 300 / 75 / 40 | Target/High normal; two players, motors/energy/signals/anomaly |
| W3 | 600 / 150 / 80 | Exploratory stress, no guaranteed capacity |

Counts describe proposed fixtures, not gameplay limits; actual GDD-compatible assemblies and other complexity factors recorded. W1/W2 test solo and applicable multiplayer paths independently.

| Budget | Candidate |
| --- | --- |
| History | 30 ticks interval, 20 max, 32 MiB retained aggregate |
| Capture / restore p95 | <=2 ms additional capture / <=100 ms restore, Target W2 |
| Audio | 32 spatial +8 non-spatial; decoded buffers 24/48 MiB Low/Target |
| Steady app network payload | <=64 KiB/s per direction |
| Network burst / pending send / bulk receive | <=256 KiB/s over 1s / 256 KiB / 4 MiB candidate |
| Cold menu / first solo cumulative transfer | <=2 / <=20 MiB |
| Full dist | <=100 MiB raw |
| Cold menu / first solo ready | <=3s / <=12s, 25 Mbit/s down, 50ms RTT, Target |
| Warm solo ready | <=5s candidate, cache actually available |
| Benchmark | 3 runs, 10s warmup +60s sample; 30min soak, 10 session cycles |
| Static traffic planning alert | 70 GB equivalent/month |

Subsets (history, audio etc.) are included in appropriate total memory account, not extra budget on top. Capture/restore tails and transient allocations separately observed. Network figures are not a protocol, per-message limit or SLA. Cold load timeline starts at navigation; scripted immediate solo selection. Unknown measurements remain unknown.

## 6. Deployment and cost model

Vite production build → independent checks → reviewed dist → Pages artifact → authorized publish → smoke check. Actual CI workflow in 14, release in 15. Candidate project base /build-and-break/, HTTPS project URL conditional on configuration. No live deployment confirmed. No backend or mandatory CDN; P2P external signaling/STUN only when multiplayer. No mandatory TURN, paid runners, domain or service.

| GitHub Pages constraint | Published value |
| --- | --- |
| Source repo recommended size | 1 GB |
| Published site maximum | 1 GB |
| Monthly bandwidth soft limit | 100 GB |
| Deployment timeout | 10 min |
| Build soft limit | 10/hour; custom Actions workflow exception |
| Free plan | Public repositories; private hosting depends on plan |

100 GB decimal / 20 MiB ≈4768 equivalent cold solo loads; /100 MiB ≈953 full-dist loads. 70 GB /20 MiB ≈3337 equivalents. These are arithmetic upper estimates under simplified traffic assumptions, not supported users or availability. 64 KiB/s ×3600 /1048576 =225 MiB/hour payload one direction; 450 MiB/h symmetrical. Direct P2P payload separate from Pages; no TURN price/availability guarantee. Check actual plan, repo visibility, limits and terms before deployment; no change now.

## 7. Future verification

| Scenario | Criterion |
| --- | --- |
| Profile selection | Actual hardware/browser/OS and resolution documented |
| Main-thread / GPU | Separate timing, frame pacing, catch-up and headroom |
| Physics | W1/W2 real mechanisms, load, topology, correct invariants |
| Stress | W3 and burst destruction, bounded failure and recovery |
| Memory | Shared resources, peak during restore/decode, 30min soak and repeat sessions |
| UI/input/audio | Actual feedback latency, voices, readable states, no changed rules |
| Network | Controlled impairments and actual two computers; payload vs wire, queue, admission |
| Startup | Cold/warm actual transfer/decode/readiness, no mandatory CDN |
| Static build | dist size, base, MIME, hashes, no secrets/source masters |
| Pages | Plan/visibility/terms, HTTPS, correct artifact, smoke and rollback policy |
| Isolation | Game headless; solo no network init; settings do not alter rules |

All scenarios planned, none executed. Numerical acceptance refined in 8/13; no risk closed on basis of budgets.

## 8. Sources

Documentary research 2026-12-06. Platform limits are current documented values; actual account configuration and usage unverified.

| ID | Source | Evidence |
| --- | --- | --- |
| P01 | [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Limits, availability and plan constraints |
| P02 | [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) | Artifact and deploy permissions |
| P03 | [GitHub Actions billing](https://docs.github.com/en/actions/concepts/billing-and-usage) | Standard public runners and usage considerations |
| P04 | [GitHub additional product terms](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features) | Hosting restrictions |
| P05 | [Vite static deployment](https://vite.dev/guide/static-deploy) | Pages base and static build |
| P06 | [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) | Conservative VRAM, avoid stalls |
| P07 | [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) | Pixel ratio, resource counters |
| P08 | [MDN requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame), [Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API) | Frame pacing and background limitations |
| P09 | [MDN Long Animation Frame timing](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing), [Long Task timing](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming) | >50ms frame/task diagnostics, support check |
| P10 | [MDN Resource timing](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Resource_timing) | Transfer/encoded/decoded size differences |
| P11 | [GitHub Pages creation](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) | Artifact entry and MIME restrictions |

Sources support platform behavior, not proposed budget values. No live hosting/account verification, empirical test, or workload benchmark.

## 9. Risks

| ID | Risk | Priority | Stages |
| --- | --- | --- | --- |
| TS-PDR01 | 60Hz Game and dense physics exceed CPU budget | Critical | 8, 11, 13 |
| TS-PDR02 | Structural correctness sacrificed for performance | Critical | 6, 11, 12 |
| TS-PDR03 | Representative workload or hardware profile not actually tested | Critical | 8, 11, 13 |
| TS-PDR04 | Network throughput/queues incompatible with required synchronization | Critical | 7, 11, 13 |
| TS-PDR05 | GPU/CPU memory limits and context loss | High | 11, 13 |
| TS-PDR06 | History/restore and destruction burst cause stalls | High | 6, 11, 13 |
| TS-PDR07 | Main-thread congestion or Worker overhead | High | 6, 11 |
| TS-PDR08 | Startup/assets exceed transfer and memory targets | High | 9, 11, 13 |
| TS-PDR09 | Quality presets remove essential cues or change rules | High | 11, 13 |
| TS-PDR10 | Public Pages terms/quotas/visibility or unexpected costs | High | 9, 14, 15 |
| TS-PDR11 | Incompatible release/assets/base path or storage migration | High | 9, 14, 15 |
| TS-PDR12 | Incorrect metrics, profiler overhead or CI variance | High | 11, 13, 14 |

All risks open. If preliminary targets fail, investigate and explicitly approve any changed requirements/technology/cost, rather than silently degrade correctness.

## 10. Итог

20 решений TS-PD01–TS-PD20. Preliminary hardware/CPU/GPU/frame/tick/memory/network/loading budgets and fixture profiles; WebGL2 quality tiers; static GitHub Pages artifact and cost constraints. All numerical workload/quality/budget targets independently proposed, no measured results or final gameplay caps. No new dependencies, service accounts, billing, code, config, CI or deployment changes. Actual reference devices, published artifacts and acceptance tests remain open.

Этап 5: 21/22 (95,45%), 396 решений суммарно, 22 документа с планом. Следующий — 5.22 Tech Stack Review после сообщения «Дальше».
