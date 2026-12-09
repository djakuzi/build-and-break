# DC08.3 — Physical input identity, action aggregation and per-start sessions

**Status:** documentary candidate, runtime NOT_RUN. Baseline f410dec8f6fcdf98e6e6f3ad894dcbf321706f1d, predecessor bcc0ec9db5ac3aa92c16b7a7e2d9a60d4534d681, sole write this document. DC-A10; ARCH-INPUT04/05/09/10/11/15; risks ARCH-INPUTR03/05/06/07/08. [Entry](dc08-implementation-plan.md), [Game neutral boundary](dc08-game-neutral-revocation-contract.md), [6.29](../../../stages/06-architecture/29-input-and-action-architecture.md), [Input owner](../../../apps/client/architecture/sections/input-flow.md), [Core owner](../../../apps/client/architecture/sections/core-flow.md). No actual Core Input runtime exists at baseline; no source lease yet.

## 1. Neutral identities and bounded configuration candidate

Physical identity is tagged keyboard code or mouse device/pointer identity plus button. Keyboard code is case-sensitive, bounded ASCII identifier (1–64 chars, letter first, subsequent letters/digits); empty, Unidentified, invalid or unsupported by registered bindings never maps through key. No hardcoded gameplay key map. Mouse route selects one normalized identity for one actual interaction; button 0..4, positive safe numeric pointer identity for pointer source, stable adapter-local mouse identity for locked source. Do not equate buttons mask with button index. Route generation distinguishes UI/captured source custody; route change invalidates old sessions rather than merging identities. Exact modifier mask Shift=1, Control=2, Alt=4, Meta=8, range0..15; no implicit chord subset. DC08.5 owns browser normalization and observed mask conversion.

Action IDs, context IDs and layer IDs are consumer-supplied case-sensitive ASCII identifiers 1..64 (first letter, remaining letters/digits/underscore/hyphen). Proposed qualification ceilings, not approved device/gameplay limits: 8 contexts, 8 layers per context, 32 descriptors per context, 64 bindings per context, 32 registered recipients total, 32 known down physical controls, 32 active sessions, 64 outstanding discrete occurrences, 64 recipient terminal obligations per instance. Binding descriptor matches one exact physical selector + modifier mask, one action ID and optional axis contribution; no implicit fan-out. For this bounded subset reject duplicate selectors even for same action and reject unsupported fan-out, rather than invent compatible rules. One physical selector may have distinct exact chords; never retarget an active session when chord changes. Validate all config before replacement, copy/freeze data; function capabilities retained privately, never serialized. Exact numeric/record validators, path lease and full register frozen in DC08.6.

## 2. State separation and lifetime

Per-instance stores only, no global mutable state, listener acquisition or DOM access at import. Proposed private normalized session core owns physical down/suppressed state, active session records, current selected scope generation and binding revision, registered action descriptors/recipients, held contributions, ordered unconsumed discrete occurrences and diagnostic fault category. DOM acquisition and lifecycle adapter separate (DC08.5). No Match/Game imports, participant IDs, device semantics beyond normalization, leases or clock. Owner supplies current selected scope and eligibility; DC08.4 defines arbitration. No implicit first-scope selection.

Use checked monotonically increasing positive safe session/registration/generation identities, never wrap or reuse. Logical cancel keeps known physical down controls suppressed until release; physical reset (blur/hidden/stop) clears known state and requires a newly observed nonrepeat press, never reconstructs prior held controls from repeat or a buttons mask. Distinguish stale callbacks by lifecycle/source generation, not timing. No timestamp or physical event counter claimed as Game authority. Release of a tracked physical identity is handled even if focus/modifiers/scope now differ; old meaning cannot transfer to a new session. Untracked release no effect. If a browser cannot distinguish actual fresh hardware event from a synthetic one, do not claim hardware honesty.

| Observed input | Core transition |
| --- | --- |
| New nonrepeat eligible press | Record physical down; resolve exact selected binding once; reserve session/recipient capacity before delivery; start only actual selected recipients. |
| Duplicate down or repeat | No new session, occurrence or contribution; unseen repeat may mark suppressed down, never starts. |
| Fresh press without binding or while blocked | Track down as suppressed (within bound); no session; cannot acquire meaning by later config/focus change. |
| Release tracked active control | Remove session/contribution before terminal dispatch; valid release trigger may enqueue one occurrence, then release only started recipients. |
| Release tracked suppressed control | Forget physical record; no terminal callback or occurrence. |
| Logical invalidation | Detach affected sessions, drop affected unconsumed occurrences, suppress known down, cancel each started recipient once; no release-trigger action. |
| Physical reset | Cancel/clear all affected sessions and occurrences, clear known down; subsequent repeat suppressed; fresh press required. |
| Invalid/stale source event | Reject/ignore without routing or mutating current session; integrity fault handled separately. |

Capacity exhaustion must not allocate an unbounded suppression set. If physical tracking or session/terminal reservation capacity is exhausted, fail closed for affected input instance: fence new activation, cancel existing obligations, clear unsubmitted occurrences, report bounded overflow and require explicit owner reset with a fresh nonrepeat press; no accepted Game FIFO action. If only a malformed untrusted event is rejected no global fault is implied. Checked counter exhaustion likewise no reuse; dispose/recreate under owner lifecycle, no auto replay. Exact mutation and fault ordering specified DC08.4.

## 3. Action semantics and independent aggregation

Candidate descriptors: heldBoolean (OR over contributing sessions, neutral false); heldAxis (each binding exact -1 or +1, integer sum then clamp [-1,1], neutral positive0); discrete (trigger press or valid release); interaction (per-start phases, no automatic held/edge). No implicit cross-action fan-out or arbitrary axis weights. Neutral local aggregate is not Game semantic neutral, no diagonal normalization in Core. Delta/wheel not implemented in DC08 unless exact later lease; cancellation adapter must never leave claimed old delta authority. No camera movement, final binding preferences, UI routing framework or semantic command allocation in this packet.

Each active session contributes at most once to its captured held action. Derive aggregate from independent active contributions; do not overwrite state by last key transition or decrement a clamped sum. On release/cancel remove only its contribution; recompute before observers. Preserve order-independent sum under integer bounds, normalize zero. Local occurrence queue stores immutable ordered records (actionId, captured scope/generation/binding revision, sessionId, trigger phase). At most one occurrence per session and selected trigger; cancellation never creates release occurrence. Successful drain consumes exactly once; no ticks means no automatic loss; repeated drain empty. Only unconsumed local occurrences can be cleared, not already returned or Game-accepted work. Queue overflow fences affected activation and cancels/discards unconsumed local work explicitly, no silent overwrite, no fake success. Scope ownership of drains and selected-context validation detailed DC08.4.

| Physical sequence for one axis | Aggregate after each operation |
| --- | --- |
| W down, ArrowUp down, W up, ArrowUp up (both +1) | 1,1,1,0 |
| W down, S down, W up, S up (+1,-1) | 1,0,-1,0 |
| W down, ArrowUp down, S down, W up, ArrowUp up, S up | 1,1,1,0,-1,0 |
| W down, repeat W, duplicate W, cancel, repeat W, W up, fresh W down | 1,1,1,0,0,0,1 |

Literal reference vectors independent of implementation. Boolean multi-bind likewise true until last contribution gone. Axis exact integer arithmetic, no tolerance or accidental negative zero. Press/release-trigger discrete counts exact; a short tap before any drain retains one occurrence, multiple drains do not repeat it.

## 4. Per-start recipient lifecycle

Capture immutable session identity, physical key, selected action and exact context/layer/generation/binding revision at eligible press. Snapshot deterministic registration order of matching recipient identities; registrations added during dispatch never join. Mark recipient started immediately before invoking press, including callback that throws (terminal obligation already exists). Contributions/occurrence state established only after capacity checks and before notifying observers; if reentrant invalidation cancels session, no subsequent stale delivery or unconsumed occurrence survives. Do not emit terminal to a nonstarter. Every started registration receives exactly one release or cancel even if subsequently unregistered; retain its terminal capability until discharged, remove registration from future dispatch immediately. Unsubscribe cancels that registration's own started obligations before releasing it; remaining recipients continue only if scope/session still valid. No global bus or callback identity dedup across distinct registrations.

Terminal transition detaches session/contribution and freezes terminal recipient list before callbacks; mark each obligation discharged before invoking. Reentrant release/cancel cannot repeat terminal, newly registered recipient cannot receive old terminal. Isolate recipient errors and continue discharging obligations, with bounded diagnostic counts (no raw event/callback contents). Captured terminal list remains owed even if callback changes scope; stale press/move remainder stops. Scope-generation transition, terminal serialization and exception/fault tests specified DC08.4. No automatic release on missing identity; only actual tracked release or explicit cancel.

## 5. Oracle allocation

| Family | Independent expected evidence |
| --- | --- |
| I1 | Exact physical tag/code/button/modifier identity; empty/unknown/invalid key and no key fallback; distinct pointer/button combinations. |
| I2 | Fresh, duplicate, repeat, unmatched release, suppressed press; exact physical/session counts and immutable snapshot. |
| I3 | Multi-bind boolean, signed axes, saturation and cancellation; literal four sequences above, independent reference contribution list. |
| I4 | Press-trigger/release-trigger short tap, repeat no duplication, cancel no release occurrence, drain exactly once and stable order. |
| I5 | Exact start/move/terminal recipients, registration ordering, nonstarter exclusion, unsubscribe terminal and new-registration exclusion. |
| I6 | Logical cancel vs physical reset, release after focus/chord change, fresh press only, no cached activation. |
| I7 | Invalid config, duplicate selectors, bounded storage/occurrence/obligation capacity, counter exhaustion, explicit fault/reset behavior. |
| I8 | Instance independence, no import side effects, owned immutable outputs, no semantic/transport dependency. |

These eight families are requirements, not executed tests or final case denominator. Independent oracle compares literal action values, ordered event records and counts, identity/revision preservation, no alias to source config, and bounded state counts; use no subject-derived expected sum or terminal trace. [Client risk register](../../../stages/08-roadmap/06-architecture-risk-backlog-client-and-integration.md), [module boundaries](../../architecture/sections/module-boundaries.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md). Candidate bounds may be refined before lease with explicit impact; not product limits. No implementation, tests, public API, dependency, app wiring or main change. Next DC08.4 context/layer/remap/focus and reentrant cancellation.
