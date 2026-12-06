# 6.33 — Match & Session Architecture

**Проект:** Rivet Paradox.  
**Блок:** Client Application Architecture, 1/5.  
**Дата:** 2026-12-07.  
**Статус:** проектирование, не реализация.  
**План:** [Architecture Plan](00-architecture-plan.md).  
**Основания:** [Modules](03-module-and-dependency-architecture.md), [Time](09-time-and-simulation-infrastructure.md), [Game](10-game-core-and-public-api.md), [Commands](13-participants-commands-and-events.md), [Modes](23-environment-modes-and-resources.md), [Participant state](27-participant-state-and-external-projections.md), [Input](29-input-and-action-architecture.md), [Renderer](30-renderer-and-presentation.md), [Media](31-assets-resources-and-audio.md), [Lobby UX](../04-ui-ux/04-session-and-lobby.md), [Pause UX](../04-ui-ux/14-settings-and-pause.md), [Networking stack](../05-tech-stack/17-networking-technologies.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected [match-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/match-flow.md), [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md), [.ai-core match skill](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/.ai-core/client/skills/match-architecture/SKILL.md) and actual ViewGame.vue (placeholder layout and keepAwake lifecycle). No implemented Match/Host found in inspected tree. Reuse separation and public Game API; Blind selects Host/Online server, local transport, Full/Delta, prediction and lag compensation, which are not adopted here. Rivet stage 7 decides network model; UX-SL06/14 explicitly separates initiator, session and authority. Solo direct full Game, no network init. ARCH-PROJ12 read/apply limited baseline supersedes any assumption of automatic prediction. No backend/account or new package selected.

## 2. Invariants

Match is external coordination, not rules. Session != Game != mode phase != runner != connection != menu. One current gameplay instance; explicit lifetime and scoped reads; no raw SDK/DOM input or Vue/Pinia in Match. No hidden state into presentation, no Game direct mutation by UI. Game source-agnostic. External time separate from logical tick. No claim send/admission/commit are equivalent.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-MATCH01 | Ownership |
| ARCH-MATCH02 | Session vs match vs mode |
| ARCH-MATCH03 | Solo execution |
| ARCH-MATCH04 | Lobby preparation |
| ARCH-MATCH05 | Lifecycle and generation |
| ARCH-MATCH06 | Start and readiness |
| ARCH-MATCH07 | Public boundary |
| ARCH-MATCH08 | Action bridge and origin context |
| ARCH-MATCH09 | Pending local work |
| ARCH-MATCH10 | Neutralization and pause ordering |
| ARCH-MATCH11 | Fixed-step runner |
| ARCH-MATCH12 | Frame sequence and committed samples |
| ARCH-MATCH13 | Overload and visual time |
| ARCH-MATCH14 | Pause, visibility and input |
| ARCH-MATCH15 | Read models and delivery |
| ARCH-MATCH16 | Restore, replacement and scoped apply |
| ARCH-MATCH17 | Shared integration seam |
| ARCH-MATCH18 | Interruption and result semantics |
| ARCH-MATCH19 | Exit, restart and disposal |
| ARCH-MATCH20 | Execution context and future worker |
| ARCH-MATCH21 | File layout and dependencies |
| ARCH-MATCH22 | Verification and handoff |

### 6.33.1. Ownership (ARCH-MATCH01)

Alternatives: App owns Game; Match duplicates simulation.

**Принято:** Match owns external session coordination, Game lifetime, action bridge, scoped read models, runner and Presentation lifetime. App supplies semantic local requests and settings and consumes public read/status/events. Match uses @game public API, Core ports, Config and Presentation public API; no Vue/Pinia/App, raw DOM input, @engine or SDK imports. Presentation receives data, never Game instance. Game remains usable without Match. Blind match-flow is design evidence, not implementation.

Основания: ARCH-MD06–08; ARCH-PROJ17; Blind match-flow.

### 6.33.2. Session vs match vs mode (ARCH-MATCH02)

Alternatives: One state enum mixes lobby, connection, mode and UI.

**Принято:** External Session owns temporary private preparation context, invitation/roster/readiness and lifecycle; Match owns one running gameplay instance and its coordination. Session may own at most one active Match baseline, Solo uses same coordinator without room or networking. Game mode/phase/result and Game lifecycle remain separate from session/match status, renderer/audio readiness and local menu. Session initiator, semantic participant and future authority/endpoint are independent. Session controller under match/session, not App store or Game. No automatic rematch/room survival assumed.

Основания: UX-SL01/06/13/14; UX-SP16; ARCH-MODE; ARCH-GAME08.

### 6.33.3. Solo execution (ARCH-MATCH03)

Alternatives: Simulate local transport even for Solo; network init in bootstrap.

**Принято:** Solo uses full Game created from validated scenario and participant config, directly submit and step via public capability. No protocol serialization, loopback transport or relay/ICE/room initialization required. App and Presentation receive participant-scoped reads/events even though full Game exists. Full maintenance operations only through explicit eligible Match capability, not broad UI access. Mode rules decide allowed operations, external policy decides which capability is available. Same semantic command types and Game rules as other contexts.

Основания: TS-NW solo boundary (5.17); ARCH-GAME07/15; ARCH-PROJ18; UX-SL14.

### 6.33.4. Lobby preparation (ARCH-MATCH04)

Alternatives: UI declares room created and ready; initiator bypasses confirmation.

**Принято:** Candidate session preparation model: create/join requested, preparing, lobby, starting, active, interrupted, leaving, closed/failed. Temporary private max two participants per UX; local display names separate from Game IDs and future connection identity. Configuration draft and confirmation revision external; significant change invalidates both confirmations. Start only after actual accepted roster, compatible config, required readiness and allowed initiator operation; no UI-only success. Solo bypasses lobby. Lobby readiness is not Game ready command in Arena preparation. Exact invite format/admission/start agreement stage 7; no fake network implementation.

Основания: UX-SL02–12; ARCH-MODE; 5.17.

### 6.33.5. Lifecycle and generation (ARCH-MATCH05)

Alternatives: Concurrent create/leave replaces live resources; stale promises publish session.

**Принято:** One application-level coordinator, at most one current Match, explicit operation serialization/generation guards. Candidate Match states idle/starting/active/suspended/ending/ended/failed/disposed; separate suspension reason and capabilities. Every start/exit/restart invalidates old operation generation; async acquired resource cleaned if obsolete. No overlapping mutable Game lifetimes published; candidate resources may overlap only deliberately bounded. No callbacks mutate after dispose, typed expected rejection; status reads independent. No automatic retry of ambiguous external effects.

Основания: ARCH-CO13/14/16; ARCH-CORE06/08; UX-SL13.

### 6.33.6. Start and readiness (ARCH-MATCH06)

Alternatives: Mount view implies running; require audio or storage for Game.

**Принято:** Validate immutable semantic config and permitted participant before create; prepare required assets, Game and scoped initial read, attached viewport/Presentation, subscribe scoped events, bind input and frame runner (inactive until coherent commit). Independent tasks may run concurrently under bounded ownership, no requirement to allocate Game before all cheap preflight. Publish active only after required capabilities ready; optional sound/storage failures explicitly degraded. Candidate creation failure or cancellation releases acquired resources reverse order; no leaked loop or prior input scope. Initial tick0 read before first tick. Canvas supplied via App narrow binding; absence handled explicitly, no headless Game dependency on renderer.

Основания: ARCH-GAME05; ARCH-MEDIA04; ARCH-RENDER04/20; ARCH-CORE06; UX-SL09.

### 6.33.7. Public boundary (ARCH-MATCH07)

Alternatives: Expose full Game/Renderer refs or arbitrary command passthrough to UI.

**Принято:** Candidate createMatchCoordinator, startSolo, getSessionState/getMatchState, subscribeState/subscribeEvents, submitIntent, attachViewport/detachViewport, setPresentationPreferences, requestPause/resume, leave, restart, dispose; external Session preparation operations separate. Read models immutable-by-ownership; typed local acceptance vs Game admission vs terminal outcome, unsupported capability explicit. No direct full maintenance snapshot/hidden state or SDK objects in App. Viewport binding accepts owned DOM element at technical boundary, not raw input events. App store subscribes read-only; features/setup invoke commands/lifecycle. Match public API exact 6.41.

Основания: ARCH-MD06/08; ARCH-PCE09/16/22; ARCH-CORE19.

### 6.33.8. Action bridge and origin context (ARCH-MATCH08)

Alternatives: Rebind stale click to current seat; camera-only actions submit to Game.

**Принято:** App owns configured contexts/bindings and menu layers per 6.29; Match subscribes generic local actions or receives semantic local requests, one owner for each path. Map current binding/participant and originating scoped context into semantic intent, no DOM or physical keys. Camera-only actions forwarded to Presentation; rule-relevant aim derived from same ordered sample. For action order look→click→look preserve causal segments, no final-frame aim applied retroactively to prior click. Visual selection candidate retains originating context and current mapping; Game validates reach, geometry and permissions. Never refresh stale context merely to accept old action.

Основания: ARCH-INPUT16/17/20; ARCH-PCE05/08/17; ARCH-RENDER15.

### 6.33.9. Pending local work (ARCH-MATCH09)

Alternatives: Replay accepted actions each frame; combine all continuous actions across discrete edges.

**Принято:** Bound unsubmitted semantic occurrences by count/bytes/work/magnitude, preserve order and eligibility; local enqueue not Game acceptance. Before eligible fixed tick flush ordered commands and changed continuous values. Accepted transfers to Game FIFO immediately, removed local work even if later step fails; expected rejection exposed, no blind retry. Continuous coalescing only proven equivalent within causal segment, baseline ordered transitions. Zero ticks retain eligible unsubmitted discrete actions; catch-up never repeats admitted one-shot. Consume look/wheel delta once for chosen local sample, not per tick. No pending queue in Pinia or Presentation; no network send success equated with Game admission.

Основания: ARCH-INPUT10/17/18; ARCH-PCE11–16; ARCH-TIME16.

### 6.33.10. Neutralization and pause ordering (ARCH-MATCH10)

Alternatives: Cancel local queue deletes accepted commands; pause before neutralization makes release impossible.

**Принято:** On context/focus/lock loss cancel old unsubmitted work and attempt neutral intent for previously admitted active binding using original valid context and reserved FIFO capacity while ready. Track desired/admitted/committed separately. If solo paused before neutral accepted, do not claim Game held state neutral; keep bounded recovery intent only while original context valid. Resume enables Game admission before first automatic step, attempt required neutralization, block conflicting activation/automatic progression on unresolved required release (surface recovery, explicit exit if needed). Already accepted FIFO preserved including discrete commands; no hidden tick executed for release; Game revocation independently neutralizes invalid binding. No remote delivery guarantee or automatic shared pause. Fresh press on resume.

Основания: ARCH-INPUT15/18; ARCH-PCE05/12–14; ARCH-GAME08; UX-SP13/14.

### 6.33.11. Fixed-step runner (ARCH-MATCH11)

Alternatives: Renderer calls Game.step(dt); browser clocks in Game.

**Принято:** One main-thread Match simulationRunner owns monotonic external elapsed/debt using Core scheduler. dt from public Game config seconds, no @engine import. First callback samples baseline, subsequent finite nonnegative elapsed clamped, accumulate; while debt >= dt and under count cap, flush input and call complete synchronous step. Subtract dt only on confirmed completed tick; no mid-tick interruption, variable dt or logical tick skip. Rejected/faulted stop loop and report, no busy retry or debt falsely consumed. Near-boundary floating comparison tested, no broad epsilon. No independent renderer tick loop.

Основания: ARCH-TIME09–12/17; ARCH-CORE11; ARCH-GAME09.

### 6.33.12. Frame sequence and committed samples (ARCH-MATCH12)

Alternatives: Read only last state after catch-up and interpolate nonadjacent ticks; render error retries tick.

**Принято:** At callback: verify active generation, sample clock and process ordered local actions; run eligible fixed steps with flush before each; after each confirmed tick retain scoped coherent read sample and bounded committed event facts. Maintain last two adjacent compatible samples even when multiple ticks in callback (on-demand scoped query at each completed boundary, no full snapshot). If projection fails after committed step, still account completed debt once; halt/degrade presentation explicitly, do not retry committed tick or leak full data. Process authorized events once in order, then update Presentation/Audio and render once, publish UI selective summaries; schedule next callback only if current generation eligible. Event listener copies/queues bounded independent facts, no reentrant Game mutation. Required outcome handling not silently discarded on cosmetic overflow; explicit consumer failure/recovery.

Основания: ARCH-SYS22; ARCH-PCE21; ARCH-TIME12/13; ARCH-RENDER09/18; ARCH-PROJ05/15.

### 6.33.13. Overload and visual time (ARCH-MATCH13)

Alternatives: Unlimited catch-up; hide frame drops by skipping game ticks.

**Принято:** Foreground Solo candidates 60 Hz, <=4 successful ticks per callback, <=100 ms admitted elapsed. After cap, discard only excess whole-step external debt, preserve fractional remainder and account separately clamp/discard/processed debt; rejected/faulted step not ordinary overload. If retained debt >=dt disable interpolation, latest coherent sample. Normal alpha=remainder/dt with compatible adjacent pair; no extrapolation baseline. No promise wall-time sync or 60 FPS. UI/Presentation pacing and animation clocks external. Other contexts must choose explicit backlog policy in 7, no reuse of Solo debt discard as shared sync rule.

Основания: ARCH-TIME10/11/13; ARCH-RENDER09/21.

### 6.33.14. Pause, visibility and input (ARCH-MATCH14)

Alternatives: Any menu globally pauses; blur same as hidden; resume catches up minutes.

**Принято:** Solo Sandbox candidate menu pauses runner and Game where permitted, freeze logical time, clear/rebase wall debt and invalidate frame callback; presentation may render paused view and UI independently without Game advancement. Hidden/suspension standalone stops automatic progression, fresh clock baseline on resume, explicit user input reactivation; ordinary frame spike clamp. Blur alone neutralizes input without assuming hidden or shared pause. Local shared menu releases controls only; external session policy handles shared progression, not chosen here. Audio/graphics lifecycle independent; view detach reports availability, no implicit authoritative defeat or pause of peers.

Основания: ARCH-TIME14/15; UX-SP12–16; ARCH-INPUT15; ARCH-MEDIA20.

### 6.33.15. Read models and delivery (ARCH-MATCH15)

Alternatives: Pinia stores entire mutable Game or hidden full state; every rAF publishes all fields.

**Принято:** Match composes participant-safe owned DTOs: session/connection status (when supported), mode/time/result, own control/resources, selected target/catalog/context capabilities and typed scoped outcomes. Presentation receives permitted pose/relations/events; App gets purpose-specific UI slices, shallow replacement only when relevant version/value changed; no frame-by-frame full world reactive tree. Stable scoped subscription order, unsubscribe and callback failures isolated; read at coherent boundary, command requests during publication deferred to explicit safe consumer boundary or rejected reentrant, no direct Game call. Bounded event queues, distinguish persistent fact from transient effects, no hidden global revisions/counts or full fallback. Exact store shapes 6.35.

Основания: ARCH-PROJ15–18; ARCH-PCE21/22; TS-SM07/08; ARCH-RENDER06.

### 6.33.16. Restore, replacement and scoped apply (ARCH-MATCH16)

Alternatives: Reuse previous interpolation/commands after restore; apply external DTO to full Game.

**Принято:** Full maintenance restore only if authorized and compatible via Game public API, limited apply only through limited capability; no generic setState or external native bytes. Before operation quiesce frame/intent admission, retain original coherent state on expected failure, restore prior scheduling if safe; cancel stale local unsubmitted work explicitly on successful replacement. Renew Match presentation/runner generation, discard debt, old selection/aim/contexts, rebind Game scoped subscriptions and rebuild read models from committed boundary. Preserve Game-owned restored pending queue as saved, never resubmit. Limited apply renews incarnation each time per 6.27, conservative snap no blending across applies; no automatic replay/prediction. Different participant/immutable config requires new instance. Exact external freshness/order/trust 7.

Основания: ARCH-STATE18/20; ARCH-HIST12/13; ARCH-PROJ07/10–13; ARCH-TIME18.

### 6.33.17. Shared integration seam (ARCH-MATCH17)

Alternatives: Copy Blind server topology or Full/Delta protocol; limited Game forwards commands.

**Принято:** Reserve external session integration boundary for semantic intentions, externally selected validated participant state, scoped results/events and actual readiness/capability observations. This is responsibility contract, not finalized transport interface, no placeholder protocol implementation. Limited Game baseline read/apply, no local whole step or executable queue unless verified closure; shared intent route selected in stage 7 outside Game. Trystero/RTCDataChannel candidate from 5.17, only explicit multiplayer path; no SDK import/init in Solo. Do not prescribe Host, server, client prediction, full/delta, ACK, sync frequency, rollback, message schema, peer mapping, authentication or compensation. Blind choices reference alternatives not inherited; no mandatory loopback layer for Solo.

Основания: ARCH-PROJ12/13; ARCH-MD06; TS networking 5.17; UX-SL14; Blind match-flow.

### 6.33.18. Interruption and result semantics (ARCH-MATCH18)

Alternatives: Connection loss equals defeat; send resolved means command accepted.

**Принято:** Session status distinguishes preparation/readiness/interruption/local failure/ended and actual Game committed result. On external interruption disable unsupported input, cancel stale local pending work and report unresolved admission/neutralization; no invented result, automatic global pause, rejoin, host migration or resend. Last coherent view explicitly stale or withheld per scope policy; don't infer destroyed unavailable entities. Recovery only when external policy can select compatible scope and renew generation, otherwise explicit exit. Arena terminal mode result stops further gameplay scheduling and exposes committed permitted result; Game ready lifecycle may remain for read. Sandbox exit not implicit defeat. Distinct local abort/fault from semantic completed result.

Основания: UX-SL10–13; ARCH-MODE; ARCH-PROJ08/11; 5.17.

### 6.33.19. Exit, restart and disposal (ARCH-MATCH19)

Alternatives: Destroy Game before stopping callbacks; auto-save full world.

**Принято:** Exit confirmation UI external when unsaved drafts/world consequences, no full world persistence promise. Stop admission/runner and invalidate frame generation, cancel input sessions while old capability available, detach scoped subscriptions, stop Presentation session effects/audio/viewport, release owned leases, dispose Game and external session resources in safe reverse ownership order. Exact order respects actual acquisition/dependencies; collect cleanup diagnostics, idempotent and stale async acquisition disposed. App-owned Input/AudioContext/Media/Storage survive session leave. Restart creates new Game from compatible initial semantic config, not arbitrary ECS reset, multiplayer restart/return-to-lobby conditional stage 7. No hidden final tick or fabricated outcomes.

Основания: ARCH-GAME22; ARCH-CORE06; ARCH-MEDIA20; ARCH-STORE01; UX-SP15.

### 6.33.20. Execution context and future worker (ARCH-MATCH20)

Alternatives: Split Physics and ECS threads; require SharedArrayBuffer.

**Принято:** Main thread baseline. If profiling justifies Dedicated Worker, entire Game owned in one worker, external Match adapter serializes semantic requests/results and owned scoped projections; explicit generation, bounded in-flight requests and backpressure, transfer owned buffers only, never live WASM memory or SDK handles. Worker step completion asynchronous changes runner contract, requires measured redesign, no current parallel runner or worker code. No mandatory SAB/Atomics, OffscreenCanvas or cross-origin isolation; worker messaging not network model.

Основания: ARCH-TIME17; TS-ST14–16; ARCH-CO08/16.

### 6.33.21. File layout and dependencies (ARCH-MATCH21)

Alternatives: New packages/central event bus; Match imports App components.

**Принято:** Keep apps/client/src/match/{session,lifecycle,runner,input,readModels,presentation,events,diagnostics}; explicit entrypoint, no public aggregate mutable context. Session owns outer lifecycle and composes Match lifecycle, runner uses narrow step/flush/read ports, readModels consume scoped Game data, presentation binding invokes public Presentation, events isolate local delivery. No cyclic sibling imports; coordinator injects ports and owns ordering. No network scaffolds or future worker folders until stage 7/evidence. Config/SDK boundaries unchanged, actual file/type graph 6.41.

Основания: ARCH-RP; ARCH-MD06/18; ARCH-CORE19.

### 6.33.22. Verification and handoff (ARCH-MATCH22)

Alternatives: Treat planned graph as runtime evidence.

**Принято:** Test Solo without network init, startup/cancel/late cleanup, scope-safe read, zero/multiple steps and failed step accounting, causal aim/press, neutralization pause rejection, visibility/rebase, projection failure after commit, generation restore/rebind, result vs abort, session disposal and no app/engine import. Shared transport, authority, recovery, timing and local sufficiency gates 7/8/11/13; 6.34–37 App integration, 6.39/41/42 review. No runtime tests, source/config/install or Blind change.

Основания: ARCH-PR17/18; ARCH-TIME20; UX-SL14.

## 4. Projected file organization

```text
apps/client/src/match/
├── index.ts
├── match.types.ts
├── createMatchCoordinator.ts
├── session/
│   ├── session.types.ts
│   ├── createSessionController.ts
│   ├── sessionLifecycle.ts
│   ├── validateSessionPreparation.ts
│   └── resolveSessionCapabilities.ts
├── lifecycle/
│   ├── matchLifecycle.types.ts
│   ├── startSoloMatch.ts
│   ├── prepareMatchResources.ts
│   ├── pauseMatch.ts
│   ├── resumeMatch.ts
│   ├── replaceMatchState.ts
│   ├── restartMatch.ts
│   └── disposeMatch.ts
├── runner/
│   ├── runner.types.ts
│   ├── accumulator.ts
│   ├── simulationRunner.ts
│   └── runMatchFrame.ts
├── input/
│   ├── matchIntent.types.ts
│   ├── createMatchInputBridge.ts
│   ├── mapSemanticIntent.ts
│   ├── flushPendingIntents.ts
│   └── neutralizeMatchInput.ts
├── readModels/
│   ├── matchReadModel.types.ts
│   ├── projectMatchReadModel.ts
│   └── captureScopedSample.ts
├── presentation/
│   ├── presentationBinding.types.ts
│   ├── bindMatchPresentation.ts
│   └── updateMatchPresentation.ts
├── events/
│   ├── matchEvent.types.ts
│   └── createMatchSubscriptions.ts
└── diagnostics/
    ├── matchDiagnostic.types.ts
    └── getMatchMetrics.ts
```

35 candidate TS paths. Session preparation external contracts, no fake room implementation, protocol or networking scaffold. Match composition invokes lifecycle and session controller, session invokes lifecycle through injected narrow port; runner receives step/flush/capture/publish ports, does not import lifecycle or aggregate coordinator. Actual names and combined graph 6.41.

```mermaid
flowchart TD
 B[App / bootstrap] --> M[Match coordinator]
 M --> S[Session]
 M --> L[Lifecycle]
 M --> R[Runner]
 M --> I[Input bridge]
 M --> D[Read models / events]
 M --> P[Presentation binding]
 S --> C[Neutral Match contracts / ports]
 L --> C
 R --> C
 I --> C
 D --> C
 P --> C
 L --> G[Game public API]
 I --> G
 D --> G
 P --> V[Presentation API]
 R --> K[Core scheduler]
 I --> K
 L --> K
```

Abstract DAG, port calls not reverse static imports. Game dependency in read models type-only or narrow public reads; Presentation receives no live Game. Config supplied by composition or allowed public import. No @engine, SDK or App runtime in Match.

## 5. Lifecycle and capability model

| Context | External behavior |
| --- | --- |
| Solo | validated config → start full Game → scoped reads + direct commands/steps |
| Lobby | temporary private two-slot preparation, explicit actual readiness and configuration confirmation |
| Starting | candidate resources, bounded cancellation, no early ready |
| Active | eligible runner/intent/read capabilities |
| Suspended | explicit local reason; Game pause only where permitted |
| Interrupted | unavailable external capability, no invented result; stage 7 recovery policy |
| Ended | actual committed mode result or distinct local exit |
| Failed / disposed | no new active work, safe status and cleanup |

Separate status machines, not one enum. App menu/overlay not Game phase. Start initial coherent read before runner; attach viewport and prepare required representation; optional audio/storage degraded independently. Readiness from actual preparation, no startup network for Solo. App setup owns application tools; session owns only session resources. Cancellation generation protects late tasks, successful state replacement renews runner/presentation generation distinct from Game incarnation and tick.

## 6. Runner and frame sequence

```text
guard current session/runner generation
sample monotonic clock (first callback establishes baseline)
process ordered local action segments / local camera actions
while debt >= dt and completed < cap:
    flush eligible semantic intentions (transfer ownership on admission)
    result = game.step()
    if not completed: halt; report; break
    subtract dt exactly once
    capture coherent scoped sample; retain last compatible adjacent pair
    collect bounded authorized committed outcomes
    if required consumer failure: halt/degrade explicitly; never repeat tick
apply Solo excess whole-step debt discard only on ordinary cap exhaustion
update scoped Presentation and audio, consume events once
render one frame, publish selective UI facts
schedule next callback if generation and lifecycle still eligible
```

Illustrative ordering, no source code. Synchronous scoped Game callbacks collect facts only; no reentrant mutations. Ordered look→click→look maps click against its own sampled aim, not final camera pose. At zero steps eligible unsubmitted discrete work survives; camera-only motion may render; no repeated admission on catch-up. Neutralization uses original context, FIFO reserve and explicit recovery before resume automatic step. Accepted pending work stays Game-owned, no implicit clearing on pause/restore. Required delivery failure after tick is not tick failure.

Candidate Solo 60 Hz, dt 1/60 s, max 4 successful ticks/frame, admitted delta max 100 ms. Example 100 ms admitted and zero initial debt: execute four ticks (~66.67 ms), discard ~33.33 ms external whole-step debt (subject to verified boundary arithmetic), no logical tick skip; record clamp/discard separately. Remainder alpha only if compatible adjacent pair, latest otherwise. Suspension/restore resets debt and baseline. No shared-world catch-up/discard policy inferred from Solo. No actual benchmark.

## 7. Public interface and scope

Candidate operations: createMatchCoordinator, startSolo, getSessionState, getMatchState, subscribeState, subscribeEvents, submitIntent, attachViewport, detachViewport, setPresentationPreferences, requestPause, resume, leave, restart, dispose. Session create/join/prepare/ready/start responsibilities separate, actual shared operations 7. Narrow read-only store subscription, lifecycle/intent in feature/setup. Local enqueue vs Game admission vs terminal semantic outcome separate, no arbitrary Game reference or hidden read. Participant ID is semantic, not auth. App can use explicitly pure @game definition/Blueprint helpers independently.

| Data | Owner |
| --- | --- |
| Full simulation, pending FIFO, checkpoint/history | Game |
| Available semantic state/events | Game, selected scoped copy in Match |
| Unsubmitted actions and local admission status | Match bridge |
| Wall-time debt, frame scheduling | Match runner |
| Camera, pose samples for drawing, visual/audio instances | Presentation (runner supplies samples) |
| Lobby draft/confirmations, session generation | Session |
| UI/menu/preferences, persisted Blueprints | App |
| Transport state, external freshness and authority | Stage 7 external integration |

Full Game restore and limited apply distinct. Quiesce before replacement; on success reset external debt, stale actions/contexts, subscriptions and visuals; no automatic replay. On expected failed apply original coherent Game unchanged, resume only if safe. Full restored pending FIFO belongs Game. Scope-safe event filtering by Game, no full fallback. Same/lower tick not freshness proof.

## 8. Stage 7 handoff

Preserve 5.17 conditional WebRTC/Trystero choice, no network init Solo. Define responsibility seam only: accepted external session capability, semantic intent routing, permitted state/events, status and invalidation. Do not finalize transport/API, protocol, topology/authority, trust, invitation security, endpoint mapping, ACK, Full/Delta, prediction/reconciliation, lag compensation, sync rates, held expiration, reconnect/timeout/result/shared pause. No claim limited Game can execute a whole step. No automatic remote neutralization, migration, replay or defeat on loss. Connection success != readiness; send success != Game admission. Worker future whole Game only after evidence, not networking.

## 9. Verification

| Planned check | Expected |
| --- | --- |
| Solo start with network unavailable | No relay/ICE/room init |
| Start cancel, leave/restart race, late resource | No obsolete publication, reverse cleanup |
| Zero ticks / catch-up / step reject or fault | No duplicate intent or false debt subtraction |
| Projection failure after successful step | Tick counted once, no retry/full fallback |
| Look-click-look / stale target and binding | Original causal intent, no authority bypass |
| Menu/blur/hidden / release reserve exhausted | Explicit neutralization recovery, no hidden tick |
| Resume / restore / limited apply | Fresh clock and generation, rebind, no replay |
| Two compatible adjacent samples / backlog | Correct interpolation or latest |
| Scoped state/events and App subscription | No full checkpoint/hidden metadata; bounded delivery |
| Mode result vs exit/connection fault | No invented winner |
| Session leave with UI audio/storage active | Session resources disposed, app tools retained |
| Dependency fixtures / actual browser workloads | No App/Engine/SDK import, measured frame/tick/lifetime |

No runtime tests. Exact API, budgets, network coordination and worker necessity open. Stage 6.34/35/37 App integration, 6.39/41/42 final review; 7/8/9/11/13 implementation evidence.

## 10. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-MATCHR01 | Match duplicates gameplay rules or imports Engine internals | Critical | 6.41/11 |
| ARCH-MATCHR02 | App obtains mutable Game or hidden state | Critical | 6.41/11 |
| ARCH-MATCHR03 | Solo initializes multiplayer services | Critical | 8/11/13 |
| ARCH-MATCHR04 | Initiator identity confused with authority | Critical | 8/11/13 |
| ARCH-MATCHR05 | Lobby readiness confused with Game phase | Critical | 8/11/13 |
| ARCH-MATCHR06 | Stale async start resurrects closed session | Critical | 8/11/13 |
| ARCH-MATCHR07 | Partial startup leaks acquired resources | Critical | 8/11/13 |
| ARCH-MATCHR08 | Multiple frame loops or Game steps | Critical | 8/11/13 |
| ARCH-MATCHR09 | Tick debt consumed on failed step | Critical | 8/11/13 |
| ARCH-MATCHR10 | Projection failure retries committed tick | Critical | 8/11/13 |
| ARCH-MATCHR11 | Accepted discrete action replayed on catch-up | Critical | 8/11/13 |
| ARCH-MATCHR12 | Aim/click order or originating context lost | Critical | 8/11/13 |
| ARCH-MATCHR13 | Neutralization rejected during pause with unsafe resume | Critical | 8/11/13 |
| ARCH-MATCHR14 | Local menu pauses shared simulation implicitly | Critical | 8/11/13 |
| ARCH-MATCHR15 | Restore mixes old context/subscriptions or replays queue | Critical | 8/11/13 |
| ARCH-MATCHR16 | Limited Game used as forwarding queue or guesses hidden facts | Critical | 7/11 |
| ARCH-MATCHR17 | Interruption treated as authoritative defeat | Critical | 7/11 |
| ARCH-MATCHR18 | Required scoped outcome silently discarded | Critical | 8/11/13 |
| ARCH-MATCHR19 | Session dispose closes app-wide resources or leaves callbacks | Critical | 8/11/13 |
| ARCH-MATCHR20 | Protocol/authority selected prematurely | High | 7/11 |
| ARCH-MATCHR21 | UI projections or event queue exceed budget | High | 8/11/13 |
| ARCH-MATCHR22 | Clock precision/backlog and lifecycle behavior unverified | High | 8/11/13 |
| ARCH-MATCHR23 | Worker abstraction added without evidence | High | 8/11/13 |
| ARCH-MATCHR24 | Exact public contracts drift across modules | High | 6.41/11 |
| ARCH-MATCHR25 | Blind design mistaken for implemented/tested Rivet | High | 8/11/13 |

25 records, 19 critical and 6 high, all open; overlaps prior design risks possible.

## 11. Result

22 decisions ARCH-MATCH01–22. Independent candidates: Session controller inside Match, direct Solo execution, separate lifecycle statuses, ordered frame and action bridge, neutralization-before-resume gate, scoped sample capture after each committed tick, external state replacement/rebase and narrow public interface. Networking choices explicitly deferred to 7, no runtime tests or source/config/install/Blind modifications. Next 6.34 Application Layers & Domain.
