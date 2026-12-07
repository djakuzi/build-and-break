# Rivet Paradox — Multiplayer & Arena Completion

## 8.22 — Multiplayer & Arena Completion

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main bcd4caffb873e51b8e69a564c33b01334682272e.  
**Status:** Production milestone planning only. Q17/M08 NOT_RUN.  
**Sources:** [02-game-design/14-game-modes.md](../02-game-design/14-game-modes.md), [02-game-design/17-mvp.md](../02-game-design/17-mvp.md), [04-ui-ux/04-session-and-lobby.md](../04-ui-ux/04-session-and-lobby.md), [06-architecture/23-environment-modes-and-resources.md](../06-architecture/23-environment-modes-and-resources.md), [07-networking/14-room-and-invitation-architecture.md](../07-networking/14-room-and-invitation-architecture.md), [07-networking/17-lobby-architecture.md](../07-networking/17-lobby-architecture.md), [07-networking/18-session-start-and-lifecycle.md](../07-networking/18-session-start-and-lifecycle.md), [07-networking/29-command-results-and-input-recovery.md](../07-networking/29-command-results-and-input-recovery.md), [07-networking/35-gameplay-state-and-event-synchronization.md](../07-networking/35-gameplay-state-and-event-synchronization.md), [07-networking/42-reconnection-and-session-recovery.md](../07-networking/42-reconnection-and-session-recovery.md), [07-networking/43-match-interruption-and-host-failure.md](../07-networking/43-match-interruption-and-host-failure.md), [07-networking/45-network-security-and-privacy.md](../07-networking/45-network-security-and-privacy.md), [07-networking/47-network-performance-and-infrastructure-budgets.md](../07-networking/47-network-performance-and-infrastructure-budgets.md), [07-networking/49-complete-protocol-and-public-contracts.md](../07-networking/49-complete-protocol-and-public-contracts.md), [07-networking/51-network-testing-architecture.md](../07-networking/51-network-testing-architecture.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [01-scope-and-acceptance-baseline](01-scope-and-acceptance-baseline.md), [03-risk-prioritization-and-evidence-model](03-risk-prioritization-and-evidence-model.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [07-network-risk-backlog-foundation-and-protocol](07-network-risk-backlog-foundation-and-protocol.md), [08-network-risk-backlog-sync-and-recovery](08-network-risk-backlog-sync-and-recovery.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md), [14-transport-and-infrastructure-feasibility-plan](14-transport-and-infrastructure-feasibility-plan.md), [15-state-sync-and-performance-feasibility-plan](15-state-sync-and-performance-feasibility-plan.md), [19-energy-signals-combat-and-destruction](19-energy-signals-combat-and-destruction.md), [20-early-shared-vertical-slice](20-early-shared-vertical-slice.md), [21-singleplayer-and-blueprint-completion](21-singleplayer-and-blueprint-completion.md).

## 1. Objective and dependencies

M08 completes shared Sandbox and Battle Arena 1v1 after actual Q16 and Q15 exits; Q13/Q14 and Q07/Q08 transitive, current Q06/Q09 and Q12 evidence. Q15 integrated W1/W2 requires Q09,Q12,Q14, can run independently of Q16 completion; Q17 repeats affected measurements when complete owner leaves/mode/content change. No circular requirement that Q15 already include final M08 or RP-01 content; Q18 requalifies final integration. Preserve all22 MVP-S,14 MVP-AC,24 candidate catalog entries and72 reserved message IDs. Focus MVP-S15/16/18/19/20, AC04/05/12/14 and applicable common AC03/06–11/13. AC02 actual deployment later. No code, tests, package installation, external provider activation, infrastructure approval, CI, deployment or Blind change in Stage8.

Alternatives: independent Arena simulation or Host direct authority UI (reject); remote prediction/lag rewind, automatic forfeits or migration (reject); shared ordinary mechanics and semantic mode policy, same Local/Remote byte protocol, actual stopped recovery or safe end (accept). Honest-host trust, no ranked competitive anti-cheat claim, no mandatory registration/paid service. Final preset values and authored map/catalog balance require empirical review, not fabricated here.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-MAQ01 | Separate Q17 mode acceptance from Q15 prerequisites |
| ROAD-MAQ02 | One common shared runtime and honest-host trust |
| ROAD-MAQ03 | Exact mode configuration and fixed two-side roster |
| ROAD-MAQ04 | Combined build/test phase candidate |
| ROAD-MAQ05 | Logical ready/deadline and current phase permissions |
| ROAD-MAQ06 | Finite separate cumulative accounts |
| ROAD-MAQ07 | Actual post-consequence defeat and draw precedence |
| ROAD-MAQ08 | Private code/link admission and current consent |
| ROAD-MAQ09 | Preserve startup barriers and shared routing |
| ROAD-MAQ10 | Full Sandbox and ordinary Blueprint integration |
| ROAD-MAQ11 | Scope-safe mode state and result publication |
| ROAD-MAQ12 | Full-first or separately qualified Delta profile |
| ROAD-MAQ13 | Same stopped recovery rules for both modes |
| ROAD-MAQ14 | Immutable terminal end receipt and unknown distinction |
| ROAD-MAQ15 | Normal UI workflows and lifecycle |
| ROAD-MAQ16 | Role-swapped physical and fairness trials |
| ROAD-MAQ17 | Security and resource custody qualification |
| ROAD-MAQ18 | Q17 dossier and Q18 content handoff |

## 3. Work packages

MA01–MA12 local planning IDs, final WPs later8.24/25/29. 12 nodes, 16 hard internal edges, acyclic. Mode rules and session UI prep independent after MA01; actual owner effects, scoped publication and safety join at MA07/08. Q15/Q16 actual prerequisites to integrated exit, not prohibit independent preparatory work. Each package records exact allowed paths, profile/owner/revision, dependencies, fixtures and independent oracles, actual evidence/failure disposition. No staffing/duration estimate.

| ID | Hard internal predecessors | Owner | Output | Required exit evidence |
| --- | --- | --- | --- | --- |
| MA01 | — | Architecture / all owners | Freeze complete Q16/Q15 compatible profiles | Actual owner leaves, scope, rules, release/SDK/route and measured W2 evidence |
| MA02 | MA01 | Game Modes / Participants / Environment | Arena config, spawn and phase state | Actual fixed two sides, coherent initialization, phase/timer/ready oracle |
| MA03 | MA02 | Modes / Resources / Construction | Competitive budget and permission policy | Actual separate accounts, ordinary cost and phase gate; no free refund or clone |
| MA04 | MA02,MA03 | Combat / Damage / Modes | Actual terminal objective and mode outcomes | Simultaneous post-P8 evaluation, exact P9/P11 and deadline precedence |
| MA05 | MA01 | Match Session / Core Transport / App | Complete create/join/admission/lobby lifecycle | Actual both invite paths, current consent, explicit approval and all start/cancel gates |
| MA06 | MA03,MA05 | Match Authority / Player / Game | Complete shared Sandbox and command integration | Actual both-seat construction/control/Blueprint and safe result ledger |
| MA07 | MA04,MA06 | Match Sync / Presentation | Complete phase, resource, scoped result/state/event integration | Actual authorized facts, scope revocation, terminal receipt and Full/conditional Delta profile |
| MA08 | MA07 | Match Session / Authority / Player | Recovery, interruption and terminal lifecycle | Actual Q06 safety and successful eligible recovery, unsafe end, no invented outcome |
| MA09 | MA05,MA07,MA08 | App / UI / Match | Ordinary complete shared user workflows | Actual invitation/lobby/play/phase/result/reconnect/leave, safe local focus/input |
| MA10 | MA09 | Verification / Security | Local and browser adversarial matrix | Actual owner/protocol scope and source, fault/cleanup cases, no external fuzz |
| MA11 | MA10 | Verification / Performance / Transport | Physical two-device acceptance and W1/W2 requalification | Approved route evidence, both roles/modes, fairness, lifecycle100 and soak30min |
| MA12 | MA11 | Architecture / Game / App | Q17 M08 dossier and M09 handoff | Actual required scoped G4/G7/G8 evidence, retained blockers and Q18 content contract |

## 4. Shared runtime and profile

Reuse SV01–12 exact public boundary: one Authority Full Game and runner, independent Host and Guest Player Matches each one Limited, actual encoded Local/Remote routes, Solo direct and no transport. Core neutral technical ownership, Match protocol/session/sync, Game owner semantic rules, App/Presentation narrow authorized facts. No Full Game/Engine refs in UI, Game network roles or transport in headless, no remote trusted restore. Actual source/type/declaration/SFC/dynamic import closure and factory traps. No third player, public room discovery, bots, ranking, account or mandatory service payment. Creator admission/session rights independent of semantic side, item access, cost or combat eligibility. Host can manipulate its own browser; honest-host architecture cannot prove anti-cheat or trusted neutral referee. Secure transport and current binding do not remove this limitation.

Freeze exact enabled registry/profile with SB01 owner leaves L01–L10 (L09 actual mode result), purpose-bound transfers separate; per-kind shape, semantic/current eligibility, units/ranges, scope/result/reason/event, bytes and tests. Q16 actual owner contract completion and Q15 measured profile prerequisites. No default-enable all72; conditional703 Delta, optional events, large Blueprint transfer and1105 only with respective proof. If mandatory leaf unavailable hold dependent feature and Q17; no silent feature cut. Actual release/catalog/config/schema/build and approved infrastructure profile digests; same exact compatible artifact on two computers. Actual mode-specific projected bytes and work re-evaluate Q15 on any affected change.

## 5. Admission, Lobby and start

Preserve7.14 code/link RP1 six ASCII segments, exact118–133 chars and bounded raw paste2048 UTF8; known compiled profile, strict canonical tokens16/16/32B and observed expected creator, no short alias or remote-supplied service endpoint. Link fragment parsed privately and scrubbed before router, explicit user Join, scrub failure blocks auto flow. Copy Code/Link only intentional, actual clipboard completion or manual selection, no secret log/Pinia/history.state/diagnostic/route/persistent store, no generated example actual credential. Invite draft/active/reserved/consumed/expired/revoked; candidate absolute30min from publication, owner monotonic, no extension by retry, consumed only committed admission. Host idle lobby expiry separate. Pre-admission B bounded, explicit creator approval of one actual current candidate, no private roster/gameplay, no technical open/DTLS as membership. Actual B commit and observed barrier; stale/third/concurrent approval deny, no rollback committed membership or reopen consumed invite on uncertainty. Join-by-code and link both actual ordinary UI paths, no account. Provider approval and physical proof8.14 before actual Remote.

Lobby canonical owner Session, creator narrow local deferred intent port and same validator/dispatcher (not gameplay Local transport until start). Guest no settings/other Ready/Start; creator cannot set other Ready. Public compatible world/mode preset only, fixed two seats and actual effective consent facts, no arbitrary numeric solver/seed editor. configRevision, rosterRevision, lobbyRevision, readinessEpoch distinct positive checked; A→B→A new revisions, both Ready reset on actual semantic config/roster/binding/eligibility loss; no reset for unchanged normalized config or cosmetic local preferences. Each desired Ready includes exact consent tuple and actual binding; both false initially, no toggles/replay, both explicit. 201–206 exact registered contracts; state observation and actual action result separate. Lobby ready != assets ready != StartPrepared != Arena ready. No Full allocation before locked valid Start.

Reuse7.18/8.20 unique Start transaction, frozen roster/config/consent, one Full tick0, independent Limited and actual scoped initial state per recipient, serial staging and exclusive drain custody. Both303 prepared before304 commit, both305 observed, both306 accepted by actual ordered transport before authority enables runner; no hidden warmup tick or setup debt. Offer not remote receipt; early individual306 no authority input before gate. Parent180s and child30/120/15s clipped, exact retry/cancel per7.18, precommit safe return only actual abort observation and resource release, fresh epoch; after commit incomplete gate closes, not lobby rollback. After actual active use interruption. Actual stale readiness/config and cancel racing each gate fixtures, no fake start.

## 6. Shared Sandbox and competitive mode rules

Game Environment owns authored world/zone/spawn facts; Modes owns typed mode config, phase/objective/result; Participants owns roster/side/control; Resources owns budget; ordinary Construction/Energy/Signals/Character/Combat/Damage/Physics shared. Sandbox two fixed participants continuous, no mandatory winner, unlimited construction tag but normal power, damage, permissions and complexity limits. Explicit access to own/shared items per current rules, no automatic shared ownership from room membership. User menu releases local controls, not global pause. Restart/new match creates new validated Game/Run through explicit Session flow, no auto rematch or host-only continuation. End externally without inventing domain completedWithoutWinner if none actually committed.

Arena candidate exactly two distinct semantic sides with equal configured finite per-player construction budgets, same allowed catalog by default and explicit initial equipment/grants, authored valid spawn anchors and build/test/combat regions. Use combined BuildTest phase candidate following Preparation, then Combat and Results (6.23 permits combined building/testing). Final logical durations, map geometry, budget, cost table, damage/test/out-of-bounds presets freeze in versioned rule profile before actual trial; no new final balance values. Phase permissions candidate matrix below: trusted mode gate restricts ordinary owner predicates, never grants bypass. Ready in Preparation and/or BuildTest only if exact versioned rule permits; both explicit or configured deadline, no automatic start from external Lobby. Actual testing collision/environment damage explicitly separate from prohibited PvP damage, not physics freeze. Preparation allows physical movement if supported; no combat respawn candidate, no free repair or reset. Side assignment/spawn choice independent of host; stable or seeded eligible selection, actual clearance, no overlap spawn, pending/unavailable/fail per rule. Out-of-bounds candidate explicit semantic defeat in Combat if configured, actual observed geometry and grace; no renderer distance or teleport, no death inferred from disconnected peer.

| Phase | Candidate allowed actions | Explicit restrictions |
| --- | --- | --- |
| Preparation | Supported logical ready, eligible movement/setup | No hostile damage or unauthorized config writes |
| BuildTest | Place/connect/edit/remove/repair as allowed, test controls and physical movement, explicit ready | Finite budget, PvP effect disabled, independent environment/contact policy |
| Combat | Eligible movement/control and approved combat effects | Building/edit/recreate default disabled; no combat respawn; ordinary owner/resource checks |
| Results | Scoped read/result/explicit leave | No new gameplay mutation or simulation step |

P1 applies one previously staged transition before P2/P4/P6 current checks. P2 ordinary Ready owner operation; P9 evaluates both ready or deadline and stages next transition once, except actual terminal result P9 then P11. Entered boundary b, n logical ticks eligible b+1..b+n, deadline evaluated after nth, effective next P1. Synthetic timing fixture b=100,n=60: eligible101..160, P9 tick160 schedules next, first new-phase action at P1 tick161; ready and deadline same tick only one transition. No wall clock countdown mutation; stopped shared logical time freezes. Old accepted FIFO remains, stale context/current prohibited effect rejects at proper phase, no queue clear/reorder. On transition revoke only invalid bindings/actions and prepared plans, actual Q06 safety fence before next affected effect; preserve physical state, energy, damage and budget unless exact owner rule explicit.

## 7. Competitive construction budget

Use finiteConstructionBudget tag, integer safe nonnegative cost units, current owner versioned schedule, each side/participant account distinct, remaining=B−spent. No currency or J, no credit from opponent, Blueprint metadata, external library or modified client. Current creation part/edge/config cost checked sum/product, ordinary initial equipment explicit grant; existing item install/transfer retains identity/condition/charge and no second creation charge. Remove/detach/destroy no automatic refund, reconfigure positive difference max(0,new−old) under same current schedule; repair explicit cost and no energy refill. Cumulative expenditure not current assembly value; no recycling baseline. Preview advisory, not reserved. P2 validate entire atomic plan, current geometry/permissions/cost/work/phase, debit once on actual coherent success and publish P11. Accepted concurrent operations execute FIFO, next sees actual remaining; expected rejection unchanged, unexpected partial native failure fault not fake rollback.

Independent numeric oracle synthetic B=100 per seat, A creates60 -> spent60 remaining40, B remains100. A eligible existing-item install costs0 for creation, removal no refund; reconfigure old20→30 costs10 if authorized, remaining30; attempt batch31 rejects unchanged; approved Blueprint batch30 commits remaining0 if all other rules pass. Invalid preview or phase no debit. Checked overflow before mutation, actual account revision and scope, no hidden opponent remaining unless explicit rule permits. Values not product balance.

## 8. Objective and terminal result

Candidate GD-MVP15: defeat of opponent character, not destruction of all opponent components. Damage owns canonical condition, Character interpretation, Modes reads both sides' actual post-P8 semantic defeat facts simultaneously in P9. No user/client hit assertion, no remote state absence, UI countdown, lease expiry or connection status as defeat. Approved attack policy from8.19 with actual targeting/energy/work/condition; P7 evidence once, P8 coherent consequences. Actual defeat takes precedence over same-tick deadline, both defeated draw; neither defeated and configured combat deadline expires draw; no HP tiebreak. Noncombat environmental defeat handling only exact authored rule, test independently. Terminal owner immutable once per incarnation with actual completion tick and eligible winner/side/bounded objective facts; P11 publication before any external end, no subsequent gameplay steps or commands under mode gate. No external ranking/reward. Character defeat does not automatically destroy participant's machines/items. Interruption alone no domain result.

| Same coherent P9 facts | Deadline | Expected actual mode outcome |
| --- | --- | --- |
| A alive, B defeated | either | A wins |
| A defeated, B alive | either | B wins |
| both defeated | either | draw |
| neither defeated | not due | continue |
| neither defeated | due | draw |
| missing/unknown projection | either | no client determination; actual owner required |

Use independent semantic oracle and actual Game fixtures with approved fictional effects; no forced live mutation from UI to pass. Exact boundary n-1/n/n+1, simultaneous and deadline tie, prohibited phase effect, machine broken but character alive, actual terminal publication and following admission/step deny. Run interruption racing terminal P11: preserve completed actual result if committed, terminal takes precedence over new recovery; precommit partial uncertain fault no result claim. Separate actual mode result vs external RunEnded receipt and local unknown.

## 9. Complete shared commands, Blueprint and state

Reuse8.20 single60Hz runner, max4 steps/pump, shared debt>100ms interrupt, per-seat causal FIFO eligible head arbitration creator first odd nextTick and guest first even, no deliberate artificial Host delay or wait for both. Actual Game P2 revalidation, current phase/permissions and P11 result. 501–503 and601–605 exact approved semantics, current actual route→semantic participant, no caller role/targetTick, operation high-water and exact pending/terminal ledger;250ms unsent/external lifetimes,32 pending/128 terminal/2KiB logical detail, bounded retention, actual accepted work not expired by Match. Held30Hz/50ms/250ms lease and100ms validated freshness per8.20, actual safety evidence, no snapshot rate relaxation. No unqualified prediction, historical rewind/lag compensation, retroactive hit, physical correction from renderer, no role-based privilege. Local immediate feedback distinct from actual applied action/physical result.

Both participants actual ordinary construction/control/energy/signal/damage/repair interactions using complete applicable owner leaves; scope-safe capture and eligible Blueprint placement per8.21. Inline501 exact complete<=8192B with ordinary Game cost/phase/geometry; optional large X only actual approved active R P→A,<=2MiB, purpose/custody and clipped deadline, one staged ref, consume once after external reservation even on rejection, candidate10s verified expiry clipped context. 904 bytes verified not authorization; no upload-created world/budget/ordinal effect, no stale ref across phase/recovery. No arbitrary shared library transfer or full restore; private local IDB/file not authority. If required inline cannot fit use qualified representation or hold, optional large path not silently required. Full data/condition/charge cloning forbidden.

State: actual per-recipient authorized Full tick0/P11, current mode phase/enteredTick/deadline/objectives/ready and permitted resource/result facts; unknown separate from false/zero/defeat. Owner condition/energy/signal state, topology and actual effects no UI recompute. 704 actual apply distinct consumer readiness, exact incarnation/epoch/ordinal/tick. Scope revoke purge, not destruction/refund. 801 actual semantic events vs802 optional expirable cues; own result only601/602/604, input evidence605, terminal1104; no duplicate authoritative reaction. Event-time and current boundary/offer scope, no global hidden ordinals. Required facts recoverable in state or bounded approved receipt; optional cue never mandatory effect. No full checkpoint or native state. Full-first complete ordinary<=8192B,10/8/5Hz, remote64KiB/s total ordinary and32KiB/s bulk; if Full fails qualify exact retained ACK anchored Delta (703 conditional <=80% full and <=8192B, no chain/generic patch) via8.15, no routine bulk or truncation/precision downgrade. Actual state age500ms degrade/1000ms affected input fence;705 only intact continuity/eligible recoverable state discrepancy, exact current full and704; gap/malformed current/unknown integrity faults. Actual Q15 profile and all resource reserves unchanged.

## 10. Interruption, recovery and ending

Both modes same7.42/43 and8.20. Authority actual required route/consumer/continuity/safety/runner loss stops both ordinary admissions, observes in-flight synchronous step actual P11/fault, stops before next step. Guest local loss fences locally but authority status unknown until observed; signaling-only loss healthy route not automatic interruption. No host-only continuation or auto forfeit. Phase time stopped with logical tick; no countdown progression from wall. Accepted FIFO, actual condition/charge/budget/latches/timers and outcomes retained; unsubmitted stale work retired. Actual coherent neutral/revoked proof and no conflicting pending effect before nonadvancing resume, queued release/ACK/zero velocity not proof. If impossible promptly end, not spend180s waiting, no hidden neutralization step, temporary resume, restore, queue clear or priority jump.

Same-route intact current ordered continuity within5s, preserve seq; new endpoint restricted Q original verified authority/guest/live private current proof, one transaction/commit, generation+1 and proof rotation once, actual1007 observed before R. No host migration/reload/cross-device/replacement guest or old credential dual validity. Lost committed receipt with endpoint gone ends. Parent180s from own first observation, child5/30/15/120/15s clipped; max2 endpoint attempts, cooldown2s, one successful commit/incident, third new incident within rolling60s ends. No provider retry beyond approved bounds. Both actual fresh scoped702 at stopped tick with unavailable action context, both704 applied, both1008 prepared after consumer readiness;1009 arm both, both1008 activationObserved; authority rechecks current safe proof/deadline and actual activates debt0; fresh ordinary702/eligible605 and fresh press. 603/604 only actual active, preserve command high-water/pending, no duplicate execution. No old press or historical cosmetic replay. Safe successful recovery separately required on actual eligible cases in both modes; unsafe end correct but not substitute for reconnect success.

| External ending evidence | Player-facing truth |
| --- | --- |
| Actual scoped committed win/draw/completedWithoutWinner | Preserve result even on delivery/cleanup failure |
| Actual coherent authority evidence no domain result | Ended without committed result |
| Authority unreachable and no verified actual result | Unknown outcome, not no-result/winner |
| Explicit local leave | Local ended, best-effort1102; remote observation not guaranteed |
| Integrity fault without valid committed result evidence | Fault/unknown; no invented winner |

1103 only actual stopped authority boundary. 1104 immutable scoped end receipt endRef/current Run/Authority/epoch/last coherent tick or unavailable/closed reason/discriminated domainOutcome. Exact duplicate idempotent, conflict diagnose/fault, unknown cannot overwrite known committed result; no required ACK or final extra step. Actual terminal decision cancels recovery/proofs and revokes ordinary capability, bounded best-effort offer/drain<=2s if eligible intact route; close wait separately, timeout not actual release. No fake rejected result for accepted uncommitted command, distinguish known local nonexecution vs remote unknown. Explicit Host/Guest leave no migration, no automatic surrender or result. Retain bounded independently owned scoped terminal summary in App until exit/new session; no full Game/native refs. Actual reverse dependency cleanup of input/runner/viewport/consumers/Limited/Full/Local/remote group, quarantined unresolved native custody, late callbacks settle original only. Pagehide terminal even persisted, BFCache shell only, no old Run revival; no unload delivery guarantee.

## 11. Normal App workflows and trust/security

Use actual ordinary desktop UI create/join code/link, candidate approval, Lobby configuration/Ready/Start/Cancel, loading/error states, shared build/use, Arena phase/readiness/budget/status/result, contextual disconnect/recovery/end/leave; no final visual assets or polish selection until8.23. Mode countdown advisory logical tick, freeze on observed interruption, separate actual authority unknown. Own budget/phase and permitted opponent facts only. No UI fake state, auto Ready, retained input, automatic reconnect claim or result guess. Native text/keyboard/focus/Pointer Lock handling per8.17 and exact Q06. Local menu/blur releases affected input not global pause. Actual data and unknown label, errors bounded localized safe text; no hidden target or raw credentials. Session creation explicit, invitation fragment scrub and no automatic network on Solo/Library route. Test actual keyboard/mouse paths, stale async/start cancellation and safe leave.

Security isolated harness only: malformed/oversize/deep/duplicate/unsafe keys/unknown kind, wrong origin/route/phase/seq, replay/cross-seat/config/scope/cost/hit claim, private data/credential/log/HTML leakage, invalid recovery and retired callbacks; actual strict runtime boundary and bounded allocations. No fuzzing public provider, no unapproved endpoint or terms acceptance, no claim CSP ensures all WebRTC egress. Actual source graph and no mandatory registration/paid TURN. Modified Host outside honest trust; document this limitation before release. Required cleanup cannot be waived for throughput.

## 12. Integrated scenarios and performance

MA-S01 Shared Sandbox actual SV-S01 extended all applicable required owner leaves and current SB-S01 Blueprint flow; both players construct/operate/observe real same world, contested valid mount and access/cost denials, powered drive, damage/split/improve, actual eligible capture/recreate, stop/recover/end. Role swap. MA-S02 Arena actual authored compatible test yard (final RP-01 later), two players independently build/test with equal finite budget, ready/deadline transition, actual approved combat interactions and terminal branches. Normal ordinary commands and physical state, no debug winner or prebuilt success substitute. Separate outcome fixtures may use bounded authored initial geometry and independent oracle, not substitute ordinary build/play. Phase durations/budget/load thresholds frozen versioned before tests, synthetic timing/budget oracles above not final values. Both modes repeat actual successful eligible recovery and impossible-safety end; Arena terminal race and host loss separate. No claim final full catalog/art acceptance at M08.

| Trial | Actual requirement |
| --- | --- |
| MT01 | Both create/join paths, denied/stale/expired/third candidate, current consent and all startup gates |
| MT02 | Complete shared Sandbox both seats and scopes, ordinary build/use/break/improve and Blueprint |
| MT03 | Arena initialization/spawn, separate budget, phase ready/deadline and current permissions |
| MT04 | Actual character defeat A/B, simultaneous draw, deadline draw, same-tick precedence, machine-only destruction |
| MT05 | Actual state/event/result and scope shrink, malformed/current fault and intact resync |
| MT06 | Same binding/replacement recovery and unsafe pending held stop in both modes, fresh lease |
| MT07 | Leave/Host loss/terminal race, unknown vs committed evidence, browser lifecycle |
| MT08 | Actual approved two-device ordinary play in both roles/modes and code/link, route matrix |
| MT09 | Actual W1/W2 mode-specific workload, fairness, byte/HOL/latency/CPU/memory, conditional Delta proof |
| MT10 | Isolated adversarial source/protocol/ownership,100 lifecycle cycles and30min soak, actual cleanup |

Q15 existing W1=100 parts/25 bodies/12 joints Low, W2=300/75/40 Target/High required, W3=600/150/80 exploratory, no hard gameplay caps. Actual compatible representative shared workload with both modes' needed state, W2 re-run when profile/defs change; final Q18 content rerun separate. 3 runs per required profile,10s warmup+60s steady, fixed burst and30min soak,100 network lifecycle cycles, actual owned/native/pending/quarantine counters; no exact GC reclamation claim. Actual Target/Low physical hardware and browsers, both directions, Host includes local path and CPU within whole-app budget. Controlled W2 RTT80ms jitter20ms loss0 baseline; other selected RTT30/80/150/250, jitter0/20/50, loss0/1/3/5 and fairness40/80/160/250 per7.47/51, named injection boundary and exact profile, not full Cartesian or real-route substitute. Actual two physical computers LAN and supported different ISP; evaluate CGNAT/v4/v6/restrictive routes and approved provider failure cases as applicable, unsupported/unavailable recorded; no security bypass. >=20 setup attempts per declared viable profile, report successes/failures/unknown, p95 sample limits, candidate95% within existing deadline and setup p95<=15s. No assumed universal free STUN reachability. Pair hardware and swap roles, >=100 scripted attempts per role/profile; human observations separate, no artificial Host delay. Same-clock request→correlated observation, no raw cross-device subtraction/RTT/2 truth, unknown if uncalibrated. Report p50/p95/p99/max and denominator/timeouts, no average of percentiles.

| Candidate gate | Target W2 review value |
| --- | --- |
| Frame interval p95/p99 | <=20/34ms |
| Game tick p95/p99; physics p95 | <=5/10ms; <=3ms |
| GPU timing p95 if available | <=12ms |
| Network CPU p95 per frame (within whole budget) | <=1.5ms |
| CPU-side live estimate / GPU estimate | <=512/256MiB |
| Network live / refresh peak | <=32/64MiB |
| Immediate feedback p95 | <=50ms (Low<=100ms) |
| Confirmed effect p95 / role gap | <=300ms / <=150ms |
| Action success gap | <=10 percentage points |
| Mandatory offer→actual observation p95/p99 | <=150/250ms, calibrated evidence or unknown |
| Applied state age since local receipt p95 | <=300ms, not true one-way age |

Full exact8.15/7.47 metrics prevail, include actual encoded bytes and counts, ingress/outbound/mandatory reserve, bulk/HOL, native custody and state freshness. Any authority/safety/scope violation hard fail even with good metrics. If W2 cannot fit or fairness unacceptable review qualified lossless profile/adapter/rule alternative, hold affected exit, no relaxed lease or scope deletion or silent downgrade to W1. No practical measured results now.

## 13. Assertions and evidence

20 candidate assertions, 129 distinct original risk IDs checked against8.5–8.8. All PARTIAL / NOT_RUN / BLOCKED; exact original individual closure retained. Final WP and risk-specific evidence mapping8.24/25/27/29.

| Assertion | Package | Original risks | Action/oracle |
| --- | --- | --- | --- |
| MA-A01 | MA01 | NET-PERFR01,NET-REVR07,NET-PROTR02,ARCH-PROJR01,ARCH-MODER06 | Actual profile/owner manifest and source graph, Q15/Q16 evidence current, Solo independent; no scope reduction |
| MA-A02 | MA02 | ARCH-MODER01,ARCH-MODER03,ARCH-MODER08,ARCH-MODER09,ARCH-MODER10 | Exactly two sides and valid independent spawns; boundary tick/ready/deadline once, external state distinct |
| MA-A03 | MA02/03 | ARCH-MODER07,ARCH-MODER04,ARCH-MODER13,ARCH-MODER14,ARCH-MODER21 | Actual permission matrix and phase revocation, environment policy, no automatic respawn or hidden opponent info |
| MA-A04 | MA03 | ARCH-MODER15,ARCH-MODER16,ARCH-MODER17,ARCH-MODER18,ARCH-MODER19,ARCH-BPR17 | Exact separate finite accounts, current cost and aggregate atomic rejection, no imported entitlement, overflow/refund |
| MA-A05 | MA04 | ARCH-MODER11,ARCH-MODER12,ARCH-MODER20,NET-GAMER10,NET-STOPR21 | Actual same-tick defeat/draw/deadline and immutable terminal P11, hidden absence not defeat, committed result retained |
| MA-A06 | MA05 | NET-SECR05,NET-SECR06,NET-SECR07,NET-ADMR01,NET-ADMR02,NET-ADMR06,NET-ADMR07 | Actual code/link, private parse/scrub, observed origin and explicit one-guest approval; expired/stale/third reject |
| MA-A07 | MA05 | NET-ADMR11,NET-ADMR12,NET-ADMR13,NET-ADMR15,NET-LOBR03,NET-LOBR08,NET-LOBR10,NET-LOBR26 | Actual committed/observed admission, config A-B-A fresh consent, both Ready explicit, Lobby not Arena ready |
| MA-A08 | MA05 | NET-STARTR01,NET-STARTR15,NET-STARTR17,NET-STARTR18,NET-STARTR20,NET-STARTR22,NET-STARTR23 | Actual two prepared/observed/activated gates and zero tick before; cancel pre/post commit distinct; no resource reuse uncertainty |
| MA-A09 | MA06 | NET-CMDR03,NET-CMDR05,NET-CMDR07,NET-CMDR17,NET-LAGR04,NET-LAGR05,NET-LAGR06 | Actual two-seat same protocol, causal ordering and odd/even eligible heads; no creator gameplay privilege or replay |
| MA-A10 | MA06 | NET-GAMER01,NET-GAMER02,NET-GAMER04,NET-GAMER07,NET-GAMER11,NET-INPR06 | Actual M05 mechanics and owner settlement, energy/signal/damage distinct; P11 survives delivery loss |
| MA-A11 | MA06 | NET-GAMER12,NET-GAMER13,NET-GAMER14,NET-GAMER15,NET-GAMER16,NET-CMDR14 | Actual eligible inline Blueprint and optional staged one-use contract, no upload effect/free budget or remote maintenance |
| MA-A12 | MA07 | NET-SYNCR05,NET-SECR19,NET-SECR20,NET-SECR21,NET-SECR22,NET-GAMER17,NET-GAMER18 | Actual per-seat coherent state/event/result with hidden facts absent; no duplicate effect, scope-safe denial |
| MA-A13 | MA07 | NET-PERFR02,NET-PERFR03,NET-PERFR04,NET-LATR20,NET-LATR21,NET-LATR23 | Actual Full/qualified Delta at W2, correct stale fence/resync vs route fault, no scope/precision truncation |
| MA-A14 | MA08 | NET-FAILR13,NET-FAILR14,NET-FAILR15,NET-FAILR16,NET-RECOR22,NET-RECOR23,NET-INPR18 | Actual expired/held/conflicting pending safety, same accepted FIFO; no hidden tick, unsafe promptly ends |
| MA-A15 | MA08 | NET-RECOR01,NET-RECOR02,NET-RECOR09,NET-RECOR10,NET-RECOR19,NET-RECOR24,NET-RECOR25,NET-RECOR27 | Actual original authority/guest verified, rotation once, exact activation and parent deadline, no cached press or replay |
| MA-A16 | MA08/09 | NET-STOPR20,NET-STOPR22,NET-STOPR23,NET-STOPR24,NET-INTR27,NET-GAMER25 | Actual leave/host loss/unknown vs known result, idempotent terminal, no migration/forfeit/no ACK wait |
| MA-A17 | MA09/10 | NET-FAILR20,NET-FAILR23,NET-BROWR24,NET-INTR28,NET-SECR25,ARCH-MATCHR14 | Actual normal UI/blur/hidden/pagehide/BFCache and text safety; no local menu global pause or revival |
| MA-A18 | MA10/11 | NET-SECR11,NET-SECR12,NET-SECR13,NET-SECR15,NET-SECR18,NET-SECR23,NET-SECR28 | Actual bounded isolated negative input, no client-reported hits/resources or full checkpoint; disclose honest-host trust limit |
| MA-A19 | MA11 | NET-PERFR11,NET-PERFR12,NET-PERFR14,NET-PERFR17,NET-LAGR21,NET-LAGR24,NET-LAGR25,NET-LAGR26 | Actual W1/W2 and paired role metrics, same clock or calibrated unknown, full denominators, no safety relaxation/false fairness |
| MA-A20 | MA11/12 | NET-PERFR16,NET-FAILR24,NET-BROWR30,NET-REVR12,NET-INTR35,NET-TESTR08,NET-TESTR18 | Actual two physical devices and100 lifecycle/30min soak, native custody/unknown and terminal truth; Local/fake time not physical proof |

PLAN static only; A actual source/declaration/AST; U/P independent unit/property/fuzz; I actual Game/Match/Local; F fault/custody; E actual browser; N actual approved SDK/physical routes; B measured workload/denominators. Record exact commit/lock/catalog/config/profile/backend, approved route/device/browser/clock, fixture/tick/side/current context with safe aliases, actual P11 and observed scoped outcomes, bytes/timings/cleanup counts, independent expected facts and all failures/unknown. No raw IP/SDP/credentials/hidden state/user content. Actual role swap and successful eligible recovery not inferred from controlled injection. Source owner roots game/src/modes (resources), participants, damage, construction, state and client/src/match/session,authority,protocol,sync and App features per6.41/7.50; exact actual leaf path manifest before code. No bulk scaffolds.

## 14. Q17 exit and M09/M10 handoff

DoR Q16 and Q15 actual current exits and transitive prerequisites. Actual MA01–12, complete applicable shared owner leaves, ordinary Sandbox/Arena play, exact finite cost/phase/result oracles, two physical computers in approved supported conditions (AC04/05/12), successful eligible recovery and explicit unsafe end, actual source neutrality/transport-free Solo regression, scoped privacy/security and cleanup, W1/W2 applicable evidence. G4/G7/G8 scoped actual evidence, remaining audit/release and final content later, not full product readiness. AC14 no-account/no-mandatory-cost actual profile proof, release qualification still later. All14 AC retained; AC02 only authorized release. If missing device/provider/owner/physical/safety evidence hold relevant exit, not Local-only or fake result. Q18 after actual Q17: final RP-01 authored world, exact catalog/definitions, required UI/accessibility/localization/audio/visual quality, final preset balance, full22 features/14 AC applicable and W2 final content. Preserve exact owner scope, outcome, rules and limits; any changed config invalidates related evidence. No new risk closed. Current G1–4/G9 BLOCKED; G5–8/G10 NOT_RUN. Static 12 nodes/16 known hard edges no cycle; 20 assertions/129 source IDs checked. Actual final preset balance, owner leaf schemas, provider approval, route/devices and measured W2/fairness/native cleanup remain unresolved. No code/tests/service activation/deployment/Blind change.

## 15. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-MAQR01 | Thin profile substituted for complete required mode leaves | Critical | Exact owner manifest and Q16/Q15 evidence |
| ROAD-MAQR02 | Lobby Ready used as Arena phase Ready | Critical | Separate owner, revision and logical action |
| ROAD-MAQR03 | Creator implicitly assigned competitive privilege | Critical | Actual semantic side/permissions independent of role |
| ROAD-MAQR04 | Invalid spawn overlap or unequal unauthorized equipment | Critical | Authored current clearance and explicit initial grants |
| ROAD-MAQR05 | Ready and timer advance phase twice | Critical | One staged transition and exact boundary oracle |
| ROAD-MAQR06 | Combat effect admitted in prohibited preparation phase | Critical | Current P2/P4/P6 rule matrix and revocation |
| ROAD-MAQR07 | Pending old phase intent applies after transition | Critical | Execution revalidation and safe control fence |
| ROAD-MAQR08 | Budget charged from caller metadata or duplicated | Critical | Current owner schedule and exact once-only ledger |
| ROAD-MAQR09 | Removal or reconfigure creates unintended refunds | Critical | Cumulative cost and checked positive difference |
| ROAD-MAQR10 | Blueprint imports condition/charge or bypasses budget | Critical | Ordinary atomic create and initialization |
| ROAD-MAQR11 | Opponent absent from scope treated as defeated | Critical | Actual semantic defeat only |
| ROAD-MAQR12 | Same-tick defeat/draw resolved by iteration order | Critical | Simultaneous post-P8 objective evaluation |
| ROAD-MAQR13 | Deadline beats actual same-tick defeat | Critical | P9 precedence and independent tick fixture |
| ROAD-MAQR14 | Invitation consumed/rotated on wrong admission context | Critical | Observed origin and committed admission |
| ROAD-MAQR15 | Stale lobby consent enables Start | Critical | Exact revision/epoch and barriers |
| ROAD-MAQR16 | Shared command accepted directly by Host UI | Critical | Encoded Local path and actual origin validation |
| ROAD-MAQR17 | Result event triggers second mutation | Critical | Separate actual fact vs command result |
| ROAD-MAQR18 | Snapshot size pressure drops mandatory scope | Critical | Full-first measured profile or hold |
| ROAD-MAQR19 | Connection outage automatically awards victory | Critical | Actual result/noCommittedResult/unknown |
| ROAD-MAQR20 | Stopped unsafe held state resumed with queued release | Critical | Q06 proof or nonadvancing end |
| ROAD-MAQR21 | Host reload or BFCache resurrects old Run | Critical | Terminal generation and new explicit session |
| ROAD-MAQR22 | Latency parity advertised as anti-cheat | Critical | Honest-host trust disclosure and role metrics |
| ROAD-MAQR23 | Local or simulated network replaces physical route | Critical | Actual approved two-device proof |
| ROAD-MAQR24 | Native cleanup unknown labeled released | Critical | Actual custody/quarantine and counters |
| ROAD-MAQR25 | Final phase duration and budget balance untested | High | Versioned presets and playtest before final content |
| ROAD-MAQR26 | Physical route/provider availability or test hardware missing | High | Explicit blocked evidence and independent prep |
| ROAD-MAQR27 | Small controlled sample generalized to all networks | High | Report all attempts/profile and uncertainty |

All open. Next **8.23 — MVP Content, UI, Audio & Polish**.
