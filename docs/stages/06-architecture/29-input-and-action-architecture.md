# 6.29 — Input & Action Architecture

**Проект:** Rivet Paradox.
**Блок:** Client Core Architecture, 2/5.
**Дата:** 2026-12-07.
**Статус:** проектирование, не реализация. Browser behavior, exact bindings and limits remain open.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Input & Camera UX](../04-ui-ux/05-input-and-camera.md), [Input technologies](../05-tech-stack/13-input-technologies.md), [Time](09-time-and-simulation-infrastructure.md), [Participants/commands](13-participants-commands-and-events.md), [Character](15-character-and-world-interaction.md), [Construction](16-construction-architecture.md), [Participant state](27-participant-state-and-external-projections.md), [Client Core](28-client-core-and-platform.md).

## 1. Reference evidence

Read-only Blind feature/engine-math at commit 3e3d64f432d3e6e10d171dac9931103df0db9dd5. Inspected actual source, not only planned documentation.

| Source | Observed | Adaptation |
| --- | --- | --- |
| [input-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/apps/client/architecture/sections/input-flow.md) | Event/State/Action/Target, one context/layer, press/move/release/cancel, wheel | Preserve model |
| [input.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/input/input.ts) and type.ts/index.ts | Factory composes sources, context manager, raw bus, blur/hidden reset; index creates singleton | Explicit app-owned factory per 6.28 |
| [contexts.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/input/contexts/contexts.ts), bindings.ts, layers.ts | Copied bindings; priority/latest tie; cancellation on active scope change | Explicit activation, preserve arbitration |
| [sessions.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/input/contexts/sessions.ts) | Start resolves action/target, pointer key uses pointerId, tracks started actions/targets | Per-button mouse sessions and started subscriber identity; explicit reentrancy/error cleanup |
| [keyboard.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/input/sources/keyboard/keyboard.ts), pointer.ts, wheel.ts | code/repeat suppression, pointer tracking/final release fallback, wheel deltaMode/default prevention | Chord transitions, locked relative movement, aggregate held state |
| [targets.ts](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/input/targets/targets.ts), focus/controller.ts, events/actionBus.ts | nearest eligible target, optional ancestors, focus/trap/navigation, scoped subscriptions | Preserve, coordinate native/Reka UI ownership |
| [platform input tool](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/apps/client/src/core/platform/tool/input/tool.ts) and adapters/browser.adapter.ts | getCapabilities only, pointer/touch hints | Extend lock capability, no second source listener owner |

UX-IC01–16 and TS-IN decisions remain binding; exact physical mappings/camera numerical values candidates. Blind implementation is a reference, not evidence that Rivet or all browser corner cases are tested. No source modifications.

## 2. Invariants

Physical input != local action != semantic Game command. One active context and layer, stable session recipients, no accidental double activation. Held state, discrete occurrence and delta separate. Cancellation never fabricates successful action or revokes already accepted command. No Game knowledge of DOM, device, pointer lock, UI, camera or source. No technical source-specific network logic. Core generic, consumer owns meaning and resources.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-INPUT01 | Ownership and reuse |
| ARCH-INPUT02 | Input instance and lifecycle |
| ARCH-INPUT03 | Physical sources and event lifetime |
| ARCH-INPUT04 | Keyboard and native text |
| ARCH-INPUT05 | Mouse buttons and source routing |
| ARCH-INPUT06 | Wheel and relative movement |
| ARCH-INPUT07 | Context and binding registry |
| ARCH-INPUT08 | Layer arbitration |
| ARCH-INPUT09 | Session identity and dispatch |
| ARCH-INPUT10 | Action value semantics |
| ARCH-INPUT11 | Multiple bindings and conflict policy |
| ARCH-INPUT12 | Target routing and focus |
| ARCH-INPUT13 | Native UI and navigation |
| ARCH-INPUT14 | Pointer Lock capability |
| ARCH-INPUT15 | Cancellation and physical vs logical reset |
| ARCH-INPUT16 | Match intent mapping |
| ARCH-INPUT17 | Sampling and tick admission |
| ARCH-INPUT18 | Neutralization and backpressure |
| ARCH-INPUT19 | Settings and remapping |
| ARCH-INPUT20 | Camera contexts |
| ARCH-INPUT21 | Public APIs and ownership boundaries |
| ARCH-INPUT22 | File boundaries and dependency graph |
| ARCH-INPUT23 | Verification and handoff |

### 6.29.1. Ownership and reuse (ARCH-INPUT01)

Alternatives: Raw browser events in Game; independent listeners for each feature.

**Принято:** Preserve Blind Source→Event/State→Context/Layer/Session→Action/Target. Core Input owns normalization, physical state, generic action routing and focus. App owns local UI intents and user binding configuration; Presentation owns camera interpretation; Match owns semantic Game intent mapping and admission/step coordination. Core imports no Game/Engine/App/Match/Presentation/Config/Assets. No direct physics motor, DOM event or camera object in Game.

Основания: UX-IC01/16; ARCH-CORE14; ARCH-MD09; TS-IN01/08.

### 6.29.2. Input instance and lifecycle (ARCH-INPUT02)

Alternatives: Import-time Input singleton; per-component sources.

**Принято:** Keep createInput factory and explicit start/stop, add dispose and injected browser source environment/capability ports. One application-owned Input instance, session-specific context/layer/target subscriptions owned by consumers; no import-time listeners. Start idempotent and rollback partial start, stop cancels active sessions/clears state before detaching consumers, dispose releases registrations and prevents stale calls. No auto-start on view mount or Game create. App composition 6.37.

Основания: Blind input.ts/index.ts; ARCH-CORE06/08; ARCH-CO14.

### 6.29.3. Physical sources and event lifetime (ARCH-INPUT03)

Alternatives: Generic multi-device SDK; keyboard events as game intents.

**Принято:** MVP keyboard/mouse/wheel using Web APIs, no runtime input package. Sources normalize synchronous events and maintain independent physical facts; event target/default-prevention capability valid only within synchronous dispatch, not retained as asynchronous command or copied device state. Store plain owned samples (code/buttons/coordinates) and only lifecycle-bound target refs in active technical sessions. Events have local sequence/order only where needed; no Game tick or transport ID. Device state read returns independent values; raw observation subscription is diagnostic/technical, not second gameplay route.

Основания: TS-IN01–05; UX-IC02; Blind type.ts.

### 6.29.4. Keyboard and native text (ARCH-INPUT04)

Alternatives: Use keyCode; OS repeat produces fire/jump; block typing shortcuts.

**Принято:** Physical binding uses KeyboardEvent.code, key for text/logical UI labels, no silent fallback to key when code unavailable. Track pressed controls, ignore repeat as fresh action, process release/cancel for tracked key regardless current focus. Modifiers explicit and bounded, match exact allowed chord by default; reserved browser/system shortcuts not promised interceptable. Preserve IME, input/textarea/select/contenteditable and clipboard/native editing; gameplay blocked in text context. After reset/transition require fresh non-repeat press, never reconstruct unknown held keys. Native UI repeat where appropriate separate from gameplay repeat.

Основания: TS-IN03/04/10/13; Blind keyboard.ts; UX-IC12/14.

### 6.29.5. Mouse buttons and source routing (ARCH-INPUT05)

Alternatives: One session per pointerId; process mouse and pointer compatibility events twice.

**Принято:** Reference Blind pointer.ts tracks pointerId and final button release; sessions.ts keys pointer session by pointerId. Adapt desktop mouse to per-button physical state and session key (pointer/device identity, button/control), distinguish button transition from buttons mask. In captured gameplay use MouseEvent down/up and relative move; in UI Pointer Events plus button-mask transitions for additional mouse buttons where supported, native controls own click. Only one selected normalized route per interaction; reconcile observed buttons and cancel missing releases, no synthetic duplicate. Test chord transitions, lost releases and mode switch. Pointer identity for UI drag distinct from lock ownership; touch/pen not mandatory gameplay.

Основания: TS-IN05/17; Blind pointer.ts/sessions.ts; UX-IC02.

### 6.29.6. Wheel and relative movement (ARCH-INPUT06)

Alternatives: Every mouse move requires active press; wheel event means one hotbar slot.

**Принято:** Wheel standalone action, preserve deltaMode and convert through explicit context policy (pixels/lines/pages), bounded fractional remainder for discrete selections, no universal line-to-pixel constant. Relative look movement in confirmed Pointer Lock independent of button sessions, accumulate finite deltas once, don't multiply by dt. UI absolute movement uses CSS client coordinates; drag delta distinct from locked movement. Sensitivity/inversion in consumer settings and interpretation, not Game physics. No native scroll suppression unless handled cancelable event in appropriate context; passive policy explicit.

Основания: TS-IN05/07/16; Blind wheel.ts; UX-IC15.

### 6.29.7. Context and binding registry (ARCH-INPUT07)

Alternatives: Multiple active gameplay contexts; Core hardcodes WASD/character names.

**Принято:** Preserve one active named context, explicit activation after validated registration (do not implicitly select first registered in RP). Generic consumer-defined typed action keys, binding list per action, focus policy, action value kind and conflict policy. Copy/validate finite bounded config, reject duplicate context ID and ambiguous conflicting binding. Context removal only owned lifecycle, active removal cancels sessions and sets no context or explicitly selected fallback; no hidden activation. App/Match composition supplies actual Character/Vehicle/Building/UI/Remapping definitions; Core knows none of those names.

Основания: Blind contexts.ts/bindings.ts; UX-IC03/13; ARCH-CORE14.

### 6.29.8. Layer arbitration (ARCH-INPUT08)

Alternatives: All overlays and underlying gameplay receive input; open order alone.

**Принято:** Retain one active layer per active context: greatest finite priority, latest opened on ties, no simultaneous active gameplay layers. Layer scope root optional for non-DOM action subscriptions; DOM targets require registered eligible root. Closing active layer cancels old sessions before releasing listener registry, reactivates next eligible layer with fresh press only. Inactive context layers may remain registered with bounded lifetime; no implicit global actions via inactive contexts. Global app actions explicitly included in active context/layer when allowed. Top overlay/remapping policy blocks underlying actions; native system restrictions first. Portal ownership and actual root eligibility explicit.

Основания: Blind layers.ts/input-flow; TS-IN09/10; ARCH-CORE08.

### 6.29.9. Session identity and dispatch (ARCH-INPUT09)

Alternatives: Retarget every move/release; subscribers added during dispatch get previous press.

**Принято:** Snapshot resolved context/layer, binding revision, physical control key and selected participants in interaction at press. Phases press→zero or more move→exactly one release or cancel per started participant. Do not send terminal phase to subscriber/target that did not start. Explicit cancel on layer/context change, focus eligibility loss, deregistration, reset or pointer capture loss. Track started subscribers (not only action names) and remove active record before terminal callbacks; snapshot listener order, skip unsubscribed, no new listeners in current dispatch. Reentrant scope changes invalidate remainder; isolate listener failures and ensure cancellation/cleanup continues; no global event bus.

Основания: Blind sessions.ts/actionBus.ts; ARCH-CORE08; TS-IN09–11.

### 6.29.10. Action value semantics (ARCH-INPUT10)

Alternatives: One phase enum covers everything; repeat held each render frame.

**Принято:** Generic action descriptor declares held boolean/axis, discrete edge, delta or UI interaction session. Held state is aggregation over active contributing bindings, neutral on last release/cancel; axis candidate signed contributions summed then clamped to [-1,1], opposing keys cancel, explicit per-action combine policy. Diagonal movement normalization belongs semantic mapper/character contract. Discrete configured trigger phase (press or valid release) emits once; cancel never activates a release-trigger action. Delta accumulated/consumed exactly once by owning consumer. Separate physical state, aggregate action state and ordered discrete occurrences. No gameplay meaning in Core.

Основания: TS-IN04/12; ARCH-PCE13/14; UX-IC01/13.

### 6.29.11. Multiple bindings and conflict policy (ARCH-INPUT11)

Alternatives: Release one key clears whole action; simultaneous actions always dispatched.

**Принято:** Multiple physical bindings for one action contribute independently. Example W and Up held, release W leaves forward held; release Up neutral. Discrete default one activation per distinct eligible press session, same action matching duplicate binding not doubled; intentional repeat via separate fresh press. Same physical control mapping to multiple actions allowed only explicit compatible fan-out policy; otherwise conflict reject at configuration/remap. Deterministic owner-selected routing and stable order, no gameplay+UI accidental dual action. Modifiers/changed chords cannot silently retarget an existing interaction; cancel and require fresh activation when meaning changes.

Основания: Blind bindings.ts; TS-IN04/09/13.

### 6.29.12. Target routing and focus (ARCH-INPUT12)

Alternatives: Broadcast to all DOM ancestors; stale target receives release after unmount.

**Принято:** Retain Blind nearest eligible target from focused element for keyboard, pointer event target for mouse/wheel. Validate active root, actual registered identity, availability/disabled/inert/hidden, required focus, direct target and parent receiveFromChildren opt-in. Owner-defined releaseOutside (default cancel for UI activation), UI drag may explicitly permit outside under pointer capture. Check eligible started targets before follow-up, cancel on removal/ineligibility; DOM hit test only UI technical, not gameplay selection. Composed paths/portal scope must be validated explicitly; unsupported roots fail closed for custom routing. No forced target for context/layer action subscription.

Основания: Blind targets.ts/dom/availability; UX-IC14; TS-IN10/17.

### 6.29.13. Native UI and navigation (ARCH-INPUT13)

Alternatives: Implement all keyboard accessibility from scratch; handle same key in Reka and Input.

**Принято:** Native semantic button/input and Reka component behaviors own their supported activation, Tab, arrow navigation and modal trap. Core custom target/focus routing only for nonnative interaction where explicit, no double activation from pointer/click or keyboard/native click. Preserve Blind optional focus on hover/press, spatial navigation and focus direction ownership for custom surfaces; no mandatory hover focus, no trap outside authorized modal, restore prior eligible focus on close by owner. IME/editing/system shortcuts honored, no global Tab block. Context policy and explicit consumed-event arbitration, not stopPropagation alone. App 6.36 defines component conventions.

Основания: Blind focus/controller.ts; TS-IN09/10; UX-IC14; TS-LA.

### 6.29.14. Pointer Lock capability (ARCH-INPUT14)

Alternatives: Set locked on fulfilled promise; lock automatically on mount; duplicate control listeners.

**Принято:** Extend existing platform/tool/input with explicit lock capability and browser adapter. State idle/requesting/locked/unavailable-or-failed per actual document.pointerLockElement and pointerlockchange/error, not request resolution; handle Promise/void variants. One owner target and operation generation, fresh suitable user gesture, no auto relock after browser Escape. Capture activation gesture consumed without triggering fire/place. Request unadjustedMovement only optional, explicit fallback ordinary lock if permitted by actual activation, no repeated retry. Exit only owned target; unexpected late lock for disposed/obsolete request must release if still owned. Fullscreen not prerequisite. Source listeners in Core Input, Tool owns only lock/capability observation, no duplicate action state.

Основания: TS-IN02/06/07/17; ARCH-CORE14; Blind platform/tool/input.

### 6.29.15. Cancellation and physical vs logical reset (ARCH-INPUT15)

Alternatives: Context switch wipes all physical keys; release ignored under modal; pause Game on blur.

**Принято:** Context/layer/binding change cancels routed sessions, neutralizes contributions and clears unsubmitted edges/deltas for old scope, retains physical pressed state to suppress held reactivation until release and fresh press. Blur/hidden tab/stop resets physical state too, cancels sessions, clears relative/wheel accumulators; lock loss cancels captured gameplay scope and blocks until fresh explicit activation. UI drag pointercancel/lostpointercapture cancels its own session. Reset idempotent; no old event replay. No global Game pause or autonomous machine stop; external runner decides pause policy. Already admitted Game commands not automatically withdrawn.

Основания: Blind input-flow; TS-IN11; ARCH-TIME14/15; ARCH-PCE14.

### 6.29.16. Match intent mapping (ARCH-INPUT16)

Alternatives: Core action name equals Game command; UI directly changes control binding.

**Принято:** Match input bridge receives neutral local actions and current scoped read/admission context. Map character motion/aim/jump, tool interaction, build placement and approved machine channel intents to existing semantic command types; Game determines actual control permission, cooldown/energy/physics and binding revision. Camera-only look/free movement, hotbar/UI navigation and draft transforms stay external; only rule-relevant direction/placement intent supplied. No renderer raycast as authorization, no direct motor call. Machine mapping uses participant's current authorized interface/channel assignment, not assumed throttle/steering. Never rebind stale action to new actor/seat/context automatically.

Основания: ARCH-PCE05/08/13/14; ARCH-CHAR05/21; ARCH-BUILD07/09; UX-IC13/16.

### 6.29.17. Sampling and tick admission (ARCH-INPUT17)

Alternatives: Poll keyboard per physics substep; replay click on every catch-up step; lose short tap on zero ticks.

**Принято:** Core collects independently of frame rate. Match owns bounded pending local semantic occurrences and last desired continuous values per current context, not a second Game queue. Before each eligible fixed step, flush ordered discrete occurrences and changed continuous values via public submitCommand; accepted occurrence leaves local pending immediately (Game owns it even if no step follows), expected rejection explicit no blind retry. Continuous changes coalesce only within consecutive same-channel segments where no intervening order-sensitive action and semantic equivalence proven; baseline preserve transitions in order. If zero steps, keep unsubmitted eligible edges/deltas within bounds. On catch-up do not resubmit accepted discrete commands; held unchanged sampled by Game each tick, no OS repeat/substep duplication. Delta consume once into local camera and rule-relevant aim intent from same chosen sample, never multiply by catch-up count. Exact bridge API/runner order 6.33.

Основания: ARCH-TIME10/11/16; ARCH-PCE11–14; TS-IN12.

### 6.29.18. Neutralization and backpressure (ARCH-INPUT18)

Alternatives: Drop old accepted Game actions; assume reserved release always succeeds; silently retry fire.

**Принято:** On cancel/context exit, clear unsubmitted stale work and generate neutral semantic continuous update only for old still-valid binding/context with previously admitted active state. Preserve FIFO relative to admitted work, use existing reserved neutralization admission class (not priority leapfrog). Track desired vs admitted value vs committed result; rejected neutralization remains explicit pending recovery while valid, bounded retry at safe consumer boundary, never send under refreshed context for unrelated actor. If reserve exhausted or no valid capability, surface failure, block further conflicting local activation, external coordination stage 7 decides recovery; do not claim remote delivery or force Game pause. Domain revocation independently neutralizes invalid binding. Local edge/delta queue bounded by count/bytes/work/magnitude; on overflow explicit reject/drop unsubmitted new work and cancellation policy, no silent loss of accepted actions. No guaranteed exactly-once transport.

Основания: ARCH-PCE05/12–15; ARCH-SYS07; TS-IN11/12; ARCH-PROJ13.

### 6.29.19. Settings and remapping (ARCH-INPUT19)

Alternatives: Persist raw device events or game controller config as key settings; hard-coded labels.

**Принято:** App-owned versioned binding preferences, allowed context/action/binding schema and defaults; Core generic resolver validates supplied records. Remapping modal uses isolated context/layer, captures one supported fresh control/chord, Escape cancels subject to browser lock semantics, disallows reserved/unavailable bindings where known. Detect conflicts among simultaneously eligible actions incl explicit global actions, allow user-confirmed replacement or compatible fan-out only. Atomic apply of validated bindings, cancel old sessions and require fresh press, rollback invalid draft. Labels from current mapping and optional layout hints, no guaranteed Keyboard.getLayoutMap. Storage 6.32; no Game state change, no final key map or hotbar count.

Основания: UX-IC12/13; TS-IN03/13/16; TS-SS04.

### 6.29.20. Camera contexts (ARCH-INPUT20)

Alternatives: Camera transform grants reach; free build camera moves player; input directly uses Three controls.

**Принято:** Preserve first-person, third-person, free build and contextual machine camera candidates. Input produces local look/move/zoom/switch actions; Presentation implements camera state, collision handling and comfort settings in 6.30. Game receives independent aim/spatial data only where semantic rule needs it; validate normalized direction/frame and current target/capability. Free build camera motion not character movement; camera transitions cancel obsolete action session where needed, no expanded scope. No independent PointerLockControls/OrbitControls listeners bypassing Input. Exact sensitivity, FOV, distances and camera math open.

Основания: UX-IC05–11/15/16; TS-IN07/15/16; ARCH-CHAR05; ARCH-PROJ17.

### 6.29.21. Public APIs and ownership boundaries (ARCH-INPUT21)

Alternatives: Expose mutable maps and raw event callback to Match Game adapter; universal global Input bus.

**Принято:** Preserve familiar factory APIs start/stop/dispose, subscribe(raw), getState, createContext/setActiveContext, openLayer, subscribeAction, registerTarget and getFocusableElements where needed. Add owned aggregate action-state read and bounded delta/occurrence consumption only for explicitly owned consumer; no competing consumers drain same action queue. Context and layer handles scoped to Input instance, idempotent cleanup; no public mutable registry, no platform lock ref leaks into Game. Explicit action subscriptions distinguish unlayered and exact layer scope as Blind. Exact signatures and naming 6.41; Core generic type leaves, no Game DTO imports.

Основания: Blind input.ts/type.ts; ARCH-CORE05/19; ARCH-CO08.

### 6.29.22. File boundaries and dependency graph (ARCH-INPUT22)

Alternatives: Duplicate input owner in platform/tool and core/input; Match imports device sources.

**Принято:** Preserve Blind input/type.ts, input.ts, events, sources, contexts, layers, sessions, targets, focus, navigation and dom; add actions state/aggregation/deltas, locked mouse source and explicit cancellation helpers as necessary. Platform input Tool owns capability/lock browser operations only; Input owns device listeners and sessions. Core input receives narrow platform port via composition; Platform never imports Input. Match/input bridge location candidate, detailed Match tree 6.33; no Match/App/Presentation reverse import. Type-only edges count, avoid aggregate type↔navigation cycle via leaf direction type or local definition. Actual complete file graph 6.41.

Основания: Blind actual tree; ARCH-MD09/10/18; ARCH-CORE14.

### 6.29.23. Verification and handoff (ARCH-INPUT23)

Alternatives: Treat Blind implementation as verified RP behavior; promise all OS shortcuts/physical mouse sensitivity.

**Принято:** Test real browser and injected sources: multi-button chord, repeat, multiple bindings, short taps, zero/multiple ticks, modal/focus/IME, stale receiver and reentrant cancellation, lock Promise/void/rejection/escape/late completion, wheel modes, neutralization backpressure, stale context, remap conflicts, app/session cleanup and no Game browser import. Actual browser support, input latency, sensitivity, exact queue bounds and final binding/camera values open; stages 8/9/11/13 and 6.30/32/33/36/37/39/41. No runtime tests, source/config/install or Blind changes.

Основания: TS-IN; TS-TP16; ARCH-PR17/18.

## 4. Projected file organization

```text
apps/client/src/core/
├── input/
│   ├── type.ts
│   ├── input.ts
│   ├── index.ts
│   ├── sources/
│   │   ├── keyboard/keyboard.ts
│   │   ├── pointer/pointer.ts
│   │   ├── mouse/lockedMouse.ts
│   │   └── wheel/wheel.ts
│   ├── events/
│   │   ├── eventBus.ts
│   │   └── actionBus.ts
│   ├── contexts/
│   │   ├── contexts.ts
│   │   ├── bindings.ts
│   │   └── sessions.ts
│   ├── actions/
│   │   ├── actionState.ts
│   │   ├── aggregateBindings.ts
│   │   └── actionDeltas.ts
│   ├── layers/layers.ts
│   ├── targets/targets.ts
│   ├── dom/availability.ts
│   ├── focus/
│   │   ├── attributes.ts
│   │   ├── controller.ts
│   │   ├── elements.ts
│   │   ├── navigation.ts
│   │   └── pointer.ts
│   ├── navigation/
│   │   ├── type.ts
│   │   └── navigation.ts
│   └── lifecycle/resetInput.ts
└── platform/tool/input/
    ├── type.ts
    ├── tool.ts
    ├── adapters/browser.adapter.ts
    ├── helpers/pointerLock.helper.ts
    └── index.ts
```

31 candidate TS paths (26 Input, 5 platform Tool). No empty placeholders. Existing Blind paths retained where justified; new lockedMouse and action aggregation, lifecycle reset, platform lock helper and navigation type leaf. No new package. Platform input owns capability/lock, core input owns physical listeners and routing; UI pointer capture belongs relevant Input session/target adapter. Consumer bindings and semantic bridge outside core; candidate apps/client/src/match/input/ refined 6.33, App settings/remap 6.35/36, Presentation camera 6.30. Do not add a competing Game input module.

```mermaid
flowchart TD
 I[Input factory] --> S[Sources]
 I --> C[Contexts coordinator]
 I --> E[Local event bus]
 I --> X[Reset lifecycle]
 C --> B[Bindings]
 C --> L[Layers]
 C --> F[Focus]
 C --> N[Sessions]
 C --> A[Action aggregation]
 C --> T[Targets]
 N --> B
 N --> T
 N --> A
 N --> E
 L --> E
 T --> D[DOM availability]
 F --> D
 F --> V[Navigation]
 S --> P[Platform input port]
 X --> H[Leaf contracts]
 E --> H
 B --> H
 A --> H
 D --> H
 V --> H
 P --> H
```

Abstract groups and dependency direction, not blanket runtime permission. Context coordinator injects callbacks to cancel sessions on layer/target changes, no reverse imports. Source switching coordinated by factory; source does not import Contexts. Generic Input type.ts may import navigation/type.ts leaf, not navigation runtime. Platform Tool never imports Input, Core receives port; Match only public capabilities. Actual file/type audit 6.41.

## 5. Action and session model

Illustrative contracts, not final TS:
```ts
type tActionKind = 'held' | 'axis' | 'discrete' | 'delta' | 'interaction';
type tInputPhase = 'press' | 'move' | 'release' | 'cancel' | 'wheel';
// Physical mouse session key includes pointer/device identity AND button.
```
Physical state tracks actual known pressed controls; action state tracks contributions from active sessions. W and ArrowUp can bind same held forward: W down→1, Up down→1, W up→1, Up up→0. Axis sum/clamp explicit candidate, opposite contributions cancel. Distinct press sessions can trigger distinct discrete occurrence; duplicate bindings do not multiply one occurrence. Cancel never triggers release activation. Relative look does not require active press session. Wheel deltaMode explicit and context normalization, fractional remainder retained until consumed/reset. No dt multiplier for already accumulated mouse delta.

Press resolves exact scope, action(s), started subscriber/target identity. Move/release/cancel routed only to participants that started, no retarget. Cancel exactly once on invalidation, remove active state before terminal dispatch. Scope-changing callbacks may interrupt further delivery, isolate listener exceptions and cleanup. UI nearest eligible target, focus requirement, explicit parent fan-out/releaseOutside and root/portal ownership. Native button/Reka handles its own click/keyboard/trap; custom Input only where explicit, no duplicate action. One active context/layer, highest priority/latest tie. Context switches cancel action contributions, retain pressed controls until release, fresh press to reactivate. Blur/hidden resets physical facts and pending unsubmitted state, lock loss cancels captured scope.

## 6. Candidate consumer contexts

| Physical candidate (UX 4.5) | Character | Vehicle | Building |
| --- | --- | --- | --- |
| W/A/S/D | Semantic movement | Configured channels | Local camera motion |
| Mouse delta | Look/aim | Camera or assigned aim | Local camera orientation |
| Space | Jump intent | Assigned action | Camera up |
| LMB | Tool action | Assigned primary | Placement request |
| RMB | Additional tool | Assigned secondary | Cancel placement |
| R / F | Context-dependent | Context-dependent | Draft rotation / camera |
| Tab / Q / Esc | Explicit allowed UI/context actions | Same policy | Same policy |

Candidates only, no final key map or hardwired machine controls. UI/modal/remap overrides underlying gameplay; browser reserved actions and native text/IME first. Global app actions only explicitly enabled in active scope. No simultaneous inactive context actions. Reka/native focus owns supported behavior, optional custom spatial navigation preserves direction ownership and accessibility. Free build camera does not move character or confer access. Actual aim and placement semantics validated by Game; camera collision/presentation 6.30.

## 7. Pointer Lock and lifecycle

One platform capability owner tracks requested target and actual document.pointerLockElement. Request on fresh suitable gesture, activation click consumed. Confirm via pointerlockchange/error and actual state, not fulfilled Promise alone; support void/Promise contract as verified. Raw unadjusted movement optional with explicit ordinary fallback where allowed, no infinite retries. Browser Escape respected, fresh activation required; stale completion guarded and owned lock released if still owned. Lock loss resets captured action scope, pending local work and relative delta. UI drag pointer capture distinct, cancel on pointercancel/lostpointercapture. No mandatory fullscreen, no hidden native SDK.

Create Input explicitly, start once, stop cancels active work and removes listeners, dispose unregisters owned subscriptions/context/targets. Session consumers unregister after neutralization while capability valid. No import side effect; stale async result cannot reactivate disposed owner. Actual browser support and event ordering tests required.

## 8. Fixed-step bridge and backpressure

```mermaid
flowchart LR
 A[Generic local actions] --> B[Match semantic mapper]
 B --> C[Bounded unsubmitted work]
 C --> D[Current capability / submitCommand]
 D -->|accepted| E[Game pending FIFO]
 E --> F[Game step]
 D -->|rejected| G[Explicit result / recovery policy]
```

Core collects at device event rate independently of FPS. Match consumes only owned action occurrences/deltas and retains unsubmitted semantic work until eligible boundary. Submit before eligible tick; no exact timestamp-to-tick inference. Accepted command transfers ownership to Game immediately, no replay on catch-up; even if zero successful ticks after admission, Game queue retains it. Unsubmitted short discrete edge survives zero-step callback unless explicit cancellation/overflow. Once submitted discrete attempt not automatically retried. Continuous transitions kept ordered by baseline, optional safe coalescing only proven within same channel/no intervening causal action. Game samples final held state of batch and repeats behavior per rules, not one-shot per substep. Meaningful tap uses discrete command, not expectation of held effect from press+release before same sample. Relative delta consumed once into local camera and mapped aim where required; no duplication across ticks. Example press jump/release between frames, zero ticks then three steps: one admission, at most one discrete attempt, no fake three jumps.

On focus/lock/context change: cancel unsubmitted stale work, send neutral for old valid binding/context if active admission occurred; track desired/admitted/committed separately. Reserved neutralization capacity is bounded, same FIFO. Rejection explicit, bounded safe retry only neutralization while original capability valid, block conflicting new activation and expose recovery status if cannot submit. No silent auto-rebind or generic retry of fire/place. Game semantic revocation independently neutralizes revoked binding; no delivery guarantees, stage 7 handles external coordination. No implicit whole-world pause or stop autonomous mechanisms. Queue/aggregate bounds measured, no silent truncation of accepted work.

## 9. Remapping and public API

App owns versioned preferences/defaults, isolated remapping layer, conflicts and user-confirmed replacement, labels from current bindings and optional layout hint. Candidate exact modifier chord policy, reserved shortcuts cannot be guaranteed. Validate atomic binding replacement then cancel old sessions, require fresh press; no change to machine semantic channel assignment. Storage 6.32; final bindings and sensitivity ranges production review.

Preserve familiar createInput/start/stop/subscribe/getState/createContext/setActiveContext/openLayer/subscribeAction/registerTarget/getFocusableElements, add dispose and owned aggregate action/delta consumption as required. Exact type signatures 6.41. Raw event subscribers not gameplay path, no mutable maps or DOM references passed to Game. Explicit layer subscription scope, no new subscriber receives terminal phase without start. App-level tool ownership, scoped consumer cleanup.

## 10. Verification gates

| Planned check | Expected result |
| --- | --- |
| Import and repeated start/stop/dispose | No implicit or leaked listeners |
| Keyboard repeat, code/layout, IME/text focus | No unintended gameplay, native behavior preserved |
| Mouse LMB/RMB chord and missing release | Independent per-button sessions, no duplicate compatibility event |
| W + ArrowUp / opposing axis keys | Correct aggregate and neutralization |
| Press/release, target remove, reentrant layer change | Exact terminal cancellation, no retarget |
| Listener exception and unsubscribe | Cleanup continues, no stale participation |
| Modal/portal/native button/Tab/arrow | One activation and accessible focus |
| Lock Promise/void/denied/escape/late result | Actual state, fresh gesture, no activation shot |
| UI pointer capture / wheel modes | Separate drag/lock and normalized delta |
| Zero ticks then catch-up / substeps | Single discrete attempt, no delta duplication |
| Context/blur/hidden/binding changes | Neutralize old intent, no stale replay |
| Full queue/reserve exhausted/stale binding | Explicit rejection/recovery, no silent loss or rebind |
| Remap conflict/invalid draft | Preserve valid configuration |
| Scope-limited preview and camera | No inferred permission from pose/visual ray |
| Static dependency / real browsers | Core generic, Game headless; actual compatibility evidence |

Planned only. Real input latency, limits, lock/browser event compatibility, native focus and exact semantic mapper not verified. 6.30/32/33/35–39/41 and 7 refine boundaries; stages 8/9/11/13 actual runtime gates. No new dependencies or source implementation.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-INPUTR01 | Raw DOM/device input enters Game | Critical | 6.41/12 |
| ARCH-INPUTR02 | Duplicate listeners on lifecycle or compatibility events | Critical | 11 |
| ARCH-INPUTR03 | Keyboard repeat triggers duplicate discrete action | Critical | 11 |
| ARCH-INPUTR04 | Mouse chord shares incorrect pointer session | Critical | 11 |
| ARCH-INPUTR05 | Release one binding neutralizes other held contribution | Critical | 11 |
| ARCH-INPUTR06 | Context/layer transition transfers held intent to new meaning | Critical | 11 |
| ARCH-INPUTR07 | Native UI and gameplay both handle same gesture | Critical | 6.36/11 |
| ARCH-INPUTR08 | Text/IME/system shortcut blocked or causes gameplay | Critical | 11 |
| ARCH-INPUTR09 | Target retargeted or receives terminal without start | Critical | 11 |
| ARCH-INPUTR10 | Reentrant dispatch/listener exception loses cancellation | Critical | 11 |
| ARCH-INPUTR11 | Pointer lock promise mistaken for actual capture | Critical | 8/11 |
| ARCH-INPUTR12 | Capture gesture fires or places component | Critical | 11 |
| ARCH-INPUTR13 | Late lock result reactivates disposed scope | Critical | 11 |
| ARCH-INPUTR14 | Blur/visibility/lock loss leaves active intent | Critical | 11 |
| ARCH-INPUTR15 | Short discrete tap lost or catch-up duplicates it | Critical | 11 |
| ARCH-INPUTR16 | Delta applied twice or multiplied by dt | Critical | 11 |
| ARCH-INPUTR17 | Neutralization rejected without explicit recovery | Critical | 7/11 |
| ARCH-INPUTR18 | Stale context/binding command silently rebound | Critical | 11 |
| ARCH-INPUTR19 | Local queue overflow discards admitted work | Critical | 11 |
| ARCH-INPUTR20 | Visual camera/selection grants gameplay authority | Critical | 11 |
| ARCH-INPUTR21 | Input/Core imports Game or cyclic platform dependency | Critical | 6.41/12 |
| ARCH-INPUTR22 | Remapping labels/conflicts and layout compatibility incomplete | High | 11 |
| ARCH-INPUTR23 | Native accessibility/custom focus policy conflict | High | 6.36/11 |
| ARCH-INPUTR24 | Browser relative movement/wheel units vary | High | 8/13 |
| ARCH-INPUTR25 | Input action allocation/latency exceeds workload target | High | 13 |
| ARCH-INPUTR26 | Blind structure mistaken for tested RP implementation | High | 9/11 |

26 records, 21 critical and 5 high, all open; overlaps prior design risks possible.

## 12. Result

23 decisions ARCH-INPUT01–23. Preserve Blind module and interaction model with explicit application factory, per-button sessions, aggregated held/axis and delta contracts, platform Pointer Lock, native UI ownership, ordered semantic bridge and explicit neutralization recovery. Exact binding map, queue bounds, camera parameters, browser behavior, latency and local execution sufficiency open. No source/config/install/tests or Blind changes. Next 6.30 Renderer & Presentation.
