# Rivet Paradox — Early Shared Vertical Slice

## 8.20 — Early Shared Vertical Slice

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main f05a6647697a75c4105a2914828570dad193d237.  
**Status:** Production milestone planning only; Q13/Q14/M06 NOT_RUN.  
**Sources:** [07-networking/18-session-start-and-lifecycle.md](../07-networking/18-session-start-and-lifecycle.md), [07-networking/28-command-scheduling-and-ordering.md](../07-networking/28-command-scheduling-and-ordering.md), [07-networking/29-command-results-and-input-recovery.md](../07-networking/29-command-results-and-input-recovery.md), [07-networking/42-reconnection-and-session-recovery.md](../07-networking/42-reconnection-and-session-recovery.md), [07-networking/43-match-interruption-and-host-failure.md](../07-networking/43-match-interruption-and-host-failure.md), [07-networking/48-complete-network-integration.md](../07-networking/48-complete-network-integration.md), [07-networking/49-complete-protocol-and-public-contracts.md](../07-networking/49-complete-protocol-and-public-contracts.md), [07-networking/51-network-testing-architecture.md](../07-networking/51-network-testing-architecture.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [07-network-risk-backlog-foundation-and-protocol](07-network-risk-backlog-foundation-and-protocol.md), [08-network-risk-backlog-sync-and-recovery](08-network-risk-backlog-sync-and-recovery.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [14-transport-and-infrastructure-feasibility-plan](14-transport-and-infrastructure-feasibility-plan.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md), [17-client-and-presentation-foundation](17-client-and-presentation-foundation.md), [19-energy-signals-combat-and-destruction](19-energy-signals-combat-and-destruction.md).

## 1. Objective and dependencies

M06 proves first small actual two-participant shared Sandbox loop before full Solo completion. Q13 requires actual Q12,Q06,Q09 and relevant Q01/Q10/Q11 evidence; Q14 additionally actual Q13,Q07,Q08 for exact approved transport/profile. Q15 integrated W1/W2 follows Q09,Q12,Q14; preliminary measurements here not Q15 exit. Q16 complete domain/Solo/Blueprint follows Q14,Q10, Q17 complete shared modes/Arena follows Q16,Q15. No circular dependency on complete G3/G4/G7 or complete Solo. All22 MVP features/14 AC retained; 72 registry IDs unchanged, exact supported owner leaves only. No source, npm install, browser or network trial, provider approval/activation, CI or Blind change in Stage8.

Alternatives: direct Host Full Game UI or object-reference loopback (reject); remote-first with unqualified adapter (reject); full modes before shared seam (reject); same byte protocol via controlled Local first, then actual approved Remote, one Authority and two Player Matches (accept). No new product mode, backend, registration, mandatory paid TURN, rollback/prediction or host migration.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-SVQ01 | Separate Q13 and Q14 acceptance |
| ROAD-SVQ02 | One Authority and two Player Matches |
| ROAD-SVQ03 | Encoded scheduled Local route |
| ROAD-SVQ04 | Enabled exact protocol subset only |
| ROAD-SVQ05 | Private invitation and explicit approval |
| ROAD-SVQ06 | Frozen consent and unique start transaction |
| ROAD-SVQ07 | Two actual startup barriers |
| ROAD-SVQ08 | Scoped initial and ordinary Full state |
| ROAD-SVQ09 | One authoritative external runner |
| ROAD-SVQ10 | Causal per-seat FIFO and parity arbitration |
| ROAD-SVQ11 | Actual admission/result ledger |
| ROAD-SVQ12 | Lease and domain safety evidence |
| ROAD-SVQ13 | State-only resync versus interruption |
| ROAD-SVQ14 | Stopped same-binding recovery |
| ROAD-SVQ15 | Verified replacement and one proof rotation |
| ROAD-SVQ16 | Actual recovery activation and fresh input |
| ROAD-SVQ17 | Physical route and evidence separation |
| ROAD-SVQ18 | Scoped M06 handoff without W2 claim |

## 3. Work packages

SV01–SV12 local plan IDs, final WPs later8.24/25/29. 12 nodes, 11 hard internal edges, acyclic. Serial integration chain is a dependency of exit artifacts, not restriction on independent preparatory design/pure fixtures or actual Q07/Q08 qualification work. SV09 is separate Q13 exit, not blocked by external provider. SV10 entry also Q07/Q08. Every package records actual allowed paths, exact profile/owner, prerequisite evidence, revision, fixture/oracle, failure disposition and observed evidence.

| ID | Hard internal predecessor | Checkpoint | Owner | Required output |
| --- | --- | --- | --- | --- |
| SV01 | — | Q13 | Architecture / Match | Freeze exact enabled thin profile and Q12/Q06/Q09 evidence |
| SV02 | SV01 | Q13 | Match Protocol | Actual closed registry subset, strict codec/routing and bounded queues |
| SV03 | SV02 | Q13 | Core Transport | Actual scheduled Local pair, owned bytes and settlement/fault contract |
| SV04 | SV03 | Q13 | Match Session / Authority | Restricted admission, lobby/start transaction and inactive Full candidate in controlled Local harness |
| SV05 | SV04 | Q13 | Match Sync / Player | Two independent Limited factories, scoped initial state and both startup barriers |
| SV06 | SV05 | Q13 | Match Authority / Player | Actual command/held/result ledger and single runner, causal scheduling |
| SV07 | SV06 | Q13 | Match Sync / Presentation | Full-first ordinary publish/apply, events, scope and bounded resync |
| SV08 | SV07 | Q13 | Match / Game / Verification | Interruption, actual safe neutral proof or end, Local recovery and cleanup |
| SV09 | SV08 | Q13 | Verification | Actual two-player Local fixture and Q13 dossier |
| SV10 | SV09 | Q14 | Core Transport / Session / App | Approved Q07/Q08 actual remote profile and invitation/admission wiring |
| SV11 | SV10 | Q14 | Match / Verification | Same gameplay on two physical computers; same-route and verified replacement recovery or safe end |
| SV12 | SV11 | Q14 | Architecture / Performance | M06 dossier, preliminary measurements and Q15/Q16 handoff |

## 4. Composition and transport parity

Solo one Full Game direct semantic path, no protocol/transport creation; actual factory trap retained. Host Session owns group/admission/recovery and private credentials; Host Runtime owns exactly one Full Game and one authoritative runner. Host Player Match owns independent Limited Game and Presentation, through same encoded protocol over Local pair as Guest Player Match over Remote. Guest owns no Full Game/runner. One published player-facing Match per app; controlled Q13 harness has two isolated Player owners using Local endpoint pairs with same normal player ports, may use test fixture composition with no external SDK. This is not a new local multiplayer product mode or second UI in production Host. Both use actual protocol, not direct semantic shortcut. Q13 proves application-level lifecycle and same Local contract, not SDK identity/cryptographic or physical route conformance. Actual Remote wiring and normal UI in Q14; no weakened admission rule reused in production. Test-only controlled identities and fault harness explicitly scoped.

Game/Engine source-neutral; Game knows semantic participants/rules/context only. Core neutral technical endpoint/group/owned byte lane/callback settlement, no application DTO/role. Match owns closed protocol/authority/session/sync. Presentation Game type-only scoped copied facts; App narrow read/intent, no raw Game/SDK/secret. Preserve6.41/7.50 owner paths; exact actual leaf changes only, no broad empty scaffold. Candidate roots client/src/core/transport, client/src/match/{protocol,session,run,authority,sync} as canonical tree resolves, actual owner tests and narrow app intent. Verify path/import/SFC/declaration/reexport/dynamic closure before implementation. One drain lease per endpoint, no double release. Shared immutable definitions allowed, mutable worlds not shared.

Local pair copies/owns actual encoded bytes, scheduled bounded FIFO delivery, no sender stack receiver call; same exact descriptor, runtime validation, direction/context/seq, semantic gate, outcome ledger and logical resource policy. No synthetic SDK PeerId or network-rate emulation claim. Separate local offer, local settlement, actual receiver observation and Game P11. Native callback only captures bounded facts/bytes and wakes owner; no direct dispatch into Game. Actual Remote adapter remains conditional on pinned published SDK and approved profile8.14. No provider from invitation.

## 5. Enabled protocol and admission

Freeze profile against7.49 plus7.52 overrides. Every enabled ID requires exact outer schema AND concrete approved owner leaf, runtime validator, closed phase/direction/context/size/class/correlation/causal rule, bounds and negative fixtures; no generic RPC or extra message. 72 IDs reserved, this table is required flow families, not assertion all their variants enabled. Close exact dependencies (bulk/control/status/closing/error) before execution; if mandatory leaf absent hold relevant trial, not invent it. 703 disabled in initial Full-only profile; 1105 disabled until exact safe reason/correlation. 603/604 only actual active after recovery.

| Flow | Registry family | Required use |
| --- | --- | --- |
| Join/admit | 101–109 | Restricted B actual observed candidate, exact compatibility, prepared/accepted/committed/observed |
| Lobby | 201–206 | Public two-seat projection, current revision and consent, ready desired-state operation |
| Start | 301–309 and exact registered abort/status variants | Locked consent, two actual prepared/observed, ordered activation |
| State | 701/702/704/705 | Initial/ordinary/recovery complete scoped Full, actual applied evidence, eligible state-only repair |
| Input/results | 501–503,601–605 | Exact semantic intent, lease, actual admission/committed result/status |
| Time | 401–403 | Actual liveness/tick mapping; advisory not authority |
| Recovery | 1001–1012 | Restricted Q replacement proof, current exact transaction status, R prepared/arm/observed |
| Ending | 1101–1104 and approved registered variants | Explicit interruption/leave/end and actual outcome evidence |
| Transfer | Exact purpose-bound X descriptors in7.49 | Initial/recovery/resync only as authorized, bounded complete document |

Strict actual frame bytes and12B header per7.49, closed JSON leaves, finite bounds, exact route and current scope before effects. B/Q no ordinary sequence, L/T/R/X exact registered seq at root; exact-next sequence only, old retired context dropped without current cursor movement, exact duplicate no repeat, gap/malformed current frame faults, no skipped seq or buffer until arbitrary future. Sequence is not logical tick/ordinal/state freshness. Unknown or invalid phase denied/fault per exact policy. Required outbound reserved before irreversible effect; bounded ingress/outbound and actual custody, no silent accepted drop. Exact identity from actual route not peer payload; semantic participant mapped by Authority, no Host privilege. Core local/remote same origin semantics with distinct technical identity.

Q14 actual invitation RP1 fragment handled privately before router, bounded parse and same-origin safe URL replacement, no secret in history.state/DOM/log/Pinia/route; scrub fail blocks automatic flow. Explicit create/join, approved service profile, observed endpoint, current compatibility and creator approval one guest seat. No automatic membership from SDK open/DTLS/invite label. Reject stale or concurrent approval, third participant, mismatched build/config/schema/profile, malformed or expired context. Exact B commitment and observed barrier before lobby; private memory-only proof. Q13 uses controlled Local observed endpoint and same owner transaction semantics where applicable, no live external access, no crypto conformance claim. Lobby current consent/config revision invalidates both ready; explicit creator Start, no auto-ready or implicit game on route.

## 6. Startup — no first tick until actual barrier

Freeze exact roster/config/consent/release agreement; unique StartTxnId, RunId, AuthorityId; duplicate same request returns immutable evidence, no second Full. Cheap checks before expensive acquisition. Full factory actual coherent tick0, neutral initial held state, inactive runner/debt0. One owned Local pair, exclusive route leases. Generate independent authorized InitialState per participant at same tick0, local first then other, actual staging released before next capture within aggregate budget. No Full checkpoint/native handles/global allocators or hidden facts. Each Player creates independent Limited, actual initial state and required consumer/read/input/view resources ready, no gameplay input/step. 704 actual applied evidence separate from 303 readiness.

| Barrier | Exact condition | Effect |
| --- | --- | --- |
| Prepare | 301/302 exact frozen agreement, both actual303 with respective initialStateRef | Eligible to commit, no step |
| Commit | Owner checks both303/current routes/consent/resources; one304 per route | Irreversible start decision, still no step |
| Observe | Both305 exact current prepared and committed candidates | Eligible to arm, no step |
| Offer | Both306 accepted into bounded Core path, ordered before later state/results | Actual authority gate, not remote receipt |
| Run | Recheck current gate, origin/debt0, first full dt due | Only Authority steps, fresh local input after validated306 plus current eligibility |

One route receiving306 early does not permit authority admission before both offers accepted; explicit notActive. No ACK-of-ACK added. If already committed and gate incomplete -> close, no lobby rollback/no fabricated result; after actual gate active -> interruption even before first tick. Precommit abort only return lobby when exact participating route abort observation/release known, context remains eligible, fresh readiness epoch; else close. Actual observed/unknown local statuses separate. Start parent180s host from lock, guest from accepted prepare; child30s preparation/120s initial readiness/15s commit-observation-activation clipped, retry exact txn at1/2s within parent, no preparation debt. Abort cleanup candidate5s per7.18. Q13 fault injection withhold each gate in turn.

## 7. Authoritative progression and commands

One main-thread runner, fixed60Hz, max4 confirmed steps/pump; shared elapsed/debt>100ms interruption, not Solo silent debt drop/catchup. At pump entry verify lifecycle, actual route and safety; bounded ingress drain32 units/64KiB, seal currently validated candidate cutoff; arrivals after cutoff next pump. Before each due tick recheck current gates, expiry and genuine context. One per-seat causal occurrence order across501/502/503. Round-robin eligible heads, first creator on odd nextTick and guest on even, no deliberate extra delay, no wait for peer, no cheaper later head overtaking predecessor. No client targetTick/timestamp/RTT authority. Game accepts owned FIFO and revalidates P2, P11 sole actual committed truth. Actual committed dt consumed once even if subsequent projection/send fails; fault/unknown stop, no reexecution. No remote or Limited step, no shared direct Host command. Local view/input/picking advisory.

501 exact commandRef operationOrdinal/requestId + current ActionContextRef and closed semantic leaf; Match resolves actual route to semantic participant and genuine current Game context, never refresh old target to make eligible. Preserve aim-click causality. Player unsent lifetime250ms and Authority external candidate250ms from validated receipt, independent clocks, equality expired; accepted Game work not expired/cancelled by Match. Reserve required compact receipt before submit, call once; 601 admission stages distinct from602 actual committed result. 32 pending/128 terminal per participant, terminal detail2KiB logical, terminal min(120s,capacity eviction); pending never silently evicted. 603/604 bounded exact status after active only, never automatic retry/new ID/unknown=rejection. Snapshot diff not proof of result; actual activation may be no-op or process initiation, not achieved physical goal. Retain per-run participant high-water, exact pending/outcome and event high-water.

502 complete eligible semantic held sample, 503 exact approved neutralize kind, unpredictable16B lease ref distinct from action context, positive increasing revision per lease. 30Hz opportunity,50ms refresh,250ms lease and100ms validated external held freshness candidates; duplicates/stale/heartbeat never renew. 605 exact actual eligible input evidence. New lease only actual current permission and neutral/revoked proof, no conflicting accepted effect. Discrete and held causal transitions preserved unless equivalent coalescing proven without crossing dependent operation. No automatic repeat per tick or substep; Game P3 actual held state. Q06 applies before next step. Old physical press not reused after context/lease/scope change.

## 8. Full-first sync and resource budgets

Capture owned per-recipient authorized projection before serialize at tick0/P11, explicit identity ref, epoch, ordinal and tick; same tick newer ordinal valid. Host and Guest may have different scope. Independent strict Full codec and actual safe Limited candidate apply; no native restore, no generic patch, hidden placeholders or authority by visual. Scope loss purges obsolete views/context/input; 704 only actual apply, consumer readiness separately. Events actual scoped causal facts and distinct outcome ledger, no fabricated action success. Ordinary 10/8/5Hz opportunities and actual UTF8 size incl metadata. Full-only profile first; if required ordinary Full doesn't fit, hold profile and qualify lossless change/conditional exact-base Delta via8.15, never routine bulk workaround or truncated scope. Delta enabled only separately verified profile. No prediction, rewind, extrapolation or Host artificial delay. State age500ms degrade,1000ms fence affected target-dependent input; fresh grant/press after eligibility. Interpolation authorized visual only.

| Budget | Baseline candidate |
| --- | --- |
| Ordinary max frame | 8192 B including header |
| Remote ordinary sender | 64KiB/s; burst32KiB/32;96 units/s |
| Aggregate outbound | 256KiB/256 incl32KiB/32 mandatory reserve |
| Ingress | 128KiB/128 incl16KiB/16 reserve |
| Bulk | 32KiB/s,16 units/s,raw3072B/frame<=4096B |
| Document / staging | Remote<=2.5MiB, Local<=4MiB; source/reassembly each4MiB logical, parent clipped |
| Transfer preflight | max((S+526*ceil(S/3072))/32768,ceil(S/3072)/16)+10<=min(120,remaining parent seconds) for remote, actual purpose/limits also apply |

Actual native copies/SDK custody and HOL separate from logical caps. No additional unbounded queues; pressure adapts cadence, not safety, mandatory stall escalates. Actual encoded bytes, both directions, CPU/heap/native counts; 8.14/15 exact budgets prevail.

705 state-only resync only current intact ordered eligible route, recoverable missing base/valid recoverable discrepancy with old integrity proven; invalid current Full or unknown integrity faults, no generic retry. One outstanding repair, total120s clipped, first response5s, max2 accepted same-ref offers, one retry after2s only before response and intact order, <=2 new incidents/rolling60s, third escalates; current full and actual704, affected fence/readiness proof. Continuity gap or actual shared stop uses distinct recovery/end, never resync to skip seq.

## 9. Interruption and recovery

Authority-observed actual current required route/consumer/safety/runner loss -> stop ordinary admission both routes, observe any in-flight synchronous step actual P11/fault, stop at next safe idle before any new step; preserve tick, Game pending FIFO, condition/energy/latches/timers and actual results. Game pause only eligible lifecycle, runner stop mandatory. Local Guest loss fences its view/input, does not imply actual Authority stop; signaling-only loss healthy route not automatic interruption. No host-only continuation. No hidden neutralization step, temporary resume, manual queue clear, restore, forged release or arbitrary reset. Actual neutral/revoked and no conflicting accepted pending work required at coherent stopped boundary. Queued release/ACK/velocity zero not proof. If proof impossible baseline end promptly, not wait180s for nonexistent safe transition. Full integrity unknown -> fault/end, no restore from participant state.

### Same binding and replacement

Same-route positive actual usability plus intact accepted ordered continuity within5s, preserve seq/generation/proof. Unknown accepted hole retire route, never reset sequence in place. New actual endpoint Q restricted1001–1007: original verified Guest and original surviving Authority/Session/Run/seat/agreement, live private current32B proof, current incident and old route fenced; explicit one provisional transaction. Proposed generation+1, pending proof not valid before commit, exact owner-serialized commit increments once and rotates proof/retire old, fresh wire seq only committed binding. No ordinary R until actual1007 observed; exact Q same transaction status bounded. Lost committed receipt with endpoint gone -> end, no dual secret or guessed retry. No reload/cross-device/host migration or replacement guest. No secret in URL/log/storage. Q13 simulated replacement endpoint proves owner state machine only; Q14 actual physical route and verified identity/proof required.

Parent recovery180s from first respective observation, same-route child5s, new endpoint30s, Q15s, refresh120s, activation15s clipped; max2 endpoint attempts/incident, cooldown2s, one successful commit/incident, no parent reset; <=2 new incidents per rolling60s, third ends per7.42/43. Same route observation separate from attempt count. No actual provider retry beyond approved bounds.

### Actual activation barrier (not startup)

| Order | Required evidence |
| --- | --- |
| 1 | Original Full stopped coherent, actual safe neutral/revoked proof and current verified route |
| 2 | Both fresh authorized702 at stopped tick with actionContext unavailable; actual704 applied (retained if approved Delta) |
| 3 | Both1008 prepared after actual consumer readiness, exact state/txn |
| 4 | 1009 exact arm both routes, both1008 activationObserved; input remains fenced |
| 5 | Authority rechecks proof/routes/deadline and activates at same tick, debt0 |
| 6 | Fresh ordinary702 action context and eligible605 neutral lease; fresh press only |

1009 receipt not actual resumed progression. Preserve semantic command high-water, pending/terminal ledger and actual Game FIFO, publication epoch/ordinal unchanged for continuing Full; recovery702 exact high-water metadata, next ordinal=max(existingNext,highWater+1); forward gap>32 fails unless approved nonexecuting reconciliation. No fabricated outcomes, 603/604 only after active. State swap invalidates old Limited contexts/visuals, no double apply after consumer fault. Actual postcommit outcome preserved, no replay. Test recovery success with genuinely safe neutral fixture AND mandatory unsafe pending activation ending fixture. A safe end is correct oracle for impossible recovery, not proof successful reconnect. Q14 requires actual eligible successful recovery case, failure case separate; unavailable verified path blocks relevant exit.

## 10. First shared fixture SV-S01 and verification

Use actual accepted ED-S01 narrow profile, two distinct semantic participants in one authored small shared Sandbox yard, explicit ownership/permissions and supported construction/held/result/event/state leaves. Freeze actual geometry/definitions and scope oracle; no final content or Arena scoring. Both start from coherent tick0, no prebuilt user machine shortcut. Normal player ports: each places allowed part, same eligible contested mount case (only if actual admission permits both, otherwise approved legitimate conflict), actual FIFO applied/rejected results; each observes only permitted current facts. Cooperatively assemble and operate approved RP-P01 machine with actual battery/signal/work and seat binding, second participant performs permitted construction/interaction; no shared-control assumption. Actual load-driven sacrificial break, P8 topology and surviving poses, same-session improve/reconnect via approved commands. Role swap, compare scope and actual effects, no Host privilege. Test denied cross-participant target and revoked scope, no hidden state in encoded bytes. Retain actual one authority P11 trace and per-recipient exact publication/result correlation. Fixture need not duplicate entire M05 usability route or complete Arena; must exercise real shared build/use/break/improve and supported control safety.

| Trial | Actual requirement |
| --- | --- |
| ST01 | Local two independent Player owners and one Full, actual encoded byte route, no direct object access |
| ST02 | Admission/consent/start gate positive and withheld/faulted phase cases |
| ST03 | Both ordinary actions, current permission and deterministic eligible FIFO conflict, actual601/602 |
| ST04 | Actual powered use, scoped Full apply, split and same-session improvement, scope shrink |
| ST05 | Duplicate/unknown/oversized/malformed and stale route/action/lease, exact no extra effect |
| ST06 | Intact state-only repair vs continuity failure; actual704 and consumer readiness |
| ST07 | Safe stopped recovery and unsafe pending held/release case ending without hidden step |
| ST08 | Actual approved Remote normal create/join by code/link on two physical computers, same gameplay |
| ST09 | Actual same-route/replacement where supported, verified identity/credential rotation and fresh lease, role swap |
| ST10 | Host/Guest lifecycle, terminal/unknown evidence, actual cleanup and preliminary size/CPU/latency |

Q13 ST01–07 plus Local lifecycle evidence; controlled fault adapters permitted for injection but actual Game, codec and Local transport required. Q14 ST08–10 plus repeat applicable ST01–07 on actual approved route. Q14 two physical computers, LAN and supported distinct ISP route as8.14, not two browser contexts on one machine; three independent technical runs per required scenario candidate, report all failures/unknown/unavailable and exact approved profile. Preliminary 8.14 route probes not integrated Q15 measurement or global success claim. Actual recovery/new endpoint trial only controlled authorized interruption, no public provider load or unsupported API. If unavailable, BLOCKED/NOT_RUN not inferred. Preliminary W0/small/W1 where actual fixture supports; integrated W1/W2 via8.15 Q15 separate. Capture actual wire size, cadence, HOL, native memory, outcome latency, separate setup/terminal counts; no W2 inferred. Actual browser focus/hidden/pagehide/BFCache/reload: Guest local fence, Host shared stop, pagehide terminal even persisted, shell-only return; no guaranteed unload send. End preserves actual domain outcome or unknown, no invented winner/Solo conversion, best-effort notice<=2s, dispose player presentation/limited, Full/local pair/route/group per owned dependencies. Close timeout not release, one unresolved retired group quarantine, late callback settles old custody only.

## 11. Assertion register

20 candidate assertions, 109 distinct original risk IDs checked in8.7/8.8. All PARTIAL / NOT_RUN / BLOCKED; exact source row oracle and closure preserved.

| Assertion | Package | Original risks | Action/oracle |
| --- | --- | --- | --- |
| SV-A01 | SV01/09 | NET-PROTR02,NET-PROTR03,NET-PROTR04,NET-CMDR01 | Actual source/declaration graph, Solo factory trap and Local/Remote same protocol; no Full ref in Player or App |
| SV-A02 | SV02 | NET-PROTR05,NET-PROTR06,NET-PROTR07,NET-CMDR04,NET-SEQR10 | Closed enabled leaves, actual bytes/direction/phase/context, malformed exact-next faults, no default dispatch |
| SV-A03 | SV03 | NET-SEQR08,NET-SEQR09,NET-SEQR11,NET-SEQR17,NET-PERFR06 | Local deferred copied FIFO and bounded ingress/outbound, no in-stack effect, acceptance not receipt, explicit overflow |
| SV-A04 | SV04/10 | NET-IDR02,NET-IDR03,NET-ADMR01,NET-ADMR02,NET-ADMR06,NET-ADMR07 | Observed origin/explicit approval and current compatible candidate; third guest, stale consent/proof deny, no Game/network identity conflation |
| SV-A05 | SV04 | NET-STARTR01,NET-STARTR02,NET-STARTR03,NET-STARTR05,NET-STARTR07 | One Full tick0, frozen config/roster, duplicate Start no new instance, exclusive drain and actual ownership |
| SV-A06 | SV05 | NET-STARTR08,NET-STARTR09,NET-STARTR10,NET-STARTR12,NET-STARTR14 | Separate scoped initial state and actual Limited factory/consumers; local-first serial staging, no hidden facts or solver step |
| SV-A07 | SV05 | NET-STARTR15,NET-STARTR16,NET-STARTR17,NET-STARTR18,NET-STARTR19,NET-STARTR20 | Withhold each required303/305/306 gate; zero ticks until complete, postcommit failure close, no startup debt |
| SV-A08 | SV06 | NET-CMDR02,NET-CMDR03,NET-CMDR05,NET-CMDR06,NET-CMDR07 | Actual action context and origin mapping; preserve look/click order, wrong participant/stale ref denied, no refreshed target bypass |
| SV-A09 | SV06 | NET-INPR01,NET-INPR04,NET-INPR05,NET-INPR06,NET-RELR09,NET-RELR14 | Actual FIFO conflict and monotonic result stages, duplicate/unknown never repeat, postcommit send failure preserves P11 |
| SV-A10 | SV06 | NET-INPR10,NET-INPR11,NET-INPR12,NET-INPR13,NET-RELR21 | Actual held sample freshness/revisions/lease and release reserve; stale/duplicate not renew; no repeated effect per substep |
| SV-A11 | SV07 | NET-SYNCR01,NET-SYNCR02,NET-SYNCR03,NET-SYNCR04,NET-SYNCR05,NET-FULLR04 | Actual authorized per-recipient P11 Full, scope shrink purge and coherent split, no shared baseline/native checkpoint |
| SV-A12 | SV07 | NET-SYNCR06,NET-SYNCR07,NET-FULLR06,NET-FULLR07,NET-FAILR09 | Same tick newer ordinal and exact704 apply, reject conflicting/invalid current frame; intact state-only resync distinct from seq fault |
| SV-A13 | SV08 | NET-FAILR13,NET-FAILR14,NET-FAILR15,NET-FAILR16,NET-RECOR22,NET-RECOR23 | Interrupt while nonneutral and pending activation/release; preserve FIFO, actual neutral proof or prompt nonadvancing end, no hidden tick |
| SV-A14 | SV08/11 | NET-RECOR05,NET-RECOR15,NET-RECOR17,NET-RECOR18,NET-RECOR25 | Intact route preserves seq; exact stopped full apply then consumer ready, both1008 prepared/observed before actual runner activation |
| SV-A15 | SV11 | NET-RECOR01,NET-RECOR02,NET-RECOR07,NET-RECOR08,NET-RECOR09,NET-RECOR10,NET-RECOR11,NET-RECOR13 | Actual verified replacement Q handshake, one commit/rotation and receipt, old proof/binding retired, lost commit on vanished route ends |
| SV-A16 | SV08/11 | NET-RECOR19,NET-RECOR20,NET-RECOR21,NET-RECOR24,NET-SEQR20 | Preserve operation high-water and exact pending results, 603/604 only after active, fresh lease/press; no replay |
| SV-A17 | SV10 | NET-SECR01,NET-SECR02,NET-SECR05,NET-SECR06,NET-SECR07,NET-PERFR01 | Actual approved profile and observed SDK origin, invite private parse/scrub, no secret log/route/store, no unapproved egress |
| SV-A18 | SV11 | NET-FAILR01,NET-FAILR05,NET-FAILR06,NET-FAILR20,NET-FAILR23,NET-FAILR24 | Physical route outcomes and interruption, one-way/signaling distinction, local knowledge not remote pause, lifecycle cleanup/quarantine |
| SV-A19 | SV09/11 | NET-PERFR02,NET-PERFR04,NET-PERFR05,NET-PERFR07,NET-STARTR11 | Same actual build/use/break shared fixture on Local and Remote, complete scope/actual encoded bytes and parent deadlines, no truncation |
| SV-A20 | SV12 | NET-PERFR24,NET-PERFR28,NET-PERFR30,NET-RECOR03,NET-RECOR04 | Scoped Q13/Q14 evidence separated from W2/full modes; all attempts, actual physical devices, no reload/host migration or false pass |

Evidence A actual source/declaration/SFC closure; U/P codec/identity/clock/ledger invariants; I actual Game/Match/encoded Local; F faults and missing gates; E actual browser; N actual approved physical route and SDK; B preliminary measurements. Record exact commit/lock/schema/profile/definitions, fixture, actual observed endpoint/seat relationship via safe aliases, actual tick/outcome/state identity, byte and timing bounds, cleanup evidence, device/browser/route/clock and all failure/unknown denominators. No secrets/hidden state dumps. Local cannot substitute N. Relevant changes invalidate affected evidence. Final individual risk mapping8.24/25/27/29.

## 12. Exit and next milestone

Q13 actual SV01–09 with exact enabled profile, one authority/two Player Matches, actual build/use/break/improve, startup and recovery/end gates, scope and actual results, source neutrality. Q14 actual SV10–12 on approved Q07/Q08 physical route, repeat scoped gameplay and successful eligible recovery plus unsafe end, actual custody/cleanup and normal browser create/join. If Q13 passes and Q14 blocked, record independently; M06 exit held. G7-local/remote scoped evidence only, not full G7, Arena or Q15/W2. Full G1–4 BLOCKED and G5–8 NOT_RUN at planning time. No risk closed. Actual Q14/Q10 handoff to8.21 Q16 complete Solo/Blueprint, Q15 integrated performance proceeds when exact prerequisites met; Q17 later. No full solo prerequisite to first shared proof. Do not silently drop P2P, required scope or unsafe recovery condition to pass. Review alternative adapter/contract only via qualified decision. Static 12 nodes/11 known hard edges no cycle; 20 assertions/109 source IDs. Actual enabled schema leaves, provider approval, devices, physical routes, actual safety/bytes/latency/custody and usable fixtures remain unresolved. No code, tests, provider activation, config/lock/CI/Blind modification.

## 13. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-SVQR01 | Local shortcut bypasses codec and origin checks | Critical | Actual scheduled owned byte route and shared registry |
| ROAD-SVQR02 | Full mutable state exposed to host player | Critical | Separate factory and scoped state only |
| ROAD-SVQR03 | Incomplete owner leaf enabled by outer schema | Critical | Exact supported profile default deny |
| ROAD-SVQR04 | Malformed current seq silently skipped | Critical | Fault current route, no generic repair |
| ROAD-SVQR05 | Local acceptance confused with remote receipt | Critical | Separate technical and domain evidence |
| ROAD-SVQR06 | Guest approval races seat reservation | Critical | One current candidate and exact observed origin |
| ROAD-SVQR07 | Invite secret persists in router/log | Critical | Private parse/scrub before router and explicit intent |
| ROAD-SVQR08 | Duplicate Start creates another authority | Critical | Unique immutable transaction and ownership |
| ROAD-SVQR09 | First step before both observations and offers | Critical | Exact startup barrier, debt0 |
| ROAD-SVQR10 | Partial commit returns to lobby | Critical | Fail closed after commit |
| ROAD-SVQR11 | Per-seat scheduling loses causal predecessor | Critical | Cutoff and eligible FIFO heads |
| ROAD-SVQR12 | Uncertain result replayed as new operation | Critical | Preserve high-water and exact status |
| ROAD-SVQR13 | Held refresh renews stale lease | Critical | Exact eligible revision and actual deadline |
| ROAD-SVQR14 | Projection contains hidden state or mixed tick | Critical | Independent scoped oracle and immutable boundary |
| ROAD-SVQR15 | Full overflow triggers silent scope deletion | Critical | Measure actual bytes, block profile or qualify alternative |
| ROAD-SVQR16 | State-only repair used to ignore continuity hole | Critical | Separate fault/recovery classification |
| ROAD-SVQR17 | Recovery advances hidden release-only tick | Critical | Actual nonadvancing safety or prompt end |
| ROAD-SVQR18 | Rebind rotates credentials twice or resurrects old binding | Critical | Exact one commit and same-transaction receipt |
| ROAD-SVQR19 | Recovery arm receipt enables premature input | Critical | Both observed and actual activation then new lease |
| ROAD-SVQR20 | Host disappearance converted to Solo or winner | Critical | Explicit end/unknown, retain only actual domain outcome |
| ROAD-SVQR21 | Physical device/provider evidence unavailable | Critical | Block Q14, retain Q13 independently |
| ROAD-SVQR22 | Preliminary shared fixture mistaken for W2/Arena | Critical | Scoped gates and separate Q15/Q17 |
| ROAD-SVQR23 | Two-role local harness mistaken for product UI | High | Ordinary remote UI separate, no third player or new mode |
| ROAD-SVQR24 | Actual native cleanup unknown despite logical close | Critical | Owned counters, quarantine and no false release |
| ROAD-SVQR25 | Small sample latency generalized to all networks | High | Record exact profile, denominators and unknowns |

All open. Next **8.21 — Singleplayer & Blueprint Completion**.
