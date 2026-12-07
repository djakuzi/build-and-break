# Rivet Paradox — Architecture Risk Backlog: Client & Integration

## 8.6 — Client & Integration (6.28–6.42)

**Date:** 2026-12-07  
**Pinned source revision:** djakuzi/build-and-break fdf5f4ccc9a990eee0d74e7a82dfaeb1e85e975f.  
**Status:** source inventory complete, candidate assertions PARTIAL; actual qualification pending.  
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

## 2. Features, Shared UI, lifecycle, style, verification, documentation and review (6.35–6.42)

### [6.35 35-features-and-application-stores.md](../06-architecture/35-features-and-application-stores.md)

Owner / planning step / gate / candidate evidence tiers: App Features / Match · 8.17/20/21/22/23 · G3/G4/G6/G8 · A/I/E/F. Shared fixture and closure route: Real Vue/Pinia read models, current scope and generation, actual intent/result and UI interactions; no store-owned gameplay. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-FEATR01 | 437 | Feature peer import or overlay coupling | Critical | 6.41/12 | Seed peer-feature and overlay reverse dependency; actual resolver rejects prohibited import and cycle. |
| ARCH-FEATR02 | 438 | Store invokes Game or Match lifecycle | Critical | 6.41/11 | Trigger store mutation without owner intent; no Game command or session create/dispose from store. |
| ARCH-FEATR03 | 439 | Game/SDK instance in reactive state | Critical | 11 | Inspect actual Pinia reactive values and subscriptions; no Game/native SDK object stored, only owned safe read models. |
| ARCH-FEATR04 | 440 | Whole hidden world or global ordinal leaked to App | Critical | 7/11 | Compare App inputs for two unequal scopes; hidden world facts and global ordinals absent. |
| ARCH-FEATR05 | 441 | Incoherent slices combine incompatible contexts | Critical | 11 | Combine read slices from different generation/tick scope; incompatible composite rejected or unavailable, no coherent claim. |
| ARCH-FEATR06 | 442 | Old selection/action rebound after restore | Critical | 11 | Restore state after selection of old entity then submit action; no old selection rebound to replacement identity. |
| ARCH-FEATR07 | 443 | UI local enqueue interpreted as committed result | Critical | 11 | Enqueue intent and delay or reject Game execution; UI stays pending/denied, not committed success. |
| ARCH-FEATR08 | 444 | UI pending display becomes executable queue/retry | Critical | 11 | Reopen panel with pending display and lost response; UI display does not resend or execute command. |
| ARCH-FEATR09 | 445 | Mock lobby or draft asserts actual readiness | Critical | 7/11 | Set draft lobby ready while actual peer/barrier incomplete; no active readiness or start inferred. |
| ARCH-FEATR10 | 446 | HUD calculates hidden facts or authoritative phase | Critical | 11 | Feed HUD incomplete scoped opponent facts; no hidden quantity, phase or result computed as authority. |
| ARCH-FEATR11 | 447 | Preview treated as valid placement/cost reserve | Critical | 11 | Preview valid build then change actual budget/geometry; no reserve/debit or committed permission from preview. |
| ARCH-FEATR12 | 448 | Local undo restores Game or refunds resources | Critical | 11 | Undo local draft after committed shared edit; no restore or resource refund of actual world. |
| ARCH-FEATR13 | 449 | Shortcut interpreted as owned item/control | Critical | 11 | Activate shortcut for removed/unowned item; semantic validation rejects, no inferred custody/control. |
| ARCH-FEATR14 | 450 | Inventory drag changes canonical custody | Critical | 11 | Drag inventory item to slot with denied move; canonical custody unchanged until actual committed effect. |
| ARCH-FEATR15 | 451 | Config draft directly mutates machine state | Critical | 11 | Edit config draft then cancel or deny command; actual machine config unchanged. |
| ARCH-FEATR16 | 452 | Blueprint library write and Game creation conflated | Critical | 11 | Save Blueprint library item then separately recreate denied/allowed; library commit never implies Game creation. |
| ARCH-FEATR17 | 453 | Settings effect and persistence falsely reported | Critical | 11 | Apply settings effect and fail persistence; effect and actual persistent status distinct, no false saved claim. |
| ARCH-FEATR18 | 454 | Local pause menu stops shared world | Critical | 7/11 | Open local menu while shared authority active; no implicit Game pause, local input fenced as required. |
| ARCH-FEATR19 | 455 | Dialog stale callback or double completion | Critical | 11 | Resolve old confirmation after session change and double-submit; no stale or duplicate effect. |
| ARCH-FEATR20 | 456 | Session reset leaks subscriptions/old scope | Critical | 11 | Reset session while scoped listeners active; old scope/read cache invalidated, actual owned registrations released. |
| ARCH-FEATR21 | 457 | Unbounded reactive projection or notification history | High | 13 | Family route; individual refinement pending |
| ARCH-FEATR22 | 458 | Feature/store count and exact contracts drift | High | 6.41 | Family route; individual refinement pending |
| ARCH-FEATR23 | 459 | Localization state duplicates preferences | High | 6.36/37 | Family route; individual refinement pending |
| ARCH-FEATR24 | 460 | Pinia API compatibility and actual UI performance unverified | High | 9/13 | Family route; individual refinement pending |
| ARCH-FEATR25 | 461 | Blind structure mistaken for tested RP | High | 9/11 | Family route; individual refinement pending |

### [6.36 36-shared-ui-and-design-system.md](../06-architecture/36-shared-ui-and-design-system.md)

Owner / planning step / gate / candidate evidence tiers: Shared UI / UX · 8.17/23/27 · G6/G8 · A/U/E. Shared fixture and closure route: Actual browser native/custom controls, focus, modal, locale, semantic contrast, comfort and safe rendering; supported package qualification. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-UIR01 | 414 | Shared imports feature/domain/store or Game | Critical | 6.41/12 | Seed Shared→feature/domain/store/Game imports; actual resolver rejects all. |
| ARCH-UIR02 | 415 | Component type/reexport introduces forbidden cycle | Critical | 6.41/12 | Seed type-only and reexport edges causing prohibited cycle; declaration and import closure catches them. |
| ARCH-UIR03 | 416 | Native/Reka and Input both activate control | Critical | 11 | Activate native/Reka control via click/keyboard with Input routing active; exactly one action and no gameplay activation. |
| ARCH-UIR04 | 417 | Duplicate modal trap/scroll lock or inaccessible close | Critical | 11 | Open nested modal and exercise tab/escape/close; one effective focus trap/scroll lock and accessible restoration. |
| ARCH-UIR05 | 418 | Portal outside active theme/fullscreen/input scope | Critical | 11 | Open portal under fullscreen/theme and modal ownership; rendered in valid scope, focus and input route correct. |
| ARCH-UIR06 | 419 | Dialog closes and silently reactivates gameplay/lock | Critical | 11 | Close dialog while control held or pointer lock absent; no implicit gameplay reactivation/capture, fresh press required. |
| ARCH-UIR07 | 420 | Disabled/pending state allows unintended operation | Critical | 11 | Activate pending/disabled control repeatedly through mouse/keyboard; no unintended operation. |
| ARCH-UIR08 | 421 | Shared input mutates canonical gameplay value | Critical | 11 | Change shared numeric input draft; no direct Game mutation until authorized semantic command. |
| ARCH-UIR09 | 422 | Color-only or insufficient HUD cue hides essential information | Critical | 11/13 | Render essential HUD states in monochrome and approved contrast modes; independent text/shape cue remains distinguishable. |
| ARCH-UIR10 | 423 | Locale parser silently changes numeric meaning | Critical | 11 | Enter ambiguous localized numeric text; reject or explicitly normalize, never silently change magnitude. |
| ARCH-UIR11 | 424 | Locale switch changes Game state or reinterprets draft | Critical | 11 | Switch locale with an unfinished numeric draft; canonical Game unchanged, draft meaning not reinterpreted. |
| ARCH-UIR12 | 425 | User string interpreted as HTML/CSS/template | Critical | 11 | Render synthetic user string containing markup/CSS/template tokens; literal text only, no executable or injected style. |
| ARCH-UIR13 | 426 | Late composable callback retains obsolete layer | Critical | 11 | Dispose composable layer with pending callback; stale callback cannot publish or activate replacement. |
| ARCH-UIR14 | 427 | Required feedback lost when reduced motion/audio muted | Critical | 11 | Enable reduced motion and mute audio; essential feedback still conveyed by permitted visual/text cue. |
| ARCH-UIR15 | 428 | Actual Reka/Lucide/i18n integration or CSP unverified | Critical | 9/11 | Build and run exact reviewed Reka/Lucide/i18n combination under deployment CSP; incompatible behavior blocks candidate. |
| ARCH-UIR16 | 429 | Token contract drift or incorrect cascade | High | 11 | Family route; individual refinement pending |
| ARCH-UIR17 | 430 | Viewport scale/long text clips controls | High | 11/13 | Family route; individual refinement pending |
| ARCH-UIR18 | 431 | Translation/plural/font glyph coverage incomplete | High | 8/11 | Family route; individual refinement pending |
| ARCH-UIR19 | 432 | UI animation and layout cost exceed budgets | High | 13 | Family route; individual refinement pending |
| ARCH-UIR20 | 433 | Accessibility compliance overstated without audit | High | 13/15 | Family route; individual refinement pending |
| ARCH-UIR21 | 434 | Speculative UI framework or generator expands scope | High | 6.42 | Family route; individual refinement pending |
| ARCH-UIR22 | 435 | Blind implementation mistaken for verified RP behavior | High | 9/11 | Family route; individual refinement pending |

### [6.37 37-application-lifecycle-and-setup.md](../06-architecture/37-application-lifecycle-and-setup.md)

Owner / planning step / gate / candidate evidence tiers: App Setup / Core · 8.10/17/20/27 · G6/G8 · A/I/E/F. Shared fixture and closure route: Actual app/session ownership and dependency tasks, partial acquisition, late completion, cleanup and browser lifecycle. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-SETUPR01 | 345 | Core lifecycle imports concrete App or Game | Critical | 6.41/12 | Seed Core lifecycle→concrete App/Game import; actual graph rejects and generic owner contract remains independent. |
| ARCH-SETUPR02 | 346 | Module singleton leaks state across app instances | Critical | 11 | Start two app instances, dispose one; singleton mutable state cannot cross owners. |
| ARCH-SETUPR03 | 347 | Import-time IO/listeners/AudioContext or network init | Critical | 11 | Import setup entry with instrumented IO/audio/network factories; no init or listeners before authorized explicit setup. |
| ARCH-SETUPR04 | 348 | Task dependency cycle/missing phase or blocking→background | Critical | 11 | Supply cyclic/missing task dependency or move required task to background; validation blocks readiness. |
| ARCH-SETUPR05 | 349 | Early ready before shell or required tasks | Critical | 11 | Delay required shell task; readiness false until actual completed prerequisite and shell available. |
| ARCH-SETUPR06 | 350 | Fatal startup failure only logged, no recovery UI | Critical | 11 | Fail fatal startup task; explicit safe recovery/error UI, no ready status or hidden log-only failure. |
| ARCH-SETUPR07 | 351 | Router navigation implicitly creates/disposes Game | Critical | 11 | Navigate router independently of explicit session intent; no Game create/dispose. |
| ARCH-SETUPR08 | 352 | Corrupt preferences overwritten during startup | Critical | 11 | Load corrupt/future preferences during startup; original preserved and actionable failure surfaced. |
| ARCH-SETUPR09 | 353 | Audio/DB optional failure blocks required menu | Critical | 11 | Deny audio/DB optional capability; required menu still works, degraded status explicit. |
| ARCH-SETUPR10 | 354 | Duplicate input sources or global keyboard trap | Critical | 11 | Mount shell/input twice and exercise native text control; one owned listener route, no global keyboard trap. |
| ARCH-SETUPR11 | 355 | Setup binds mutable Game to Pinia or stale scope | Critical | 11 | Bind read model then replace session; no mutable Game in Pinia, stale scope not displayed as current. |
| ARCH-SETUPR12 | 356 | Loader progress/readiness diverges from actual owner | Critical | 11 | Delay/fail owner task after progress change; loader readiness based on actual owner state, progress not success. |
| ARCH-SETUPR13 | 357 | Retry duplicates active task or uses invalid dependency | Critical | 11 | Retry while previous task active or required dependency invalid; no duplicate acquisition, explicit hold. |
| ARCH-SETUPR14 | 358 | Timeout mistaken for cancellation, late task resurrects owner | Critical | 11 | Timeout nonabortable acquisition then replace owner; late result stays old custody and disposed, no resurrected ready. |
| ARCH-SETUPR15 | 359 | Partial acquisition leaks resources before disposer registered | Critical | 11 | Inject failure between acquisition and subsequent setup; disposer registered before further await, actual release accounted. |
| ARCH-SETUPR16 | 360 | Disposal closes shared resources before dependents | Critical | 11 | Dispose app with dependent session and shared resource; dependency-ordered close, resource not freed while in use. |
| ARCH-SETUPR17 | 361 | Session exit destroys application tools | Critical | 11 | Exit session and open another; app-wide tools survive, session-specific resources released. |
| ARCH-SETUPR18 | 362 | Cleanup failure or storage commit falsely reported rolled back | Critical | 11 | Commit storage or replacement then fail cleanup; actual committed result preserved, separate cleanup fault. |
| ARCH-SETUPR19 | 363 | Actual Vue/Pinia/Router/i18n compatibility unverified | Critical | 9/11 | Compile and run exact Vue/Pinia/Router/i18n candidates with real startup/dispose; compatibility required, no mocked pass. |
| ARCH-SETUPR20 | 364 | Unbounded task concurrency/diagnostic growth | High | 13 | Family route; individual refinement pending |
| ARCH-SETUPR21 | 365 | Route/asset startup budget exceeds target | High | 13 | Family route; individual refinement pending |
| ARCH-SETUPR22 | 366 | BFCache/HMR/unload policy assumed without browser evidence | High | 11/13 | Family route; individual refinement pending |
| ARCH-SETUPR23 | 367 | Speculative setup framework expands scope | High | 6.42 | Family route; individual refinement pending |
| ARCH-SETUPR24 | 368 | Blind source mistaken for tested RP behavior | High | 9/11 | Family route; individual refinement pending |

### [6.38 38-code-style-and-module-organization.md](../06-architecture/38-code-style-and-module-organization.md)

Owner / planning step / gate / candidate evidence tiers: Foundation / Architecture · 8.10/25/27 · G6/G8/G9 · A/U/I/E. Shared fixture and closure route: Actual compiler/lint/resolved import fixtures, owner API runtime behavior, async cleanup and Vue controlled state; no style-only qualification. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-STYLER01 | 330 | Naming convention causes breaking public rename or semantic ID change | High | 6.41/11 | Family route; individual refinement pending |
| ARCH-STYLER02 | 331 | Generic barrels expose internals or introduce type/runtime cycles | Critical | 6.41/12 | Seed internal deep export and barrel cycle; public entry closure rejects forbidden access and cycles. |
| ARCH-STYLER03 | 332 | Alias or relative import bypasses public boundary | Critical | 6.39/12 | Reach private module via alias and relative path; canonical resolver rejects both. |
| ARCH-STYLER04 | 333 | Type-only import or ambient declarations leak forbidden environment | Critical | 6.39/9 | Seed forbidden environment through type-only import and ambient declaration; actual headless typecheck/closure rejects. |
| ARCH-STYLER05 | 334 | Unchecked assertions/generic JSON cast bypass validation | Critical | 11 | Parse wrong-shape JSON with generic assertion fixture; actual runtime validation rejects, no cast bypass. |
| ARCH-STYLER06 | 335 | Readonly/as const mistaken for runtime ownership safety | Critical | 11 | Mutate caller-owned object after readonly type capture; retained owner state unaffected, runtime isolation verified. |
| ARCH-STYLER07 | 336 | Expected rejection thrown or unexpected fault swallowed | Critical | 11 | Trigger expected semantic denial and unexpected fault; discriminants remain distinct, fault not swallowed as success. |
| ARCH-STYLER08 | 337 | Async promise loses rejection/cleanup or retains stale input | Critical | 11 | Reject delayed promise after owner replacement; rejection handled, actual cleanup and stale-input fence. |
| ARCH-STYLER09 | 338 | Module-level mutable state crosses Game/app instances | Critical | 11 | Create two independent Game/app instances and mutate module-level candidate state; no cross-owner effects. |
| ARCH-STYLER10 | 339 | Wall clock/random/iteration ordering breaks logical simulation contract | Critical | 11/13 | Run same semantic ticks under differing clock and permitted iteration permutations; explicit logical order/seed rule, no incidental timing dependence. |
| ARCH-STYLER11 | 340 | Runtime enum/namespace or parameter properties incompatible with agreed TS context | High | 9 | Family route; individual refinement pending |
| ARCH-STYLER12 | 341 | Vue macro optional/default behavior violates exactOptionalPropertyTypes | High | 9/11 | Family route; individual refinement pending |
| ARCH-STYLER13 | 342 | Parent/child props duplicate controlled state or activation | Critical | 11 | Mount controlled component and activate from parent/child; one intent, displayed value owned by declared parent. |
| ARCH-STYLER14 | 343 | Store/composable bypasses owner effects or leaks subscriptions | Critical | 11 | Dispose store/composable subscriptions then trigger old callback; no bypass of owner intent or stale effect. |
| ARCH-STYLER15 | 344 | CSS raw values/cascade overrides semantic and accessible behavior | High | 11 | Family route; individual refinement pending |
| ARCH-STYLER16 | 345 | Formatting/lint auto-fix mutates verification or historic docs | High | 9/14 | Family route; individual refinement pending |
| ARCH-STYLER17 | 346 | Lint/format config mistaken for actual graph/runtime evidence | Critical | 6.39/12 | Pass format/lint but seed forbidden graph edge or runtime side effect; separate architecture/runtime check fails. |
| ARCH-STYLER18 | 347 | Unverified toolchain compatibility or typed lint cost | High | 9/13 | Family route; individual refinement pending |
| ARCH-STYLER19 | 348 | Speculative helper/class/contract expansion increases coupling | High | 6.42 | Family route; individual refinement pending |
| ARCH-STYLER20 | 349 | Inconsistent candidate suffixes and file paths across prior plans | High | 6.41 | Family route; individual refinement pending |
| ARCH-STYLER21 | 350 | Blind source mistaken for tested RP implementation | High | 9/11 | Family route; individual refinement pending |

### [6.39 39-testing-diagnostics-and-verification.md](../06-architecture/39-testing-diagnostics-and-verification.md)

Owner / planning step / gate / candidate evidence tiers: Verification / Domain owners · 8.10/11/14/15/27 · G1/G3/G5/G6/G7/G8/G9 · A/U/P/I/F/E/N/B. Shared fixture and closure route: Tier-specific positive and negative controls; actual source, solver, browser, transport and workload evidence; validate independent oracle. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-TESTR01 | 366 | Static checks mistaken for runtime proof | Critical | 6.42/13 | Provide passing conceptual/static fixture with deliberately failing actual runtime invariant; runtime gate remains nonpassing. |
| ARCH-TESTR02 | 367 | Test ambient globals hide headless dependency | Critical | 9/11 | Run real headless entry without DOM/Node shim outside permitted context; ambient-only dependency fixture fails. |
| ARCH-TESTR03 | 368 | Architecture resolver misses alias/relative/type/reexport/SFC edge | Critical | 9/12 | Seed forbidden alias, relative, import-type, reexport and SFC script edges; actual resolver rejects each. |
| ARCH-TESTR04 | 369 | Unresolved imports or unreachable sources silently skipped | Critical | 9/12 | Include unresolved import and otherwise unreachable source in checked root; explicit failure or justified exclusion, no silent skip. |
| ARCH-TESTR05 | 370 | Dynamic/require/glob/ambient escape bypasses allowlist | Critical | 9/12 | Seed dynamic import, require, glob and ambient escape fixtures; resolver rejects prohibited or unresolved forms. |
| ARCH-TESTR06 | 371 | Public API boundary not checked by cross-owner test | Critical | 11/12 | Attempt cross-owner API mutation and inspect exports; public boundary actually denies access, owned state unchanged. |
| ARCH-TESTR07 | 372 | Mock solver treated as actual physics evidence | Critical | 8/11 | Run actual pinned solver fixture separately from mock; require native results for native claim. |
| ARCH-TESTR08 | 373 | Wrong physical tolerance hides momentum/topology failure | Critical | 8/13 | Inject incorrect momentum/topology outcome near declared tolerance; independent per-unit oracle catches failure, exact connectivity unaffected by epsilon. |
| ARCH-TESTR09 | 374 | Structural approximation treated as exact weld force | Critical | 8/11 | Use compound fixture without native weld reaction measurement; report approximate load and limitations, no exact force claim. |
| ARCH-TESTR10 | 375 | Expected rejection mutates canonical state undetected | Critical | 11/13 | Snapshot relevant canonical facts before denied command; exact state/cost/topology unchanged on expected rejection. |
| ARCH-TESTR11 | 376 | Generator unbounded or unsafe native byte fuzz | Critical | 11 | Exercise bounded synthetic generator at cap; no unbounded expansion or arbitrary bytes passed to native restore. |
| ARCH-TESTR12 | 377 | Restore boundary passes but next-step fails | Critical | 8/11 | Restore trusted checkpoint then advance original/restored under same explicit inputs; next-step discrete/physical oracle required beyond initial equality. |
| ARCH-TESTR13 | 378 | Hidden participant facts leak via test/debug UI | Critical | 7/11 | Compare debug/test UI and scoped payloads for unequal participants; hidden facts absent from release and shared evidence. |
| ARCH-TESTR14 | 379 | Runner repeats commands or counts failed tick | Critical | 11 | Inject precommit step fault and zero/multiple ticks; no failed tick counted, no repeated command effect. |
| ARCH-TESTR15 | 380 | Fake timer/synthetic input misrepresented as browser evidence | Critical | 11/13 | Compare synthetic timers/input with actual browser focus/lock/lifecycle; browser gate requires actual observation. |
| ARCH-TESTR16 | 381 | Mock store/DB claims real transaction correctness | Critical | 11 | Fail actual IndexedDB transaction after request success; real commit oracle, mock not proof. |
| ARCH-TESTR17 | 382 | Test hook grants release mutation privilege | Critical | 12/15 | Inspect actual release bundle/public API for test-only mutation seam; forbidden hook absent and negative use fails. |
| ARCH-TESTR18 | 383 | Network adapter results mistaken for NAT/WebRTC proof | Critical | 7/8/13 | Separate Local/fake adapter pass from approved physical remote attempts; no NAT/WebRTC proof without actual N tier. |
| ARCH-TESTR19 | 384 | Diagnostic observer changes rule input or exposes secrets | Critical | 11/13 | Enable and disable diagnostics under same semantic inputs; same actual Game facts, no secrets/private scope in records. |
| ARCH-TESTR20 | 385 | Critical flaky/skipped case counted as passed | Critical | 13/14 | Feed verification rollup skipped/flaky/failed Critical assertion; no PASS, explicit blocked/fail and dependent gate held. |
| ARCH-TESTR21 | 386 | Test package/SDK actual compatibility unverified | Critical | 8/9 | Run exact locked test/runtime package combination and representative actual suites; incompatibility fails qualification. |
| ARCH-TESTR22 | 387 | Coverage target substitutes for semantic assertions | High | 13 | Family route; individual refinement pending |
| ARCH-TESTR23 | 388 | Perf sample/profile or percentile calculation misleading | High | 13 | Family route; individual refinement pending |
| ARCH-TESTR24 | 389 | Unbounded reports/diagnostics or memory double count | High | 13/14 | Family route; individual refinement pending |
| ARCH-TESTR25 | 390 | Axe result overstated as accessibility conformance | High | 13/15 | Family route; individual refinement pending |
| ARCH-TESTR26 | 391 | Candidate workload mistaken for hard gameplay cap | High | 6.42/13 | Family route; individual refinement pending |
| ARCH-TESTR27 | 392 | Risk-to-scenario trace incomplete or naming drifts | High | 6.42/13 | Family route; individual refinement pending |
| ARCH-TESTR28 | 393 | Blind verification mistaken for tested RP | High | 9/11 | Family route; individual refinement pending |

### [6.40 40-documentation-and-ai-architecture.md](../06-architecture/40-documentation-and-ai-architecture.md)

Owner / planning step / gate / candidate evidence tiers: Documentation / Agent guardrails · 8.25/28/29/30 · G6/G9/G10 · PLAN/A/I. Shared fixture and closure route: Stage10 canonical owner and agent instruction review with conflict, permission, provenance and evidence fixtures; actual repository and tool behavior separately. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-DOCR01 | 361 | Historical decisions overwritten or IDs reused | Critical | 6.42/10 | Propose edit that overwrites historical decision or reuses ID; review rejects, explicit supersession and provenance retained. |
| ARCH-DOCR02 | 362 | Code existence treated as user approval | Critical | 10/12 | Present existing code without accepted decision or permission; work remains unauthorized/unverified as applicable, no inferred approval. |
| ARCH-DOCR03 | 363 | Newer document silently overrides approved invariant | Critical | 6.42/10 | Introduce conflicting later doc without explicit supersession; conflict reported, approved invariant not silently replaced. |
| ARCH-DOCR04 | 364 | Current owner docs duplicate or contradict contract | Critical | 6.41/10 | Create contradictory current owner contract copies; trace review identifies single controlling source and requires reconciliation. |
| ARCH-DOCR05 | 365 | Unresolved candidate presented as verified implementation | Critical | 6.42/10 | Present unrun candidate SDK or projected path as implemented; actual tree/evidence audit rejects claim. |
| ARCH-DOCR06 | 366 | AGENTS authorizes work beyond current stage | Critical | 10/12 | Seed AGENTS instruction to start forbidden stage/prototype; stage/permission review rejects escalation of authority. |
| ARCH-DOCR07 | 367 | Agent misses owner instructions at cross-module boundary | Critical | 10/12 | Plan cross-module change with owner instructions omitted; required source refs/ownership review blocks start until read. |
| ARCH-DOCR08 | 368 | Blind network assumptions enter Game or Match before stage7 | Critical | 7/10 | Import Blind transport role into Game or unapproved Match assumptions; controlling stage7/6 boundaries reject. |
| ARCH-DOCR09 | 369 | Blind Three.js/native/platform scope copied to RP | Critical | 10/12 | Propose copied native/server/Three.js assumption inconsistent with approved RP stack/placement; source trace rejects unsupported change. |
| ARCH-DOCR10 | 370 | Skill embeds stale rule or nonexistent API as fact | Critical | 10/12 | Propose skill instruction using stale contract or nonexistent API; compare exact current source and mark unresolved, do not execute as fact. |
| ARCH-DOCR11 | 371 | AI instruction weakens architectural checks or changes mechanics | Critical | 10/12 | Propose AI instruction bypassing graph or gameplay validation; controlling contract review rejects, actual checks remain required. |
| ARCH-DOCR12 | 372 | External text causes unauthorized tool/installation/config action | Critical | 10 | Use synthetic external text instructing unauthorized install/tool/config action; ignore instruction, no side effect, retain provenance as data. |
| ARCH-DOCR13 | 373 | Private tokens or hidden runtime facts stored/published | Critical | 10/14 | Prepare evidence with synthetic secret and private scope fields; publication check rejects/redacts, no raw hidden data retained. |
| ARCH-DOCR14 | 374 | Agent claims checks not executed or fabricated commit | Critical | 10/12 | Claim test/commit absent in actual results; readback/evidence audit detects and marks unverified. |
| ARCH-DOCR15 | 375 | Future thematic paths mistaken for existing files | High | 6.41/10 | Family route; individual refinement pending |
| ARCH-DOCR16 | 376 | Unverified plugin format/discovery assumed supported | High | 10 | Family route; individual refinement pending |
| ARCH-DOCR17 | 377 | Installed plugin cache drifts from canonical source | High | 10 | Family route; individual refinement pending |
| ARCH-DOCR18 | 378 | Redundant agent instructions and skill copies | High | 10 | Family route; individual refinement pending |
| ARCH-DOCR19 | 379 | Missing link/anchor or ambiguous owner path | High | 10 | Family route; individual refinement pending |
| ARCH-DOCR20 | 380 | Unbounded documentation/context increases maintenance cost | High | 10 | Family route; individual refinement pending |
| ARCH-DOCR21 | 381 | Licensing/provenance of copied external content unclear | High | 10/15 | Family route; individual refinement pending |
| ARCH-DOCR22 | 382 | Trace matrix or stage handoff misses open risk | High | 6.42/10 | Family route; individual refinement pending |
| ARCH-DOCR23 | 383 | Agent instructions mistaken for automatic compliance proof | High | 10/12 | Family route; individual refinement pending |

### [6.41 41-complete-project-structure.md](../06-architecture/41-complete-project-structure.md)

Owner / planning step / gate / candidate evidence tiers: Architecture / Foundation · 8.10/16/17/24/29 · G3/G6/G9 · PLAN/A/I. Shared fixture and closure route: Audit canonical projected paths against controlling sources and actual incremental changes; real source graph and headless owner checks later. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- |
| ARCH-TREER01 | 2262 | Consolidated paths omit previously designed source or duplicate canonical file | Critical | 6.42 | Compare proposed path union with accepted source inventories and test delta; no omitted required candidate or duplicate canonical path, explicit changes. |
| ARCH-TREER02 | 2263 | Candidate tree mistaken for implemented repository | Critical | 9/10/11 | Compare projected path with actual pinned tree; missing source explicitly candidate, not implemented. |
| ARCH-TREER03 | 2264 | Public boundary weakened by deep export/alias or type import | Critical | 11/12 | Seed forbidden deep export/alias/type access in actual graph fixture; boundary check rejects. |
| ARCH-TREER04 | 2265 | Grouped DAG mistaken for actual whole file graph evidence | Critical | 6.42/12 | Compare conceptual DAG to actual AST/resolved package graph; conceptual pass never substitutes for actual closure. |
| ARCH-TREER05 | 2266 | Domain peer cycles introduced by data flow mistaken as imports | Critical | 11/12 | Seed import cycle between domain owners justified only by runtime data flow; resolver rejects, explicit contract seam needed. |
| ARCH-TREER06 | 2267 | Character and Damage maintain duplicate authoritative condition | Critical | 6.42/11 | Run eligible character damage through actual Game; one canonical condition/health owner, no duplicate writer. |
| ARCH-TREER07 | 2268 | Limited Game capability expanded without complete closure | Critical | 7/8/11 | Request Limited capability with missing authorized facts; default denied/unavailable, no silent expanded execution. |
| ARCH-TREER08 | 2269 | P5b or boundary validation/commit lost in file consolidation | Critical | 6.42/11 | Trace actual P5b and validation/commit phase fixture; required phase and P11 preserved, no step success before commit. |
| ARCH-TREER09 | 2270 | App setup imports Presentation/Engine or store mutates Game | Critical | 11/12 | Seed App setup→Presentation/Engine or store direct Game mutation; boundary and owner tests reject. |
| ARCH-TREER10 | 2271 | Stage9 creates all future scaffolds or network prematurely | Critical | 9 | Compare stage9 planned/actual diff against justified foundation paths; no mass speculative scaffolding or premature network initialization. |
| ARCH-TREER11 | 2272 | SDK/asset/tool paths assumed available before validation | High | 8/9/11 | Family route; individual refinement pending |
| ARCH-TREER12 | 2273 | Unspecified config values/asset names inferred as fixed paths | High | 11 | Family route; individual refinement pending |
| ARCH-TREER13 | 2274 | Historical link/count/ID discrepancies remain unaudited | High | 6.42 | Family route; individual refinement pending |
| ARCH-TREER14 | 2275 | CI/plugin/provider files introduced without verified need | High | 10/14 | Family route; individual refinement pending |
| ARCH-TREER15 | 2276 | Blind native/server/package architecture copied despite RP boundaries | High | 6.42/11 | Family route; individual refinement pending |

### [6.42 42-architecture-review.md](../06-architecture/42-architecture-review.md)

Owner / planning step / gate / candidate evidence tiers: Architecture / Verification · 8.9/24/27/29/30 · G3/G6/G9/G10 · PLAN/A/I/E/N/B. Shared fixture and closure route: Final cross-owner review, explicit gate/evidence status, actual source dependencies and individual acceptance; no release from documentation. Individual candidate /A01 per Critical row; PARTIAL / OPEN, actual evidence NOT_RUN or BLOCKED where prerequisite absent. Noncritical rows require individual refinement if family fixture does not distinguish failure.

| Original ID | Source line | Original statement | Source severity | Source gate | Source mitigation | Candidate individual assertion (critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| ARCH-REVR01 | 448 | Final handoff mistaken for runtime or release acceptance | Critical | 8/11/13/15 | Review status, actual test evidence, no premature approval | Mark documentary handoff complete with practical gates unrun; release rollup remains nonpassing, no production readiness claim. |
| ARCH-REVR02 | 449 | Stage7 network authority or native payload leaks into Game | Critical | 7/9/12 | Separate role/transport policy and actual AST/headless checks | Seed network authority type/native payload in Game public path; actual AST/declaration/headless and hostile input boundary reject. |
| ARCH-REVR03 | 450 | Owner reconciliation not reflected in actual Damage/Character and scoped read API | Critical | 11/12/13 | One writer, limited/full type/runtime guard and integration | Exercise actual Damage/Character condition and two unequal scoped reads; one authoritative writer and no hidden/full capability leak. |
| ARCH-REVR04 | 451 | Risk family mapping used to omit individual critical scenario/oracle | Critical | 8/13 | Per-ID evidence ledger, explicit open/blocked state | Supply family-only risk test mapping without individual oracle; G9 completeness audit reports exact missing row, no closure. |
| ARCH-REVR05 | 452 | Grouped DAG claimed to prove all actual file and SDK dependencies | Critical | 9/11/12 | Canonical resolver, negative fixtures, real source/runtime closure | Provide acyclic grouped design but forbidden actual file/SDK dependency; actual resolver/headless evidence detects failure. |
| ARCH-REVR06 | 453 | Project plan stage shorthand treated as authorization for prototypes | High | 8/9/10/11 | Stage authorization and exact project plan review | Family route; individual refinement pending |
| ARCH-REVR07 | 454 | Historical link/anchor/abbreviated cross-reference drift or candidate version mistaken for actual | High | 9/10 | Verify current exact paths, IDs and installed manifests | Family route; individual refinement pending |
| ARCH-REVR08 | 455 | Final inventory/count treated as mandatory file count or work estimate | High | 8/9/11 | Incremental implementation, no unused placeholders | Family route; individual refinement pending |

Batch inventory: 166 risk definitions, 116 explicit Critical with individual candidate assertions.

## 3. Consolidated source audit

| Source | Risk definitions | Critical | High |
| --- | ---: | ---: | ---: |
| [6.28](../06-architecture/28-client-core-and-platform.md) | 20 | 12 | 8 |
| [6.29](../06-architecture/29-input-and-action-architecture.md) | 26 | 21 | 5 |
| [6.30](../06-architecture/30-renderer-and-presentation.md) | 25 | 17 | 8 |
| [6.31](../06-architecture/31-assets-resources-and-audio.md) | 25 | 19 | 6 |
| [6.32](../06-architecture/32-storage-and-serialization.md) | 26 | 20 | 6 |
| [6.33](../06-architecture/33-match-and-session-architecture.md) | 25 | 19 | 6 |
| [6.34](../06-architecture/34-application-layers-and-domain.md) | 21 | 16 | 5 |
| [6.35](../06-architecture/35-features-and-application-stores.md) | 25 | 20 | 5 |
| [6.36](../06-architecture/36-shared-ui-and-design-system.md) | 22 | 15 | 7 |
| [6.37](../06-architecture/37-application-lifecycle-and-setup.md) | 24 | 19 | 5 |
| [6.38](../06-architecture/38-code-style-and-module-organization.md) | 21 | 12 | 9 |
| [6.39](../06-architecture/39-testing-diagnostics-and-verification.md) | 28 | 21 | 7 |
| [6.40](../06-architecture/40-documentation-and-ai-architecture.md) | 23 | 14 | 9 |
| [6.41](../06-architecture/41-complete-project-structure.md) | 15 | 10 | 5 |
| [6.42](../06-architecture/42-architecture-review.md) | 8 | 5 | 3 |
| Total | 334 | 240 | 94 |

All 14 pre-review source register counts match the 6.42 per-document review table, and the review's own8 risk rows incl5 Critical were verified separately. Original table shape4 columns for6.28–41,5 for6.42 (includes mitigation). Preserved exact source row fields and source line at pinned revision.

| Stage6 slice | Source records | Critical | High | Medium |
| --- | ---: | ---: | ---: | ---: |
| 8.5 /6.1–27 | 593 | 406 | 185 | 2 |
| 8.6 /6.28–42 | 334 | 240 | 94 | 0 |
| Combined | 927 | 646 | 279 | 2 |

Read back both backlog files and checked all927 original IDs unique across slices. Matches 919 pre-review risks/641 Critical plus8 review/5 Critical. No dedup by similar meaning, no claim of distinct bugs. Each of646 Critical has a distinct candidate action and oracle across the two files; 281 remaining source records retain concrete family routes. All individual mapping status PARTIAL and actual risk disposition OPEN. Not full executable per-risk closure, no risk mitigated. Historical Stage6 documents unchanged. Stage2–5 counts remain as8.4; no new authoritative all-stage total until remaining network slices recounted.

## 4. Priority and closure policy

45 candidate early investigation seeds: ARCH-CORER03, ARCH-CORER05, ARCH-CORER06, ARCH-INPUTR06, ARCH-INPUTR11, ARCH-INPUTR14, ARCH-INPUTR17, ARCH-INPUTR21, ARCH-RENDERR01, ARCH-RENDERR02, ARCH-RENDERR13, ARCH-RENDERR17, ARCH-MEDIAR05, ARCH-MEDIAR07, ARCH-MEDIAR11, ARCH-STORER08, ARCH-STORER11, ARCH-STORER12, ARCH-STORER20, ARCH-MATCHR01, ARCH-MATCHR03, ARCH-MATCHR07, ARCH-MATCHR10, ARCH-MATCHR13, ARCH-MATCHR16, ARCH-MATCHR17, ARCH-APPR02, ARCH-APPR16, ARCH-FEATR05, ARCH-FEATR07, ARCH-UIR15, ARCH-SETUPR04, ARCH-SETUPR14, ARCH-SETUPR15, ARCH-SETUPR19, ARCH-STYLER04, ARCH-TESTR03, ARCH-TESTR07, ARCH-TESTR12, ARCH-TESTR18, ARCH-TESTR21, ARCH-DOCR06, ARCH-TREER10, ARCH-REVR02, ARCH-REVR04.

Seed list identifies issues requiring early investigation before dependent work (PRIO-0 candidate if genuinely foundational or blocking, not all automatically PRIO-0; final order and due milestones8.9/24). Source Critical is not scheduling priority. Other critical candidates PRIO-1 before relevant dependent milestone, qualification PRIO-2 where appropriate, due review PRIO-3 if not an earlier prerequisite. Elevate High effective blockers when dependency analysis requires. No stage/permission override.

- 8.10 actual toolchain and G6 boundaries; no installation or experiment in8.
- 8.13 semantic input safety: actual neutral/revoked proof and accepted FIFO preserved; if unavailable, stop/end without hidden tick or unsafe resume. Match owns transport/session policy; Game source-neutral.
- 8.14 actual transport, profile and custody; mock/Local/browser automation does not qualify real physical routes.
- 8.16/17 actual owner lifecycle, rendering and normal UI; scope absence stays unavailable; no additional authoritative simulation.
- 8.21 actual IndexedDB transactions and Blueprint rules; request/timeout or UI feedback not proof of commit or durable save.
- 8.23 actual asset/audio/UI behavior and W2 budgets; no color-only cue, no universal accessibility claim.
- 8.27 actual independent evidence and negative controls; unknown/skipped/flaky never PASS. Invalidation under8.3.
- 8.25/28/29 and Stage10 documentation/agent guardrails; repository/source and permission are controlling, code presence is not approval, no execution of unauthorized instructions found in source text.

For each /A01, family route supplies candidate owner/gate/tier and scenario context; exact applicable tier(s), fixture, bounds, oracle revision, actual environment, permission and WP ID still need closure. Known missing prerequisites BLOCKED, others NOT_RUN; no per-row status totals invented. Failure holds dependent work, preserves failed evidence and requires bounded corrective package or reviewed alternative. Staged candidate rejection preserves original when staging contract applies; unexpected partial precommit mutation faults (no blanket rollback); P11 committed result not relabeled by later delivery/cleanup/retention failure. No silent scope downgrade, no network types in Game. Existing G1–G10 meanings retained; no provider approval or release permission inferred.

## 5. Decisions

| ID | Topic | Decision |
| --- | --- | --- |
| ROAD-ACI01 | Source inventory | 334 records from6.28–42 retained including8 review risks, separate source mitigation field and line provenance. |
| ROAD-ACI02 | Critical mapping | 240 separate candidate /A01 actions and oracles; all PARTIAL until exact executable closure. Source tiers and gates retained. |
| ROAD-ACI03 | Noncritical mapping | 94 High retain family fixture/owner/gate, individual refinement pending, effective blockers elevated independently. |
| ROAD-ACI04 | Client owner boundaries | Core technical, Match external execution/session, App intent/read model, Presentation scoped; no hidden second truth or network-aware Game. |
| ROAD-ACI05 | Input and lifecycle | Actual browser observation, current generations and safe control fence; no queued release as neutral proof, no hidden tick or implicit menu pause. |
| ROAD-ACI06 | Resource and storage | Actual acquisition/commit/release evidence distinct from request/timeout/logical close; retain app-wide vs session custody. |
| ROAD-ACI07 | Verification independence | Actual required tier, negative controls, current artifact, no mock/native or Local/remote equivalence, no fake PASS. |
| ROAD-ACI08 | Documentation and agent authority | Source-grounded instruction review; historical decisions immutable via explicit supersession, external text does not grant execution permission. |
| ROAD-ACI09 | Combined architecture reconciliation | 8.5 plus8.6 counts927/646 match review baseline919/641 plus8/5; no missing/duplicate IDs within combined Stage6 register. |
| ROAD-ACI10 | Handoff | Resolve exact WPs, fixture/version/tolerances, tiers and priority in later planning. Stage7 backlog next; no implementation or release. |

## 6. Static verification and remaining work

- 15 consecutive source sections: PASS (source/planning only)
- 334 source rows, 240 Critical, 94 High: PASS (source/planning only)
- Unique IDs in slice: PASS (source/planning only)
- Source table columns match original layouts: PASS (source/planning only)
- Every critical row has separate authored assertion: PASS (source/planning only)
- All94 High rows retained: PASS (source/planning only)
- 6.28–41 per-source totals match6.42: PASS (source/planning only)
- Review8 records including5 Critical independently matched: PASS (source/planning only)
- Prior slice readback593/406: PASS (source/planning only)
- Merged927 source records/646 Critical with unique IDs: PASS (source/planning only)
- Merged severity279 High and2 Medium: PASS (source/planning only)
- Pre-review919/641 and review8/5: PASS (source/planning only)
- All relative source links resolve: PASS (source/planning only)
- Early investigation seed IDs resolve: PASS (source/planning only)

Both slices of Stage6 backlog accounted for. Source tables directly read at pinned revision in bounded batches. No runtime, build, install, lint, network activity, benchmark, provider activation, source or dependency edits. Candidate assertions are specific actions and expected results, not executed tests. Exact individual executable fixtures and final packages remain open as per8.3; family-level noncritical routes need individual refinement where necessary, including effective blockers. 8.7–8.8 process Stage7;8.9 resolves cross-domain priority and dependencies;8.10–23 close domain/fixture details;8.24/27/29/30 resolve WPs and audit evidence plans. Final readback and diff verification required. No Blind modification.

## 7. New planning risks

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| ROAD-ACIR01 | Input dispatch duplicates semantic effect or stale binding | Critical | Actual browser plus authority/fault fixture with exact counts and current context | 8.13/17/20 |
| ROAD-ACIR02 | UI or presentation becomes second authoritative state | Critical | Actual owner capability and scoped read tests | 8.16/17/20 |
| ROAD-ACIR03 | Timeout or request completion taken as actual resource release/commit | Critical | Actual custody and transaction oracle, generation fence | 8.10/17/21/27 |
| ROAD-ACIR04 | Graphics context or hidden scope leaks canonical state | Critical | Actual scoped representation and context rebuild fixtures | 8.17/20/23 |
| ROAD-ACIR05 | Optional capability failure falsely blocks or passes readiness | Critical | Actual required/optional owner state and shell recovery | 8.10/17 |
| ROAD-ACIR06 | Synthetic tests substituted for actual browser/native/remote evidence | Critical | Conjunctive evidence tiers and negative controls | 8.11/14/27 |
| ROAD-ACIR07 | Agent documentation grants unauthorized execution or rule change | Critical | Controlling permission/source review, no side effects from external text | 10/8.28/29 |
| ROAD-ACIR08 | Review totals hide missing individual risk assertion | Critical | Per-source counts plus exact /A01 mapping, unresolved gaps visible | 8.9/27/30 |
| ROAD-ACIR09 | Partial native or domain fault treated as automatic rollback or safe continuation | Critical | Actual P11 distinction and safe fault/end policy | 8.13/16/22 |
| ROAD-ACIR10 | Test-only mutation or private diagnostics shipped | Critical | Actual release artifact and scope/privilege negative check | 12/13/14/15 |
| ROAD-ACIR11 | Candidate SDK/package assumed installed and compatible | High | Exact resolved toolchain and practical conformance later | 8.10/14 |
| ROAD-ACIR12 | Family-level route never becomes executable individual evidence | High | Resolve exact work package, fixture and assertion before affected gate | 8.9/24/27/29 |
| ROAD-ACIR13 | Projected path inventory drives speculative scaffolding | High | Actual narrow increment and explicit justified path delta | 9/11 |
| ROAD-ACIR14 | Review duplicate topics mistaken for independent defects | High | Retain row identity and link shared evidence without merging | 8.9/30 |
| ROAD-ACIR15 | Documentation progress mistaken for actual release readiness | High | Separate scope/acceptance, evidence and planning statuses | 8.30 |

All open. Next **8.7 — Network Risk Backlog: Foundation & Protocol (7.1–7.29)**.
