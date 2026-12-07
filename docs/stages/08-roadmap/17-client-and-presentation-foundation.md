# Rivet Paradox — Client & Presentation Foundation

## 8.17 — Client & Presentation Foundation

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main e4522b2690ef2e7d035e5ebea97026f11c7b3e8f.  
**Status:** Production milestone planning only; Q11 NOT_RUN, M04 not practically accepted.  
**Sources:** [06-architecture/28-client-core-and-platform.md](../06-architecture/28-client-core-and-platform.md), [06-architecture/29-input-and-action-architecture.md](../06-architecture/29-input-and-action-architecture.md), [06-architecture/30-renderer-and-presentation.md](../06-architecture/30-renderer-and-presentation.md), [06-architecture/31-assets-resources-and-audio.md](../06-architecture/31-assets-resources-and-audio.md), [06-architecture/32-storage-and-serialization.md](../06-architecture/32-storage-and-serialization.md), [06-architecture/33-match-and-session-architecture.md](../06-architecture/33-match-and-session-architecture.md), [06-architecture/34-application-layers-and-domain.md](../06-architecture/34-application-layers-and-domain.md), [06-architecture/35-features-and-application-stores.md](../06-architecture/35-features-and-application-stores.md), [06-architecture/37-application-lifecycle-and-setup.md](../06-architecture/37-application-lifecycle-and-setup.md), [06-architecture/41-complete-project-structure.md](../06-architecture/41-complete-project-structure.md), [06-architecture/42-architecture-review.md](../06-architecture/42-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [10-foundation-and-toolchain-qualification-plan](10-foundation-and-toolchain-qualification-plan.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md), [16-game-foundation-and-headless-slice](16-game-foundation-and-headless-slice.md).

## 1. Objective and milestone

Q11 / M04 browser foundation follows actual Q10/S0, with relevant Q01/Q06/Q09 evidence current and supported leaves explicit. M03 prototype disposition and stages9/10 precede M04. This is the client portion of M04, not a new milestone or completed S1. M05/Q12 in8.18/19 completes first integrated playable machine, Q13/Q14 in8.20 shared local/remote, Q16 complete Solo/Blueprint in8.21. All22 MVP features/14 AC retained. Minimal actual browser seam, not full UI, art, camera, storage, audio or multiplayer. No source/config/dependency/install/CI/Blind modification, browser execution or provider activation at Stage8.

Alternatives: Vue directly mutates Game/Three (reject); global service locator or giant reactive Game store (reject); complete all projected screens and tools before first scene (reject); explicit per-app composition, narrow Match, independent read-only Presentation and actual lifecycle checks (accept). Earlier M03 prototype browser seam reusable only after boundary and evidence review. Never require complete M04 to execute earlier qualification.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-CFQ01 | Qualified Q10 reuse and M04 client exit |
| ROAD-CFQ02 | Explicit per-app composition root |
| ROAD-CFQ03 | Separate app/session/viewport readiness |
| ROAD-CFQ04 | Neutral browser tools |
| ROAD-CFQ05 | One input owner and context |
| ROAD-CFQ06 | Causal action bridge and safe release |
| ROAD-CFQ07 | One external fixed-step runner |
| ROAD-CFQ08 | Direct Solo seam without transport |
| ROAD-CFQ09 | Explicit WebGL2 lifecycle |
| ROAD-CFQ10 | Scoped generation-bound visual mapping |
| ROAD-CFQ11 | Camera conversion and advisory picking |
| ROAD-CFQ12 | Manifest and resource leases |
| ROAD-CFQ13 | Desired/effective/persisted preferences |
| ROAD-CFQ14 | Pure navigation and stable viewport |
| ROAD-CFQ15 | Narrow Pinia read models and UI outcomes |
| ROAD-CFQ16 | Actual browser lifecycle and evidence |
| ROAD-CFQ17 | Minimal path growth and M05 handoff |

## 3. Work packages

CF01–CF12 are local plan IDs, final WPs later8.24/25/29. 12 nodes, 17 hard internal edges, acyclic. Every package records actual permitted paths, owner, dependencies, supported profile, fixture/oracle, failure disposition and evidence. Independent preparation only where dependencies permit. No calendar/staffing assumptions.

| ID | Hard predecessors | Owner | Output | Exit evidence |
| --- | --- | --- | --- | --- |
| CF01 | — | Architecture / Client | Q10 seam and actual path manifest | Current Q10/Q06 evidence, supported public actions/read facts, actual graph and fixture |
| CF02 | CF01 | Core Platform | Explicit browser tools and scheduling primitives | Real capabilities and cancellation, clock, viewport observation; no import effects |
| CF03 | CF02 | Core Input / App | Normalized keyboard/mouse actions and contexts | Actual browser events, one terminal per session, no dual activation |
| CF04 | CF02 | Core Media / Assets | Minimal manifest and owned asset leases | Actual required resources, bounded staging and late/cancel cleanup |
| CF05 | CF02,CF04 | Core Renderer | Actual WebGL2 renderer and viewport lifetime | Explicit init/resize/render/loss/dispose, no automatic loop |
| CF06 | CF05 | Presentation | Scoped visual registry and camera | Correct transforms, generation, advisory picking, authorized pose and no Game runtime |
| CF07 | CF01,CF02,CF03,CF06 | Match | Direct Solo thin coordinator and runner | Actual public Game tick/command/read, one owner, Q06 safety and no transport |
| CF08 | CF02 | App Settings / Core Storage | Bounded preferences and effective values | Read once, schema/defaults/invalid preservation, no false save |
| CF09 | CF03,CF07,CF08 | App Setup / Vue | Minimal boot, router, providers and stores | Actual shell readiness, required gates, safe navigation/retry and no implicit game |
| CF10 | CF09 | App Features / UI | Stable playable viewport and minimal feedback | Explicit start/leave, pending versus P11, pause/recovery/status, accessible controls |
| CF11 | CF10 | Verification / all owners | Actual browser and lifecycle regressions | Positive/negative fixture, native/GPU/listener/cancel evidence and graph |
| CF12 | CF11 | Architecture / Game / Client | Q11/M04 handoff | Scoped accepted integration, unsupported features and downstream evidence |

## 4. Composition and boundaries

Preserve6.28/30/33/34/37: client main.ts is sole per-app composition root, supplies narrow Core tools, Match coordinator, Presentation factory, Config and Assets. Match owns Game lifetime, action bridge and frame coordination, receives @game public capabilities; no @engine, raw DOM input, SDK or Vue/Pinia. App uses narrow Match intent/read/lifecycle ports, no direct runtime Game/Presentation. Presentation receives independent allowed DTOs, imports @game types only and uses Core renderer/media and permitted narrow visual adapters. Core never imports Game/Engine/App/Match/Presentation/Config/Assets, receives injected registry/policy. Game/Engine remain ES-only headless. No import-time IO, listener, timer, WebGL/audio/transport creation; actual module evaluation checked. One mutable owner per resource, borrower never disposes. No global locator, framework abstraction or second renderer.

| Planned owner paths (6.41 examples) | Need |
| --- | --- |
| client/src/core/platform/, input/, media/, renderer/, app/setup/ as canonical tree resolves | Browser technical tools and generic setup runner |
| client/src/match/ (createMatchCoordinator.ts, simulationRunner.ts, createMatchInputBridge.ts) | Direct Game composition, scheduling and intent/read |
| client/src/presentation/ (cameraController.ts, presentation.types.ts) | Scoped visual mapping, camera and visual lifetime |
| client/src/app/{setup,router,layouts,providers,overlay,view,features,stores,domain,shared}/ | Only necessary minimal shell/feature leaves; preserve layer matrix |
| client/src/main.ts, App.vue, Config and Assets owner roots | Explicit composition and exact local manifest |

Paths are planning examples, not created or exact final file set. Verify actual canonical directories/aliases from6.41 before each implementation; no bulk empty folders. Actual resolver must include value/type, reexports, Vue SFC scripts/templates and lazy/dynamic imports; negative fixture for forbidden edges and public SDK types. No broad wildcard root barrels or cross-layer imports justified only by convenience.

## 5. App boot, readiness and cancellation

Carry pinned Vue3.5.47, Pinia4.1.0, Three0.187.0 and compatible declared types; actual artifacts conditional on8.10. Vue Router hash history candidate, no new version selection; actual compatible package reviewed in Foundation before use. Main explicitly creates app/Pinia, validates task graph, runs preMount, configures i18n/router, mounts shell, starts postMount. PreMount sequential stable order, only cheap required settings/locale/appearance and tool construction. No GPU/Game/audio activation/network/library scan. Pinia installed before stores accessed. Router readiness separate from shell mounted; initial route guard shows loader/error/fallback not false ready. PostMount independent concurrency2 candidate, task dependencies committed ready/accepted fallback; no blocking dependency on background or preMount→postMount. Actual statuses waiting/running/ready/degraded/error/blocked/cancelled. Invalid graph before effects. Record ownership/cleanup on acquisition, not only after whole task. Bounded diagnostics, per-attempt generation, AbortSignal at technical boundary where supported; late completion disposed even if cannot abort. No global cancellation bus or blind retry.

| Readiness gate | Required actual evidence |
| --- | --- |
| App ready | Shell mounted, route resolution valid or explicit safe fallback, all required tasks ready/approved degraded, owner live |
| Session starting | Valid semantic config, explicit start intent, own generation; not active yet |
| Session active | Actual Game ready tick0 + allowed scoped read, required visual resources, attached viewport, input subscriptions and runner prepared; publish active then schedule |
| Renderer available | Actual WebGL2 context/required capabilities, viable scene/viewport; not API presence |
| Optional capability | Audio/optional asset/storage availability distinct from app/session; no false success |

PreMount fatal or mount failure minimal trusted accessible static error shell (textContent, no raw error/HTML), explicit retry/reload after cleanup. Optional failure stays explicit with effective fallback, not task removal. App-ready menu can exist without Game or GPU. Route/layer switches do not implicitly start/leave/pause shared world. Direct hash game URL or reload without live context routes to safe recovery/menu, no fabricated active session or stored secret. Session exit does not dispose app-owned tools; app dispose first closes session then releases app scope. Repeated stop/leave/dispose safe, aggregate cleanup failures and preserve unknown custody. No audio permission prompt until appropriate explicit user gesture.

## 6. Input and action contract

Core Input one per app, explicit idempotent start/stop/dispose, only one selected normalized route for keyboard/mouse/wheel. KeyboardEvent.code for physical binding, key for text, repeat not fresh press, preserve native text/IME/shortcuts. Per-button mouse sessions even same pointer; UI Pointer Events vs locked MouseEvents never dual consumption. One active context and greatest finite priority layer (latest opened tie), supplied by App/Match, explicit activation. Context/layer/binding revision captured on press; press→move*→exactly one release/cancel per started subscriber, terminal never sent to nonstarted target, removal before callback, reentrant scope change cancels remainder. Aggregate multiple contributing bindings (W+Up; release one leaves other active), opposing axes cancel as configured, finite deltas consumed once. Wheel deltaMode explicit consumer policy, no dt multiplication on relative look. Native controls own click; no duplicated custom activation; active overlay/root/portal and disabled/focus eligibility verified. No raw device events retained in semantic command or Game.

Pointer Lock request only eligible actual user gesture, actual pointerlockchange/owner element determines success; denial/unavailable visible, no automatic reacquire. Blur/visibility/lock loss/context/menu/remap/leave cancel sessions and old unsubmitted work, require fresh press. Match retains original valid action context and binding, never refresh stale selection to permit action. Look→click→look causal segments preserved (click uses preceding aim, not final frame); camera-only input stays Presentation. Ordered discrete occurrences retained across zero due ticks, changed held input coalesces only proven equivalent causal segment, bounded count/bytes/work and explicit overflow. Accepted Game FIFO untouched. Q06 safe neutral/revocation proof required where affected control potentially active; attempt ordinary approved neutral only eligible ready boundary, reserve not proof, no extra tick, hidden patch, replay or priority jump. If no proof block automatic advancement or safe end; passive physical coasting distinct. Pause local Solo explicitly via Game lifecycle, not automatic shared pause. Fresh action context/physical press after eligible resume.

## 7. External Match Runner

Solo direct Full Game using actual approved public APIs, no protocol codec, loopback, transport, room or ICE. Browser HF-S01 continuation scenario, not full Solo feature acceptance. Match has one main-thread coordinator/monotonic external clock, Core scheduler one-shot rAF and cancellable IDs, no hidden loop in Game/renderer. First callback initializes baseline, no fabricated elapsed; validate finite nonnegative elapsed, clamp and debt policy6.9/7.52. 60Hz dt from Game config, max4 steps per pass and100ms debt candidate, no tick skip or variable dt. Account dropped wall time as explicit diagnostic, do not advance skipped logical ticks. Flush ordered eligible input before each due step, transfer accepted once, remove from local queue, retain Game pending on later fault. Subtract dt only confirmed completed P11. Rejected/faulted stop and surface status, no busy retry. Check Q06 at every affected boundary before next step. Frame render uses latest permitted coherent view and visual alpha; zero CSS viewport skips draw not automatically Game advancement. Actual lifecycle visibility/hidden/long gap follows external interruption policy, not hidden catchup. No exact floating broad epsilon; clock fixtures use integer-derived boundaries and independently verify tolerance.

| Candidate runner oracle (ready, safe, no other gates) | Expected |
| --- | --- |
| First callback | establish clock; 0 ticks |
| elapsed dt/2 after baseline | 0 ticks; pending local eligible discrete preserved |
| second dt/2 | 1 actual P11; discrete admitted/executed once |
| debt 5*dt | at most4 actual ticks in this pass; remaining allowed debt preserved |
| step rejects/faults | no debt subtraction for uncommitted attempt, stop loop |
| P11 commits then listener throws | subtract exactly dt, retain actual outcome, no replay |
| unsafe held state after interruption | no next tick until actual proof; no hidden release step |

Expected oracle conditional on preflight and candidate timing, not measured browser behavior. Actual long gap and clamp boundary recorded separately. Rendering frequency, GPU preset and camera do not alter logical dt.

## 8. Renderer, viewport and visual mapping

Actual Three WebGLRenderer/WebGL2, one active gameplay viewport; no WebGL1/WebGPU silent fallback. App supplies canvas/container via narrow binding, Core owns actual buffer resize/draw/disposal. CSS pixels vs capped DPR/render scale/buffer; zero dimension skip; fullscreen optional confirmed via actual event. One external frame coordinator; renderer no simulation loop. Actual context loss invalidates visual availability and affected interaction; no fake draw, no automatic Game mutation. Controlled restore/rebuild with current authorized projection and fresh visual generation, actual resource readiness before reenable; if required cue unavailable hold active client path or safe leave according to session policy. Do not equate browser contextrestored with complete scene restoration.

Presentation registry keyed by semantic ID+local generation, actual visual handles and reverse pick roles private. Apply independent coherent authorized read facts only; absence/revoke removes visuals and pick mappings, not destruction/refund. Split/merge preserves surviving semantic part identity; no scene-parent graph authority. Old slots/generation after rebuild or restore reject, cancel old async assets/effects. RH Y-up, +Z semantic model forward, -X model right, SI metres, quaternion XYZW; Three camera local -Z view/+X right explicit basis. Part visual transform WFromPart * PartFromVisualRoot, never COM as model pivot. Independent asymmetric golden fixture (rotated off-center part, forward/right vectors and camera aim), finite transforms and no arbitrary identity fallback. Interpolation only compatible authorized samples, reset on discontinuity/restore/scope, no canonical write or invented missing fact. 8.15 remote visual buffer policy later.

Minimum actual camera modes for CF-S01: one authorized operator view and free build camera where supported by fixture; first/third-person and machine strategies further8.18/23, all baseline requirements remain. Perspective lens and local settings, near-pole stable basis, bounded pitch candidate, degree/radian boundary, no extra native input listeners. Camera mode never grants permission. Picking advisory visual candidate with original action context and semantic ID, not native handle/slot/authority; Game validates current reach/geometry/permissions. Cosmetic obstruction based only on permitted geometry/read, not hidden-world query. Low/Target/High render quality not Game rules/visibility; essential cues preserved.

## 9. Assets, preferences and UI

Manifest owned by Assets, stable namespaced key/kind/local URL/revision/hash/dependency/criticality; Config supplies policy; Core Media generic injection, no concrete reverse import. Required minimal visual resources actually loaded/usable with verified unit/pivot compatibility; procedural technical primitive allowed for approved minimal fixture, not final art/hidden missing required cue. No new asset file created now. Validate dependency closure/cycles/approved local paths, no unapproved external GLB URI; source vs runtime separate. Bounded fetch/decode/staging, shared leases per exact key/revision, one cancelled waiter doesn't abort other active demand; last release with actual custody; late result dispose, no duplicate free. Required failure blocks associated ready, optional approved readable fallback explicit; audio nonblocking and no autoplay claim. GPU resource owner distinct from decoded CPU cache; counters separately measured, no assertion driver heap reclaimed on dispose.

Preferences Core generic storage, App owner schema; candidate rivet-paradox:preferences, formatVersion1, max64KiB UTF8, exact allowed fields/bounds. Read once before startup, missing→documented defaults, invalid/future/unavailable→safe effective in-memory fallback, retain original, no automatic overwrite. Desired/effective/persisted revisions separate, one in-flight write + latest pending, actual setItem success before saved, stale completion cannot overwrite newer status, no unload guarantee or unrelated clear. No full checkpoint/invite/secrets in storage; IndexedDB Blueprint completion later8.21. Vue Pinia Setup Stores only values across consumers, no Game/Three/DOM/timer/connection object in reactive state; state read-model coherent scope/generation, reset session stores on leave, no mixed old/new. Feature/setup invoke narrow lifecycle/intent, not store calling Game. Stable viewport during panel/overlay switch. Minimal UI: menu start, loader/error/retry/leave, viewport, selected part and preview/admission/pending/actual result, pause/recovery, preferences. Native accessible labels/focus/disabled/pending, no double modal trap, portal validated in theme/fullscreen scope, close never reactivates held input. Full final screen/catalog/audio/localization content8.23.

## 10. CF-S01 reference browser slice

Use actual qualified HF-S01 allowed definitions and commands, not debug entity mutation or fake browser backend. Start ordinary app without network/GPU/Game; from explicit menu start local test scenario, actual Game tick0 and viewport ready. Ordinary keyboard/mouse input and approved placement intent through Match, pending visible distinct from P11 result; read/render actual allowed part pose and result. If placement conflict cannot legitimately pass admission use HF-S01 approved alternative, not weaken validation. Render actual motion on supported dynamic fixture, switch camera/view and UI panel without remount; resize/DPR/zero viewport; pointer lock denied and loss; pause with pending work, safe recovery or exit; context loss actual browser test and guarded rebuild; leave, repeat start with fresh generation, old async callbacks harmless. Faults: unsupported WebGL, failed required asset, optional audio denied, invalid storage, cancelled start/route chunk, partial cleanup. No forced native state change to pass. Browser smoke with actual Vite base/hash static preview and fresh context, no deployment; primary desktop browser/OS matrix from tech baseline, actual available devices explicitly recorded, unavailable supplementary cases NOT_RUN. Two isolated app owners in tests, one mounted app baseline.

Proposed scoped lifecycle minimum10 actual start/leave cycles and3 independent end-to-end runs in supported browser fixture; actual 100 cycles/30min full lifecycle G8 later not replaced. Count listener/timer/frame callback/scene/geometry/material/texture/asset lease/world and pending operations; verify actual release or quarantine, unknown GPU/native memory explicit. Capture preliminary frame/tick/resource evidence per8.15, no W2 proof from small scene.

## 11. Assertion and evidence register

20 candidate assertions, 76 distinct existing risk IDs validated against8.4–6. All PARTIAL / NOT_RUN or BLOCKED. Source risks keep individual due criteria. Exact fixture and WP revisions later.

| Assertion | Package | Source risks | Action/oracle |
| --- | --- | --- | --- |
| CF-A01 | CF01/11 | ARCH-CORER01,ARCH-CORER02,ARCH-RENDERR01,ARCH-APPR02 | Actual source/declaration/SFC/lazy import closure; no reverse Core dependencies or App→Engine/Presentation, Presentation @game type-only |
| CF-A02 | CF02 | ARCH-CORER03,ARCH-CORER04,ARCH-CORER05,ARCH-CORER06 | Import in isolated harness with browser effect traps, create two tool sets, stale async result disposed; actual availability vs readiness |
| CF-A03 | CF03 | ARCH-INPUTR01,ARCH-INPUTR02,ARCH-INPUTR03,ARCH-INPUTR04 | Actual keyboard repeat, mouse button chord and start/stop; single selected event route and one terminal per started subscriber |
| CF-A04 | CF03 | ARCH-INPUTR05,ARCH-INPUTR06,ARCH-INPUTR07,ARCH-UIR03 | W+Up release independently, context/layer and text/IME/native click tests; no replay/dual action |
| CF-A05 | CF03/07 | ARCH-INPUTR08,ARCH-PCER04,ARCH-MATCHR03 | Actual blur/lock loss/menu/leave while active; Q06 neutral proof or stop without hidden step; fresh press and no transport |
| CF-A06 | CF04 | ARCH-MEDIAR01,ARCH-MEDIAR02,ARCH-MEDIAR03,ARCH-MEDIAR04 | Manifest actual local URL/revision/dependency closure, failed required asset prevents ready, optional fallback distinct |
| CF-A07 | CF04 | ARCH-MEDIAR05,ARCH-MEDIAR06,ARCH-MEDIAR07 | Two consumers and one cancellation, last release and late decode; bounded custody and disposal, no stale publish |
| CF-A08 | CF05 | ARCH-CORER06,ARCH-RENDERR08,ARCH-RENDERR09 | Actual WebGL2 creation/denial and viewport CSS/DPR/zero size; no Game rule changes or second runner |
| CF-A09 | CF06 | ARCH-RENDERR02,ARCH-RENDERR03,ARCH-RENDERR04,ARCH-RENDERR05 | Independent asymmetric pose and camera basis, semantic ID+generation registry, stale slot/pick rejected, hidden fact absent |
| CF-A10 | CF06 | ARCH-RENDERR06,ARCH-RENDERR07,ARCH-PROJR08 | Restore/scope shrink/discontinuity and same-ID reappearance; clear visuals/picks, interpolation never canonical write |
| CF-A11 | CF07 | ARCH-MATCHR01,ARCH-MATCHR02,ARCH-MATCHR03,ARCH-GAMER01 | Actual Solo direct API with transport/codec factory trap, narrow scoped read, no SDK objects or role in Game |
| CF-A12 | CF07 | ARCH-TIMER05,ARCH-TIMER08,ARCH-PCER07,ARCH-MATCHR08 | Fake-clock oracle plus real browser runner 0/1/4 due steps, subtract only committed dt, discrete once, no retry after fault |
| CF-A13 | CF07 | ARCH-MATCHR06,ARCH-MATCHR07,ARCH-CORER05 | Cancel during async Game/assets/viewport start; late result released, no stale active status or loop |
| CF-A14 | CF08 | ARCH-STORER01,ARCH-STORER02,ARCH-STORER03,ARCH-STORER04,ARCH-STORER05 | Invalid/future preferences retained, actual quota/denied write, desired/effective/persisted distinct, scoped key only |
| CF-A15 | CF09 | ARCH-SETUPR01,ARCH-SETUPR02,ARCH-SETUPR03,ARCH-SETUPR04,ARCH-SETUPR05 | Actual two app setup owners, graph negative fixtures, no IO on import, blocking/background readiness and no early ready |
| CF-A16 | CF09 | ARCH-SETUPR06,ARCH-SETUPR07,ARCH-APPR04,ARCH-APPR05,ARCH-APPR06 | Actual boot/route failure, direct hash route with no session, explicit recover/leave; no navigation side effect |
| CF-A17 | CF10 | ARCH-APPR07,ARCH-FEATR02,ARCH-FEATR03,ARCH-FEATR04,ARCH-FEATR05,ARCH-FEATR07 | Panel switch keeps viewport/game identity, Pinia only scoped values, actual pending/denied/P11 feedback, no mixed generation |
| CF-A18 | CF10 | ARCH-UIR04,ARCH-UIR05,ARCH-UIR06,ARCH-UIR07 | Native modal/portal, focus and disabled control, close no lock/held resume; actual accessible keyboard path |
| CF-A19 | CF11 | ARCH-RENDERR15,ARCH-CORER07,ARCH-COR07,ARCH-MATCHR07 | Actual context loss and restore/fail path, repeated start/leave, resource/listener/loop/lease counters and fault cleanup |
| CF-A20 | CF12 | ARCH-PRR11,ARCH-TESTR01,TS-NTR04,TS-PDR07 | Actual graph and browser evidence on exact profile; report preliminary performance only, no full G6/G8 or W2 claim |

A actual import/declaration/SFC checks; U/P pure clock/graph/action invariants; I actual Game/Match/SDK integration; E actual browser focus/pointer/WebGL/storage; F fault/late result; B preliminary measured custody and frame. No mock browser capability or headless DOM substitute for actual E, no aggregate evidence pass. Record commit/lock, browser/OS/GPU/driver/profile/base, fixture/definition/asset hash, actual input/action/tick/results/read scope, expected vs actual visual basis and lifecycle counts, status and sanitized evidence. Relevant changes invalidate evidence. No secrets/raw private state dumps. Exact source document semantics checked; full risk coverage later8.27.

## 12. Q11/M04 exit and handoff

DoR CF01 actual Q10 and relevant Q06/Q09 evidence, accepted minimal leaves and browser tool artifact profile. Exit actual CF01–12: real browser shell with explicit start/leave, one safe runner and Game public seam, actual WebGL/read-only mapping and ordinary input/commit, correct required readiness, failure/cancellation/cleanup, transport factory trap and source graph. Q11 qualifies G6-integration/G8-local only; M04 complete only with actual S0/Q10 and Q11 exit, no plan counts as pass. G6/G8 NOT_RUN, G3/G4 BLOCKED, G5 NOT_RUN. Independent authorized work may continue, dependent Q12 exit held if mandatory foundation failure. No silent feature deletion, no new platform fallback. Handoff8.18 construction/physics/control,8.19 energy/signal/damage,8.20 shared Match routes,8.21 full Solo/Blueprint,8.23 final UI/art/audio. App/Presentation no duplicate domain writer.

Static checks: 12 nodes/17 known edges acyclic; 20 assertions/76 distinct source risk IDs found. Exact actual public signatures, final path manifest, browser versions/availability, required asset definitions and device evidence remain unresolved. Candidate10 cycles/3 runs, minimal camera/fixture scope are new planning selections, not product limits. No practical tests, code, lock, config, provider, CI or Blind change.

## 13. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-CFQR01 | Client imports Engine or Game internals | Critical | Actual source/type/SFC graph and negative fixtures |
| ROAD-CFQR02 | Boot starts Game, network or audio at import | Critical | Explicit owner factories, effect traps |
| ROAD-CFQR03 | App readiness inferred from shell or task count | Critical | All actual required gates and distinct statuses |
| ROAD-CFQR04 | Background task blocks mandatory task | Critical | Validate dependency/phase graph |
| ROAD-CFQR05 | Late startup resurrects closed owner | Critical | Generation and reverse disposal |
| ROAD-CFQR06 | Browser API presence treated as successful permission | Critical | Actual operation result and denial UI |
| ROAD-CFQR07 | Duplicate input listeners or native click | Critical | One event route, exactly one terminal |
| ROAD-CFQR08 | Held key transferred across contexts | Critical | Cancel and require fresh press |
| ROAD-CFQR09 | Look-click causality lost on batching | Critical | Ordered segments and original context |
| ROAD-CFQR10 | Lease-neutralization assumption allows unsafe tick | Critical | Q06 affected proof or nonadvancing stop |
| ROAD-CFQR11 | Multiple loops advance Game or lose debt | Critical | Single runner and committed tick accounting |
| ROAD-CFQR12 | Solo initializes multiplayer stack | Critical | Factory trap and actual import/runtime check |
| ROAD-CFQR13 | WebGL loss treated as successful render | Critical | Explicit loss status and rebuild proof |
| ROAD-CFQR14 | Visual ID or interpolation becomes authority | Critical | Scoped read-only mapping and owner revalidation |
| ROAD-CFQR15 | Asset axis/pivot mismatches canonical part | Critical | Independent golden transform |
| ROAD-CFQR16 | One cancelled asset consumer aborts all demand | Critical | Scoped leases and actual custody |
| ROAD-CFQR17 | Invalid preferences overwritten at startup | Critical | Retain original, effective fallback |
| ROAD-CFQR18 | Router/view changes implicitly remount session | Critical | Explicit session intent, stable viewport |
| ROAD-CFQR19 | Pinia retains technical instances or hidden facts | Critical | Narrow copied read models |
| ROAD-CFQR20 | UI shows applied from local acceptance | Critical | Actual P11 and correlated result |
| ROAD-CFQR21 | Cleanup counters ignore native GPU allocation | High | Actual metrics and unknown custody separate |
| ROAD-CFQR22 | Thin browser scene considered W2/full MVP | High | Scoped Q11 only; integrated gates later |

All open. Next **8.18 — Construction, Physics & Control Slice**.
