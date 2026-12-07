# Input flow and semantic intent

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Core Input for normalized physical actions; App for bindings/context UI; Presentation camera; Match semantic intent (ARCH-INPUT01–23).

Source → Event/State → Context/Layer/Session → Action/Target. Explicit create/start/stop/dispose, one app input instance, no import-time listener. Snapshot registered scope and selected participants on press; exactly one release or cancel per started participant, no terminal to nonstarter. One active named context explicitly selected; highest finite layer priority, latest tie; no simultaneous gameplay layers. Bound typed descriptors, physical state and subscriptions; cancel before closing scope, stale generations and reentrant callbacks guarded.

Keyboard uses code for physical binding, key for text/labels, no silent fallback. Ignore repeat as fresh discrete, release tracked key regardless current focus. Per-button pointer sessions (not pointerId alone), independent contributions, mouse wheel deltaMode explicit and bounded remainder, locked relative look independent. Held boolean/axis aggregates active bindings (W+Up then release W still held), opposing axes cancel and clamp, discrete one fresh press, delta consume once. Text/IME/native controls and Reka own semantic activation; no duplicate native click/custom activation. Nearest eligible registered target within current root, availability/focus/disabled/inert/hidden, explicit parent opt-in and releaseOutside policy.

Pointer Lock actual document.pointerLockElement and change/error, not Promise resolution; idle/requesting/locked/unavailable-failed, support Promise/void and stale completion, trusted activation, Escape/browser loss normal. Focus/context/layer/binding change cancels routed sessions, clears old unsubmitted edges/deltas, neutralizes contributions; suppress held reactivation until release/fresh press; blur/hidden/stop also clear physical state. Remap isolated context, explicit conflicts/reserved keys and supported controls. Camera-only look/zoom/move local presentation; semantic aim/target independently validated.

Match captures originating scoped read context and causal aim (look→click→look must preserve click's aim). Bounded local occurrences not Game FIFO, flush before eligible tick; zero ticks don't lose edge, multiple don't repeat. Changed complete held values and neutral owner-specific, desired/admitted/committed separate. Cancel only unsubmitted stale work; attempt actual approved neutral intent for old valid binding, reserved FIFO no leapfrog; accepted work not silently withdrawn. Stage7 shared leases/fences in Match, not physical input; actual neutral/revocation proof or stop without hidden step. No transport in Solo. On stale replacement no blind context refresh or held replay. User settings versioned, no device events in Game.

Verify actual key/mouse repeat/chords, independent multi-bind, short taps, IME/native focus/activation, lock failure/Escape/late completion, wheel modes, modal cancel, release reserve and actual no-hidden-step safety.

## Source trace

- [6.29 ARCH-INPUT01–23](../../../../stages/06-architecture/29-input-and-action-architecture.md)
- [7.27 semantic bridge and causal context](../../../../stages/07-networking/27-command-routing-and-admission.md)
- [7.29 input safety](../../../../stages/07-networking/29-command-results-and-input-recovery.md)
- [7.52 canonical explicit network refinements](../../../../stages/07-networking/52-networking-architecture-review.md)
- [Game owner](../../../../game/sections/participants-and-commands.md)
- [Match lifecycle](match-flow.md)
- [Focus and accessible controls](../../interface/sections/accessibility.md)
