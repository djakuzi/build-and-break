# Match flow, sessions and network integration

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. Projected APIs, paths, dependencies and numeric profiles are not implemented or empirically qualified unless stated as actual.

**Owner:** Client Match (ARCH-MATCH01–22 + Stage7). External session/run lifecycle, Game lifetime, action bridge, runner, scoped read models, protocol/authority/sync and Presentation coordination. Public narrow read/intent/lifecycle/viewport/preferences/status/event ports, no mutable aggregate, raw SDK/secret/Full handle. App only consumer; Core neutral tool; Presentation read-only; exact @game public API, no @engine, App or SDK import. Stage7 explicit refinements supersede conflicting 6.33 shared candidates only.

## Execution topology and lifecycle

| Mode | Simulation and transport |
| --- | --- |
| Solo | One Full Game, direct semantic submit/step/read; no protocol, loopback, room, relay, ICE or network initialization |
| Shared Host | Session owns group, Host Runtime owns only Full and shared Runner; local Player Match owns Limited + Presentation |
| Shared Guest | Player Match owns Limited + Presentation; no Full simulation |

Both shared players use identical encoded deferred protocol/actual apply path (views may differ); local pair no in-stack delivery, mutable reference shortcut or Full handle. One current Match/session, one owner generation, one exclusive drain lease per endpoint; explicit create/join only. Start prepares required assets, validated Game, scoped state, actual viewport/consumer readiness, input and inactive runner; partial failure/cancel reverse cleanup, late resources released. App startup idle no Game/network. RP1 invite private bounded parser before router, same-origin replaceState scrub to safe route; failure clears secret and denies flow, no secret in URL after intake, route/store/history.state/DOM/log. Actual observed technical identity, approved provider profile, creator admission and compatible immutable config/seat map required.

Startup 7.18/49/52: StartPrepare/Accepted/Prepared/Committed/Observed; both prepared, commit once, both observed, both per-route RunActivated 306 local Core acceptances before first shared tick. Actual 704 apply distinct consumer readiness 303. No implicit auto start or postcommit rollback. Session preparation/lobby/starting/active/interrupted/ending/closed separate Game lifecycle/mode outcome. Creator config changes invalidate readiness; host-local gameplay same protocol as guest.

## Runner, commands and input

One external monotonic main-thread runner; dt from public Game, no wall time in Game. First callback baseline; each confirmed completed P11 step subtract dt once even if subsequent projection fails. Before tick fence lifecycle/generation/continuity/safety and admit bounded eligible work; no mutation in transport callback. Solo candidate 60Hz, 4 completed ticks per callback, admitted elapsed cap100ms, discard excess whole-step external debt only, retain fractional remainder and account separately. Solo pause/rebase clears debt, no hidden catch-up. Shared max4 completed/pump, >100ms delta/debt interruption not Solo discard; host hidden interrupts, guest hidden local fence; menu not global pause. No remote time authority or skipped logical ticks.

Core captures bounded bytes/facts and wakes owner; Match validates actual endpoint/binding/seat→participant, phase/sequence/schema/scope/lease/rate before admission. Ordered eligible round-robin per-seat FIFO at shared authority, Game independently admits and revalidates P2. Local intent, transport acceptance, externalQueued/externalRejected, gameAccepted/gameRejected, committed applied/executionRejected and unknown distinct. Actual scoped correlation maps private Game identity; no global ID or claimed sender on wire. Accepted FIFO never silently cancelled, replayed or priority-reordered. 501 discrete, 502/503 complete held/neutral sample; exact originating action context and inputLeaseRef/revision, no timingHint (7.28), raw DOM or canonical hit/state. 30Hz opportunities, 50ms held refresh, <100ms pending, 250ms lease candidates. Heartbeat not lease renewal. Neutral owner-specific; actual coherent neutral/revoked proof and absence of conflicting pending work required, if impossible without prohibited step end promptly. No hidden release tick, rollback or automatic Solo fallback.

## Protocol, scoped synchronization and recovery

Exact registry 7.49: 71 original entries +605, eight contexts, 12-byte RP header, strict UTF-8 JSON except raw903, B/Q restricted exact unsequenced txn, L/T/R/X exact-next ordered sequence. Reject gap/invalid exact-next; no arbitrary RPC, unknown keys, coercion or unclosed owner leaf activation. Exact type/size/direction/phase/schema/correlation/owner predicates cumulative; leaf-blocked disabled until qualified. Core bytes only. 7.52 canonical alias mapping: 7.36 NET-RES/NET-RESR retained; 7.46 uses NET-RSRC/NET-RSRCR, source-qualified historic references. 603/604 status queries only current active after actual recovery activation, never during arm/refresh; no new execution.

Authority captures complete authorized Participant State at coherent tick0/P11, not trusted Full checkpoint. Full-first encoded projection, conditional Delta only actual retained ACK anchor/digest with exact base and validated reconstruction/apply. 704 actual applied/retained distinct consumer ready; 705 only intact ordered route. Scope loss removes obsolete facts, no hidden truncation or routine bulk; 10/8/5Hz opportunities and 8192B ordinary frame, W2 feasibility open. Limited apply complete scoped replacement, no baseline submit/step, no client prediction/extrapolation/lag rewind; read-only interpolation and local feedback. P11 actual result distinct state, receipt and lifecycle; guest silence not authority result.

Interruption stops runner/input at last coherent boundary. Same surviving Full/Run/seat, same proven binding or one atomic rotated proof commit; old-route child5s, parent180s, max2 replacement attempts/1 commit. Both scoped Full refreshes, actual704 and both1008 prepared; 1009 arm; both1008 activationObserved; actual safety and runner activation debt0 before postgate fresh702/605 context/lease and fresh press. No host migration/reload, no recovery with uncertain Full integrity, no automatic replay or fake result. Pagehide terminal even persisted, BFCache shell only, no guaranteed unload send/save. End fences/cancels, preserves committed result or explicit unknown, eligible best-effort notice <=2s then dispose scoped consumers/Presentation/Limited/Full/local pair/route/group per ownership; actual technical release separate logical close.

## Resource limits and provider gates (7.52)

Ordinary remote sender 64KiB/s burst32KiB, 96/s burst32; receiver192KiB/128 token caps, ingress128KiB/128 including reserve16KiB/16; outbound256KiB/256 including reserve32KiB/32. Bulk32KiB/s,16/s,4KiB frame/3072 raw; remote <=2.5MiB and byte/count/time/purpose preflight, Local<=4MiB and deadline, source/reassembly each4MiB; no compression. These are candidate logical limits, not native custody guarantees. Exact owner policies in 7.46/47/49/52. Nostr five approved common relays target, zero approved of30 inventory; Cloudflare STUN candidate, Google reserve, TURN disabled; no default provider/paid activation. Trystero0.27.0 conditional, private Core adapter only; raw WebRTC/PeerJS separately reviewed alternatives, no automatic fallback. Actual public SDK ordered unit/custody/native resource/HOL evidence, provider approval and viable route required.

Verify Q06 input safety, Q07/Q08 actual transport/provider feasibility and exact protocol, Q09 scope/sync, CF actual Solo and early shared actual two-computer scenario per Roadmap. This is navigation and consolidated ownership, not complete executable wire schema or risk closure.

## Source trace

- [6.33 ARCH-MATCH01–22](../../../../stages/06-architecture/33-match-and-session-architecture.md)
- [7.48 integrated owner flow](../../../../stages/07-networking/48-complete-network-integration.md)
- [7.49 exact registry and leaves](../../../../stages/07-networking/49-complete-protocol-and-public-contracts.md)
- [7.50 dependency graph](../../../../stages/07-networking/50-complete-networking-project-structure.md)
- [7.51 testing](../../../../stages/07-networking/51-network-testing-architecture.md)
- [7.52 canonical explicit network refinements](../../../../stages/07-networking/52-networking-architecture-review.md)
- [8.13 semantic safety](../../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md)
- [8.14 transport](../../../../stages/08-roadmap/14-transport-and-infrastructure-feasibility-plan.md)
- [8.15 sync](../../../../stages/08-roadmap/15-state-sync-and-performance-feasibility-plan.md)
- [8.20 shared slice](../../../../stages/08-roadmap/20-early-shared-vertical-slice.md)
- [Game scoped capability](../../../../game/sections/participant-state.md)
- [Core tool boundary](core-flow.md)
- [Input](input-flow.md)
- [Presentation](presentation-flow.md)
