# Rivet Paradox — Architecture Risk Backlog: Client & Integration

## 8.6 — Client & Integration (6.28–6.42)

**Date:** 2026-12-07  
**Pinned source revision:** djakuzi/build-and-break fdf5f4ccc9a990eee0d74e7a82dfaeb1e85e975f.  
**Status:** planning inventory in progress; actual qualification pending.  
**Sources:** [Roadmap](00-roadmap-plan.md), [Scope](01-scope-and-acceptance-baseline.md), [Delivery](02-delivery-strategy-and-milestone-model.md), [Risk model](03-risk-prioritization-and-evidence-model.md), [Design and technology](04-design-and-technology-risk-backlog.md), [Core and Game](05-architecture-risk-backlog-core-and-game.md), [Architecture review](../06-architecture/42-architecture-review.md), [Networking review](../07-networking/52-networking-architecture-review.md).

Preserve exact source row, ID, severity, source gate, related fields where present and source line. Source-qualified key includes repo and path; source revision provenance. Candidate individual /A01 per Critical definition describes action and observable result, with shared family owner/step/gate/tier. All mapping PARTIAL pending exact fixture, oracle revision, applicable tier(s), numeric bounds, actual WP, environment and authorization. All risks OPEN; actual assertions NOT_RUN or BLOCKED, no empirical PASS. Noncritical family routes retained, individual closure needed where appropriate. No source edit, native test, dependency install or provider activation. Stage7 later accepted explicit refinements govern actual shared network safety, no network-aware Game. Failure holds dependent work, retains evidence, corrective package or reviewed alternative; no mandatory scope downgrade.

## 1. Client Core, Input, Presentation, Media, Storage, Match and App (6.28–6.34)

### [6.28 28-client-core-and-platform.md](../06-architecture/28-client-core-and-platform.md)

Owner / planning step / gate / candidate evidence tiers: Core / Foundation · 8.10/17 · G6/G8 · A/I/E/F. Shared fixture and closure route: Actual Core boundaries, browser capabilities and owner lifecycle; negative imports, late completion and permission failures. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-CORER01 | 371 | Core absorbs game-specific rules or reverse App dependency | Critical | 6.41/12 | Seed reverse Core→App import and game-specific rule in Core; actual graph rejects import, semantic owner audit finds duplicate rule. |
| ARCH-CORER02 | 372 | Runtime imports Tool or circular Tool dependencies | Critical | 6.41/12 | Seed runtime→Tool and mutually importing Tools; resolver rejects both forbidden edge and cycle. |
| ARCH-CORER03 | 373 | Import-time IO or resource initialization | Critical | 9/11 | Import Core entry in isolated environment with instrumented IO/native factories; no resource acquisition or listener before explicit init. |
| ARCH-CORER04 | 374 | Shared global instance leaks state across owners | Critical | 11 | Start two app owners and mutate/dispose one; independent mutable stores and other owner remain usable. |
| ARCH-CORER05 | 375 | Late async result mutates disposed or replaced owner | Critical | 11 | Defer async result then replace/dispose owner; late completion cannot publish and actual acquired resource accounted. |
| ARCH-CORER06 | 376 | Browser API presence mistaken for actual readiness | Critical | 8/11 | Expose browser API that rejects acquisition; capability presence distinct from actual readiness, UI reports failure. |
| ARCH-CORER07 | 377 | Permission denial or storage failure reported as success | Critical | 11 | Deny browser permission and fail storage commit; no success status or fabricated saved state. |
| ARCH-CORER08 | 378 | Browser clock enters logical Game time | Critical | 6.33/11 | Run same explicit ticks under different browser clocks; Game facts unchanged, clock only external runner. |
| ARCH-CORER09 | 379 | Uncancelled callback/listener after session or app disposal | Critical | 11 | Dispose session then app with pending listeners/callbacks; stale callback cannot mutate, owned registrations removed. |
| ARCH-CORER10 | 380 | UI visibility or renderer capability affects game rules | Critical | 11 | Change visibility/quality capability with fixed logical inputs; no rule change; shared lifecycle stop handled externally. |
| ARCH-CORER11 | 381 | Storage generic cast bypasses semantic validation | Critical | 6.32/11 | Decode structurally plausible but semantically illegal Blueprint; no generic cast grants validity, Game rejects. |
| ARCH-CORER12 | 382 | Input adapter duplicates source events or pointer lock ownership | Critical | 6.29/11 | Exercise overlapping device listeners and lock requests; one source event and one capture owner, no duplicate semantic activation. |
| ARCH-CORER13 | 383 | Audio context duplicated or resource lifetime unclear | High | 6.31/11 | Family route; individual refinement pending |
| ARCH-CORER14 | 384 | CSS viewport/DPR confused with render buffer | High | 6.30/11 | Family route; individual refinement pending |
| ARCH-CORER15 | 385 | Native platform scope copied without need | High | 6.42 | Family route; individual refinement pending |
| ARCH-CORER16 | 386 | Generic utilities, HTTP or framework wrappers overengineered | High | 6.41/12 | Family route; individual refinement pending |
| ARCH-CORER17 | 387 | Capability/status contract loses actionable error meaning | High | 6.37/11 | Family route; individual refinement pending |
| ARCH-CORER18 | 388 | Browser compatibility and lifecycle untested | High | 8/13 | Family route; individual refinement pending |
| ARCH-CORER19 | 389 | Core projection/cache or scheduling overhead exceeds budget | High | 13 | Family route; individual refinement pending |
| ARCH-CORER20 | 390 | Blind structure mistaken for validated Rivet implementation | High | 9/11 | Family route; individual refinement pending |

### [6.29 29-input-and-action-architecture.md](../06-architecture/29-input-and-action-architecture.md)

Owner / planning step / gate / candidate evidence tiers: Core Input / Match · 8.13/17/20 · G3/G4/G8 · A/I/F/E. Shared fixture and closure route: Real browser input and controlled tick/authority fixtures; exact semantic counts, context ownership and safety proof. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-INPUTR01 | 401 | Raw DOM/device input enters Game | Critical | 6.41/12 | Seed DOM/device types in Game API and compare equivalent semantic intents; import rejected and source-neutral behavior. |
| ARCH-INPUTR02 | 402 | Duplicate listeners on lifecycle or compatibility events | Critical | 11 | Mount/dispose/remount input with overlapping compatibility events; exactly one listener path per accepted gesture. |
| ARCH-INPUTR03 | 403 | Keyboard repeat triggers duplicate discrete action | Critical | 11 | Hold key generating repeat events; discrete action offered once per valid press. |
| ARCH-INPUTR04 | 404 | Mouse chord shares incorrect pointer session | Critical | 11 | Use overlapping mouse buttons and release one; separate appropriate pointer session and terminal events. |
| ARCH-INPUTR05 | 405 | Release one binding neutralizes other held contribution | Critical | 11 | Hold two bindings for same action then release one; remaining contribution retained per aggregation policy. |
| ARCH-INPUTR06 | 406 | Context/layer transition transfers held intent to new meaning | Critical | 11 | Change context while key held; new meaning not activated until valid fresh input. |
| ARCH-INPUTR07 | 407 | Native UI and gameplay both handle same gesture | Critical | 6.36/11 | Click native modal control over gameplay viewport; exactly one UI action, no Game command. |
| ARCH-INPUTR08 | 408 | Text/IME/system shortcut blocked or causes gameplay | Critical | 11 | Enter text with IME and system shortcut; allowed native behavior, no gameplay effect. |
| ARCH-INPUTR09 | 409 | Target retargeted or receives terminal without start | Critical | 11 | Start gesture on target A then change selection to B; no retarget or terminal for target without matching start. |
| ARCH-INPUTR10 | 410 | Reentrant dispatch/listener exception loses cancellation | Critical | 11 | Throw/reenter during dispatch then cancel; required cleanup and fence still occur, no duplicate effect. |
| ARCH-INPUTR11 | 411 | Pointer lock promise mistaken for actual capture | Critical | 8/11 | Resolve lock request without actual pointerlockchange; capture not active until observed ownership. |
| ARCH-INPUTR12 | 412 | Capture gesture fires or places component | Critical | 11 | Use first capture click over build target; lock gesture does not place/fire. |
| ARCH-INPUTR13 | 413 | Late lock result reactivates disposed scope | Critical | 11 | Resolve old lock request after scope disposal; no current reactivation, actual ownership cleaned. |
| ARCH-INPUTR14 | 414 | Blur/visibility/lock loss leaves active intent | Critical | 11 | Hold control then blur/hide/lose lock; local fence and fresh press, authority safe proof or stop/end, no hidden tick. |
| ARCH-INPUTR15 | 415 | Short discrete tap lost or catch-up duplicates it | Critical | 11 | Short tap between pumps then multiple due ticks; one eligible intent, no loss/repeat. |
| ARCH-INPUTR16 | 416 | Delta applied twice or multiplied by dt | Critical | 11 | Feed known pointer delta across zero/multiple ticks; declared consumption once, no spurious dt scaling. |
| ARCH-INPUTR17 | 417 | Neutralization rejected without explicit recovery | Critical | 7/11 | Reject release during interruption with pending nonneutral FIFO; no unsafe resume, actual proof or fail closed. |
| ARCH-INPUTR18 | 418 | Stale context/binding command silently rebound | Critical | 11 | Replace context/binding after queued gesture; old reference rejected, no implicit rebound. |
| ARCH-INPUTR19 | 419 | Local queue overflow discards admitted work | Critical | 11 | Fill local queue to cap; reject excess before acceptance, accepted FIFO not silently dropped. |
| ARCH-INPUTR20 | 420 | Visual camera/selection grants gameplay authority | Critical | 11 | Select visually available but semantically invalid target; Game independently denies, camera grants no authority. |
| ARCH-INPUTR21 | 421 | Input/Core imports Game or cyclic platform dependency | Critical | 6.41/12 | Seed Input/Core→Game and cyclic platform imports; actual boundary checker rejects. |
| ARCH-INPUTR22 | 422 | Remapping labels/conflicts and layout compatibility incomplete | High | 11 | Family route; individual refinement pending |
| ARCH-INPUTR23 | 423 | Native accessibility/custom focus policy conflict | High | 6.36/11 | Family route; individual refinement pending |
| ARCH-INPUTR24 | 424 | Browser relative movement/wheel units vary | High | 8/13 | Family route; individual refinement pending |
| ARCH-INPUTR25 | 425 | Input action allocation/latency exceeds workload target | High | 13 | Family route; individual refinement pending |
| ARCH-INPUTR26 | 426 | Blind structure mistaken for tested RP implementation | High | 9/11 | Family route; individual refinement pending |

### [6.30 30-renderer-and-presentation.md](../06-architecture/30-renderer-and-presentation.md)

Owner / planning step / gate / candidate evidence tiers: Presentation · 8.15/17/23 · G5/G6/G8 · A/I/E/B. Shared fixture and closure route: Real graphics adapter and scoped semantic read models; context loss, resource ownership, W1/W2. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-RENDERR01 | 413 | Renderer dependency enters headless Game/Engine | Critical | 6.41/12 | Seed Renderer/graphics types in Engine/Game headless closure; resolver rejects and valid headless runtime works. |
| ARCH-RENDERR02 | 414 | Full hidden state leaked to graphics | Critical | 7/11 | Render two unequal scopes; graphics read input contains only authorized fields/relations, never Full state. |
| ARCH-RENDERR03 | 415 | Visual identity mistaken for semantic ID | Critical | 11 | Recycle visual instance slot while semantic object persists; actual selected ID uses current mapping, not visual ID. |
| ARCH-RENDERR04 | 416 | Stale batch slot mapping selects wrong entity | Critical | 11 | Remove/reorder instance and pick old slot; stale reference rejected or resolves current correct mapping, no wrong entity. |
| ARCH-RENDERR05 | 417 | Wrong coordinate/pivot/axis conversion | Critical | 11 | Render asymmetric authored frame/pivot; independent known transform and actual pick match declared axis conversion. |
| ARCH-RENDERR06 | 418 | Interpolation crosses restore or scope discontinuity | Critical | 11 | Restore/revoke scope between samples; interpolation buffer invalidated, no blending across discontinuity. |
| ARCH-RENDERR07 | 419 | Interpolated pose used as gameplay truth | Critical | 11 | Alter interpolated render pose then issue legal semantic query; canonical Game uses actual authoritative pose only. |
| ARCH-RENDERR08 | 420 | Visual raycast bypasses reach/geometry validation | Critical | 11 | Visual ray hits target behind denied reach/geometry; semantic owner rejects independently. |
| ARCH-RENDERR09 | 421 | Camera exposes unavailable world or moves physical actor | Critical | 7/11 | Move free camera beyond scope; no unavailable world facts exposed and no physical actor mutation. |
| ARCH-RENDERR10 | 422 | Duplicate input or frame loops | Critical | 11 | Mount/remount viewport and input; one owned presentation loop and intended input source, no extra Game steps. |
| ARCH-RENDERR11 | 423 | Shared geometry/material/texture disposed while in use | Critical | 6.31/11 | Two leases share geometry/material/texture; dispose one, resource remains until last actual owner releases. |
| ARCH-RENDERR12 | 424 | Late asset result resurrects revoked entity | Critical | 11 | Defer asset completion then revoke entity; no resurrected visual, acquired resource released correctly. |
| ARCH-RENDERR13 | 425 | Context loss corrupts Game or old graphics refs reused | Critical | 8/11 | Lose/restore real graphics context; Game state unchanged, stale GPU refs not reused, rebuild owned representation. |
| ARCH-RENDERR14 | 426 | Animation/effect creates authoritative consequence | Critical | 11 | Trigger visual effect without semantic command; no authoritative damage/resource/outcome. |
| ARCH-RENDERR15 | 427 | Quality preset changes simulation rules | Critical | 11 | Compare quality presets under identical explicit tick inputs; same Game rules and facts, graphics budget only. |
| ARCH-RENDERR16 | 428 | Missing available fact interpreted as zero or destroyed | Critical | 11 | Revoke visible entity field; view reports unavailable rather than zero/destroyed, removes stale visual. |
| ARCH-RENDERR17 | 429 | Actual graphics API/typing compatibility unverified | Critical | 8/9 | Compile and execute pinned graphics candidate in intended environment; incompatible API/types block use, not mocked success. |
| ARCH-RENDERR18 | 430 | Bounds/LOD fail after instance update | High | 11/13 | Family route; individual refinement pending |
| ARCH-RENDERR19 | 431 | CSS size and buffer DPR mismatch | High | 11 | Family route; individual refinement pending |
| ARCH-RENDERR20 | 432 | Effects/lighting obscure necessary cues | High | 11/13 | Family route; individual refinement pending |
| ARCH-RENDERR21 | 433 | GPU/CPU budgets exceeded or metrics misleading | High | 13 | Family route; individual refinement pending |
| ARCH-RENDERR22 | 434 | Resource memory growth across sessions | High | 13 | Family route; individual refinement pending |
| ARCH-RENDERR23 | 435 | Camera comfort/degenerate frame handling incomplete | High | 11 | Family route; individual refinement pending |
| ARCH-RENDERR24 | 436 | Speculative renderer abstraction expands scope | High | 6.42 | Family route; individual refinement pending |
| ARCH-RENDERR25 | 437 | Blind design mistaken for tested implementation | High | 9/11 | Family route; individual refinement pending |

### [6.31 31-assets-resources-and-audio.md](../06-architecture/31-assets-resources-and-audio.md)

Owner / planning step / gate / candidate evidence tiers: Core Assets / Presentation Audio · 8.10/17/23 · G5/G6/G8 · A/I/E/F/B. Shared fixture and closure route: Actual asset loaders, audio activation, ownership leases, bounded staging, lifecycle and privacy. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-MEDIAR01 | 429 | Concrete assets or audio types enter Game/Core reverse dependency | Critical | 6.41/12 | Seed concrete media/audio types in Game and reverse Core→App edge; actual graph rejects. |
| ARCH-MEDIAR02 | 430 | Asset revision confused with semantic definition or stale cache key | Critical | 11 | Change asset revision with unchanged semantic definition then request stale key; correct cache identity, no rule change. |
| ARCH-MEDIAR03 | 431 | Dependency cycle or hidden external resource load | Critical | 9/11 | Load cyclic dependency or disallowed remote URL synthetic manifest; reject boundedly, no hidden fetch. |
| ARCH-MEDIAR04 | 432 | Required readiness falsely reported after missing asset | Critical | 11 | Fail required asset decode and optional asset separately; required readiness withheld, optional explicitly degraded. |
| ARCH-MEDIAR05 | 433 | Unbounded fetch/decode/staging allocation | Critical | 8/13 | Feed bounded oversize resource and excessive staged demand; enforce before/while owned allocation, unknown native peak explicit. |
| ARCH-MEDIAR06 | 434 | One cancelled waiter aborts other active demand | Critical | 11 | Two waiters request same resource; cancel one, remaining demand still completes, actual lease count correct. |
| ARCH-MEDIAR07 | 435 | Stale decode publishes into disposed/replaced owner | Critical | 11 | Dispose/replace owner before decode finishes; late result no publication, actual acquired resource released. |
| ARCH-MEDIAR08 | 436 | Active shared resource evicted or disposed twice | Critical | 11 | Attempt eviction with active leases, then release twice; active resource retained, final disposal exactly once. |
| ARCH-MEDIAR09 | 437 | Shared model/material mutation leaks across instances | Critical | 11 | Mutate one instance material/model transform; other instance/shared immutable asset unchanged. |
| ARCH-MEDIAR10 | 438 | GPU context invalid representation reused | Critical | 11 | Lose GPU context then request cached representation; invalid native representation not reused, rebuild qualified resource. |
| ARCH-MEDIAR11 | 439 | Activation lost by preceding await or duplicate AudioContext | Critical | 8/11 | Trigger real browser activation gesture; create/resume in allowed activation window, no duplicate AudioContext. |
| ARCH-MEDIAR12 | 440 | Audio blocked state falsely reported ready | Critical | 11 | Deny autoplay/resume; actual blocked status, never claim audible readiness. |
| ARCH-MEDIAR13 | 441 | Asset-key loop stops unrelated source | Critical | 11 | Play two distinct sources using same audio asset; stop one source lease, other continues. |
| ARCH-MEDIAR14 | 442 | Voice end/stop race releases incorrect lease | Critical | 11 | Race stop and ended callbacks then allocate new voice; old event cannot release replacement lease. |
| ARCH-MEDIAR15 | 443 | Hidden source or free camera leaks unavailable facts | Critical | 7/11 | Revoke hidden source while free camera moves; no hidden position/identity/event in audio input. |
| ARCH-MEDIAR16 | 444 | Audio event interpreted as authoritative result | Critical | 11 | Play sound event and separately fail semantic command; audio never creates or proves authoritative result. |
| ARCH-MEDIAR17 | 445 | Restore/mute/resume replays stale transient backlog | Critical | 11 | Mute/restore/resume with stale transient backlog; no replay, current eligible loops reconstructed only. |
| ARCH-MEDIAR18 | 446 | Voice admission/fading tail exceeds cap | Critical | 11/13 | Burst voice requests incl fading tails; actual admitted live voices within cap and denied work explicit. |
| ARCH-MEDIAR19 | 447 | Session cleanup closes shared UI context or leaks resources | Critical | 11 | Exit session while shell audio still used; session resources actually released, app-wide context survives. |
| ARCH-MEDIAR20 | 448 | Budget estimate confused with actual RAM/VRAM | High | 13 | Family route; individual refinement pending |
| ARCH-MEDIAR21 | 449 | Codec/GLB export/color-space or license incompatible | High | 9/15 | Family route; individual refinement pending |
| ARCH-MEDIAR22 | 450 | Static Pages base path/cache readiness assumed | High | 13/15 | Family route; individual refinement pending |
| ARCH-MEDIAR23 | 451 | Audio mix/attenuation/comfort insufficient | High | 11/13 | Family route; individual refinement pending |
| ARCH-MEDIAR24 | 452 | Speculative cache/decoder/DSP framework expands scope | High | 6.42 | Family route; individual refinement pending |
| ARCH-MEDIAR25 | 453 | Blind source or target budgets mistaken for tested RP | High | 9/11 | Family route; individual refinement pending |

### [6.32 32-storage-and-serialization.md](../06-architecture/32-storage-and-serialization.md)

Owner / planning step / gate / candidate evidence tiers: Core Storage / App / Game Blueprint · 8.10/13/21 · G3/G6/G8 · A/U/P/I/E/F. Shared fixture and closure route: Real browser IndexedDB and bounded synthetic codec fixtures; transactional outcome, semantic validation, version and custody. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-STORER01 | 399 | Browser persistence enters Game or Core knows Blueprint rules | Critical | 6.41/12 | Seed Game→browser storage and Core→Blueprint-rule imports; actual boundary checker rejects. |
| ARCH-STORER02 | 400 | Unchecked JSON generic cast used as validation | Critical | 9/11 | Pass valid JSON with wrong semantic shape to generic read; strict decoder rejects, no asserted cast accepted. |
| ARCH-STORER03 | 401 | Preferences stale write/status or whole store persisted | Critical | 11 | Race preference writes across generation changes; status tracks intended committed revision, not stale write or whole store dump. |
| ARCH-STORER04 | 402 | Invalid or future settings overwritten on load | Critical | 11 | Load corrupt/future preferences; explicit unavailable/incompatible, no destructive overwrite on load. |
| ARCH-STORER05 | 403 | Namespace collision or unrelated origin data cleared | Critical | 11 | Populate unrelated origin keys then reset RP preferences; only owned namespace touched. |
| ARCH-STORER06 | 404 | Library ID confused with Game entity identity | Critical | 11 | Save library record and recreate same Blueprint twice; library ID not semantic entity ID, fresh Game IDs. |
| ARCH-STORER07 | 405 | Concurrent Blueprint replacement loses data | Critical | 11 | Concurrent replacements from stale record revisions; declared conflict policy preserves data, no silent lost update. |
| ARCH-STORER08 | 406 | Request success mistaken for tx.done | Critical | 11 | Make IDB request succeed then abort transaction; success only after actual tx.done, no persistent claim. |
| ARCH-STORER09 | 407 | Unrelated await auto-closes active transaction | Critical | 11 | Exercise actual transaction across unrelated await; safe design avoids inactive transaction or explicitly fails without false commit. |
| ARCH-STORER10 | 408 | Blocked upgrade or stale connection causes destructive reset | Critical | 11 | Block upgrade with stale open connection; report blocked and preserve existing data, no reset. |
| ARCH-STORER11 | 409 | Unbounded/deep malformed UTF-8 or JSON input | Critical | 8/11 | Bounded malformed UTF-8/deep/oversize JSON fixtures; reject at declared preflight/parse bounds. |
| ARCH-STORER12 | 410 | Escaped duplicate keys or prototype keys bypass preflight | Critical | 8/11 | Escaped duplicate key and prototype-related key fixtures; reject before unsafe construction/merge. |
| ARCH-STORER13 | 411 | Schema coercion or unknown-key stripping changes data | Critical | 9/11 | Unknown key and wrong scalar type; strict schema rejects, no coercion or stripping changes accepted meaning. |
| ARCH-STORER14 | 412 | Import bypasses Game contextual validation or creates entities | Critical | 11 | Import legal syntax with illegal contextual topology/cost; no entity creation until actual validated Game operation. |
| ARCH-STORER15 | 413 | Format migration silently substitutes definition or loses original | Critical | 11/15 | Migrate supported old record and fail incompatible migration; required fields preserved or reject, original retained. |
| ARCH-STORER16 | 414 | Unknown/invalid record used as live valid Blueprint | Critical | 11 | Read unknown/invalid library record; explicit invalid status, no use as live valid Blueprint. |
| ARCH-STORER17 | 415 | Quota fallback falsely claims persistent save or deletes user data | Critical | 11 | Inject quota failure; explicit nonpersistent/failed state, no false saved claim or deletion of unrelated data. |
| ARCH-STORER18 | 416 | Native snapshot bytes exposed as portable import | Critical | 7/11 | Offer native checkpoint bytes as portable import; reject before native parser, no trusted restore path. |
| ARCH-STORER19 | 417 | Late operation writes stale UI or leaked connection/URL | Critical | 11 | Resolve stale read/download after owner dispose; no stale UI publication, close actual connection/URL by owner. |
| ARCH-STORER20 | 418 | Actual parser/idb/Zod/CSP compatibility unverified | Critical | 8/9 | Run actual pinned parser/IDB/schema/CSP under supported browser and static artifact; incompatible candidate blocks feature. |
| ARCH-STORER21 | 419 | Library paging/size/work limits incomplete | High | 11/13 | Family route; individual refinement pending |
| ARCH-STORER22 | 420 | Preferences last-write-wins causes cross-tab surprise | High | 11 | Family route; individual refinement pending |
| ARCH-STORER23 | 421 | Browser eviction/durability assumptions mislead user | High | 13/15 | Family route; individual refinement pending |
| ARCH-STORER24 | 422 | File download trigger mistaken for confirmed disk save | High | 11 | Family route; individual refinement pending |
| ARCH-STORER25 | 423 | Storage/schema architecture duplicates owner rules or expands scope | High | 6.41/42 | Family route; individual refinement pending |
| ARCH-STORER26 | 424 | Candidate size/version/Blind reference mistaken for tested implementation | High | 9/11 | Family route; individual refinement pending |

### [6.33 33-match-and-session-architecture.md](../06-architecture/33-match-and-session-architecture.md)

Owner / planning step / gate / candidate evidence tiers: Match / Core / Game · 8.13/16/17/20/22 · G3/G4/G6/G7/G8 · A/I/F/E/N. Shared fixture and closure route: Actual Solo and paired encoded paths, scoped state and outcome, lifecycle, interruption and physical remote evidence where required. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-MATCHR01 | 381 | Match duplicates gameplay rules or imports Engine internals | Critical | 6.41/11 | Seed Match→Engine internal import and duplicate rule; graph rejects edge and command result comes only from Game. |
| ARCH-MATCHR02 | 382 | App obtains mutable Game or hidden state | Critical | 6.41/11 | Inspect App public Match API and two scopes; no mutable Full Game or hidden facts exposed. |
| ARCH-MATCHR03 | 383 | Solo initializes multiplayer services | Critical | 8/11/13 | Set transport factory to fail if acquired; actual Solo startup/play/exit after assets available succeeds with zero acquisition. |
| ARCH-MATCHR04 | 384 | Initiator identity confused with authority | Critical | 8/11/13 | Create session with different initiator and authority roles; origin/authority policy separately verified, no initiator privilege by label. |
| ARCH-MATCHR05 | 385 | Lobby readiness confused with Game phase | Critical | 8/11/13 | Both lobby players ready without start barrier; Game phase/runner not started before actual permitted transition. |
| ARCH-MATCHR06 | 386 | Stale async start resurrects closed session | Critical | 8/11/13 | Close session during deferred start; late completion cannot resurrect, acquired resources released. |
| ARCH-MATCHR07 | 387 | Partial startup leaks acquired resources | Critical | 8/11/13 | Fail each startup acquisition boundary; no partial published session, actual custody recorded. |
| ARCH-MATCHR08 | 388 | Multiple frame loops or Game steps | Critical | 8/11/13 | Mount multiple observers and pump; one authority runner, each actual tick counted once. |
| ARCH-MATCHR09 | 389 | Tick debt consumed on failed step | Critical | 8/11/13 | Inject step failure before P11; no completed tick/debt consumption as success; apply fault policy. |
| ARCH-MATCHR10 | 390 | Projection failure retries committed tick | Critical | 8/11/13 | Fail projection/delivery after actual P11; committed tick/result not retried or rolled back. |
| ARCH-MATCHR11 | 391 | Accepted discrete action replayed on catch-up | Critical | 8/11/13 | Offer one discrete action then pump catch-up; exact once accepted/committed effect. |
| ARCH-MATCHR12 | 392 | Aim/click order or originating context lost | Critical | 8/11/13 | Aim then click, change context before execution; preserve causal intent and origin or explicit rejection, no retarget. |
| ARCH-MATCHR13 | 393 | Neutralization rejected during pause with unsafe resume | Critical | 8/11/13 | Pause with rejected release and accepted nonneutral FIFO; no unsafe resume, actual neutral/revoked proof or safe termination. |
| ARCH-MATCHR14 | 394 | Local menu pauses shared simulation implicitly | Critical | 8/11/13 | Open local menu in shared session; no implicit authority pause or Game phase change. |
| ARCH-MATCHR15 | 395 | Restore mixes old context/subscriptions or replays queue | Critical | 8/11/13 | Replace/restore owner with old subscriptions and pending queue; old generation fenced, no automatic replay. |
| ARCH-MATCHR16 | 396 | Limited Game used as forwarding queue or guesses hidden facts | Critical | 7/11 | Limited lacks facts and receives command request; no forwarding queue inside Game or fabricated canonical outcome. |
| ARCH-MATCHR17 | 397 | Interruption treated as authoritative defeat | Critical | 7/11 | Interrupt connection before terminal P11; no inferred defeat, actual result only or unknown. |
| ARCH-MATCHR18 | 398 | Required scoped outcome silently discarded | Critical | 8/11/13 | Block scoped delivery after committed outcome; preserve actual receipt/evidence and explicit fault, no silent required loss. |
| ARCH-MATCHR19 | 399 | Session dispose closes app-wide resources or leaves callbacks | Critical | 8/11/13 | Dispose session with active app-wide tools; session resources/listeners released, app resources retained. |
| ARCH-MATCHR20 | 400 | Protocol/authority selected prematurely | High | 7/11 | Family route; individual refinement pending |
| ARCH-MATCHR21 | 401 | UI projections or event queue exceed budget | High | 8/11/13 | Family route; individual refinement pending |
| ARCH-MATCHR22 | 402 | Clock precision/backlog and lifecycle behavior unverified | High | 8/11/13 | Family route; individual refinement pending |
| ARCH-MATCHR23 | 403 | Worker abstraction added without evidence | High | 8/11/13 | Family route; individual refinement pending |
| ARCH-MATCHR24 | 404 | Exact public contracts drift across modules | High | 6.41/11 | Family route; individual refinement pending |
| ARCH-MATCHR25 | 405 | Blind design mistaken for implemented/tested Rivet | High | 8/11/13 | Family route; individual refinement pending |

### [6.34 34-application-layers-and-domain.md](../06-architecture/34-application-layers-and-domain.md)

Owner / planning step / gate / candidate evidence tiers: App / UX · 8.10/17/23 · G3/G6/G8 · A/I/E/F. Shared fixture and closure route: Real Vue routing, UI and owner intent/read models, navigation, dialog and generation fixtures. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-APPR01 | 361 | App or Domain duplicates Game rules | Critical | 6.41/11 | Seed duplicate rule in App/Domain and compare normal UI to actual Game denial; owner rule only determines result. |
| ARCH-APPR02 | 362 | Forbidden App→Presentation/Engine or mutable Game access | Critical | 6.41/12 | Seed App→Presentation/Engine and Full Game capability export; actual graph/API checks reject. |
| ARCH-APPR03 | 363 | Feature sibling/overlay imports create cyclic business coupling | Critical | 6.41/12 | Seed feature sibling/overlay imports forming coupling; actual layer resolver rejects forbidden edge/cycle. |
| ARCH-APPR04 | 364 | Router layout/view reverse imports bypass matrix | Critical | 6.41/12 | Seed reverse router/layout/view dependency; matrix checker rejects, valid composition loads. |
| ARCH-APPR05 | 365 | Navigation starts or destroys session implicitly | Critical | 11 | Navigate route without explicit session intent; no implicit Game create/dispose. |
| ARCH-APPR06 | 366 | Reload/direct URL fabricates active session | Critical | 11 | Reload/direct active-session URL without live owner; shell safe route, no fabricated session. |
| ARCH-APPR07 | 367 | In-game panel switch remounts viewport or Game | Critical | 11 | Switch in-game panel repeatedly; same viewport/Game owner and no duplicate loops. |
| ARCH-APPR08 | 368 | Provider stale callback invokes old session | Critical | 11 | Invoke provider callback after session replacement; stale generation cannot execute current command. |
| ARCH-APPR09 | 369 | Dialog confirmation double execution or fake rollback | Critical | 11 | Double-confirm delayed dialog then fail effect; exactly one submitted intent, no fake rollback/result. |
| ARCH-APPR10 | 370 | Native modal and Input routing duplicate activation | Critical | 6.36/11 | Activate native modal with Input listener present; one UI activation, no gameplay gesture. |
| ARCH-APPR11 | 371 | Store contains reactive SDK/Game or owns lifecycle | Critical | 11 | Inspect reactive store and dispose; no native/Game instance or lifecycle ownership in store. |
| ARCH-APPR12 | 372 | Domain receives hidden facts or unknown becomes zero | Critical | 11 | Project missing/hidden fact into Domain; unavailable retained, no hidden field or zero inference. |
| ARCH-APPR13 | 373 | Draft validation treated as authority | Critical | 11 | Validate draft then change actual world/permission; Game revalidates, draft not authority. |
| ARCH-APPR14 | 374 | Shared imports domain/store or hardcodes game business | Critical | 6.41/12 | Seed Shared→Domain/store or business-specific rule; checker rejects edge, shared primitive remains generic. |
| ARCH-APPR15 | 375 | Persistence repository moved into pure Domain | Critical | 6.41/12 | Seed persistence repository in pure Domain; boundary test rejects browser IO and owner controls persistence. |
| ARCH-APPR16 | 376 | Invitation secret leaked into navigation/logs | Critical | 7/11 | Join by invitation then inspect router/history/log/diagnostic fixture; secret absent from navigation and logs. |
| ARCH-APPR17 | 377 | Vue Router compatibility and static base not verified | High | 9/13 | Family route; individual refinement pending |
| ARCH-APPR18 | 378 | Speculative route/preload or provider framework expands scope | High | 6.42 | Family route; individual refinement pending |
| ARCH-APPR19 | 379 | UI mapping allocation or route load cost exceeds budget | High | 13 | Family route; individual refinement pending |
| ARCH-APPR20 | 380 | Feature/store naming and ownership drift across steps | High | 6.35/41 | Family route; individual refinement pending |
| ARCH-APPR21 | 381 | Blind structure mistaken for tested RP implementation | High | 9/11 | Family route; individual refinement pending |

Batch inventory: 168 risk definitions, 124 explicit Critical with individual candidate assertions.
