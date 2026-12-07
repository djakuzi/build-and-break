# Rivet Paradox — Network Risk Backlog: Foundation & Protocol

## 8.7 — Network Risk Backlog (7.1–7.29)

**Date:** 2026-12-07  
**Pinned source revision:** djakuzi/build-and-break 526ce5076c98168f40e8011a372ce0c8ca1b7d04.  
**Status:** source inventory complete, candidate assertions PARTIAL; all practical evidence pending.  
**Sources:** [Roadmap](00-roadmap-plan.md), [Scope](01-scope-and-acceptance-baseline.md), [Delivery](02-delivery-strategy-and-milestone-model.md), [Risk model](03-risk-prioritization-and-evidence-model.md), [Architecture backlog](06-architecture-risk-backlog-client-and-integration.md), [Network testing](../07-networking/51-network-testing-architecture.md), [Network review](../07-networking/52-networking-architecture-review.md).

Preserve exact original definition fields and line, qualified key = repository + original path + original ID. Source gate/verification direction historical; current route separate. Each explicit Critical row receives separately authored candidate action and oracle (/A01 qualified by source). Family owner/step/gate/tier not a final executable fixture. All mapping PARTIAL pending exact applicable tier(s), scenario, WP, fixture, oracle revision/bounds, authorized environment. All risks OPEN, assertions NOT_RUN or BLOCKED; no empirical pass. Failure holds dependent work, retain evidence, bounded rework or reviewed alternative. No source, provider, dependency, native or real network testing at Stage8. Existing later supersessions 7.52 control, not overridden by earlier historical risk rows. Game/Engine source-neutral; no hidden network types, authority, transport or native checkpoint in Game's external role. No paid or external service activation.

## 1. Foundation, execution, transport, WebRTC and Trystero (7.1–7.8)

### [7.1 01-networking-requirements.md](../07-networking/01-networking-requirements.md)

Owner / roadmap step / gate families / candidate tiers: Architecture / Verification · 8.10/13/14/15/20/22/27 · G1/G2/G3/G4/G5/G6/G7/G8/G9 · A/I/E/N/B/F. Shared fixture: Requirement-specific negative and positive controls; actual Solo and physical two-computer runs, scoped facts and measured budgets. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-REQR01 | 404 | Required remote play silently reduced to Solo | Critical | 7.1/7.3/7.52; 11/13 | MVP-AC04/05 shared Sandbox and Arena on two physical computers | Require actual shared Sandbox and Arena acceptance on distinct physical computers; Solo alone cannot pass. |
| NET-REQR02 | 405 | Solo initializes relay/RTC or mandatory loopback | Critical | 7.5/7.48; 11/13 | network side-effect spy during Solo and offline-ready play | Instrument transport/codec/loopback acquisition to fail; actual Solo succeeds without acquisition. |
| NET-REQR03 | 406 | Mandatory external account/backend/payment introduced | Critical | 7.9/10/47; 13/15 | terms/cost/credential evidence and no-account setup | Review actual approved profile and join without mandatory account/backend/payment; missing approval blocks. |
| NET-REQR04 | 407 | Restrictive NAT prevents direct route | Critical | 7.10/47/51; 11/13 | different ISP, CGNAT, VPN, firewall route matrix and explicit failure | Record viable and restrictive physical routes including failures; no universal direct guarantee. |
| NET-REQR05 | 408 | Public signaling outage/terms/rate restriction | Critical | 7.9/47; 11/13 | pinned relay review, partial/total outage and lawful limits | Review operator terms and simulate outage/rate denial; no unapproved fallback, healthy RTC not presumed lost. |
| NET-REQR06 | 409 | Transport roles or SDK leak into Game/Engine | Critical | 7.2/48/50; 9/12 | allowed graph and source/type/runtime negative tests | Seed forbidden network/SDK imports and declarations in Game/Engine; actual closure rejects. |
| NET-REQR07 | 410 | Duplicate gameplay authority or rule writer | Critical | 7.3/5/48; 11/12 | single committed result and no rule bypass | Compete two authority start attempts; one actual Full runner and Game writer. |
| NET-REQR08 | 411 | Third endpoint, spoof or stale generation occupies seat | Critical | 7.13–15/45; 11/13 | third peer/multi-tab/rejoin/sender binding | Offer third/forged/stale endpoint; no second guest seat or mutation. |
| NET-REQR09 | 412 | Lobby readiness tied to stale config or fake connection success | Critical | 7.17/18; 11/13 | revision changes, failed start, delayed ACK | Edit config after Ready or deliver SDK join alone; no valid Ready/start. |
| NET-REQR10 | 413 | Incompatible rules/catalog state applied | Critical | 7.16/21/36; 11/13 | mismatch rejects before mutation | Mismatch exact release/rules/catalog/format; reject before Game apply. |
| NET-REQR11 | 414 | Receipt ACK mistaken for committed result | Critical | 7.23/29; 11/13 | loss between admission/commit/result, unknown UI status | Delay P11 after local send/receipt; actual result stays pending or unknown. |
| NET-REQR12 | 415 | Duplicate discrete effects or double resource debit | Critical | 7.23/28/29; 11/13 | duplicate identity under retry and lost result | Replay discrete intent after commit; exact one effect/debit. |
| NET-REQR13 | 416 | Stuck controls after disconnect/background | Critical | 7.29/41/44; 11/13 | held action expires and focus loss neutralizes | Interrupt held control with uncommitted release; no unsafe tick or resume. |
| NET-REQR14 | 417 | Independent clocks or catch-up violate Game tick | Critical | 7.25/26; 11/13 | skew, debt, 0/multiple ticks and commit counts | Vary external clocks and overload; explicit committed ticks and shared stop, not catch-up rewrite. |
| NET-REQR15 | 418 | Hidden facts/relations/native checkpoint leaked | Critical | 7.31/35/45; 11/13 | recipient schema, scope closure, redaction, no native restore | Compare unequal scopes and encoded state; no hidden relation or native checkpoint. |
| NET-REQR16 | 419 | Limited execution with missing required facts | Critical | 7.39/48; 11/13 | unsupported step/commands rejected before mutation | Attempt Limited operation lacking required facts; unavailable/denied, not invented authority. |
| NET-REQR17 | 420 | Part graph and physical representation from mixed revisions | Critical | 7.33–36; 11/13 | atomic merge/split and reference closure | Rebuild topology then publish; all graph/body facts from coherent P11 only. |
| NET-REQR18 | 421 | Stale snapshot or missing Delta base corrupts view | Critical | 7.32/36; 11/13 | drop/reorder/base loss, validated full recovery | Deliver stale state or Delta with absent base; no apply, safe resync/fault. |
| NET-REQR19 | 422 | Reliable stream congestion delays essential commands | Critical | 7.12/24/47; 11/13 | queue age, bulk/HOL, latency under loss | Saturate reliable delivery within declared workload; mandatory latency/order qualified or profile fails. |
| NET-REQR20 | 423 | Oversized or malformed payload exhausts resources | Critical | 7.21/24/46; 11/13 | early size/shape/rate limits and peak memory | Send bounded malformed/oversize fixture; reject before unsafe allocation as applicable, record native unknown. |
| NET-REQR21 | 424 | Host advantage or dishonest host mistaken for fair competition | High | 7.4/40/45; 13 | explicit threat model and compare host/guest response | Family route; individual refinement pending |
| NET-REQR22 | 425 | Reconnect replays unknown operation or fabricates match result | Critical | 7.42/43; 11/13 | disconnect around commit, authority lost, stale connection | Interrupt/rebind after ambiguous accepted action; no replay or synthetic outcome. |
| NET-REQR23 | 426 | Budget hypothesis claimed as measured capacity | High | 7.47/52; 11/13 | separate calculated vs observed, W1–W3, both directions | Family route; individual refinement pending |
| NET-REQR24 | 427 | Diagnostics expose secrets or misreport failure | High | 7.46/48; 11/13 | redaction, unknown metrics and correct user status | Family route; individual refinement pending |
| NET-REQR25 | 428 | Mock or LAN success mistaken for external connectivity proof | Critical | 7.51/52; 13 | physical computers, multiple networks and native stats | Separate Local/LAN and actual supported external routes; required N evidence not inferred. |
| NET-REQR26 | 429 | Scope drift into code, prototype or infrastructure work | High | 7.52/8 | document-only diff, explicit authorization for future work | Family route; individual refinement pending |

### [7.2 02-networking-architecture-principles.md](../07-networking/02-networking-architecture-principles.md)

Owner / roadmap step / gate families / candidate tiers: Architecture / Game / Match · 8.10/13/16/20 · G3/G4/G6/G8 · A/I/F. Shared fixture: Actual source closure, headless Game, independent owners and scoped local/remote path. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-PRR01 | 530 | Network-specific type or callback enters Game | Critical | 7.48/50;9/12 | actual headless closure incl type/reexport/dynamic | Seed network callback/type in Game; actual graph and headless closure reject. |
| NET-PRR02 | 531 | Engine directly imported by Match/Presentation for math or handles | Critical | 7.38/50;9/12 | negative import fixture | Seed Match/Presentation→Engine internal import; reject despite valid alias resolution. |
| NET-PRR03 | 532 | Authority inferred from Full Game or creator role | Critical | 7.3/4/13;11/13 | separate identity and capability matrix | Create Full Game outside shared session and vary initiator; authority only explicit admitted Match owner. |
| NET-PRR04 | 533 | Core imports Match protocol or Config | Critical | 7.6/50;9/12 | actual dependency closure and injected settings | Seed Core→Match protocol/Config import; reject, injected technical config only. |
| NET-PRR05 | 534 | New root Network or global contracts bypass ownership | High | 7.48/50;12 | path/owner and public contract review | Family route; individual refinement pending |
| NET-PRR06 | 535 | Type-only/barrel cycle hides forbidden dependency | Critical | 7.50;9/12 | resolver negative tests and actual DAG | Seed type-only/reexport cycles and forbidden environment; actual resolver catches. |
| NET-PRR07 | 536 | Import-time connection or global mutable session | Critical | 7.5/11/48;11/13 | no side effect on import, isolated instances | Import entry with acquisition spies; no connection/global mutable session before explicit owner. |
| NET-PRR08 | 537 | Solo forced through wire or loopback | Critical | 7.5/48;11/13 | throwing transport factory not called | Solo factory fixture fails on transport access; no codec/local pair. |
| NET-PRR09 | 538 | Connection readiness conflated with Game phase | Critical | 7.17/18;11/13 | independent state machines and config revision | Lobby ready without activation; Game phase and runner remain unstarted. |
| NET-PRR10 | 539 | Stale endpoint or repeated Game ID accepted as current | Critical | 7.13/22/36;11/13 | context/generation replacement fixture | Reuse prior endpoint/Game ID after replacement; current binding/incarnation check rejects. |
| NET-PRR11 | 540 | Transport identity or schema substitutes for Game authorization | Critical | 7.15/21/27/45;11/13 | valid payload unauthorized action denied | Send valid schema from wrong binding or illegal semantic action; deny independently. |
| NET-PRR12 | 541 | External callback mutates protected Game tick or ECS | Critical | 7.27/34;11/12 | boundary/reentrancy and forbidden access | Deliver callback during protected step; no Game mutation/reentry, bounded ingress only. |
| NET-PRR13 | 542 | Partial topology or hidden revision published | Critical | 7.31/34/36;11/13 | coherent split/merge and scope review | Inject topology edit precommit and compare scoped publication; no mixed or hidden revision. |
| NET-PRR14 | 543 | ACK mistaken for commit or replay duplicates effects | Critical | 7.23/29;11/13 | lost result, duplicate and ambiguous outcome | Repeat accepted operation and receive ACK before P11; no duplicated effect or false commit. |
| NET-PRR15 | 544 | Recipient or metadata leak despite scoped entity data | Critical | 7.31/35/45;11/13 | per-field/relationship/meta redaction tests | Compare actual serialized envelopes for unequal scopes; no hidden metadata. |
| NET-PRR16 | 545 | Limited step or arbitrary native restore accepted | Critical | 7.36/39;11/13 | capability and trusted provenance checks | Send untrusted native checkpoint or request Limited authority step; reject. |
| NET-PRR17 | 546 | Network history coupled to Game history or render truth | Critical | 7.32/38/39;11/13 | owner separation and stale correction test | Apply render interpolation and network cache update; trusted Game history unaffected. |
| NET-PRR18 | 547 | Wall clock/debt changes logical simulation rules | Critical | 7.25/26;11/13 | fixed-step and external clocks | Vary wall clock/debt; logical Game rules fixed, safe external stop. |
| NET-PRR19 | 548 | Transport adapter claims unsupported QoS or bypasses bounds | Critical | 7.8/12/47;11/13 | tagged source plus real loss/HOL tests | Request unsupported QoS and over-cap send; explicit reject, no bypass. |
| NET-PRR20 | 549 | Mutable queued buffer aliased or memory accounting incomplete | Critical | 7.24/46/47;11/13 | copy/transfer lifetime and peak memory | Mutate caller buffer after offer; owned byte span stable and actual copies charged. |
| NET-PRR21 | 550 | Obsolete acquisition/subscription survives dispose | Critical | 7.11/44;11/13 | late resolve, repeated leave and cleanup | Cancel acquisition then late completion; original owner disposes, no resurrection. |
| NET-PRR22 | 551 | Diagnostics leak secrets or report false success | High | 7.46/48;11/13 | redaction and error taxonomy | Family route; individual refinement pending |
| NET-PRR23 | 552 | Design DAG or mock success claimed as runtime evidence | High | 7.51/52;12/13 | actual file graph and physical networks | Family route; individual refinement pending |
| NET-PRR24 | 553 | Earlier architecture silently superseded by later candidate | High | 7.48/50/52;8 | explicit ID and contract impact review | Family route; individual refinement pending |

### [7.3 03-network-authority.md](../07-networking/03-network-authority.md)

Owner / roadmap step / gate families / candidate tiers: Match Authority / Game · 8.13/16/20/22 · G3/G4/G5/G6/G7 · I/F/A/B. Shared fixture: One actual Full, two Limited, contested commands, interrupted runner and scoped actual P11. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-AUTHR01 | 389 | Two runtimes accept competing authority for same run | Critical | 7.4/15/18/43 (11/13 where practical) | same run, dual start, reject conflicting declaration | Competing starts for same run; one authority and one P11 stream. |
| NET-AUTHR02 | 390 | Initiator/participant/peer confused with authority identity | Critical | 7.4/13/15 (11/13 where practical) | role binding and repeated identity test | Vary creator, peer, participant and authority labels; only actual admitted authority controls. |
| NET-AUTHR03 | 391 | Host UI bypasses normal semantic command path | Critical | 7.5/27/48 (11/13 where practical) | equivalent permissions and no direct mutation | Host UI attempts direct mutation; common encoded semantic route required. |
| NET-AUTHR04 | 392 | Game or Engine acquires network role dependency | Critical | 7.48/50;9/12 (11/13 where practical) | actual headless closure | Seed network role type in Game/Engine; actual boundary rejects. |
| NET-AUTHR05 | 393 | Guest command claims authoritative transform/hit/result | Critical | 7.21/27/35/45 (11/13 where practical) | reject wrong direction and untrusted result | Guest claims hit/transform/result; no canonical effect from supplied claim. |
| NET-AUTHR06 | 394 | Two commands double debit or control same interface | Critical | 7.28/29 (11/13 where practical) | contested operation, one committed outcome | Two legal conflicting operations; actual Game order and exact cost per effect. |
| NET-AUTHR07 | 395 | Cross-owner solver split corrupts contact or constraint | Critical | 7.34;11/13 (11/13 where practical) | single world split/merge and collision oracle | Split coupled native constraints across unsupported owners; reject architecture, one native owner. |
| NET-AUTHR08 | 396 | Topology and energy/automation facts published incoherently | Critical | 7.34/35/36 (11/13 where practical) | same boundary and closure | Break energized assembly; publish graph/energy/signal facts from same coherent boundary. |
| NET-AUTHR09 | 397 | Authority sends full hidden checkpoint or relation | Critical | 7.31/35/45 (11/13 where practical) | per-recipient scope and no native bytes | Inspect encoded scoped state; no hidden checkpoint/relationship. |
| NET-AUTHR10 | 398 | Limited Game accidentally promoted or stepped with incomplete scope | Critical | 7.5/39/43 (11/13 where practical) | capability and recovery rejection | Attempt Limited promotion or incomplete step; denied, no independent canonical tick. |
| NET-AUTHR11 | 399 | Malicious host misrepresented as trusted referee | High | 7.4/40/45 (11/13 where practical) | explicit threat limitation, no ranking claim | Family route; individual refinement pending |
| NET-AUTHR12 | 400 | Host latency advantage makes Arena unusable | High | 7.28/40/47 (11/13 where practical) | measure both sides, distinguish commit and feedback | Family route; individual refinement pending |
| NET-AUTHR13 | 401 | Host main thread overloads projection and render | Critical | 7.5/47/51 (11/13 where practical) | inclusive p95 tick/frame, memory and queue | Measure actual host W2 render/projection/step; meet candidate envelope or fail profile. |
| NET-AUTHR14 | 402 | Authority lost, guest invents winner or continuation | Critical | 7.42/43 (11/13 where practical) | host close and no result without committed evidence | Lose original authority; no migration, guest invented continuation or winner. |
| NET-AUTHR15 | 403 | Old endpoint/run messages accepted on rejoin | Critical | 7.13/22/42 (11/13 where practical) | generation and rebinding scenarios | Deliver old run/generation after rebind; reject without current mutation. |
| NET-AUTHR16 | 404 | Transport receipt mistaken for authoritative result | Critical | 7.23/29 (11/13 where practical) | drop before/after commit | Observe transport receipt before actual P11; not committed result. |
| NET-AUTHR17 | 405 | Disconnect leaves held control active indefinitely | Critical | 7.29/41 (11/13 where practical) | expiry and neutralization | Expire lease with held accepted FIFO; safe proof or stop/end, no hidden step. |
| NET-AUTHR18 | 406 | Game time driven by guest clock or packet gaps | Critical | 7.25/26/28 (11/13 where practical) | fixed logical tick, late and missing input | Inject guest clock/packet gaps; actual authoritative dt unchanged. |
| NET-AUTHR19 | 407 | Restore replays committed effects or stale notifications | Critical | 7.39/40/42 (11/13 where practical) | incarnation rebase and dedup | Restore trusted state and deliver old effects; no replay or stale notifications. |
| NET-AUTHR20 | 408 | Arena result inferred from missing scoped entity | Critical | 7.35/43 (11/13 where practical) | draw/defeat and unavailable scope separate | Hide opponent entity without defeat; no Arena winner inferred. |
| NET-AUTHR21 | 409 | Snapshot strategy treated as fixed by authority decision | High | 7.30/47/52 (11/13 where practical) | separate decision and budget | Family route; individual refinement pending |
| NET-AUTHR22 | 410 | Rapier deterministic variant assumed installed or full Game deterministic | High | 8/9/11/13 (11/13 where practical) | actual pin/features and continuation evidence | Family route; individual refinement pending |
| NET-AUTHR23 | 411 | No mandatory migration misread as no reconnect design | High | 7.42/43 (11/13 where practical) | surviving-authority recovery vs host loss | Family route; individual refinement pending |
| NET-AUTHR24 | 412 | Direct P2P, bandwidth or feasibility declared proven by design | Critical | 7.10/47/51;11/13 (11/13 where practical) | physical computers, actual loss/HOL and workloads | Require measured supported physical route and actual budgets; design pass insufficient. |
| NET-AUTHR25 | 413 | Alternative fallback silently changes scope or cost | High | 7.47/52;8 (11/13 where practical) | explicit supersession and requirements trace | Family route; individual refinement pending |

### [7.4 04-trust-model-and-network-topology.md](../07-networking/04-trust-model-and-network-topology.md)

Owner / roadmap step / gate families / candidate tiers: Core Transport / Match Security · 8.14/20/27 · G1/G2/G3/G7/G8 · A/U/P/I/F/N. Shared fixture: Authorized profile, synthetic hostile endpoint/claim and physical route matrix; current observed identity, scope and custody. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-TRUSTR01 | 474 | DTLS or SDK userId mistaken for trusted human identity | Critical | 7.7/13/15/45 (11/13 practical where applicable) | credential vs endpoint vs participant tests | Use authenticated SDK credential but different human; UI/app never infers human identity. |
| NET-TRUSTR02 | 475 | Malicious Host presented as trusted competitive referee | High | 7.40/45/48 (11/13 practical where applicable) | document host cheating and no ranking guarantee | Family route; individual refinement pending |
| NET-TRUSTR03 | 476 | Two admitted authorities or accidental guest promotion | Critical | 7.15/18/42/43 (11/13 practical where applicable) | conflicting authority and lost-host rejection | Offer second authority/guest promotion; only original surviving authority permitted. |
| NET-TRUSTR04 | 477 | ICE role or route change interpreted as authority switch | Critical | 7.10/11/13 (11/13 practical where applicable) | route change without authority reassignment | Change ICE role/route; authority identity unchanged. |
| NET-TRUSTR05 | 478 | Public signaling used for gameplay data or private roster | Critical | 7.8/9/20/45 (11/13 practical where applicable) | inspect actual payload and no secret in cleartext | Inspect signaling payload in synthetic authorized fixture; no gameplay/private roster. |
| NET-TRUSTR06 | 479 | Relay unavailability or service terms block admission | Critical | 7.9/47/51 (11/13 practical where applicable) | terms and partial/total outage tests | Reject relay terms or outage; profile unavailable, no unapproved fallback. |
| NET-TRUSTR07 | 480 | STUN treated as gameplay relay or identity service | High | 7.10/11 (11/13 practical where applicable) | actual route and status classification | Family route; individual refinement pending |
| NET-TRUSTR08 | 481 | No viable direct ICE route across restrictive networks | Critical | 7.10/47/51 (11/13 practical where applicable) | two devices across independent networks | Physical restrictive route fails; explicit unsupported path, no universal guarantee. |
| NET-TRUSTR09 | 482 | TURN activated with embedded secret or mandatory costs | Critical | 7.10/47 (11/13 practical where applicable) | credential and billing gate, no provision | Inject invitation TURN config/secret; reject and no mandatory paid route. |
| NET-TRUSTR10 | 483 | Relayed or direct route advertised as anonymous | High | 7.10/45/48 (11/13 practical where applicable) | privacy disclosure and candidate policy | Family route; individual refinement pending |
| NET-TRUSTR11 | 484 | Static hosting mistaken for trusted game backend | High | 7.16/45 (11/13 practical where applicable) | origin/config and authority distinction | Family route; individual refinement pending |
| NET-TRUSTR12 | 485 | Room code guessable or invitation leaked/reused | Critical | 7.14/15/45 (11/13 practical where applicable) | entropy, lifetime, leak/revocation tests | Exercise weak/noncanonical/leaked/reused invite; reject as applicable, compromise ends fresh group rather than pretend rekey. |
| NET-TRUSTR13 | 486 | SDK password treated as full application authorization | Critical | 7.8/14/15 (11/13 practical where applicable) | verified admission and role tests | Connect with valid SDK password but wrong application admission; no seat. |
| NET-TRUSTR14 | 487 | Third endpoint or duplicate tab admitted to roster | Critical | 7.11/13/15 (11/13 practical where applicable) | multi-tab, extra endpoint, bounded pending | Concurrent duplicate tabs and third endpoint; one admitted guest and bounded candidate custody. |
| NET-TRUSTR15 | 488 | Unadmitted peer receives state or performs mutation | Critical | 7.15/20/24 (11/13 practical where applicable) | pre-admission allowlist and no scoped data | Send provisional gameplay/state request; no mutation or private data. |
| NET-TRUSTR16 | 489 | Wrong Host or sender claim accepted from payload | Critical | 7.15/22/27 (11/13 practical where applicable) | observed origin, expected authority and context | Spoof Host/sender field; actual endpoint binding determines eligibility. |
| NET-TRUSTR17 | 490 | Signaling fingerprint or identity binding assumed without audit | Critical | 7.7–9/15/45 (11/13 practical where applicable) | pinned negotiation and credential mechanism review | Trace pinned source identity binding and actual mismatched endpoint; unsupported proof blocks. |
| NET-TRUSTR18 | 491 | Guest sends authority-only snapshot/result/start control | Critical | 7.20/27/45 (11/13 practical where applicable) | direction/state registry negative fixtures | Guest sends authority-only message; no dispatch or effect. |
| NET-TRUSTR19 | 492 | Malformed or expensive valid payload bypasses bounds | Critical | 7.21/24/46 (11/13 practical where applicable) | pre-decode limits, schema, rate and allocation | Bounded malformed and costly legal inputs; reject at byte/work gate, no unchecked work. |
| NET-TRUSTR20 | 493 | Full world, hidden relation or private metadata sent | Critical | 7.31/35/45 (11/13 practical where applicable) | scope and metadata inspection | Compare unequal scoped payloads; hidden facts/relations/metadata absent. |
| NET-TRUSTR21 | 494 | Previously disclosed facts treated as securely erased | High | 7.33/36/45 (11/13 practical where applicable) | invalidate current capability, document retention limits | Family route; individual refinement pending |
| NET-TRUSTR22 | 495 | Invite/SDP/IP/credential exposed by diagnostics | Critical | 7.14/45/46 (11/13 practical where applicable) | redaction and no mandatory telemetry | Inject synthetic secrets in diagnostic path; redacted bounded outputs. |
| NET-TRUSTR23 | 496 | Replayed old run/connection intent causes duplicate effect | Critical | 7.22/23/29/42 (11/13 practical where applicable) | context change, dedup and ambiguous outcome | Replay old context operation; no duplicate effect. |
| NET-TRUSTR24 | 497 | Candidate or admitted endpoint exhausts resources | Critical | 7.11/24/46/47 (11/13 practical where applicable) | flood, stalled transfer and teardown | Flood bounded candidate/admitted fixture; aggregate logical/native custody qualified separately. |
| NET-TRUSTR25 | 498 | Relay outage mistaken for authoritative result or immediate disconnect | Critical | 7.11/41/43 (11/13 practical where applicable) | independent state and truthful unknown | Simulate signaling loss with healthy RTC; no synthetic result or immediate stop solely from relay. |
| NET-TRUSTR26 | 499 | Host local path bypasses semantic permission checks | Critical | 7.5/27/48 (11/13 practical where applicable) | equivalent admission on local/remote paths | Host-local illegal command; same Game semantic permissions. |
| NET-TRUSTR27 | 500 | Mock or LAN success claimed as universal P2P/security proof | High | 7.51/52 (11/13 practical where applicable) | physical route matrix and open limitations | Family route; individual refinement pending |

### [7.5 05-network-execution-architecture.md](../07-networking/05-network-execution-architecture.md)

Owner / roadmap step / gate families / candidate tiers: Match / Game / Core · 8.16/17/20 · G3/G4/G5/G6/G7/G8 · A/I/F/B. Shared fixture: Actual Solo, encoded Local and qualified Remote; independent instances, runner and generation fences. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-EXECR01 | 604 | Two full authoritative runners or double step in host frame | Critical | 7.25/48/51 (11/13 practical where applicable) | count P11 commits, no step from player view | Pump Host and both players; count actual one Full P11 per eligible tick. |
| NET-EXECR02 | 605 | Host UI directly receives full Game capability | Critical | 7.27/48/50 (11/13 practical where applicable) | negative port/import tests | Inspect Host UI public capability; Full Game unavailable. |
| NET-EXECR03 | 606 | Limited instance unexpectedly creates full solver/hidden data | Critical | 7.31/39/47 (11/13 practical where applicable) | factory scope and actual native allocation | Create Limited from scoped projection; no full solver/hidden world acquired as assumed capability. |
| NET-EXECR04 | 607 | Limited submit/step used for baseline prediction | Critical | 7.39/48 (11/13 practical where applicable) | unsupported capability and no runner | Attempt baseline speculative submit/step; no canonical prediction. |
| NET-EXECR05 | 608 | Three instances treated as three full simulations or cost ignored | High | 7.47/51 (11/13 practical where applicable) | measure actual allocations and inclusive CPU | Family route; individual refinement pending |
| NET-EXECR06 | 609 | Local Transport bypasses protocol validation or sender binding | Critical | 7.6/15/27 (11/13 practical where applicable) | same semantic rejection on local/remote | Send malformed Local unit; same codec/origin/semantic checks as remote. |
| NET-EXECR07 | 610 | Local delivery synchronous reenters authority during tick | Critical | 7.6/12/25 (11/13 practical where applicable) | deferred delivery and protected P0–P11 | Send during Game step; delivery deferred, no synchronous reentry. |
| NET-EXECR08 | 611 | Local pair shares mutable buffer or unbounded queue | Critical | 7.6/24/46 (11/13 practical where applicable) | custody, backpressure and close tests | Mutate queued byte copy and fill cap; ownership stable, aggregate bounds. |
| NET-EXECR09 | 612 | Local endpoint identity confused with SDK peer | Critical | 7.13/15/22 (11/13 practical where applicable) | separate origin/context binding | Inject SDK-like identity into Local envelope; actual Local endpoint namespace distinct. |
| NET-EXECR10 | 613 | Solo initializes local pair/RTC/codec/session | Critical | 7.48/51 (11/13 practical where applicable) | throwing factory spy and direct game test | Solo with transport and codec factories throwing; no acquisition. |
| NET-EXECR11 | 614 | Host and Guest client paths diverge in rules or outcome | Critical | 7.27/29/48 (11/13 practical where applicable) | same valid/invalid semantic command fixtures | Same legal command through Host/Guest path; same semantic rules and actual outcomes. |
| NET-EXECR12 | 615 | Guest steps authority or receives native checkpoint | Critical | 7.31/35/45 (11/13 practical where applicable) | direction/capability and payload tests | Guest attempts authority step/native restore; denied. |
| NET-EXECR13 | 616 | Host publishes inconsistent topology before commit | Critical | 7.34/36 (11/13 practical where applicable) | P11 boundary and reference closure | Publish during topology edit before P11; no mixed state. |
| NET-EXECR14 | 617 | Send/projection error retries already committed step | Critical | 7.25/29/36 (11/13 practical where applicable) | postcommit fault and debt count | Fail delivery after P11; no replay/retry step. |
| NET-EXECR15 | 618 | Full network snapshot confused with full Game restore | Critical | 7.31/36 (11/13 practical where applicable) | controlled scoped apply only | Offer Full network snapshot to trusted restore; reject incompatible capability. |
| NET-EXECR16 | 619 | Stale limited incarnation authorizes old input | Critical | 7.33/36/39 (11/13 practical where applicable) | scope replacement and selected context invalidation | Old Limited incarnation submits command after rebase; stale rejected. |
| NET-EXECR17 | 620 | Interpolation retains invalid context or leaks hidden facts | Critical | 7.38/45 (11/13 practical where applicable) | stale sample and availability transition | Revoke scope/rebase between render samples; obsolete buffer purged. |
| NET-EXECR18 | 621 | Start published before both scoped views ready | Critical | 7.18/31/48 (11/13 practical where applicable) | delayed initial apply, failed readiness | Delay one scoped readiness receipt; no activation until both actual barriers. |
| NET-EXECR19 | 622 | Late async factory or endpoint publishes into new run | Critical | 7.18/42/44 (11/13 practical where applicable) | cancel and generation mismatch cleanup | Dispose during async factory; late resource old custody only. |
| NET-EXECR20 | 623 | Local menu or Guest disconnect silently pauses or wins match | Critical | 7.41/43/44 (11/13 practical where applicable) | role-specific interruption and no fake result | Open menu or disconnect guest; no implicit local pause/win; explicit authority stop policy. |
| NET-EXECR21 | 624 | Held controls persist after local path/remote failure | Critical | 7.29/41/44 (11/13 practical where applicable) | neutralization and authority expiry | Interrupt held control on either route; actual neutral proof or nonadvancing end. |
| NET-EXECR22 | 625 | Resource disposal leaves callbacks, runner or transport alive | Critical | 7.11/44/48 (11/13 practical where applicable) | repeated leave, partial acquisition and leak checks | Dispose session with pending callback and runner; generation fenced and actual custody tracked. |
| NET-EXECR23 | 626 | Worker change splits solver/domain or drops generation | Critical | 7.47/51;8/11 (11/13 practical where applicable) | whole-instance ownership, async completion contract | Prototype Worker boundary change; no split solver/owner or missing generation accepted without review. |
| NET-EXECR24 | 627 | Main-thread host CPU/GC exceeds frame and tick targets | Critical | 7.47/51 (11/13 practical where applicable) | W2 inclusive tick/projection/local codec/render | Measure actual main-thread W2 CPU/GC/ticks; candidate profile pass or block. |
| NET-EXECR25 | 628 | Local protocol cost omitted from memory or measured wire | High | 7.47 (11/13 practical where applicable) | distinct local payload, remote bytes and copy peaks | Family route; individual refinement pending |
| NET-EXECR26 | 629 | Local mock success presented as actual WebRTC evidence | High | 7.51/52 (11/13 practical where applicable) | independent real adapter and physical route tests | Family route; individual refinement pending |
| NET-EXECR27 | 630 | Direct scoped host optimization silently bypasses common rules | High | 7.47/48/52 (11/13 practical where applicable) | explicit supersession, equivalence and scope review | Family route; individual refinement pending |
| NET-EXECR28 | 631 | Internal role/port imports create cycles or new root package | Critical | 7.48/50;9/12 (11/13 practical where applicable) | group/file graph and forbidden imports | Seed cyclic role/port import or unauthorized package; actual graph and approved path delta reject. |

### [7.6 06-transport-abstraction.md](../07-networking/06-transport-abstraction.md)

Owner / roadmap step / gate families / candidate tiers: Core Transport · 8.14/20/27 · G1/G2/G6/G8 · A/I/F/N/B. Shared fixture: Actual pinned public adapter, accepted ticket/custody, synthetic bounded load and physical remote evidence. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-TRR01 | 584 | Core transport imports Match protocol, Game or Config | Critical | 7.48/50;9/12 (11/13 practical where applicable) | source/type graph and injected config | Seed Core→Match/Game/Config import; actual boundary rejects. |
| NET-TRR02 | 585 | Group ready confused with endpoint open or session admission | Critical | 7.11/15/18 (11/13 practical where applicable) | independent state transition tests | Resolve group readiness without endpoint/admission; match remains inactive. |
| NET-TRR03 | 586 | Endpoint ref reused across connection replacement | Critical | 7.13/22/42 (11/13 practical where applicable) | fresh context and stale receipt | Replace connection with same peer ID; fresh EndpointRef, old callback fenced. |
| NET-TRR04 | 587 | Payload sender field accepted instead of observed origin | Critical | 7.15/27/45 (11/13 practical where applicable) | origin spoof fixture | Spoof payload sender; actual observed origin only. |
| NET-TRR05 | 588 | Unicast send defaults to SDK broadcast | Critical | 7.8/20/45 (11/13 practical where applicable) | target mapping and recipient inspection | Omit target or send wrong target; reject, no broadcast. |
| NET-TRR06 | 589 | Action namespaces treated as independent QoS lanes | Critical | 7.8/12/47 (11/13 practical where applicable) | pinned source and actual congestion | Interleave SDK action names; no independent QoS claim without actual evidence. |
| NET-TRR07 | 590 | Local completion reported as remote receipt or Game commit | Critical | 7.23/29 (11/13 practical where applicable) | lost after handoff and status separation | Resolve local send before peer receipt/P11; statuses remain distinct. |
| NET-TRR08 | 591 | Accepted send ticket never settles or settles twice | Critical | 7.11/12/24 (11/13 practical where applicable) | abort/close/timeout race | Race settle/timeout/dispose ticket; one terminal local outcome, unresolved custody retained. |
| NET-TRR09 | 592 | Timeout/cancel after handoff claims definite nondelivery | Critical | 7.23/29 (11/13 practical where applicable) | indeterminate outcome fixture | Timeout after handoff; indeterminate, no definite nondelivery claim. |
| NET-TRR10 | 593 | Borrowed subarray sends entire backing buffer or mutated data | Critical | 7.24/45/46 (11/13 practical where applicable) | offset/length and caller mutation | Send nonzero-offset subarray and mutate source; exact owned span only. |
| NET-TRR11 | 594 | Inbound reliable message silently lost on overflow | Critical | 7.12/24/46 (11/13 practical where applicable) | explicit fault and recovery | Fill reliable ingress cap; explicit route fault, no silent accepted loss. |
| NET-TRR12 | 595 | Local delivery reenters Game from send stack | Critical | 7.12/25/51 (11/13 practical where applicable) | deferred receive and no protected tick mutation | Local send in protected step; no Game reentry. |
| NET-TRR13 | 596 | Multiple receive consumers duplicate or steal messages | Critical | 7.48/51 (11/13 practical where applicable) | single drain owner and lease checks | Register competing consumers; one designated drain, no steal/duplicate. |
| NET-TRR14 | 597 | Lost wakeup or callback after unsubscribe | Critical | 7.11/51 (11/13 practical where applicable) | subscribe/drain race and terminal status | Unsubscribe before delayed wakeup; stale callback ignored, required current wake not lost. |
| NET-TRR15 | 598 | SDK hidden buffers or pending tasks exceed app budget | Critical | 7.8/12/47 (11/13 practical where applicable) | actual SDK/native peak and capped submission | Measure actual SDK buffer/custody under bounded load; unknown explicit, logical cap not whole heap. |
| NET-TRR16 | 599 | SDK 256 MiB default receive limit bypasses RP bulk gate | Critical | 7.8/24/46 (11/13 practical where applicable) | pre-receive cap/config audit and oversized test | Exercise max receive setting and hostile legal/oversize unit; gate actual behavior, not default unlimited. |
| NET-TRR17 | 600 | Fragmentation assumed to remove head-of-line blocking | Critical | 7.12/47 (11/13 practical where applicable) | large transfer and critical message latency | Interleave bulk and Control; actual HOL envelope or candidate fails. |
| NET-TRR18 | 601 | No per-peer native close allows candidate resource retention | Critical | 7.8/11/15/47 (11/13 practical where applicable) | audit actual eviction and bounded candidates | Hold rejected candidate native resource; bounded retired custody or block new group. |
| NET-TRR19 | 602 | Logical close reported as verified native disconnect | Critical | 7.11/44 (11/13 practical where applicable) | capability and cleanup evidence | Logical close before native settlement; release status unresolved until actual evidence. |
| NET-TRR20 | 603 | Late acquisition or native completion reactivates closed owner | Critical | 7.11/44 (11/13 practical where applicable) | generation guard and late dispose | Late native acquire/settle after close; no current publication, original custody retained. |
| NET-TRR21 | 604 | Native errors or diagnostics leak credentials/IP/SDP | Critical | 7.45/46 (11/13 practical where applicable) | redaction and safe error mapping | Synthetic raw native error with private fields; bounded sanitized diagnostic only. |
| NET-TRR22 | 605 | Unknown native buffered bytes represented as zero | High | 7.12/46/47 (11/13 practical where applicable) | typed unknown metrics | Family route; individual refinement pending |
| NET-TRR23 | 606 | Local transport test mistaken for real WebRTC evidence | High | 7.51/52 (11/13 practical where applicable) | independent browser/physical tests | Family route; individual refinement pending |
| NET-TRR24 | 607 | Solo imports/acquires active transport unintentionally | Critical | 7.48/51 (11/13 practical where applicable) | factory side-effect spy | Solo init without transport side effect; actual import/runtime checks. |
| NET-TRR25 | 608 | Transport config accepts arbitrary relay/ICE URLs or secrets | Critical | 7.9/10/14/45 (11/13 practical where applicable) | controlled options and no master key | Unapproved URL/profile/secret in input; reject before external acquisition. |
| NET-TRR26 | 609 | Protocol silently selects incompatible delivery capability | Critical | 7.12/16/47 (11/13 practical where applicable) | explicit capability failure | Unsupported delivery capability; no silent fallback, profile fails. |
| NET-TRR27 | 610 | Local queue and native network costs conflated | High | 7.47 (11/13 practical where applicable) | distinct accounting | Family route; individual refinement pending |
| NET-TRR28 | 611 | Premature final API or folder tree prevents evidence refinement | High | 7.49/50/52 (11/13 practical where applicable) | explicit supersession and final review | Family route; individual refinement pending |

### [7.7 07-webrtc-architecture.md](../07-networking/07-webrtc-architecture.md)

Owner / roadmap step / gate families / candidate tiers: Core Transport / Verification · 8.14/27 · G1/G2/G8 · A/F/E/N/B. Shared fixture: Public capability source review and actual browser/SDK pair on approved profiles, bounded negative fixtures; no native mutation. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-RTCR01 | 589 | Native WebRTC features mistaken for Trystero public capabilities | Critical | 7.8/12/47 (11/13 practical where applicable) | pinned API/source and actual adapter | Compare pinned public SDK API to native capability; only observed supported operation exposed. |
| NET-RTCR02 | 590 | Native PC or SDK exposed to Match/Game | Critical | 7.48/50;9/12 (11/13 practical where applicable) | dependency and public contract checks | Inspect public Match/Game declarations; no native PC/SDK handles. |
| NET-RTCR03 | 591 | Multiple candidate PCs unbounded or never released | Critical | 7.8/11/15 (11/13 practical where applicable) | bounded candidate ownership and resource ledger | Flood bounded candidate fixture then cancel; actual native custody counted or explicitly unresolved. |
| NET-RTCR04 | 592 | Browser feature probe treated as actual route proof | High | 7.10/51/52 (11/13 practical where applicable) | mixed-browser physical route matrix | Family route; individual refinement pending |
| NET-RTCR05 | 593 | Data-only connection requests unnecessary media permissions | High | 7.8/45 (11/13 practical where applicable) | no media API invocation | Family route; individual refinement pending |
| NET-RTCR06 | 594 | SDP or ICE candidate raw data leaked via logs | Critical | 7.9/45/46 (11/13 practical where applicable) | redaction and payload inspection | Synthetic SDP/ICE error in log path; raw values absent. |
| NET-RTCR07 | 595 | Signaling peer binding or fingerprint integrity assumed | Critical | 7.8/9/15/45 (11/13 practical where applicable) | actual audited handshake | Wrong fingerprint/credential binding fixture and source audit; no unverified identity assumption. |
| NET-RTCR08 | 596 | Concurrent offers create negotiation deadlock | Critical | 7.8/11 (11/13 practical where applicable) | glare/rollback tests | Concurrent negotiation offers; actual SDK public behavior converges or explicit failure, no private fix. |
| NET-RTCR09 | 597 | Candidate before description rejected or unbounded staging | Critical | 7.8/10/11 (11/13 practical where applicable) | bounded current-generation queue | Out-of-order candidate fixture; bounded staging/explicit rejection, no unbounded retention. |
| NET-RTCR10 | 598 | Old ICE candidates applied to replacement negotiation | Critical | 7.8/10/11 (11/13 practical where applicable) | restart and ignored offer fixtures | Deliver old candidate after replacement; current negotiation unaffected. |
| NET-RTCR11 | 599 | ICE controlling role or route change interpreted as authority | Critical | 7.13/42 (11/13 practical where applicable) | separate identity and capability | Change native ICE role/route; authority unchanged. |
| NET-RTCR12 | 600 | Direct connection unavailable under restrictive NAT | Critical | 7.10/47/51 (11/13 practical where applicable) | actual independent networks | Actual restrictive route attempt; failure recorded, no universal promise. |
| NET-RTCR13 | 601 | Mandatory TURN or provider secret introduced silently | Critical | 7.10/45/47 (11/13 practical where applicable) | config/credential/cost gate | Offer unapproved TURN/account/secret; no acquisition. |
| NET-RTCR14 | 602 | Unexpected channel accepted as valid protocol lane | Critical | 7.8/12/15 (11/13 practical where applicable) | channel identity/role and bounds | Unexpected native channel/action; no app lane admitted. |
| NET-RTCR15 | 603 | Ordered false assumed to imply unreliable delivery | High | 7.12/49 (11/13 practical where applicable) | capability and policy fixture | Family route; individual refinement pending |
| NET-RTCR16 | 604 | Multi-channel delivery assumed independent congestion | High | 7.12/47 (11/13 practical where applicable) | concurrent bulk/control measurement | Family route; individual refinement pending |
| NET-RTCR17 | 605 | PC connected or channel open mistaken for session active | Critical | 7.11/15/18 (11/13 practical where applicable) | independent native/application states | Native connected/open without application commit; session inactive. |
| NET-RTCR18 | 606 | Wrong binary type or byte span mishandled | Critical | 7.8/21/24 (11/13 practical where applicable) | exact bytes, invalid type and copy | Send exact byte subspan and wrong type; accepted only exact declared bytes. |
| NET-RTCR19 | 607 | Native maxMessageSize assumed universal or infinite app budget | Critical | 7.12/24/46 (11/13 practical where applicable) | observed cap and oversize tests | Measure negotiated actual max and app cap; reject oversized, no universal size assumption. |
| NET-RTCR20 | 608 | Large SCTP message blocks critical traffic | Critical | 7.12/47 (11/13 practical where applicable) | loss and bulk HOL scenario | Interleave large bounded transfer and Critical unit; actual HOL measured. |
| NET-RTCR21 | 609 | Native send return interpreted as peer receipt/commit | Critical | 7.23/29 (11/13 practical where applicable) | lost after handoff | Native send returns then drop route; no remote receipt/P11 claim. |
| NET-RTCR22 | 610 | bufferedAmount zero treated as remote delivery or all memory | High | 7.12/46/47 (11/13 practical where applicable) | separate native/application metrics | Family route; individual refinement pending |
| NET-RTCR23 | 611 | Low buffer event race causes stuck or busy-spin sender | Critical | 7.12/24 (11/13 practical where applicable) | recheck, deadline, close races | Exercise buffer-low race and cancellation; progress or bounded failure, no spin. |
| NET-RTCR24 | 612 | Native onmessage reenters Game or overflows receive queue | Critical | 7.21/24/46/51 (11/13 practical where applicable) | deferred bounded receive | Receive while protected step and at cap; bounded ingress, no reentry/silent reliable drop. |
| NET-RTCR25 | 613 | ICE restart/reconnect revives stale context or creates authority | Critical | 7.11/42/43 (11/13 practical where applicable) | replacement and surviving-host tests | Restart/reconnect late old context; no resurrection or authority change. |
| NET-RTCR26 | 614 | Native cleanup or SDK logical close reported as verified release | Critical | 7.8/11/44 (11/13 practical where applicable) | actual resource evidence | Logical leave before native release; actual resource state separate. |
| NET-RTCR27 | 615 | getStats or ping assumed accurate one-way delay | High | 7.26/46 (11/13 practical where applicable) | metric source and unknown handling | Family route; individual refinement pending |
| NET-RTCR28 | 616 | Hidden-tab throttling interrupts authority without policy | Critical | 7.44/47 (11/13 practical where applicable) | sleep/wake and visibility test | Hide/suspend authority tab; safe runner interruption, no catch-up. |
| NET-RTCR29 | 617 | Raw reserve selected without signaling/terms/cost audit | Critical | 7.9/47/52 (11/13 practical where applicable) | explicit supersession | Reserve candidate without approved signaling/cost terms; blocked. |
| NET-RTCR30 | 618 | Mock or standards conformance treated as actual runtime success | High | 7.51/52 (11/13 practical where applicable) | separate real browser/route evidence | Family route; individual refinement pending |

### [7.8 08-trystero-integration.md](../07-networking/08-trystero-integration.md)

Owner / roadmap step / gate families / candidate tiers: Core Transport / Foundation · 8.14/27 · G1/G2/G6/G8 · A/I/F/N/B. Shared fixture: Pinned Trystero public API and exact candidate package, authorized profile, actual order/custody/HOL; no service activation now. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-TRYR01 | 428 | Floating version or incompatible SDK wire admitted | Critical | 7.16;9/12 (11/13 practical where applicable) | exact package lock and app compatibility | Compare exact lock/artifact manifest to candidate version; mismatch rejects. |
| NET-TRYR02 | 429 | Private SDK import or native mutation bypasses owner | Critical | 7.48/50;9/12 (11/13 practical where applicable) | public API-only boundary | Inspect actual source/imports; no private SDK access/native mutation. |
| NET-TRYR03 | 430 | Room.ready or peer join treated as game admission | Critical | 7.11/15/18 (11/13 practical where applicable) | separate states | Room.ready/peerJoin without admission; session inactive. |
| NET-TRYR04 | 431 | Wrong effective room ID or wrong self admin root | Critical | 7.14/15 (11/13 practical where applicable) | host/guest effective ID and expected root | Compare effective room/creator root to actual verified endpoint; mismatch rejects. |
| NET-TRYR05 | 432 | Ephemeral identity falsely promised across reload | High | 7.13/42 (11/13 practical where applicable) | actual identity lifetime and user disclosure | Family route; individual refinement pending |
| NET-TRYR06 | 433 | Credential proof mistaken for person/cheat protection | High | 7.15/45 (11/13 practical where applicable) | explicit trust limitation | Family route; individual refinement pending |
| NET-TRYR07 | 434 | Empty/weak password exposes signaling secrecy | Critical | 7.9/14/45 (11/13 practical where applicable) | nonempty high entropy and no secret logs | Weak/empty password fixture; fail before acquisition. |
| NET-TRYR08 | 435 | KDF cost exceeds startup budget | High | 7.14/47 (11/13 practical where applicable) | actual target CPU and setup p95 | Family route; individual refinement pending |
| NET-TRYR09 | 436 | maxUsers treated as hard endpoint/native cap | Critical | 7.11/15/46 (11/13 practical where applicable) | third uid and same-user tabs | Attempt multiple candidate endpoints under maxUsers; actual native limits independently measured, not assumed. |
| NET-TRYR10 | 437 | User-wide ban used to kick single valid user's tab | Critical | 7.15/42 (11/13 practical where applicable) | correct target scope and no accidental eviction | Same-user duplicate appears; reject logical candidate without banning admitted user. |
| NET-TRYR11 | 438 | Unbounded pending raw connections despite admission gate | Critical | 7.11/15/47 (11/13 practical where applicable) | native candidate ledger and reserve trigger | Bounded candidate churn; actual custody and retired limit, block if unresolved. |
| NET-TRYR12 | 439 | Omitted target or userId sends to unintended peer/tab | Critical | 7.20/45 (11/13 practical where applicable) | explicit peerId and recipient bytes | Omit target or ambiguous userId; no unintended broadcast/tab delivery. |
| NET-TRYR13 | 440 | Unbounded action namespaces or metadata | Critical | 7.19/24/46 (11/13 practical where applicable) | fixed namespace and bounded metadata | Offer excess action namespaces/metadata; fixed action and bounded fields. |
| NET-TRYR14 | 441 | SDK receive max not applied or counted as whole memory | Critical | 7.24/46/47 (11/13 practical where applicable) | actual config and peak retained copies | Exercise pinned receive limit; logical cap not total native memory. |
| NET-TRYR15 | 442 | onReceive assumed prevents every allocation | Critical | 7.24/46 (11/13 practical where applicable) | inline and bulk allocation phases | Measure pre-onReceive allocation with bounded fixture; unknown not zero, cap not native guarantee. |
| NET-TRYR16 | 443 | SDK gate or onMessage invokes Game synchronously | Critical | 7.21/27/48 (11/13 practical where applicable) | deferred drain and no reentrancy | Gate/onMessage during tick; no synchronous Game mutation. |
| NET-TRYR17 | 444 | Send resolved treated as complete remote delivery | Critical | 7.23/29 (11/13 practical where applicable) | inline/bulk lost-after-send | Send resolves before receipt; local handoff only. |
| NET-TRYR18 | 445 | Native reliable order assumed across bulk/inline completion | Critical | 7.12/47 (11/13 practical where applicable) | mixed transfer order and sequence | Interleave inline and bulk; actual complete-unit ordering or profile fails. |
| NET-TRYR19 | 446 | Fragmentation assumed eliminates HOL | Critical | 7.12/47 (11/13 practical where applicable) | large transfer plus critical intent/result | Measure HOL under fragmentation; no independence guarantee. |
| NET-TRYR20 | 447 | SDK internal send queue exceeds app resource bounds | Critical | 7.12/24/47 (11/13 practical where applicable) | bounded in-flight and peak | Delay unresolved SDK send; actual pending charge retained, no parallel bypass. |
| NET-TRYR21 | 448 | PC.direct mistaken for direct ICE route or buffer visibility | High | 7.10/46 (11/13 practical where applicable) | actual selected pair and unknown | Family route; individual refinement pending |
| NET-TRYR22 | 449 | SDK-owned PC mutated by Core to force close/restart | Critical | 7.11/44 (11/13 practical where applicable) | public lifecycle only | Attempt private PC restart/close; no native mutation by Core. |
| NET-TRYR23 | 450 | Global relay controls disrupt unrelated owner | Critical | 7.9/11 (11/13 practical where applicable) | shared refs and lifecycle | Two owners with global relay setting; no cross-owner global disruption. |
| NET-TRYR24 | 451 | SDK scale/makeState introduces alternate authority or routes | Critical | 7.19/30/48 (11/13 practical where applicable) | no overlay/shared-state API | Inspect scale/makeState usage; no alternate authority/state path. |
| NET-TRYR25 | 452 | Leave completion misrepresented as remote ACK or full cleanup | Critical | 7.11/44 (11/13 practical where applicable) | actual resource ledger and late cleanup | Leave resolves before actual remote/native proof; no false ACK/release. |
| NET-TRYR26 | 453 | Raw error leaks invitation, SDP or native address | Critical | 7.45/46 (11/13 practical where applicable) | sanitized error mapping | Raw error with synthetic invite/address; sanitized outputs only. |
| NET-TRYR27 | 454 | Public relay terms/outage block feasible connection | Critical | 7.9/47/51 (11/13 practical where applicable) | actual terms and independent routes | Review actual provider approval and simulate outage; no fallback without review. |
| NET-TRYR28 | 455 | Reserve requires unapproved backend/account/cost | Critical | 7.47/52 (11/13 practical where applicable) | requirements and cost review | Reserve requires mandatory cost/account/backend; profile rejected. |
| NET-TRYR29 | 456 | Source review claimed as complete crypto/security/runtime proof | High | 7.45/51/52 (11/13 practical where applicable) | document exact scope and actual tests | Family route; individual refinement pending |

Batch inventory: 217 source definitions, 177 Critical with separate candidate assertions.

## 2. Discovery, lifecycle, delivery, identity, admission and compatibility (7.9–7.16)

### [7.9 09-signaling-and-peer-discovery.md](../07-networking/09-signaling-and-peer-discovery.md)

Owner / roadmap step / gate families / candidate tiers: Core Discovery · 8.14/27 · G1/G2/G8 · A/F/N/B. Shared fixture: Pinned discovery SDK, approved profile/terms, synthetic signaling faults, physical routes and actual custody. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-SIGR01 | 464 | Default pool assumed authorized for RP production | Critical | 7.47/52 (11/13 practical where applicable) | operator terms and explicit approval ledger | Require explicit approved relay profile and terms, reject SDK defaults as approval. |
| NET-SIGR02 | 465 | AppId/profile differs across peers | Critical | 7.14/16 (11/13 practical where applicable) | common profile and clear mismatch | Use mismatched appId/profile; peers never falsely admit. |
| NET-SIGR03 | 466 | Custom urls assumed limited by redundancy | Critical | 7.47/50 (11/13 practical where applicable) | validated bounded explicit list | Configure excess custom URLs; local approved profile bounds enforced, not redundancy assumption. |
| NET-SIGR04 | 467 | Invitation allows arbitrary relay URL or strategy | Critical | 7.14/45 (11/13 practical where applicable) | allowlist and known profile only | Supply relay URL/strategy in invite; no external configuration from remote. |
| NET-SIGR05 | 468 | Root and inbox topic hash treated as authentication | Critical | 7.14/15/45 (11/13 practical where applicable) | strong secret and verified context | Know valid topic hashes without credential; no authentication or admission. |
| NET-SIGR06 | 469 | Presence peerId or visible metadata called encrypted | High | 7.45/48 (11/13 practical where applicable) | actual metadata disclosure | Family route; individual refinement pending |
| NET-SIGR07 | 470 | Nostr signature assumed verified on inbound dispatch | Critical | 7.45/51 (11/13 practical where applicable) | adversarial announce and endpoint binding | Review pinned inbound verification path, test invalid signed fixture; unsupported signature checks remain unknown. |
| NET-SIGR08 | 471 | Ephemeral kind treated as deletion/anonymity guarantee | High | 7.45 (11/13 practical where applicable) | privacy and operator retention policy | Family route; individual refinement pending |
| NET-SIGR09 | 472 | Weak/empty secret exposes SDP/ICE | Critical | 7.14/45 (11/13 practical where applicable) | password and entropy tests | Weak/empty secret rejected before acquisition. |
| NET-SIGR10 | 473 | Signal character cap treated as complete byte/memory bound | Critical | 7.46/47 (11/13 practical where applicable) | native pending allocation and malformed inputs | Max character fixture with multibyte content and owned copies; independent byte/native bounds. |
| NET-SIGR11 | 474 | Both sides connect relays but have disjoint usable subsets | Critical | 7.11/47/51 (11/13 practical where applicable) | common relay reachability cases | Two peers have disjoint usable relay subsets; record no usable discovery, no ready inference. |
| NET-SIGR12 | 475 | Relay count mistaken for SLA/independent failure probability | High | 7.47/52 (11/13 practical where applicable) | correlated outage evidence | Family route; individual refinement pending |
| NET-SIGR13 | 476 | Provider requires auth/payment/PoW or rejects ephemeral events | Critical | 7.47 (11/13 practical where applicable) | policy/terms and approved strategy | Provider requires account/payment/PoW or rejects events; fail profile, no mandatory fallback. |
| NET-SIGR14 | 477 | Rate limits bypassed by rapid rejoin/identity rotation | Critical | 7.11/46 (11/13 practical where applicable) | cooldown and no evasion | Rapid rejoin/identity churn; aggregate rate/cooldown not reset by identity. |
| NET-SIGR15 | 478 | Duplicate app announcements increase provider load | Critical | 7.11/47 (11/13 practical where applicable) | actual event counts and no duplicate producer | Count announcements on retry/rejoin; no redundant app-level flood. |
| NET-SIGR16 | 479 | EOSE or websocket open treated as application admission | Critical | 7.11/15 (11/13 practical where applicable) | distinct readiness states | EOSE/socket open alone; application admission false. |
| NET-SIGR17 | 480 | No relay-failed event treated as healthy discovery | Critical | 7.11/46 (11/13 practical where applicable) | unknown and timeout observation | Silent relay failure without event; health not presumed proven. |
| NET-SIGR18 | 481 | Global connectivity toggle or socket close disrupts other owner | Critical | 7.11/44 (11/13 practical where applicable) | group reference lifecycle | Two owners share SDK global settings; no cross-owner toggle/close. |
| NET-SIGR19 | 482 | Relay outage unnecessarily ends healthy RTC match | Critical | 7.41/43 (11/13 practical where applicable) | separate signaling/data path failure | Relay loss with actual healthy RTC; no immediate shared end solely on discovery. |
| NET-SIGR20 | 483 | Relay failure/reconnect creates new authority | Critical | 7.42/43 (11/13 practical where applicable) | surviving host and current generation | Relay reconnect; original authority unchanged. |
| NET-SIGR21 | 484 | Duplicate same-user candidate peers exceed bounds | Critical | 7.15/46/47 (11/13 practical where applicable) | native resource ledger | Duplicate same-user endpoints; bounded candidates, one admitted seat. |
| NET-SIGR22 | 485 | Late callback publishes after cancellation | Critical | 7.11/44 (11/13 practical where applicable) | owner invalidation and release | Cancel before relay callback; no current publish, old custody retained. |
| NET-SIGR23 | 486 | Invite/SDP/IP or raw provider errors exposed in logs | Critical | 7.45/46 (11/13 practical where applicable) | redaction and safe diagnostics | Synthetic invite/SDP/address error; sanitized bounded logs only. |
| NET-SIGR24 | 487 | Solo initializes relay sockets or identity | Critical | 7.48/51 (11/13 practical where applicable) | no factory/network side effects | Solo factory spies; zero relay/identity acquisitions. |
| NET-SIGR25 | 488 | Uncoordinated fallback strands host and guest | Critical | 7.16/47 (11/13 practical where applicable) | shared strategy revision | Mismatch fallback profiles; no automatic unilateral profile switch. |
| NET-SIGR26 | 489 | HTTP relay page treated as WSS or actual permission test | High | 7.47/51/52 (11/13 practical where applicable) | separate live permitted tests and terms | Family route; individual refinement pending |
| NET-SIGR27 | 490 | No permitted public relay profile meets constraints | Critical | 7.47/52;8 (11/13 practical where applicable) | explicit blocker and requirement-preserving alternative | No approved viable profile; G2 remains blocked. |

### [7.10 10-ice-stun-and-turn.md](../07-networking/10-ice-stun-and-turn.md)

Owner / roadmap step / gate families / candidate tiers: Core Transport · 8.14/27 · G1/G2/G8 · A/F/N. Shared fixture: Approved ICE profile, actual route diagnostics and physical device attempts; no credentials in records. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-ICER01 | 467 | Direct P2P treated as guaranteed for arbitrary network pairs | Critical | 7.47/51 (11/13 practical where applicable) | physical path matrix with failures | Actual physical viable/restrictive route matrix; explicit failure, not universal direct claim. |
| NET-ICER02 | 468 | CGNAT or generic timeout falsely diagnosed as definitive NAT type | High | 7.11/46 (11/13 practical where applicable) | truthful unknown classification | Family route; individual refinement pending |
| NET-ICER03 | 469 | Host candidate assumed private or srflx assumed selected | Critical | 7.10/46 (11/13 practical where applicable) | actual selected pair evidence | Compare candidate vs selected actual route; no privacy/route inference from candidate class. |
| NET-ICER04 | 470 | ICE controlling role or route change transfers Game authority | Critical | 7.13/42/43 (11/13 practical where applicable) | same authority under route changes | Change controlling role/route; original Game authority unchanged. |
| NET-ICER05 | 471 | Public STUN used as gameplay relay or identity proof | Critical | 7.10/15 (11/13 practical where applicable) | separate path and admission | Use STUN only for approved discovery function; no gameplay relay or identity proof. |
| NET-ICER06 | 472 | Default STUN list treated as production-approved | Critical | 7.47/52 (11/13 practical where applicable) | provider qualification ledger | Default STUN entries not approved profile; no acquisition. |
| NET-ICER07 | 473 | Cloudflare free STUN interpreted as unlimited SLA/permission | High | 7.47/52 (11/13 practical where applicable) | dated terms and no availability guarantee | Family route; individual refinement pending |
| NET-ICER08 | 474 | Google sample usage interpreted as third-party terms | High | 7.47 (11/13 practical where applicable) | operator policy evidence | Family route; individual refinement pending |
| NET-ICER09 | 475 | Omitted rtcConfig.iceServers silently uses unreviewed defaults | Critical | 7.47/50 (11/13 practical where applicable) | explicit profile validation | Omit iceServers in fixture; detect actual default path, reject unapproved configuration. |
| NET-ICER10 | 476 | TURN URLs or secrets accepted from arbitrary invitation | Critical | 7.14/45 (11/13 practical where applicable) | allowlist and no embedded credentials | Invite contains arbitrary TURN URL or credential; reject before acquisition. |
| NET-ICER11 | 477 | Trickle candidate order/stale generation mishandled | Critical | 7.11/42 (11/13 practical where applicable) | early candidate and fresh context | Out-of-order/stale candidate across replacement; current negotiation not mutated, bounded staging. |
| NET-ICER12 | 478 | Nontrickle gathering timer assumed all candidates gathered | High | 7.11/51 (11/13 practical where applicable) | actual completeness observations | Family route; individual refinement pending |
| NET-ICER13 | 479 | UDP blocked interpreted as impossible or guaranteed TCP workaround | High | 7.47/51 (11/13 practical where applicable) | actual allowed network routes | Family route; individual refinement pending |
| NET-ICER14 | 480 | TURN activated with mandatory account/backend/cost | Critical | 7.47/52 (11/13 practical where applicable) | explicit infrastructure gate | Require paid/account/backend TURN; not eligible default profile. |
| NET-ICER15 | 481 | Master key in static frontend, invite or log | Critical | 7.45/47 (11/13 practical where applicable) | credential source and redaction | Scan static artifact/invite/log for synthetic master key; prohibited credential absent. |
| NET-ICER16 | 482 | Temporary TURN credentials abused beyond quota or lifetime | Critical | 7.45/47 (11/13 practical where applicable) | issuer abuse and expiry controls | Test approved temporary credential lifetime/quota if future profile permitted; no indefinite retry/use. |
| NET-ICER17 | 483 | SDK-owned PC mutated to restart/refresh TURN | Critical | 7.11/42/44 (11/13 practical where applicable) | public ownership only | Attempt SDK-owned PC restart/refresh; no private mutation. |
| NET-ICER18 | 484 | PeerInfo.direct or configured STUN misclassified as direct ICE | Critical | 7.46/47 (11/13 practical where applicable) | selected pair stats and unknown | Compare peerInfo/config with selected-pair evidence; direct status unknown absent actual evidence. |
| NET-ICER19 | 485 | Private room or TURN presented as anonymity guarantee | High | 7.45/48 (11/13 practical where applicable) | metadata disclosure | Family route; individual refinement pending |
| NET-ICER20 | 486 | Raw ICE/SDP/IP exported to logs or protocol | Critical | 7.45/46 (11/13 practical where applicable) | redaction and no secret fields | Synthetic SDP/ICE/IP in diagnostic input; no raw export. |
| NET-ICER21 | 487 | One STUN failure terminates otherwise viable connection | Critical | 7.11/41 (11/13 practical where applicable) | surviving candidate path | One STUN failure with viable selected route; no unsupported whole-route failure inference. |
| NET-ICER22 | 488 | Stale repair callback revives old endpoint | Critical | 7.11/42/44 (11/13 practical where applicable) | fresh context and release | Late repair callback on old EndpointRef; current route unaffected. |
| NET-ICER23 | 489 | Free allowance treated as zero billing risk | Critical | 7.47/52 (11/13 practical where applicable) | shared quota and explicit activation gate | Free allowance without reviewed billing terms; no zero-risk approval. |
| NET-ICER24 | 490 | Application payload equated to billed TURN bytes | High | 7.47 (11/13 practical where applicable) | actual egress and overhead accounting | Family route; individual refinement pending |
| NET-ICER25 | 491 | Solo initializes ICE provider or SDK room | Critical | 7.48/51 (11/13 practical where applicable) | factory acquisition spy | Solo transport spies show zero ICE/room acquisitions. |
| NET-ICER26 | 492 | LAN/mock test declared cross-network feasibility proof | Critical | 7.51/52 (11/13 practical where applicable) | physical browser/ISP matrix | LAN/mock pass without external route; N qualification remains pending. |
| NET-ICER27 | 493 | No permitted direct signaling/STUN combination or viable reserve | Critical | 7.47/52;8 (11/13 practical where applicable) | explicit blocker, no silent scope reduction | No approved viable direct or reserve profile; dependent remote gate blocked. |

### [7.11 11-connection-lifecycle.md](../07-networking/11-connection-lifecycle.md)

Owner / roadmap step / gate families / candidate tiers: Core Transport / Match · 8.14/17/20/22 · G1/G4/G8 · I/F/E/N/B. Shared fixture: Room/endpoint lifecycle, deadline, cancellation, retired custody and actual public SDK behavior. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-LIFER01 | 430 | Group ready or SDK peerJoin treated as active match | Critical | 7.15/18 (11/13 practical where applicable) | independent state guards | Room ready/peerJoin alone; no active match. |
| NET-LIFER02 | 431 | Overlapping operations publish two rooms | Critical | 7.11/48/51 (11/13 practical where applicable) | single owner and generation | Overlap two acquisitions; at most one published group, rejected owner custody tracked. |
| NET-LIFER03 | 432 | Unapproved profile acquires external service | Critical | 7.47/51 (11/13 practical where applicable) | preflight spy | Unapproved profile; zero external acquire. |
| NET-LIFER04 | 433 | Room handle lost before ready resolves | Critical | 7.44/51 (11/13 practical where applicable) | ownership immediately on return | Cancel after room returned before ready; original owner retains handle and leaves once. |
| NET-LIFER05 | 434 | Duplicate join bypasses registry or cleanup | Critical | 7.44/51 (11/13 practical where applicable) | repeated create/join fixture | Duplicate join callback; registry one candidate, no duplicate custody. |
| NET-LIFER06 | 435 | Peer ID reused without fresh native context | Critical | 7.13/42 (11/13 practical where applicable) | fresh ref on replacement | Reuse peer ID after replacement; fresh EndpointRef and actual context required. |
| NET-LIFER07 | 436 | Contradictory native states hide interruption | Critical | 7.41/51 (11/13 practical where applicable) | mixed ICE/PC state fixture | Contradictory native states; current continuity unknown/failure, not silently healthy. |
| NET-LIFER08 | 437 | Unobservable native path reported healthy | High | 7.46 (11/13 practical where applicable) | unknown and evidence | Family route; individual refinement pending |
| NET-LIFER09 | 438 | Setup p95 confused with hard timeout | High | 7.47 (11/13 practical where applicable) | separate metrics and deadlines | Family route; individual refinement pending |
| NET-LIFER10 | 439 | Host waiting for invitation expires as guest join timeout | Critical | 7.17/18 (11/13 practical where applicable) | separate host lobby lifetime | Host waiting invite vs Guest join deadline; distinct state-specific absolute deadline. |
| NET-LIFER11 | 440 | Deadline reset indefinitely on partial progress | Critical | 7.11/51 (11/13 practical where applicable) | absolute budget | Partial progress/retry; original absolute deadline not reset. |
| NET-LIFER12 | 441 | Suspended tab executes overdue completion or retry storm | Critical | 7.44 (11/13 practical where applicable) | resume checks | Suspend past deadline; wake checks expiry before work, no retry storm. |
| NET-LIFER13 | 442 | Cancellation assumed aborts room.ready | Critical | 7.44/51 (11/13 practical where applicable) | late promise disposal | Cancel nonabortable ready; actual pending custody retained until settlement. |
| NET-LIFER14 | 443 | Interrupted transport accepts new messages or blind replay | Critical | 7.12/29/41 (11/13 practical where applicable) | send rejection and unknown outcome | Interrupted route accepts no unauthorized new operations or blind replay. |
| NET-LIFER15 | 444 | Same ref resumes after terminal event | Critical | 7.42/51 (11/13 practical where applicable) | terminal guard | Terminal EndpointRef never reactivated by late success. |
| NET-LIFER16 | 445 | Native reconnect implicitly re-admits or migrates authority | Critical | 7.15/42/43 (11/13 practical where applicable) | new endpoint and surviving host | Native reconnect; no admission/authority switch without explicit recovery. |
| NET-LIFER17 | 446 | Application retries bypass provider backoff | Critical | 7.47/51 (11/13 practical where applicable) | cooldown/no evasion | Repeated acquisition under failure; cooldown and provider backoff preserved. |
| NET-LIFER18 | 447 | Logical candidate cap treated as native PC bound | Critical | 7.15/46/47 (11/13 practical where applicable) | actual resource ledger | Logical candidate cap not proof native PC cap; actual evidence or unknown. |
| NET-LIFER19 | 448 | Same-user duplicate ban removes admitted user | Critical | 7.15/42 (11/13 practical where applicable) | moderation scope | Same-user duplicate rejection; no ban of valid admitted user. |
| NET-LIFER20 | 449 | Unresolved SDK sends dropped from resource accounting | Critical | 7.12/46 (11/13 practical where applicable) | actual task completion ledger | Close with unresolved SDK send; actual pending charge retained. |
| NET-LIFER21 | 450 | Late notification reenters disposed owner | Critical | 7.44/51 (11/13 practical where applicable) | unsubscribe/generation tests | Dispose before notification; stale callback cannot invoke current owner. |
| NET-LIFER22 | 451 | Logical endpoint close reported as native release | Critical | 7.44/46 (11/13 practical where applicable) | separate evidence | Logical close does not prove native release; status separate. |
| NET-LIFER23 | 452 | Leave grace assumed guaranteed remote ACK | High | 7.23/44 (11/13 practical where applicable) | best effort only | Family route; individual refinement pending |
| NET-LIFER24 | 453 | Cleanup timeout permits unbounded orphan groups | Critical | 7.44/51 (11/13 practical where applicable) | quarantine and acquisition gate | Timeout retired group unresolved; new remote acquisition blocked per7.44. |
| NET-LIFER25 | 454 | Raw error leaks room/peer or secrets | Critical | 7.45/46 (11/13 practical where applicable) | safe mapping | Raw error with synthetic secret/address; bounded sanitized status. |
| NET-LIFER26 | 455 | Discovery outage kills healthy RTC unnecessarily | Critical | 7.41/43 (11/13 practical where applicable) | independent path test | Relay outage with actual healthy RTC; no automatic route interruption. |
| NET-LIFER27 | 456 | Local pair closure or Solo triggers external RTC | Critical | 7.48/51 (11/13 practical where applicable) | factory and lifecycle tests | Close Local pair or play Solo; zero external RTC acquisition. |
| NET-LIFER28 | 457 | Source review presented as tested runtime guarantee | High | 7.51/52 (11/13 practical where applicable) | independent actual evidence | Family route; individual refinement pending |

### [7.12 12-transport-delivery-and-backpressure.md](../07-networking/12-transport-delivery-and-backpressure.md)

Owner / roadmap step / gate families / candidate tiers: Core Transport / Match Protocol · 8.14/15/20/27 · G1/G3/G5/G8 · I/F/N/B. Shared fixture: Shared pending ledger, exact byte/count/rate/age boundaries and actual complete-unit order/HOL. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-DELR01 | 501 | Reliable native channel mistaken for logical ordered delivery | Critical | 7.22/47/51 (11/13 practical where applicable) | ordered complete-unit traces | Interleave complete ordinary and bulk units; verify actual logical order, native reliability alone insufficient. |
| NET-DELR02 | 502 | SDK completion interpreted as remote receive or commit | Critical | 7.23/29 (11/13 practical where applicable) | lost after handoff | SDK resolves before remote receive/P11; independent statuses. |
| NET-DELR03 | 503 | Priority inferred from untrusted payload field | Critical | 7.20/24/45 (11/13 practical where applicable) | registry direction/class validation | Forged priority field; registry policy alone sets class. |
| NET-DELR04 | 504 | Priority overtakes required causal predecessor | Critical | 7.22/24/32 (11/13 practical where applicable) | phase and baseline dependency fixtures | Attempt high-priority successor before causal predecessor; no leapfrog. |
| NET-DELR05 | 505 | Strict priority starves required lower-class sync | Critical | 7.24/47 (11/13 practical where applicable) | sustained load and fairness | Saturate high class; required lower class served within qualified bound or explicit failure. |
| NET-DELR06 | 506 | Pending budget independently duplicated at each layer | Critical | 7.24/46/47 (11/13 practical where applicable) | aggregate ledger | Fill multiple layers/endpoints; one aggregate actual pending ledger, no multiplication. |
| NET-DELR07 | 507 | Control reserve treated as extra unbounded queue | Critical | 7.24/46 (11/13 practical where applicable) | reserve inside cap | Fill ordinary and reserve; reserve included in total, no extra queue. |
| NET-DELR08 | 508 | Tiny-message count causes disproportionate allocation | Critical | 7.46/47 (11/13 practical where applicable) | count and byte limits | Burst tiny messages; both bytes and counts capped. |
| NET-DELR09 | 509 | Rejected offer spins or copies unbounded input | Critical | 7.24/51 (11/13 practical where applicable) | admission before copy and wakeup | Rejected offer repeated; no unbounded copies/spin. |
| NET-DELR10 | 510 | Timed-out SDK promise allows parallel unbounded calls | Critical | 7.12/46/47 (11/13 practical where applicable) | actual in-flight ledger | Timeout unresolved SDK action; no parallel handoff, charge retained. |
| NET-DELR11 | 511 | SDK inline threshold ignores metadata/header | Critical | 7.21/24 (11/13 practical where applicable) | exact encoded size | Encode maximum inline unit with all metadata; actual complete size fits supported cap. |
| NET-DELR12 | 512 | Native negotiated max assumed always >= frame | Critical | 7.47/51 (11/13 practical where applicable) | mixed-browser actual cap | Negotiate smaller native max; fail incompatible frame/profile before handoff. |
| NET-DELR13 | 513 | Large application transfer monopolizes scheduler | Critical | 7.24/47 (11/13 practical where applicable) | lazy bounded chunks and critical delay | Large bounded transfer with Critical traffic; actual HOL/fairness deadline measured. |
| NET-DELR14 | 514 | Partial bulk is applied or reassembly overallocates | Critical | 7.24/36/46 (11/13 practical where applicable) | manifest/atomic validation | Incomplete transfer; no apply and bounded reservation. |
| NET-DELR15 | 515 | SDK maxReceiveBytes assumed whole memory bound | Critical | 7.46/47 (11/13 practical where applicable) | combined actual peak | SDK maxReceiveBytes set; no inference total native/JS heap bound. |
| NET-DELR16 | 516 | Source staging bypasses pending/memory limits | Critical | 7.24/47 (11/13 practical where applicable) | bounded immutable source ledger | Stage source beyond cap; reject before allocation, all owned copies charged. |
| NET-DELR17 | 517 | Bulk exempt from burst interpreted unlimited bandwidth | Critical | 7.24/37/47 (11/13 practical where applicable) | shared path shaping | Bulk flood; bulk and total token rates enforced. |
| NET-DELR18 | 518 | Token bucket accumulates unlimited credits after suspension | Critical | 7.44/47 (11/13 practical where applicable) | bounded refill | Suspend then resume token bucket; no unlimited accumulated credits. |
| NET-DELR19 | 519 | Infeasible transfer admitted under size/rate/deadline | Critical | 7.24/47 (11/13 practical where applicable) | preflight transfer arithmetic | Proposed transfer beyond size/rate/deadline; reject infeasible. |
| NET-DELR20 | 520 | Coalescing drops discrete command or release | Critical | 7.24/29 (11/13 practical where applicable) | semantic replacement cases | Coalesce held samples around discrete/release; preserve mandatory causal work. |
| NET-DELR21 | 521 | Snapshot coalescing breaks delta base or leaks scope | Critical | 7.32/36/45 (11/13 practical where applicable) | baseline/recipient validation | Coalesce state with dependent Delta; compatible retained base or explicit refresh, no scope leak. |
| NET-DELR22 | 522 | Congestion changes Game tick/rules silently | Critical | 7.37/48 (11/13 practical where applicable) | unchanged simulation semantics | Congestion; Game dt/rules unchanged, external stop when needed. |
| NET-DELR23 | 523 | Small chunks claimed to eliminate HOL | High | 7.47/52 (11/13 practical where applicable) | loss and bulk measurements | Family route; individual refinement pending |
| NET-DELR24 | 524 | Unknown native buffered bytes represented as zero | High | 7.46/47 (11/13 practical where applicable) | typed unknown metrics | Family route; individual refinement pending |
| NET-DELR25 | 525 | Receive overflow silently drops reliable data | Critical | 7.24/36/46 (11/13 practical where applicable) | explicit fault and recovery | Reliable receive overflow; explicit fault, no silent drop. |
| NET-DELR26 | 526 | Local path proof mistaken for actual RTC latency | High | 7.51/52 (11/13 practical where applicable) | separate test evidence | Family route; individual refinement pending |
| NET-DELR27 | 527 | Old pending queue replayed after reconnect | Critical | 7.29/42 (11/13 practical where applicable) | fresh context and dedup | Reconnect with old pending queue; no replay across revoked context. |
| NET-DELR28 | 528 | Provisional budget or SLA presented as measured | High | 7.47/52 (11/13 practical where applicable) | actual measurements and denominators | Family route; individual refinement pending |
| NET-DELR29 | 529 | Fallback introduces unapproved service/cost | Critical | 7.47/52 (11/13 practical where applicable) | requirements-preserving review | Fallback requires unapproved cost/service; blocked. |

### [7.13 13-network-identity.md](../07-networking/13-network-identity.md)

Owner / roadmap step / gate families / candidate tiers: Match Session / Core Identity · 8.13/14/20/22 · G1/G3/G4/G8 · U/P/I/F/N. Shared fixture: Current verified origin, one admitted seat, distinct identity domains, stale and rebind fixtures. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-IDR01 | 413 | SDK user identity treated as real person/device/account | High | 7.15/45 (11/13 practical where applicable) | actual credential boundary and UI claims | Family route; individual refinement pending |
| NET-IDR02 | 414 | UserId/PeerId/ParticipantId reused across ownership layers | Critical | 7.48/49/50 (11/13 practical where applicable) | public types and dependency audit | Compare UserId/PeerId/ParticipantId namespaces; no cross-layer identity substitution. |
| NET-IDR03 | 415 | Payload ID accepted instead of observed origin | Critical | 7.15/27/45 (11/13 practical where applicable) | forged sender fixture | Spoof sender field; use actual observed endpoint binding. |
| NET-IDR04 | 416 | Ephemeral identity falsely assumed shared across tabs or stable reload | High | 7.13/42/51 (11/13 practical where applicable) | actual tab/reload matrix | Family route; individual refinement pending |
| NET-IDR05 | 417 | PeerId reused for replacement without new endpoint ref | Critical | 7.42/51 (11/13 practical where applicable) | native incarnation replacement | Reuse peer ID on replacement; new EndpointRef required. |
| NET-IDR06 | 418 | Room ID or invitation treated as app SessionId/access proof | Critical | 7.14/15 (11/13 practical where applicable) | distinct context and secret | Valid room/invite alone; no SessionId equivalence or seat proof. |
| NET-IDR07 | 419 | Weak random or noncanonical identifier accepted | Critical | 7.20/21/45 (11/13 practical where applicable) | secure RNG and canonical decoding | Weak/noncanonical ID fixture; reject, exact random/grammar contract. |
| NET-IDR08 | 420 | Two active bindings for one seat | Critical | 7.15/42 (11/13 practical where applicable) | atomic registry invariant | Competing active bindings same seat; at most one active. |
| NET-IDR09 | 421 | Same human different uid bypasses claimed unique-person protection | High | 7.15/45 (11/13 practical where applicable) | explicit limits of credential model | Family route; individual refinement pending |
| NET-IDR10 | 422 | SDK maxUsers treated as Game roster or native peer cap | Critical | 7.15/46/47 (11/13 practical where applicable) | distinct uid and duplicate native resources | SDK maxUsers != semantic roster/native endpoint cap; actual custody independently measured. |
| NET-IDR11 | 423 | Guest takeover by latest tab or same uid | Critical | 7.15/42 (11/13 practical where applicable) | reject active duplicate | Same uid/latest tab without current proof; no takeover. |
| NET-IDR12 | 424 | User-wide ban accidentally evicts admitted user | Critical | 7.15/42 (11/13 practical where applicable) | moderation scope | Reject duplicate candidate; no user-wide ban on admitted user. |
| NET-IDR13 | 425 | Participant ID tied to character lifetime or connection | Critical | 7.27/33/42 (11/13 practical where applicable) | respawn/disconnect preserves semantic identity | Character death/recreation or route change; stable semantic participant identity. |
| NET-IDR14 | 426 | Network fields leak into Game command/config/state | Critical | 7.48/50 (11/13 practical where applicable) | Game API and DTO audit | Inspect Game command/config/state; no network identifiers. |
| NET-IDR15 | 427 | Creator/SDK admin/ICE role confused with authority | Critical | 7.15/18/43 (11/13 practical where applicable) | explicit authority descriptor | Vary creator/admin/ICE roles; authority only actual admitted owner. |
| NET-IDR16 | 428 | Stale prior run or restored epoch accepted by tick alone | Critical | 7.22/36/42 (11/13 practical where applicable) | run/epoch freshness | Old run/epoch same tick; reject stale context. |
| NET-IDR17 | 429 | Local operation counter compared as wire generation | Critical | 7.22/49 (11/13 practical where applicable) | scope-specific typed context | Operation ordinal not wire generation; independent counters. |
| NET-IDR18 | 430 | Old queued message passes after rebind | Critical | 7.24/27/42 (11/13 practical where applicable) | recheck before dispatch | Queue old message then rebind; dispatch recheck denies. |
| NET-IDR19 | 431 | Host local path bypasses semantic admission | Critical | 7.27/48/51 (11/13 practical where applicable) | same domain policy | Host local illegal action; ordinary Game permissions. |
| NET-IDR20 | 432 | Claimed local origin from remote payload grants host capability | Critical | 7.15/45 (11/13 practical where applicable) | observed origin-only trust | Remote claims local origin; no host-only capability. |
| NET-IDR21 | 433 | Invite or same uid alone permits seat recovery | Critical | 7.15/42/45 (11/13 practical where applicable) | resume proof and surviving authority | Same uid/old invite alone; no recovery admission. |
| NET-IDR22 | 434 | Resume secret persisted/logged or sent in signaling | Critical | 7.14/42/45/46 (11/13 practical where applicable) | memory-only scope and redaction | Inspect signaling/persistence/logs for synthetic proof; absent. |
| NET-IDR23 | 435 | Rotation ACK lost yields two active tokens or unsafe retry | Critical | 7.15/42 (11/13 practical where applicable) | bounded idempotent transition | Lose rotation receipt; exact same transaction status, only one active proof. |
| NET-IDR24 | 436 | Rebind erases dedup and repeats committed command | Critical | 7.23/29/42 (11/13 practical where applicable) | same run outcome history | Rebind after committed op; semantic high-water retained, no replay. |
| NET-IDR25 | 437 | Reload falsely promises authority restoration | Critical | 7.42/43 (11/13 practical where applicable) | explicit unsupported recovery | Reload without surviving trusted authority; no restoration promise. |
| NET-IDR26 | 438 | Name rendered unsafely or used for authorization | Critical | 7.17/45 (11/13 practical where applicable) | bounded text and duplicate names | Malicious display name rendered literal; no identity/authorization inference. |
| NET-IDR27 | 439 | Identity cleanup described as guaranteed cryptographic erasure | High | 7.44/45/46 (11/13 practical where applicable) | actual ownership and cache limits | Family route; individual refinement pending |
| NET-IDR28 | 440 | Design source audit claimed as runtime identity/security proof | High | 7.51/52 (11/13 practical where applicable) | independent adversarial and physical tests | Family route; individual refinement pending |

### [7.14 14-room-and-invitation-architecture.md](../07-networking/14-room-and-invitation-architecture.md)

Owner / roadmap step / gate families / candidate tiers: Match Session / App · 8.14/20/22 · G1/G2/G3/G8 · U/P/I/E/N. Shared fixture: Strict invite grammar, explicit join, verified root, one seat, deadline and revocation. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-INVR01 | 393 | Room or invite treated as Game identity | Critical | 7.48/50 (11/13 practical where applicable) | dependency/DTO audit | Inspect Game API; room/invite never semantic identity. |
| NET-INVR02 | 394 | Invitation published before actual ready/effective root | Critical | 7.15/17 (11/13 practical where applicable) | create failure and cancellation | Attempt publish before ready/effective root; no valid invite issued. |
| NET-INVR03 | 395 | Guest joins base room instead of effective root room | Critical | 7.15/51 (11/13 practical where applicable) | actual pinned root mapping | Join wrong base room; no correct endpoint or admission assumed. |
| NET-INVR04 | 396 | Creator root string mistaken for verified endpoint/authority | Critical | 7.15/18 (11/13 practical where applicable) | observed credential binding | Root string claim without verified endpoint; no authority. |
| NET-INVR05 | 397 | Weak predictable password or reused public ID | Critical | 7.45 (11/13 practical where applicable) | CSPRNG and independent fields | Weak/reused secret/public ID fixture; reject per exact grammar and generation policy. |
| NET-INVR06 | 398 | Short UI demo code treated as secure standalone credential | Critical | 7.17/45 (11/13 practical where applicable) | full token and entropy review | Short demonstration code alone; not accepted secure credential. |
| NET-INVR07 | 399 | Full code too long for manual UX | High | 7.17/51 (11/13 practical where applicable) | copy/paste usability | Family route; individual refinement pending |
| NET-INVR08 | 400 | Malformed or noncanonical token accepted | Critical | 7.21/45 (11/13 practical where applicable) | strict parser fixtures | Malformed/noncanonical token; reject strict parser. |
| NET-INVR09 | 401 | Unbounded paste/decode allocates excess memory | Critical | 7.46 (11/13 practical where applicable) | raw and parsed limits | Bounded oversized paste/decode; reject before unsafe allocation. |
| NET-INVR10 | 402 | Invite controls arbitrary external URL/profile | Critical | 7.16/45 (11/13 practical where applicable) | known local allowlist | Arbitrary URL/profile supplied in invite; local approved profile only. |
| NET-INVR11 | 403 | Secret in query/path/history/router state/log | Critical | 7.45/48 (11/13 practical where applicable) | URL and state audit | Inspect query/path/router/history/log after join; secret absent, fragment consumed. |
| NET-INVR12 | 404 | Fragment treated as guaranteed secret or erased everywhere | High | 7.45/48 (11/13 practical where applicable) | accurate disclosure | Family route; individual refinement pending |
| NET-INVR13 | 405 | Unsolicited link triggers network without join intent | Critical | 7.48/51 (11/13 practical where applicable) | bootstrap preflight/explicit action | Open unsolicited link without explicit join; no network acquire. |
| NET-INVR14 | 406 | Clipboard success shown before actual fulfillment | High | 7.17/51 (11/13 practical where applicable) | denied clipboard fixture | Family route; individual refinement pending |
| NET-INVR15 | 407 | Concurrent first-admission candidates occupy one seat | Critical | 7.15 (11/13 practical where applicable) | serialized reservation | Concurrent first candidates; one reservation/seat commit. |
| NET-INVR16 | 408 | Invite consumed on discovery or failed candidate | Critical | 7.15/17 (11/13 practical where applicable) | commit-only consumption | Failed discovery/candidate; invite not consumed before actual commit. |
| NET-INVR17 | 409 | Expired invite admitted by delayed callback | Critical | 7.15/44 (11/13 practical where applicable) | deadline recheck and generation | Delayed callback at/after expiry; reject. |
| NET-INVR18 | 410 | Guest wall clock or timeout treated as authoritative expiry | High | 7.15/46 (11/13 practical where applicable) | truthful error evidence | Family route; individual refinement pending |
| NET-INVR19 | 411 | Logical revoke claimed to change SDK password | Critical | 7.45/47 (11/13 practical where applicable) | technical vs application access | Logical revoke; no claim actual SDK password changed. |
| NET-INVR20 | 412 | Regeneration overlaps old group or reuses credentials | Critical | 7.11/44/51 (11/13 practical where applicable) | cleanup gate and fresh context | Regenerate after unresolved group; no overlapping acquisition or secret reuse. |
| NET-INVR21 | 413 | Consumed invite reopens seat after departure | Critical | 7.17/18/42 (11/13 practical where applicable) | fresh session policy | Consumed invite after departure; no reopened seat. |
| NET-INVR22 | 414 | Old invite alone restores disconnected participant | Critical | 7.42/45 (11/13 practical where applicable) | dedicated resume proof | Old invite alone after disconnect; no recovery. |
| NET-INVR23 | 415 | Initial invite expiry ends valid active match unexpectedly | Critical | 7.18/42/43 (11/13 practical where applicable) | separate capability/run lifetime | Expire initial invite after actual admission; active match not terminated solely by expiry. |
| NET-INVR24 | 416 | Private token persisted or leaked via raw error | Critical | 7.45/46 (11/13 practical where applicable) | memory custody/redaction | Raw error/persistence fixture; secret absent. |
| NET-INVR25 | 417 | Creator rejection or provider retry abused to grow native peers | Critical | 7.15/46/47 (11/13 practical where applicable) | actual resource bounds | Repeated candidate/retry; aggregate cap and custody, block unbounded native growth. |
| NET-INVR26 | 418 | No approved signaling/STUN profile for join | Critical | 7.47/52 (11/13 practical where applicable) | qualified providers and actual routes | No approved signaling/STUN; dependent join blocked. |
| NET-INVR27 | 419 | Design examples presented as working invitation or runtime proof | High | 7.51/52 (11/13 practical where applicable) | source/implementation evidence separation | Family route; individual refinement pending |

### [7.15 15-admission-and-handshake.md](../07-networking/15-admission-and-handshake.md)

Owner / roadmap step / gate families / candidate tiers: Match Admission · 8.13/14/20/22 · G1/G3/G4/G7/G8 · U/P/I/F/N. Shared fixture: Current observed endpoint, bounded proposal/commit/observed handshake, uncertain receipts and recovery. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-ADMR01 | 410 | SDK activation treated as app membership | Critical | 7.15/18 (11/13 practical where applicable) | independent state guards | SDK activation alone; no app membership. |
| NET-ADMR02 | 411 | Claimed sender/creator accepted without observed binding | Critical | 7.15/45 (11/13 practical where applicable) | wrong endpoint/root fixtures | Claim creator/sender with wrong observed endpoint; reject. |
| NET-ADMR03 | 412 | Pre-admission gameplay or private roster exposed | Critical | 7.19/45/51 (11/13 practical where applicable) | allowlist and scope | Provisional endpoint asks gameplay/private roster; no dispatch/disclosure. |
| NET-ADMR04 | 413 | Oversized or malformed hello causes unbounded decode | Critical | 7.21/46 (11/13 practical where applicable) | pre-decode limit and schema | Oversized/malformed Hello; bounded preflight, no unsafe decode. |
| NET-ADMR05 | 414 | Compatibility descriptor or remote assertion bypasses local check | Critical | 7.16/21 (11/13 practical where applicable) | mismatch cases | Remote compatible claim with local mismatch; reject. |
| NET-ADMR06 | 415 | Two candidate reservations or approvals occupy guest seat | Critical | 7.17/51 (11/13 practical where applicable) | serialized reservation | Competing candidate approvals; one guest reservation and binding. |
| NET-ADMR07 | 416 | Stale approval applies to different candidate | Critical | 7.17/44 (11/13 practical where applicable) | transaction-scoped UI action | Old approval on replacement candidate; no apply. |
| NET-ADMR08 | 417 | Challenge echo claimed as independent authentication | High | 7.45/52 (11/13 practical where applicable) | document SDK dependence | Family route; individual refinement pending |
| NET-ADMR09 | 418 | Replay or conflicting txn payload mutates existing proposal | Critical | 7.22/23/45 (11/13 practical where applicable) | exact duplicate and mismatch | Exact retry vs conflicting transaction payload; same receipt only for exact retry, conflict denied. |
| NET-ADMR10 | 419 | Provisional resume proof usable before commit | Critical | 7.42/45 (11/13 practical where applicable) | proof state fixture | Pending resume proof before commit; unusable. |
| NET-ADMR11 | 420 | Commit partially updates roster/invite/binding | Critical | 7.17/51 (11/13 practical where applicable) | atomic transaction oracle | Inject commit boundary fault; coherent atomic membership/invite/binding or explicit fault, no partial success. |
| NET-ADMR12 | 421 | SDK send failure rolls back committed membership | Critical | 7.23/51 (11/13 practical where applicable) | lost Committed | Lose send after commit; no rollback of membership. |
| NET-ADMR13 | 422 | Host starts before guest observes committed membership | Critical | 7.17/18 (11/13 practical where applicable) | start eligibility guard | Delay guest observed receipt; Host start blocked. |
| NET-ADMR14 | 423 | Lost final confirmation interpreted as known rejection | Critical | 7.23/51 (11/13 practical where applicable) | unknown outcome and status | Lose final confirmation; outcome unknown, no fabricated rejection. |
| NET-ADMR15 | 424 | Consumed invite reopened after uncertain initial join | Critical | 7.14/17 (11/13 practical where applicable) | terminal consumption invariant | Uncertain committed admission; consumed invite not reopened. |
| NET-ADMR16 | 425 | Absolute deadline resets on retries or host clock trusted by guest | Critical | 7.44/51 (11/13 practical where applicable) | local monotonic deadlines | Retry/clock mismatch; absolute local deadline unchanged. |
| NET-ADMR17 | 426 | Approval timeout too short for real user workflow | High | 7.17/47 (11/13 practical where applicable) | UX timing evidence | Family route; individual refinement pending |
| NET-ADMR18 | 427 | Cancellation treated as guaranteed remote abort | Critical | 7.11/23 (11/13 practical where applicable) | lost cancel | Cancel after remote may commit; no guaranteed abort assertion. |
| NET-ADMR19 | 428 | Third/same-uid peer causes duplicate binding or valid user ban | Critical | 7.42/45 (11/13 practical where applicable) | seat and moderation scope | Third/same-uid duplicate; no extra binding or admitted user ban. |
| NET-ADMR20 | 429 | Logical caps treated as pre-handshake native memory bound | Critical | 7.46/47 (11/13 practical where applicable) | actual resource ledger | Logical caps not native pre-handshake heap proof; actual measurement required. |
| NET-ADMR21 | 430 | Negative replies/retries amplify flood or bypass cooldown | Critical | 7.46/47 (11/13 practical where applicable) | bounded producer tests | Malformed flood/retry; bounded reply budget and cooldown. |
| NET-ADMR22 | 431 | Retry ledger grows or terminal eviction resurrects stale txn | Critical | 7.23/46 (11/13 practical where applicable) | bounded records and freshness | Evict terminal ledger entry; stale transaction cannot recreate prompt/seat. |
| NET-ADMR23 | 432 | Resume proof alone or old invite permits takeover | Critical | 7.42/45 (11/13 practical where applicable) | same credential/current authority required | Old invite or proof alone without required verified context; reject takeover. |
| NET-ADMR24 | 433 | Pending next proof active concurrently with old proof | Critical | 7.42/45 (11/13 practical where applicable) | rotation state oracle | Prepared next proof and old proof; exactly one active at commit. |
| NET-ADMR25 | 434 | Lost rotation receipt triggers blind new generation or old proof fallback | Critical | 7.42/51 (11/13 practical where applicable) | prepared/committed recovery cases | Lost receipt and route; exact transaction recovery only, no blind new gen/old proof fallback. |
| NET-ADMR26 | 435 | Recovery activates gameplay before scoped refresh | Critical | 7.36/42 (11/13 practical where applicable) | recovering gate | Recovery before scoped refresh and both readiness; no ordinary gameplay. |
| NET-ADMR27 | 436 | Creator local path bypasses semantic permission | Critical | 7.27/48 (11/13 practical where applicable) | equivalent command admission | Host local semantic denial; common permission. |
| NET-ADMR28 | 437 | Secret, raw nonce or identity leaked through error/log/UI | Critical | 7.45/46 (11/13 practical where applicable) | redaction and custody | Synthetic secrets/nonce/identity in logs/status; sanitized only. |
| NET-ADMR29 | 438 | Admission mistaken for Game command commit or match start | Critical | 7.18/27 (11/13 practical where applicable) | phase guards | Admission commit before Game start/P11; distinct outcomes. |
| NET-ADMR30 | 439 | Source review presented as runtime security or connectivity proof | High | 7.51/52 (11/13 practical where applicable) | separate test evidence | Family route; individual refinement pending |

### [7.16 16-compatibility-architecture.md](../07-networking/16-compatibility-architecture.md)

Owner / roadmap step / gate families / candidate tiers: Foundation / Match Compatibility · 8.10/13/14/20 · G1/G2/G3/G6/G8 · A/U/P/I/E. Shared fixture: Exact artifact/manifest and codec/version/config fixtures, local compatibility and stale readiness. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-COMPR01 | 324 | Same app version/commit mistaken for identical release artifact | Critical | 9/12/14 (11/13 practical where applicable) | immutable release provenance | Same app version different built artifact; release identity mismatch blocks. |
| NET-COMPR02 | 325 | Release ID reused after rebuild or mixed cached chunks | Critical | 14/15;7.51 (11/13 practical where applicable) | immutable release and cache fixtures | Rebuild/mixed cached chunks with same ID; immutable artifact identity required. |
| NET-COMPR03 | 326 | Manifest hashes its own embedded digest circularly | High | 9/14 (11/13 practical where applicable) | build input/output separation | Family route; individual refinement pending |
| NET-COMPR04 | 327 | Unapproved discovery profile or mutable profile key used | Critical | 7.47/52 (11/13 practical where applicable) | immutable qualified profile | Unapproved or mutated discovery profile key; reject. |
| NET-COMPR05 | 328 | Unknown bootstrap version parsed using unsafe current schema | Critical | 7.19/21 (11/13 practical where applicable) | bounded discriminator | Unknown bootstrap version; no unsafe current decoder fallback. |
| NET-COMPR06 | 329 | Protocol semantic change missed by schema-only digest | Critical | 7.49/12 (11/13 practical where applicable) | registry semantics review | Change semantic policy with same schema; compatibility manifest changes. |
| NET-COMPR07 | 330 | Game rule implementation changes without manifest update | Critical | 9/12 (11/13 practical where applicable) | actual build provenance and revision gate | Change Game rule implementation; exact release/rule manifest reflects change. |
| NET-COMPR08 | 331 | Physics package version mistaken for actual WASM variant/config | Critical | 9/12/13 (11/13 practical where applicable) | resolved artifact and settings | Same physics version different WASM/config; distinguish actual variant. |
| NET-COMPR09 | 332 | Matching physics hashes claimed deterministic across browsers | High | 7.39/47/52 (11/13 practical where applicable) | separate determinism evidence | Family route; individual refinement pending |
| NET-COMPR10 | 333 | Definition ID/revision reused with changed semantics | Critical | 9/12 (11/13 practical where applicable) | catalog invariant | Reuse definition ID/revision with changed semantics; reject compatibility claim. |
| NET-COMPR11 | 334 | Set ordering or locale-dependent sorting creates false mismatch | Critical | 7.21/51 (11/13 practical where applicable) | canonical vectors and ordering | Permute set order and locale; canonical bytes stable per declared policy. |
| NET-COMPR12 | 335 | Canonicalization collapses semantically distinct values | Critical | 7.21/51 (11/13 practical where applicable) | negative zero/null/optional schema | Semantically distinct legal values; canonicalization does not collapse identity. |
| NET-COMPR13 | 336 | Duplicate JSON key lost before validation | Critical | 7.21/46 (11/13 practical where applicable) | preparse detection | Escaped duplicate JSON key; preflight rejects before native parse loses it. |
| NET-COMPR14 | 337 | Malformed or huge manifest hashes exhaust resources | Critical | 7.46/47 (11/13 practical where applicable) | bounded local data and descriptor | Oversize/malformed manifest; bounded bytes/work, no unsafe hash allocation. |
| NET-COMPR15 | 338 | Truncated or noncanonical digest accepted | Critical | 7.21/45 (11/13 practical where applicable) | full length canonical decode | Truncated/noncanonical digest; reject. |
| NET-COMPR16 | 339 | Hash treated as binary attestation or anti-cheat | High | 7.45/52 (11/13 practical where applicable) | explicit trust boundary | Family route; individual refinement pending |
| NET-COMPR17 | 340 | Digest of hidden seed/config leaks low-entropy facts | Critical | 7.30/45 (11/13 practical where applicable) | public-only projection audit | Hidden low-entropy seed/config digest; no leak through compatibility output. |
| NET-COMPR18 | 341 | Presentation preference changes semantic agreement | High | 7.17/48 (11/13 practical where applicable) | local settings isolation | Family route; individual refinement pending |
| NET-COMPR19 | 342 | Compatibility descriptor exceeds preadmission cap | Critical | 7.20/21/24 (11/13 practical where applicable) | actual encoded envelope size | Descriptor above preadmission cap; reject before unsafe parse. |
| NET-COMPR20 | 343 | Guest accepts host compatible assertion without local comparison | Critical | 7.15/21 (11/13 practical where applicable) | mutual checks | Host asserts compatible but Guest local mismatch; reject. |
| NET-COMPR21 | 344 | Unknown mandatory capability reported supported | Critical | 7.47/51 (11/13 practical where applicable) | actual capability evidence | Unknown mandatory capability; explicit unsupported, no downgrade. |
| NET-COMPR22 | 345 | Same digest after config edit resurrects stale Ready | Critical | 7.17/18 (11/13 practical where applicable) | monotonic revision ABA case | Config A-B-A with same digest; old Ready not revived. |
| NET-COMPR23 | 346 | Start begins before compatible initial state/resources | Critical | 7.18/31 (11/13 practical where applicable) | activation gate | Resources/initial state incompatible despite manifest; start blocked. |
| NET-COMPR24 | 347 | Checkpoint compatibility confused with ParticipantState or Blueprint | Critical | 7.30/36/45 (11/13 practical where applicable) | separate formats and no native restore | Checkpoint vs scoped state vs Blueprint; distinct compatibility and validation. |
| NET-COMPR25 | 348 | Live update/rejoin silently changes rules or schema | Critical | 7.42/44/14 (11/13 practical where applicable) | pinned run agreement | Live update/rejoin changes rule/schema; incompatible, no silent upgrade. |
| NET-COMPR26 | 349 | Mismatch forces unsafe downgrade or remote artifact download | Critical | 7.45/52 (11/13 practical where applicable) | fail closed | Mismatch demands downgrade/download; reject no remote artifact execution. |
| NET-COMPR27 | 350 | Raw manifest/error contains private data or secrets | Critical | 7.45/46 (11/13 practical where applicable) | safe diagnostics | Raw manifest/error with synthetic private data; redacted status only. |
| NET-COMPR28 | 351 | Planning manifest/digest described as implemented build proof | High | 7.51/52 (11/13 practical where applicable) | actual generated artifact evidence | Family route; individual refinement pending |

Batch inventory: 224 source definitions, 187 Critical with separate candidate assertions.

## 3. Lobby, start, registry, codec, sequence and idempotency (7.17–7.23)

### [7.17 17-lobby-architecture.md](../07-networking/17-lobby-architecture.md)

Owner / roadmap step / gate families / candidate tiers: Match Lobby / App · 8.13/20/22 · G3/G7/G8 · U/P/I/F/E. Shared fixture: Actual admitted roster, exact config/revision and Ready, conditional start; synthetic replay and stale operations. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-LOBR01 | 380 | App or SDK state becomes canonical lobby | Critical | 7.48/50 (11/13 practical where applicable) | single owner and no SDK LWW | Alter App/SDK state independently; only Match lobby owner commits canonical revision. |
| NET-LOBR02 | 381 | Provisional candidate treated as admitted roster | Critical | 7.15/51 (11/13 practical where applicable) | admission observation gate | Provisional candidate visible to Core; no admitted roster entry. |
| NET-LOBR03 | 382 | Creator or guest writes other seat Ready | Critical | 7.20/45 (11/13 practical where applicable) | observed origin permission | Attempt Ready for another seat; reject based on actual binding. |
| NET-LOBR04 | 383 | Local preparation path becomes gameplay bypass | Critical | 7.18/27/48 (11/13 practical where applicable) | separate Session port and runtime Local Transport | Host local prep sends illegal game operation; no gameplay bypass. |
| NET-LOBR05 | 384 | Lobby allocates Full Game or physics before start | Critical | 7.18/48 (11/13 practical where applicable) | factory spy | Open/edit lobby; Full Game/native physics factories not acquired until start. |
| NET-LOBR06 | 385 | Invalid preset or arbitrary physics values accepted | Critical | 7.18/21 (11/13 practical where applicable) | Game normalization and allowlist | Send arbitrary physics/preset values; closed config validation rejects. |
| NET-LOBR07 | 386 | Hash completion after stale edit or owner close commits | Critical | 7.44/51 (11/13 practical where applicable) | expected revision/generation recheck | Complete config hash after owner/edit replaced; stale result no commit. |
| NET-LOBR08 | 387 | Config/roster/lobby revisions confused | Critical | 7.22/49 (11/13 practical where applicable) | independent counter invariants | Change config, roster and Ready separately; exact independent revisions. |
| NET-LOBR09 | 388 | Creator automatically ready or SDK peerJoin sets ready | Critical | 7.18/51 (11/13 practical where applicable) | explicit both-seat confirmation | PeerJoin or creator status alone; Ready false until explicit valid confirmation. |
| NET-LOBR10 | 389 | Config A-B-A reactivates old Ready | Critical | 7.18/51 (11/13 practical where applicable) | revision ABA fixture | Config A-B-A; old Ready does not revive. |
| NET-LOBR11 | 390 | Same-context recovery accepts queued old Ready | Critical | 7.42/51 (11/13 practical where applicable) | readiness epoch fence | Deliver queued old Ready after same-context interruption; reject invalid consent. |
| NET-LOBR12 | 391 | Ready change resets other confirmation or causes ACK loop | Critical | 7.17/51 (11/13 practical where applicable) | revision/observation orthogonality | Change one seat Ready; other consent not unintentionally toggled and no ACK loop. |
| NET-LOBR13 | 392 | Guest receives private roster/credentials/config | Critical | 7.45/51 (11/13 practical where applicable) | scope and DTO audit | Inspect Guest lobby payload; no private credential/roster/config. |
| NET-LOBR14 | 393 | Snapshot exceeds bounded unit or accepts malformed state | Critical | 7.21/24 (11/13 practical where applicable) | maximum encoded bytes | Oversize or malformed snapshot; reject within ordinary cap. |
| NET-LOBR15 | 394 | Stale or conflicting same-revision snapshot overwrites view | Critical | 7.22/51 (11/13 practical where applicable) | atomic validated replacement | Stale/conflicting equal revision; current view unchanged, explicit fault policy. |
| NET-LOBR16 | 395 | Snapshot coalescing loses mandatory result or dependency | Critical | 7.24/51 (11/13 practical where applicable) | separate result and causal policy | Coalesce snapshot with required result/dependency; mandatory ordered unit preserved. |
| NET-LOBR17 | 396 | Timeout/retry toggles Ready twice or replays evicted request | Critical | 7.23/51 (11/13 practical where applicable) | idempotent desired state and replay fence | Timeout and retry exact Ready txn; no second toggle or eviction resurrection. |
| NET-LOBR18 | 397 | Start button or stale predicate bypasses actual owner gate | Critical | 7.18/51 (11/13 practical where applicable) | recheck frozen context | Click Start with stale predicate; actual owner gate denies. |
| NET-LOBR19 | 398 | Edit/unready/disconnect races start activation | Critical | 7.18/44 (11/13 practical where applicable) | serialized lock and cancel barrier | Race edit/unready/disconnect with activation; actual barrier rechecked. |
| NET-LOBR20 | 399 | Consumed invite reopened after lobby endpoint replacement | Critical | 7.42/51 (11/13 practical where applicable) | close/new explicit session | Replace lobby endpoint after invite consumed; no reopening. |
| NET-LOBR21 | 400 | Idle timeout reset by heartbeat/no-op traffic | Critical | 7.44/46 (11/13 practical where applicable) | absolute owner timers | Heartbeat/no-op before idle deadline; no unauthorized reset. |
| NET-LOBR22 | 401 | Idle/approval deadlines unsuitable for users | High | 7.47/51 (11/13 practical where applicable) | actual UX evidence | Family route; individual refinement pending |
| NET-LOBR23 | 402 | Label used as proof or unsafe text rendering | Critical | 7.45/51 (11/13 practical where applicable) | safe label validation | Malicious display label literal, no proof or unsafe render. |
| NET-LOBR24 | 403 | Resync requests amplify queue or native resources | Critical | 7.24/46/47 (11/13 practical where applicable) | bounded rate and memory | Flood bounded resync requests; aggregate budgets, no native resource amplification. |
| NET-LOBR25 | 404 | Local pending UI claims canonical success | High | 7.48/51 (11/13 practical where applicable) | truthful pending/outcome | Family route; individual refinement pending |
| NET-LOBR26 | 405 | Lobby Ready conflated with Arena preparation or asset readiness | Critical | 7.18/48 (11/13 practical where applicable) | independent readiness gates | Lobby Ready alone; no Arena phase or required asset readiness inferred. |
| NET-LOBR27 | 406 | Design asserted as implemented or tested network | High | 7.51/52 (11/13 practical where applicable) | source vs runtime evidence | Family route; individual refinement pending |

### [7.18 18-session-start-and-lifecycle.md](../07-networking/18-session-start-and-lifecycle.md)

Owner / roadmap step / gate families / candidate tiers: Match Session / Authority · 8.16/20/22 · G3/G4/G7/G8 · I/F/E/N. Shared fixture: Actual two player owners and one Full; prepared/committed/observed activation, initial scoped transfer and failure custody. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-STARTR01 | 355 | Duplicate Start creates multiple Full Games | Critical | 7.23/51 (11/13 practical where applicable) | one transaction and factory spy | Duplicate Start; one transaction and one Full acquisition. |
| NET-STARTR02 | 356 | Stale consent or mismatched authority accepted | Critical | 7.19/45/51 (11/13 practical where applicable) | frozen tuple and observed origin | Stale consent/wrong authority; actual start gate denies. |
| NET-STARTR03 | 357 | Game receives network IDs or hidden config disclosed | Critical | 7.48/45 (11/13 practical where applicable) | DTO/dependency audit | Inspect Game setup and Guest state; no network IDs/hidden config. |
| NET-STARTR04 | 358 | Expensive resources acquired before cheap rejection | High | 7.47/51 (11/13 practical where applicable) | bounded preparation trace | Family route; individual refinement pending |
| NET-STARTR05 | 359 | Game ready mistaken for running or hidden warm-up tick | Critical | 7.25/51 (11/13 practical where applicable) | tick0 and step spy | Game ready before active; no hidden step. |
| NET-STARTR06 | 360 | Local host bypasses common player protocol | Critical | 7.48/51 (11/13 practical where applicable) | Local/Remote equivalent semantics | Host local sends same encoded units and passes ordinary checks. |
| NET-STARTR07 | 361 | Two drain owners or double release during handoff | Critical | 7.44/48/51 (11/13 practical where applicable) | exclusive ownership ledger | Handoff ingress owner; exactly one drain and each resource released once. |
| NET-STARTR08 | 362 | Initial scoped state leaks hidden entities or checkpoint | Critical | 7.31/45 (11/13 practical where applicable) | recipient scope oracle | Inspect initial scoped bytes; no hidden entity/checkpoint. |
| NET-STARTR09 | 363 | Partial initial transfer applied or wrong participant bound | Critical | 7.24/31/36 (11/13 practical where applicable) | complete atomic factory | Incomplete/wrong-participant transfer; no scoped apply. |
| NET-STARTR10 | 364 | Source staging exceeds aggregate caps | Critical | 7.24/47 (11/13 practical where applicable) | actual retained memory | Stage concurrent initial states; aggregate actual owned charge cap. |
| NET-STARTR11 | 365 | Transfer size and deadline infeasible | Critical | 7.24/47 (11/13 practical where applicable) | rate/size/time admission | Propose infeasible bytes/deadline; reject before acceptance. |
| NET-STARTR12 | 366 | Limited Game guessed native world or steps before active | Critical | 7.39/48 (11/13 practical where applicable) | capability and runner spies | Limited creation before active; no guessed native world or canonical step. |
| NET-STARTR13 | 367 | Optional failure blocks start or mandatory failure ignored | High | 7.48/51 (11/13 practical where applicable) | required/optional resource matrix | Family route; individual refinement pending |
| NET-STARTR14 | 368 | Prepared receipt accepted for wrong initial state or stale context | Critical | 7.22/31/51 (11/13 practical where applicable) | exact evidence binding | Prepared receipt for wrong state ref/context; not ready. |
| NET-STARTR15 | 369 | StartCommitted sent before both prepared | Critical | 7.51 (11/13 practical where applicable) | commit preconditions | Delay one Prepared; no StartCommitted. |
| NET-STARTR16 | 370 | Lost commit receipt causes second run or rollback | Critical | 7.23/51 (11/13 practical where applicable) | same-txn replay | Lose commit receipt; no second run/rollback, exact status or fail closed. |
| NET-STARTR17 | 371 | Runner steps before both observations and activation gate | Critical | 7.25/51 (11/13 practical where applicable) | first-step trace | Delay one observation/activation; runner no tick until actual gate. |
| NET-STARTR18 | 372 | Partial activation interpreted as both players active | Critical | 7.41/51 (11/13 practical where applicable) | explicit per-route evidence | One activation receipt only; not both active. |
| NET-STARTR19 | 373 | State or result overtakes RunActivated | Critical | 7.22/24/51 (11/13 practical where applicable) | causal eligibility | Queue state/result before causal activation; no overtake. |
| NET-STARTR20 | 374 | Preparation duration becomes simulation debt | Critical | 7.25/51 (11/13 practical where applicable) | zero origin/debt | Long preparation elapsed; activation starts with zero debt. |
| NET-STARTR21 | 375 | Old held input becomes first command | Critical | 7.29/44/51 (11/13 practical where applicable) | fresh press/context | Held key from lobby; no first command until fresh valid input. |
| NET-STARTR22 | 376 | Cancellation races irreversible commit | Critical | 7.23/51 (11/13 practical where applicable) | serialized decision | Cancel racing actual commit; committed fact retained, cancellation not rollback. |
| NET-STARTR23 | 377 | Lobby reopens with unresolved candidate resources | Critical | 7.44/51 (11/13 practical where applicable) | bilateral abort and quarantine | Unresolved candidate after start failure; no lobby reopen while custody unsafe. |
| NET-STARTR24 | 378 | Postcommit failure fabricates result or migrates host | Critical | 7.41/43 (11/13 practical where applicable) | actual P11 evidence | Failure after commit; no synthetic result or host migration. |
| NET-STARTR25 | 379 | Startup deadline inappropriate for actual network/UX | High | 7.47/51 (11/13 practical where applicable) | measured startup distribution | Family route; individual refinement pending |
| NET-STARTR26 | 380 | Late resource completion publishes after exit | Critical | 7.44/51 (11/13 practical where applicable) | generation guard | Late asset/native completion after exit; no new context publication. |
| NET-STARTR27 | 381 | Solo initializes multiplayer protocol or Local pair | Critical | 7.48/51 (11/13 practical where applicable) | factory spy | Solo instrumented protocol/Local pair factories; zero acquisition. |
| NET-STARTR28 | 382 | Design graph mistaken for runtime proof | High | 7.51/52 (11/13 practical where applicable) | separate test evidence | Family route; individual refinement pending |

### [7.19 19-protocol-architecture.md](../07-networking/19-protocol-architecture.md)

Owner / roadmap step / gate families / candidate tiers: Match Protocol · 8.13/20/27 · G3/G4/G6/G7/G8 · A/U/P/I/F. Shared fixture: Closed registry, bounded byte fixtures, actual sender/current context, routing and Game semantic outcomes. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-PROTR01 | 373 | SDK action names become application message dispatch | Critical | 7.20/48 (11/13 practical where applicable) | one fixed addressed binary action | Send unexpected SDK action; only fixed addressed binary action routed. |
| NET-PROTR02 | 374 | Game or Core imports Match protocol DTO | Critical | 7.48/50 (11/13 practical where applicable) | dependency audit | Seed Game/Core→Match DTO imports; actual resolver rejects. |
| NET-PROTR03 | 375 | Local host bypasses codec and semantic admission | Critical | 7.48/51 (11/13 practical where applicable) | same runtime path; pre-run exception bounded | Malformed Local unit rejected same as remote before semantic admission. |
| NET-PROTR04 | 376 | Solo initializes protocol or transport | Critical | 7.48/51 (11/13 practical where applicable) | factory spy | Solo protocol/transport factories not acquired. |
| NET-PROTR05 | 377 | Family/priority or claimed role grants permission | Critical | 7.20/45 (11/13 practical where applicable) | registry default-deny tests | Forged family/priority/role; registry/current binding permission required. |
| NET-PROTR06 | 378 | Unknown type/version reaches fallback handler | Critical | 7.21/51 (11/13 practical where applicable) | bounded bootstrap and exhaustive dispatch | Unknown type/version; reject, no fallback dispatch. |
| NET-PROTR07 | 379 | Protocol manifest omits semantic policy | Critical | 7.49 (11/13 practical where applicable) | compatibility registry trace | Change semantic policy without schema change; manifest mismatch detected. |
| NET-PROTR08 | 380 | Nullable universal envelope admits missing context | Critical | 7.20/22 (11/13 practical where applicable) | phase-specific required fields | Remove required context field; exact variant decoder rejects. |
| NET-PROTR09 | 381 | Local EndpointRef compared across peers | Critical | 7.22 (11/13 practical where applicable) | observed origin local-only | Supply peer-local EndpointRef; not cross-peer identity. |
| NET-PROTR10 | 382 | Committed unobserved route receives private roster | Critical | 7.20/45 (11/13 practical where applicable) | restricted admission stage | Committed but unobserved admission; no private roster. |
| NET-PROTR11 | 383 | Recovery provisional route receives gameplay or bulk | Critical | 7.42/45 (11/13 practical where applicable) | phase-specific proof gate | Q provisional route requests ordinary gameplay/bulk; denied. |
| NET-PROTR12 | 384 | Direct callback or reentrant handler mutates Game | Critical | 7.27/48 (11/13 practical where applicable) | deferred drain/serialized owner | Receive callback during Game step; no direct mutation/reentry. |
| NET-PROTR13 | 385 | Oversized frame or parser amplification exhausts resources | Critical | 7.21/46 (11/13 practical where applicable) | predecode caps and bounded replies | Oversize/malformed synthetic frame; bounded preflight/work. |
| NET-PROTR14 | 386 | Schema-valid forged sender or stale route accepted | Critical | 7.22/27/45 (11/13 practical where applicable) | binding checks | Valid schema with forged sender/stale context; actual binding rejects. |
| NET-PROTR15 | 387 | Validated queued work bypasses revocation on dispatch | Critical | 7.24/42 (11/13 practical where applicable) | context recheck | Revoke queued validated message before dispatch; no effect. |
| NET-PROTR16 | 388 | Generic handler/RPC exposes Game maintenance | Critical | 7.20/45 (11/13 practical where applicable) | closed handler inventory | Generic RPC/maintenance request; no exposed restore/step capability. |
| NET-PROTR17 | 389 | Command carries canonical hit/state/resource effect | Critical | 7.27 (11/13 practical where applicable) | semantic intent only | Command claims hit/cost/state outcome; canonical owner decides only. |
| NET-PROTR18 | 390 | Receipt or transport completion reported as P11 commit | Critical | 7.23/29 (11/13 practical where applicable) | evidence stages | Receipt/handoff before P11; no committed success. |
| NET-PROTR19 | 391 | State contains native checkpoint or hidden metadata | Critical | 7.31/45 (11/13 practical where applicable) | scope audit | Inspect state DTO; no native checkpoint/global hidden metadata. |
| NET-PROTR20 | 392 | Delta applied without compatible base/full validation | Critical | 7.32/36 (11/13 practical where applicable) | reconstruction gate | Delta with absent/mismatched retained base; no apply. |
| NET-PROTR21 | 393 | Duplicate event causes duplicate effects | Critical | 7.23/35 (11/13 practical where applicable) | semantic/event dedup | Duplicate event; one allowed presentation effect, no repeated Game effect. |
| NET-PROTR22 | 394 | Clock message changes Game time or authority | Critical | 7.25/26 (11/13 practical where applicable) | independent clocks | Time probe cannot change logical time/authority. |
| NET-PROTR23 | 395 | Transfer generic purpose permits unauthorized data/import | Critical | 7.24/45 (11/13 practical where applicable) | purpose-bound manifest | Unknown transfer purpose/direction; reject before reservation. |
| NET-PROTR24 | 396 | Priority jumps causal activation or initial baseline | Critical | 7.22/24 (11/13 practical where applicable) | dependency ordering | Priority successor before activation/baseline; no leapfrog. |
| NET-PROTR25 | 397 | RunActivated observed treated as proof both routes active | Critical | 7.18/51 (11/13 practical where applicable) | partial activation test | One RunActivated observation; not proof both active. |
| NET-PROTR26 | 398 | Protocol error echoes private data or amplifies request | Critical | 7.45/46 (11/13 practical where applicable) | bounded safe errors | Invalid input with synthetic private data; bounded sanitized reply, no amplification. |
| NET-PROTR27 | 399 | Internal protocol module graph develops cycles | High | 7.50 (11/13 practical where applicable) | DAG and actual imports | Family route; individual refinement pending |
| NET-PROTR28 | 400 | Unknown native delivery metrics or design caps treated as measured | High | 7.47/52 (11/13 practical where applicable) | actual evidence | Family route; individual refinement pending |
| NET-PROTR29 | 401 | Preliminary registry mistaken for final complete wire specification | High | 7.20/49/52 (11/13 practical where applicable) | trace and final closure | Family route; individual refinement pending |

### [7.20 20-message-contracts-and-registry.md](../07-networking/20-message-contracts-and-registry.md)

Owner / roadmap step / gate families / candidate tiers: Match Protocol / Domain owners · 8.13/20/27 · G3/G4/G8 · A/U/P/I/F. Shared fixture: Exact 72 registry entries including conditional leaves; bootstrap/run/recovery scope and direction matrix; no arbitrary fallback. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-MSGR01 | 366 | Duplicate or recycled type ID | Critical | 7.49 | unique registry and version audit | Registry duplicate/recycled ID fixture; audit rejects. |
| NET-MSGR02 | 367 | Unknown or reserved ID dispatched | Critical | 7.21/51 | deny unknown/disabled | Unknown/reserved ID; no handler invocation. |
| NET-MSGR03 | 368 | Family range treated as authorization | Critical | 7.22/45 | exact entry checks | Authorized family but wrong actual direction/context; reject. |
| NET-MSGR04 | 369 | Universal optional envelope bypasses context | Critical | 7.21/22 | discriminated contexts | Missing context in envelope; variant strict rejection. |
| NET-MSGR05 | 370 | Local EndpointRef or role accepted from peer | Critical | 7.22/45 | observed origin | Peer claims Local EndpointRef/role; actual origin only. |
| NET-MSGR06 | 371 | Bootstrap uses unknown codec | Critical | 7.21 | bounded discriminator | Unknown bootstrap codec/version; no fallback. |
| NET-MSGR07 | 372 | Preadmission secrets leaked by status or logs | Critical | 7.45/46 | field-specific redaction | Provisional status/error contains synthetic proof; no disclosure. |
| NET-MSGR08 | 373 | Proposed generation activates binding before commit | Critical | 7.42/51 | transaction gate | Proposed generation prior commit; no active route. |
| NET-MSGR09 | 374 | Creator-only local actions remotely callable | Critical | 7.22/45 | no remote registry entry | Remote calls creator-only local operation; deny. |
| NET-MSGR10 | 375 | Ready toggle replays or stale consent accepted | Critical | 7.23/51 | desired state and revision | Replay Ready/stale consent; no second toggle/current approval. |
| NET-MSGR11 | 376 | InitialState accepted as full checkpoint | Critical | 7.31/45 | scoped DTO validation | InitialState passed as native trusted restore; reject. |
| NET-MSGR12 | 377 | StartActivated receipt treated as authoritative first tick | Critical | 7.18/51 | partial activation case | StartActivated receipt alone; no authoritative tick inference. |
| NET-MSGR13 | 378 | Wrong state ref confirms initial preparation | Critical | 7.31/51 | exact evidence | Wrong state ref in Prepared; no acceptance. |
| NET-MSGR14 | 379 | Time probe mutates Game time | Critical | 7.25/26 | clock separation | Time unit cannot mutate Game tick. |
| NET-MSGR15 | 380 | Command includes claimed participant or canonical effect | Critical | 7.27/45 | semantic mapping | Command with claimed participant/effect; closed schema/semantic rejection. |
| NET-MSGR16 | 381 | Neutralization dropped as ordinary replaceable input | Critical | 7.29 | release policy | Coalesce held with mandatory release; release retained. |
| NET-MSGR17 | 382 | Admission receipt implies P11 result | Critical | 7.23/29 | evidence discriminant | Admission receipt distinct from P11. |
| NET-MSGR18 | 383 | Delta enabled before baseline design | Critical | 7.32/49 | conditional disabled | Attempt Delta before compatible applied/retained base; unavailable. |
| NET-MSGR19 | 384 | State/event metadata leaks hidden facts | Critical | 7.35/45 | scope audit | Compare unequal state/event payloads; no hidden metadata. |
| NET-MSGR20 | 385 | Transfer arbitrary purpose or direction accepted | Critical | 7.24/45 | purpose registry | Unknown purpose/wrong transfer direction; reject. |
| NET-MSGR21 | 386 | Transfer completion conflated with apply | Critical | 7.24/36 | separate evidence | Verified transfer receipt not applied state. |
| NET-MSGR22 | 387 | Chunk encoded overhead exceeds cap | Critical | 7.21/24 | max size fixtures | Encode max chunk incl overhead; actual frame within final caps. |
| NET-MSGR23 | 388 | Recovery receipt allows stale secret fallback | Critical | 7.42/45 | rotation gate | Lose recovery receipt; no old secret fallback. |
| NET-MSGR24 | 389 | Closure fabricates match result | Critical | 7.43 | actual domain result | Closure without actual terminal P11; no invented result. |
| NET-MSGR25 | 390 | Error replies amplify invalid input | Critical | 7.46 | bounded reply policy | Bounded invalid flood; no amplified replies. |
| NET-MSGR26 | 391 | Registry drift from compatibility manifest | Critical | 7.49 | semantic digest trace | Compare registry and exact compatibility manifest; drift rejects. |
| NET-MSGR27 | 392 | Draft payload fields mistaken for final runtime schema | High | 7.21/49 | explicit unresolved markers | Family route; individual refinement pending |
| NET-MSGR28 | 393 | Provisional numeric IDs treated as installed wire format | High | 7.49/52 | design status | Family route; individual refinement pending |
| NET-MSGR29 | 394 | Static checks described as runtime evidence | High | 7.51/52 | separate test proof | Family route; individual refinement pending |

### [7.21 21-serialization-and-runtime-validation.md](../07-networking/21-serialization-and-runtime-validation.md)

Owner / roadmap step / gate families / candidate tiers: Match Codec / Core Transport · 8.13/14/20/27 · G1/G3/G8 · U/P/I/F/E/B. Shared fixture: Bounded synthetic frame, strict UTF-8/JSON/closed DTO, exact encoded spans and transfer validation; actual parser/CSP compatibility later. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-SERR01 | 251 | Header read outside actual Uint8Array span | Critical | 7.21/51 | nonzero byteOffset and short input | Nonzero byteOffset/short span; header cannot read outside actual bytes. |
| NET-SERR02 | 252 | Declared length drives unbounded allocation | Critical | 7.46/51 | actual length first | Huge declared length in short frame; reject before reservation/allocation. |
| NET-SERR03 | 253 | Trailing bytes or concatenated frames accepted | Critical | 7.51 | exact frame length | Trailing or concatenated units; reject, no partial dispatch. |
| NET-SERR04 | 254 | Unknown codec/type/flags fall back to decoder | Critical | 7.49/51 | default deny | Unknown codec/type/flags; no fallback. |
| NET-SERR05 | 255 | Provisional route parses arbitrary run traffic | Critical | 7.45/51 | bootstrap allowlist | Provisional route with run header; reject before body parse. |
| NET-SERR06 | 256 | UTF8 decoder replaces malformed bytes or hides BOM | Critical | 7.51 | fatal and explicit BOM | Malformed UTF-8 and BOM fixture; strict decoder rejection, no silent replacement. |
| NET-SERR07 | 257 | Escaped lone surrogate or invalid Unicode normalized silently | Critical | 7.51 | Unicode fixtures | Escaped lone surrogate; reject per scalar grammar. |
| NET-SERR08 | 258 | Duplicate decoded JSON key lost by native parse | Critical | 7.45/51 | duplicate-aware lexical preflight | Duplicate decoded keys incl escapes; scanner rejects before JSON.parse. |
| NET-SERR09 | 259 | Lexical scanner disagrees with JSON grammar | Critical | 9/12/51 | differential/property/fuzz tests | Compare bounded scanner against independent JSON grammar valid/invalid corpus; no acceptance disagreement. |
| NET-SERR10 | 260 | Deep nesting or token/member flood exhausts resources | Critical | 7.46/47 | bounded preflight | Depth/member/token boundaries; reject above cap, bounded work. |
| NET-SERR11 | 261 | Numeric rounding or negative zero changes semantic identity | Critical | 7.51 | canonical number lexeme and safe integer | Numeric rounding/-0 boundary; exact permitted semantic representation, invalid rejected. |
| NET-SERR12 | 262 | Nonfinite/undefined converted to null or omitted on encode | Critical | 7.51 | outbound strict validation | Encode undefined/nonfinite; reject rather than silent null/omit. |
| NET-SERR13 | 263 | Unknown nested field silently stripped or coerced | Critical | 7.51 | strict nested schemas | Wrong nested type/unknown field; strict reject, no coercion/strip. |
| NET-SERR14 | 264 | Prototype inheritance or unsafe merge changes state | Critical | 7.45/51 | own-property and forbidden-key audit | Synthetic prototype key/inheritance fixture; no unsafe merge or state mutation. |
| NET-SERR15 | 265 | Zod runtime JIT violates CSP or dependency advisory unresolved | Critical | 9/14 | pinned artifact and strict CSP test | Run actual pinned validator under candidate CSP and advisory review; incompatible profile blocked. |
| NET-SERR16 | 266 | Schema-valid input grants permission or canonical effect | Critical | 7.22/27/45 | layered context/domain gate | Valid schema wrong permission/canonical claim; no semantic effect. |
| NET-SERR17 | 267 | Zod clone/error allocation exceeds raw byte budget | Critical | 7.46/47 | peak memory and fault tests | Measure clone/error allocations on max bounded inputs; actual owned copies charged, no raw-only claim. |
| NET-SERR18 | 268 | Chunk metadata exceeds cap after sequence fields added | Critical | 7.22/24 | max actual metadata | Max chunk metadata with final sequence fields; exact encoded cap. |
| NET-SERR19 | 269 | Chunk bytes copied outside admitted manifest range | Critical | 7.24/51 | offset/count/last length | Offset/length outside admitted manifest; reject before copy. |
| NET-SERR20 | 270 | Transfer verified bytes treated as applied Game state | Critical | 7.31/36 | distinct receipts | Verified bytes but failed Game apply; not applied/retained. |
| NET-SERR21 | 271 | Transfer content parsed before reservation/completion/integrity | Critical | 7.24/45 | complete verified bytes first | Incomplete/unreserved/digest mismatch; no content parse/apply. |
| NET-SERR22 | 272 | Blueprint or state collection ceilings silently truncate scope | Critical | 7.31/47 | explicit failure or reviewed format | Over-limit Blueprint/state; reject or explicit approved alternative, never hidden truncation. |
| NET-SERR23 | 273 | Compatibility hash computed from raw noncanonical wire JSON | Critical | 7.16/49 | domain-separated normalized JCS | Permute canonical equivalent wire JSON and distinct values; manifest based on approved canonical form. |
| NET-SERR24 | 274 | Synthetic handshake size presented as final maximum | High | 7.22/49 | actual encoded fixture | Family route; individual refinement pending |
| NET-SERR25 | 275 | Compression enabled without bounded decompression and version | Critical | 7.47/52 | explicit disabled baseline | Unsupported compression/default disabled; reject before decode, future approval requires bounded output. |
| NET-SERR26 | 276 | Codec error leaks credential or amplifies invalid request | Critical | 7.45/46 | bounded safe diagnostics | Synthetic credential and invalid flood; sanitized bounded error/reply. |
| NET-SERR27 | 277 | Local bypasses wire codec or Solo initializes it | Critical | 7.48/51 | common path and factory spy | Local codec same validation; Solo no codec acquisition. |
| NET-SERR28 | 278 | Protocol codec imports SDK or Game gets protocol DTO | Critical | 7.50 | dependency audit | Seed codec→SDK and Game→protocol DTO import; actual graph rejects. |
| NET-SERR29 | 279 | Static arithmetic treated as runtime validation or performance proof | High | 7.51/52 | actual test evidence | Family route; individual refinement pending |

### [7.22 22-routing-sequencing-and-correlation.md](../07-networking/22-routing-sequencing-and-correlation.md)

Owner / roadmap step / gate families / candidate tiers: Match Protocol · 8.13/20/22 · G3/G4/G7/G8 · U/P/I/F. Shared fixture: Per-direction current binding sequence, B/Q transaction and operation ledger; injected gap, stale context and late completion. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-SEQR01 | 331 | Payload route or claimed sender selects authorization | Critical | 7.45/51 | actual binding lookup | Claim route/sender inconsistent with actual binding; deny. |
| NET-SEQR02 | 332 | Sequence shared across host local and remote or opposite directions | Critical | 7.51 | independent cursors | Interleave Host-local/remote and opposite directions; independent exact-next counters. |
| NET-SEQR03 | 333 | Bootstrap counter reset grants committed capability | Critical | 7.42/45 | restricted B/Q txn | Reset bootstrap sequence; no committed capability granted. |
| NET-SEQR04 | 334 | Lobby/start/run resets current sequence | Critical | 7.51 | same-binding lifetime | Transition lobby/start/run; current binding seq preserved. |
| NET-SEQR05 | 335 | Queue assigns seq before coalescing creates artificial gap | Critical | 7.24/51 | dispatch-time assignment | Coalesce before offer; only accepted unit gets sequence, no gap. |
| NET-SEQR06 | 336 | Synchronous rejected offer consumes seq | Critical | 7.51 | tentative candidate only | Synchronous rejection; sequence not consumed. |
| NET-SEQR07 | 337 | Accepted uncertain/notHandedOff sequence reused or skipped | Critical | 7.23/42/51 | continuity fence | Accepted uncertain/notHandedOff; no skip/reuse, explicit interruption policy. |
| NET-SEQR08 | 338 | Local completion treated as remote sequence ACK | Critical | 7.23/51 | separate evidence | Local send completion; no remote sequence ACK inference. |
| NET-SEQR09 | 339 | Gap causes unbounded buffer or cursor jump | Critical | 7.46/51 | fail closed | Future seq gap; no cursor jump or reorder buffer growth, fault. |
| NET-SEQR10 | 340 | Invalid exact-next frame silently skipped | Critical | 7.45/51 | fault current route | Malformed exact-next; fault route, no silent skip. |
| NET-SEQR11 | 341 | Duplicate wire seq repeats handler effect | Critical | 7.23/51 | drop before dispatch | Duplicate wire sequence; no second handler effect. |
| NET-SEQR12 | 342 | Fresh seq retry duplicates semantic command | Critical | 7.23/29 | semantic dedup | New wire seq same semantic operation; original receipt/no duplicate effect. |
| NET-SEQR13 | 343 | Request correlation matches wrong seat/txn/context | Critical | 7.45/51 | typed scoped lookup | Response wrong seat/txn/context; no correlation. |
| NET-SEQR14 | 344 | Unsolicited response creates request state | Critical | 7.46/51 | bounded existing lookup | Unsolicited response; no new request state. |
| NET-SEQR15 | 345 | Timeout represented as known failure or new operation | Critical | 7.23/29 | unknown outcome | Timeout after acceptance; unknown not known failure/new operation. |
| NET-SEQR16 | 346 | Generic ACK interpreted as Game commit or applied base | Critical | 7.23/32 | explicit evidence | Generic ACK; no P11 or retained base proof. |
| NET-SEQR17 | 347 | Priority jumps mandatory dependency | Critical | 7.24/51 | causal eligibility | Priority successor before mandatory dependency; no leapfrog. |
| NET-SEQR18 | 348 | Partial activation interpreted as both players ready | Critical | 7.18/51 | early intent denial | One activation observed; both not inferred ready. |
| NET-SEQR19 | 349 | Sequence mistaken for tick or state freshness | Critical | 7.30/36 | independent epoch and refs | Higher seq but stale state tick/ordinal; independent freshness gate. |
| NET-SEQR20 | 350 | Rebind erases semantic committed outcomes | Critical | 7.23/42 | run participant ledger | Rebind new wire seq, preserve semantic high-water/outcome. |
| NET-SEQR21 | 351 | Same-context repair resets counters despite hole | Critical | 7.42/51 | no blind reset | Same-context repair with accepted hole; no reset or unsafe continuation. |
| NET-SEQR22 | 352 | Late queued work mutates revoked context | Critical | 7.44/51 | dispatch recheck | Revoke validated queued context before dispatch; no mutation. |
| NET-SEQR23 | 353 | Seq overflow or arbitrary stream key allocation | Critical | 7.46/51 | bounded safe integer and spaces | Overflow or arbitrary stream key; reject boundedly, no wrap/map growth. |
| NET-SEQR24 | 354 | Chunk metadata exceeds 512B after final fields | Critical | 7.24/49 | max encoded fixture | Encode max chunk metadata with seq; <=512B metadata and final frame cap. |
| NET-SEQR25 | 355 | Protocol sequence included in Game domain contract | Critical | 7.48/50 | dependency audit | Inspect Game public contract; no protocol sequence. |
| NET-SEQR26 | 356 | No reorder baseline fails actual SDK conformance | High | 7.47/51 | physical adapter gate | Family route; individual refinement pending |
| NET-SEQR27 | 357 | Synthetic arithmetic described as complete schema proof | High | 7.49/52 | explicit limits | Family route; individual refinement pending |
| NET-SEQR28 | 358 | Design decisions presented as runtime test evidence | High | 7.51/52 | separate test results | Family route; individual refinement pending |

### [7.23 23-reliability-and-idempotency.md](../07-networking/23-reliability-and-idempotency.md)

Owner / roadmap step / gate families / candidate tiers: Match Protocol / Authority · 8.13/20/22 · G3/G4/G7/G8 · U/P/I/F. Shared fixture: Actual Game command/result and bounded ledger under duplicate, eviction, uncertainty, rebind and P11 faults. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-RELR01 | 300 | Exactly-once guarantee asserted after authority crash | High | 7.52 | explicit living-owner scope | Family route; individual refinement pending |
| NET-RELR02 | 301 | Transport receipt interpreted as committed effect | Critical | 7.29/51 | distinct evidence | Observe transport receipt then actual pending Game; not committed. |
| NET-RELR03 | 302 | Random ID cache eviction permits replay | Critical | 7.29/51 | ordinal high-water | Evict old result and replay old ordinal; no effect due retained high-water. |
| NET-RELR04 | 303 | Same operation retry uses new ordinal | Critical | 7.29/51 | immutable identity | Exact operation retry; same ordinal/payload, no new operation. |
| NET-RELR05 | 304 | First-offer order permits lower ordinal overtaken | Critical | 7.24/28 | stream FIFO | Offer higher ordinal while lower pending required predecessor; no overtaking. |
| NET-RELR06 | 305 | Ordinal gap confused with wire sequence gap | Critical | 7.22/51 | independent policies | Valid ordinal gap vs wire gap; separate bounded policies. |
| NET-RELR07 | 306 | Attacker advances high-water by unbounded jump | Critical | 7.45/46 | bounded jump | Unbounded ordinal jump; reject without advancing high-water. |
| NET-RELR08 | 307 | Pending entry evicted before outcome | Critical | 7.46/51 | reserve before admission | Fill result ledger with pending entries; no eviction before outcome, reject new work. |
| NET-RELR09 | 308 | Duplicate arrives during Game call and executes twice | Critical | 7.27/51 | owner reservation | Duplicate during Game call; pending reserved before submit, one actual call. |
| NET-RELR10 | 309 | Game-issued ID mistaken for external operation identity | Critical | 7.29 | private correlation | Game-issued ID separate from external operation correlation; no global allocator leak. |
| NET-RELR11 | 310 | Thrown submit retried despite possible mutation | Critical | 7.27/51 | fault and unknown | Throw submit with uncertain mutation; no retry, explicit fault. |
| NET-RELR12 | 311 | P11 outcome collection failure triggers step replay | Critical | 7.29/51 | preserve actual commit | Lose outcome collection after P11; no tick replay. |
| NET-RELR13 | 312 | Result cache capacity silently loses mandatory facts | Critical | 7.29/47 | bounded receipt or explicit fault | Fill required result capacity; pre-reserve or explicit fault, no silent loss. |
| NET-RELR14 | 313 | Evicted result treated as never executed | Critical | 7.51 | retired unknown | Evicted result status; unknown/retired not never executed. |
| NET-RELR15 | 314 | Status request creates new effect or pending allocation | Critical | 7.46/51 | read-only bounded lookup | Status request for unknown operation; no new mutation/pending allocation. |
| NET-RELR16 | 315 | Retry on suspect route skips accepted wire sequence | Critical | 7.22/42 | continuity fence | Suspect route with accepted seq hole; no skip/retry bypass. |
| NET-RELR17 | 316 | Timeout cancels already submitted Game command | Critical | 7.28/29 | separate deadline | Timeout after Game accepts; accepted FIFO remains, no cancellation. |
| NET-RELR18 | 317 | Old rejected Hello recreates candidate prompt after eviction | Critical | 7.15/51 | retired endpoint lease | Repeat rejected Hello after terminal receipt eviction; no reopened candidate. |
| NET-RELR19 | 318 | Repeated Start creates new run | Critical | 7.18/51 | fresh consent and txn | Duplicate Start; one run. |
| NET-RELR20 | 319 | Recovery resets dedup high-water or rotates proof twice | Critical | 7.42/45 | original scope and receipt | Recovery retains high-water and rotates proof once per committed transaction. |
| NET-RELR21 | 320 | Old held sample replayed or neutralization dropped | Critical | 7.29/42 | revision and expiry | Rebind held state; no stale replay or dropped mandatory release. |
| NET-RELR22 | 321 | Duplicate state/event/transfer applies twice | Critical | 7.24/35/36 | owner-specific idempotency | Repeat state/event/transfer; exact apply/effect once per allowed identity. |
| NET-RELR23 | 322 | Rebase aliases Game ID or replays abandoned future | Critical | 7.36/40 | historical mapping and fence | Restore/rebase; old lineage/IDs cannot alias or replay. |
| NET-RELR24 | 323 | Secret or hidden Game outcome exposed in status/log | Critical | 7.45/46 | recipient authorization | Status for hidden outcome and synthetic secret; no unauthorized details. |
| NET-RELR25 | 324 | Memory accounting ignores actual retained copies | Critical | 7.47 | measured peak | Multiple retained copies through ledger/queue; actual charges counted. |
| NET-RELR26 | 325 | Candidate retry and cache limits unsuitable for gameplay | High | 7.29/47 | workload evidence | Family route; individual refinement pending |
| NET-RELR27 | 326 | Design checks presented as runtime correctness | High | 7.51/52 | explicit evidence boundary | Family route; individual refinement pending |

Batch inventory: 197 source definitions, 176 Critical with separate candidate assertions.

## 4. Queues, transfers, time, command admission, scheduling and input safety (7.24–7.29)

### [7.24 24-protocol-queues-and-transfer-policies.md](../07-networking/24-protocol-queues-and-transfer-policies.md)

Owner / roadmap step / gate families / candidate tiers: Match Protocol / Core Transport · 8.14/15/20/27 · G1/G3/G5/G8 · U/P/I/F/B/N. Shared fixture: Actual shared queue ledger, byte/count/rate/age boundaries, bounded transfer staging, hash/copy/cleanup and actual native HOL. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed. Later explicit7.47/49/52 supersessions govern numeric and phase constraints.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-QUER01 | 358 | Shared queue cap multiplied by endpoint or owner | Critical | 7.47/51 | aggregate ledger | Fill both routes and staging concurrently; actual owned aggregate charges remain within shared cap, not per-endpoint multiplication. |
| NET-QUER02 | 359 | P0/P1 reserve treated as extra memory | Critical | 7.51 | 32KiB within cap | Fill ordinary queue then reserve; total includes reserve, never exceeds cap. |
| NET-QUER03 | 360 | Unknown size allocated before reservation | Critical | 7.46/51 | reserve before encode/copy | Offer unknown/oversized source; no allocation before bounded reservation. |
| NET-QUER04 | 361 | Priority violates semantic FIFO or causal prerequisite | Critical | 7.28/51 | dependency scheduler | Queue release and predecessor with distinct priority; causal and seat FIFO preserved. |
| NET-QUER05 | 362 | Rejected offers consume seq or ordinal | Critical | 7.22/23/51 | tentative dispatch | Reject offer synchronously; sequence and operation ordinal policy respected, no artificial wire gap. |
| NET-QUER06 | 363 | Pump spins or creates task per item | Critical | 7.44/47 | bounded wakeup and work | Flood rejected/blocked work at cap; bounded pump and wakeups, no busy loop/task per item. |
| NET-QUER07 | 364 | Timeout releases actual SDK charge early | Critical | 7.44/47 | actual task ledger | Timeout unresolved SDK action; retain charge and one actual unresolved handoff. |
| NET-QUER08 | 365 | Mandatory release or result coalesced/dropped | Critical | 7.29/35/51 | class policy | Coalesce continuous sample around mandatory release/result; required units not dropped. |
| NET-QUER09 | 366 | Pressure changes simulation rules or scope | Critical | 7.37/51 | external adaptation only | Saturate queues; unchanged Game dt and authorized scope, explicit safe interruption if required. |
| NET-QUER10 | 367 | Bulk rate bypasses ordinary or shared congestion | Critical | 7.47 | encoded byte accounting | Bulk at cap with ordinary traffic; enforce own and aggregate congestion/rates. |
| NET-QUER11 | 368 | Receive validation queue escapes aggregate cap | Critical | 7.46/47 | custody through dispatch | Fill ingress plus validation copies; aggregate actual owned ledger counts each. |
| NET-QUER12 | 369 | Unknown purpose/direction permits unauthorized import | Critical | 7.35/45 | closed purpose table | Unknown purpose or wrong direction; reject before reservation/import. |
| NET-QUER13 | 370 | Manifest length/count allocates beyond cap | Critical | 7.46/51 | validated reservation | Oversize/overflow manifest length/count; reject before allocation. |
| NET-QUER14 | 371 | Evicted manifest reopens retired transfer | Critical | 7.51 | ordinal high-water | Evict terminal manifest then replay; high-water prevents reopen. |
| NET-QUER15 | 372 | Same transfer ordinal conflicting identity accepted | Critical | 7.45/51 | exact manifest evidence | Same ordinal conflicting transfer identity; reject, existing reservation unchanged. |
| NET-QUER16 | 373 | Chunk offset overlap/overflow/out-of-range | Critical | 7.51 | fixed index/range | Offset overlap/overflow/out-of-range; reject before copy. |
| NET-QUER17 | 374 | Duplicate chunk re-applies or reallocates | Critical | 7.51 | exact retained bytes | Duplicate chunk; no additional allocation/apply, exact permitted receipt behavior. |
| NET-QUER18 | 375 | Higher chunk index creates unbounded reorder storage | Critical | 7.46 | strict next index | Higher chunk index; reject/fault per order, no unbounded reorder. |
| NET-QUER19 | 376 | Eager chunk queue exhausts memory | Critical | 7.47 | lazy production | Offer entire transfer eagerly; only bounded eligible chunks staged. |
| NET-QUER20 | 377 | Verified bytes treated as successful Game apply | Critical | 7.31/36 | separate receipts | Verified bytes with failed apply; no applied/retained acknowledgement. |
| NET-QUER21 | 378 | Digest failure or incomplete data applied | Critical | 7.31/51 | complete integrity guard | Incomplete or digest mismatch; no decode/apply, owned cleanup. |
| NET-QUER22 | 379 | Late async hash/decode publishes revoked data | Critical | 7.44/51 | generation fence | Revoke scope while hash/decode pending; late result no publication. |
| NET-QUER23 | 380 | Cancellation interpreted as remote rollback | Critical | 7.23/51 | explicit evidence | Cancel after peer might apply; no claim remote rollback. |
| NET-QUER24 | 381 | Unknown transfer retried by new ID or old offset | Critical | 7.42/51 | terminal/recovery policy | Unknown transfer outcome; no new ID/offset blind retry. |
| NET-QUER25 | 382 | 4MiB ceiling assumed feasible within 120s | Critical | 7.47 | encoded feasibility calculation | Check actual 2.5MiB remote cap, 4MiB staging and 120s deadline separately; size/rate feasibility required. |
| NET-QUER26 | 383 | Logical cap claimed total JS/WASM/native peak | Critical | 7.47 | physical accounting | Measure actual JS/WASM/native peak; unknown explicit, logical cap no total heap proof. |
| NET-QUER27 | 384 | Chunking claimed to eliminate SCTP HOL | High | 7.47/52 | actual latency evidence | Family route; individual refinement pending |
| NET-QUER28 | 385 | Fairness or rate cap claimed delivery SLA | High | 7.47/52 | actual service measurements | Family route; individual refinement pending |
| NET-QUER29 | 386 | Blueprint limits or state scope silently truncated | Critical | 7.31/35/47 | explicit failure | Over-limit Blueprint or state; reject/review authorized alternative, no silent scope truncation. |
| NET-QUER30 | 387 | Design registry/graph presented as runtime proof | High | 7.51/52 | separate evidence | Family route; individual refinement pending |

### [7.25 25-network-time-architecture.md](../07-networking/25-network-time-architecture.md)

Owner / roadmap step / gate families / candidate tiers: Match Authority / Core Clock · 8.13/15/16/20 · G3/G4/G5/G6 · A/I/F/B. Shared fixture: Explicit clock/runner fixture with actual Game P11, debt, suspension and publication opportunities; no logical clock changes. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed. Later explicit7.47/49/52 supersessions govern numeric and phase constraints.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-TIMER01 | 259 | Game receives wall time or network offset | Critical | 7.48/50 | headless API audit | Run equal explicit logical ticks with differing wall clocks/offsets; identical applicable Game rules. |
| NET-TIMER02 | 260 | Tick advanced without successful P11 | Critical | 7.51 | commit oracle | Inject precommit failure; logical tick advances only on actual P11. |
| NET-TIMER03 | 261 | Different browser time origins directly compared | Critical | 7.26/51 | local monotonic scope | Use unrelated time origins; no direct cross-origin subtraction. |
| NET-TIMER04 | 262 | System clock adjustment alters simulation | Critical | 7.51 | calendar isolation | Adjust wall clock; Game dt unchanged, advisory discontinuity only. |
| NET-TIMER05 | 263 | Sleep freezes monotonic source and goes undetected | Critical | 7.44/51 | lifecycle/heartbeat evidence | Suspend with monotonic discontinuity; wake continuity check and safe interruption, not hidden debt. |
| NET-TIMER06 | 264 | Multiple callbacks step Full Game | Critical | 7.48/51 | single owner | Trigger multiple callbacks per pump; only designated Full runner steps. |
| NET-TIMER07 | 265 | Preparation elapsed becomes catch-up debt | Critical | 7.18/51 | activation origin | Long preparation; debt zero on activation. |
| NET-TIMER08 | 266 | Rejected/faulted step consumes debt or retried | Critical | 7.51 | actual P11 evidence | Rejected/faulted step; no successful debt/tick consumption or unsafe retry. |
| NET-TIMER09 | 267 | Postcommit projection failure repeats tick | Critical | 7.51 | account commit once | Fail projection after P11; committed tick not repeated. |
| NET-TIMER10 | 268 | Shared runner silently discards elapsed debt | Critical | 7.43/51 | explicit discontinuity | Shared elapsed exceeds allowed debt; explicit interruption, no silent discard and continued run. |
| NET-TIMER11 | 269 | Unbounded catch-up blocks controls or resources | Critical | 7.47/51 | bounded pump | Accumulate due ticks; <=4 steps/pump and 100ms shared debt candidate limit, no unbounded catchup. |
| NET-TIMER12 | 270 | Clock threshold treated as guaranteed suspend detection | High | 7.44/52 | actual browser evidence | Family route; individual refinement pending |
| NET-TIMER13 | 271 | Network adaptive rate changes authoritative dt/substeps | Critical | 7.37/51 | immutable config | Change network publication rate; fixed Game dt/substeps policy unchanged. |
| NET-TIMER14 | 272 | Tick mapping send time misrepresented as commit time | Critical | 7.26/51 | paired observation | Delay send after P11; mapping labels actual commit vs send distinctly. |
| NET-TIMER15 | 273 | Extrapolated tick treated as committed fact | Critical | 7.38/51 | estimate distinction | Extrapolate future tick; no committed fact/permission. |
| NET-TIMER16 | 274 | Old mapping survives rebind/rebase | Critical | 7.26/42 | context/epoch fence | Rebind/rebase; invalidate old time mapping. |
| NET-TIMER17 | 275 | Snapshot opportunities generate catch-up burst | Critical | 7.37/47 | coalescing and rate | Suspend publication then resume; no burst replay of missed opportunities. |
| NET-TIMER18 | 276 | 10Hz state target assumed feasible with large DTO | Critical | 7.30/47 | actual bytes | Measure actual scoped complete 10/8/5Hz frames under W2; size/rate qualified or blocked. |
| NET-TIMER19 | 277 | Continuous cap delays mandatory neutralization | Critical | 7.29/51 | critical release path | Continuous input saturated; mandatory release policy preserved without illegal leapfrog. |
| NET-TIMER20 | 278 | Guest Limited Game locally steps authority | Critical | 7.39/48 | capability test | Attempt Guest Limited authority step; denied. |
| NET-TIMER21 | 279 | Render interpolation crosses topology/epoch | Critical | 7.38/51 | compatible samples | Change topology/epoch during interpolation; obsolete samples purged. |
| NET-TIMER22 | 280 | Paused Game freezes admission/recovery deadlines | Critical | 7.44/51 | independent owner clock | Pause Game; external admission/recovery deadlines continue independently. |
| NET-TIMER23 | 281 | Remote timestamp extends local deadline | Critical | 7.26/45 | local absolute guard | Remote timestamp claims extended deadline; local absolute deadline unchanged. |
| NET-TIMER24 | 282 | Time probe floods or confers authority | Critical | 7.26/46 | bounded registry | Flood time probes; bounded shared work/rates, no authority privilege. |
| NET-TIMER25 | 283 | Four-step count cap presented as frame budget | High | 7.47/52 | measured time | Family route; individual refinement pending |
| NET-TIMER26 | 284 | Chosen frequency candidates mistaken for approved target | High | 7.47/52 | actual workload evidence | Family route; individual refinement pending |
| NET-TIMER27 | 285 | Design check presented as runtime or physical test | High | 7.51/52 | separate evidence | Family route; individual refinement pending |

### [7.26 26-clock-synchronization.md](../07-networking/26-clock-synchronization.md)

Owner / roadmap step / gate families / candidate tiers: Match Clock / Core · 8.14/15/20 · G1/G4/G5/G8 · U/P/I/F/N. Shared fixture: Independent clock origins, known offset/asymmetry synthetic fixtures and actual browser/route observations; no exact one-way claim. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed. Later explicit7.47/49/52 supersessions govern numeric and phase constraints.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-CLKR01 | 214 | Remote timestamps directly change Game time | Critical | 7.27/48 | headless boundary | Inject remote timestamps; logical Game tick unaffected. |
| NET-CLKR02 | 215 | Unrelated time origins subtracted as same clock | Critical | 7.51 | scope fixtures | Use distinct clock origins with known offset; no same-clock arithmetic across peers. |
| NET-CLKR03 | 216 | t1/t3 measured at enqueue and mislabelled as send | Critical | 7.51 | dispatch sampling | Delay between queue and accepted handoff; t1/t3 captured at declared actual boundary, not enqueue. |
| NET-CLKR04 | 217 | t2/t4 misrepresented as native arrival | High | 7.47 | explicit observation boundary | Family route; individual refinement pending |
| NET-CLKR05 | 218 | Rejected offer retains incorrect t1 | Critical | 7.22/51 | tentative dispatch | Reject probe offer; stale t1 not retained as sent. |
| NET-CLKR06 | 219 | Duplicate or unsolicited reply alters estimator | Critical | 7.45/51 | pending exact ref | Duplicate/unsolicited reply; estimator unchanged. |
| NET-CLKR07 | 220 | Stale route or clock epoch accepted | Critical | 7.42/51 | scope fence | Reply old binding/clock epoch; rejected. |
| NET-CLKR08 | 221 | Probe retry creates unbounded outstanding tasks | Critical | 7.46 | one slot | Repeated timeout; bounded outstanding probes/retries. |
| NET-CLKR09 | 222 | Negative adjusted RTT silently clamped | Critical | 7.51 | reject sample | Negative adjusted RTT; invalid sample rejected, not silently clamped. |
| NET-CLKR10 | 223 | RTT/2 claimed exact one-way delay | Critical | 7.40/52 | asymmetry model | Asymmetric synthetic path; RTT/2 labelled heuristic, not exact one-way measurement. |
| NET-CLKR11 | 224 | ICE RTT substituted for application RTT | High | 7.47 | source labels | Family route; individual refinement pending |
| NET-CLKR12 | 225 | Stable path asymmetry biases offset undetected | Critical | 7.38/40 | controlled asymmetric traces | Stable asymmetric paths; uncertainty limitation recorded, no guarantee exact offset. |
| NET-CLKR13 | 226 | Heuristic uncertainty treated as guaranteed bound | Critical | 7.40/52 | explicit assumptions | Heuristic interval tested against counterexample; not advertised guaranteed bound. |
| NET-CLKR14 | 227 | Stale low-delay sample remains usable indefinitely | Critical | 7.51 | age bound | Retain low-delay sample past validity; estimator excludes stale sample. |
| NET-CLKR15 | 228 | Drift estimate causes frequency or tick adjustment | Critical | 7.25/51 | diagnostic only | Inject drift; no Game frequency/tick modification. |
| NET-CLKR16 | 229 | Suspension or clock discontinuity reused | Critical | 7.44/51 | reacquire | Suspend/clock discontinuity; invalidate continuity and samples before reuse. |
| NET-CLKR17 | 230 | Poor client estimate blocks valid authority input | Critical | 7.27/51 | safe timing fallback | Poor client estimate with otherwise eligible command; authority admission not based on estimate. |
| NET-CLKR18 | 231 | Predicted tick treated as committed state | Critical | 7.38/51 | advisory mapping | Predicted tick ahead of actual P11; no committed truth. |
| NET-CLKR19 | 232 | Mapping extrapolates through interruption | Critical | 7.43/51 | status and epoch | Interrupt mapping; no extrapolation through stopped authority. |
| NET-CLKR20 | 233 | Clock uncertainty mistaken for simulation progression bound | Critical | 7.38/40 | separate debt | Low clock uncertainty with stalled simulation; no progression guarantee. |
| NET-CLKR21 | 234 | Player-reported time grants compensation advantage | Critical | 7.40/45 | authority-only admission | Claim advantageous remote timestamp; no target tick/compensation privilege. |
| NET-CLKR22 | 235 | Local route fabricated zero RTT | High | 7.40/47 | actual gross timing | Family route; individual refinement pending |
| NET-CLKR23 | 236 | Time response amplification or timestamp fingerprint logging | Critical | 7.45/46 | bounded fields | Probe flood and diagnostic fixture; bounded replies, no raw timestamp fingerprint logs. |
| NET-CLKR24 | 237 | Probe traffic bypasses shared queue or rate | Critical | 7.24/47 | actual encoded charge | Burst probe traffic; shared queue/rate budget enforced. |
| NET-CLKR25 | 238 | Probe miss treated as packet loss or automatic disconnect | Critical | 7.41/51 | separate evidence | Miss probe while route otherwise healthy; no inferred packet loss/automatic disconnect solely from sample. |
| NET-CLKR26 | 239 | Chosen thresholds unsuitable for actual browser precision | High | 7.47/51 | device traces | Family route; individual refinement pending |
| NET-CLKR27 | 240 | Static arithmetic presented as runtime sync proof | High | 7.52 | evidence boundary | Family route; individual refinement pending |

### [7.27 27-command-routing-and-admission.md](../07-networking/27-command-routing-and-admission.md)

Owner / roadmap step / gate families / candidate tiers: Match Protocol / Game Commands · 8.13/16/20 · G3/G4/G6/G7/G8 · A/U/P/I/F. Shared fixture: Actual semantic command admission from paired paths; current scope/binding, legal target, ledger reservation and execution. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route and source-specific evidence suggestion; refine individual closure where needed. Later explicit7.47/49/52 supersessions govern numeric and phase constraints.

| Original ID | Source line | Original risk | Source severity | Source gate | Original verification direction | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- | --- |
| NET-CMDR01 | 241 | Game gets source, peer or network context | Critical | 7.48/50 | dependency/API audit | Inspect Game public command types and same semantic intent from both paths; source-neutral. |
| NET-CMDR02 | 242 | Duplicate local input subscription creates two operations | Critical | 7.51 | single occurrence owner | Mount duplicate input subscription; one operation per valid gesture. |
| NET-CMDR03 | 243 | Later aim sample changes earlier click | Critical | 7.28/51 | causal sample ordering | Aim A, click, then aim B; earlier click keeps originating context/target. |
| NET-CMDR04 | 244 | Wire union loses exact kind/payload pairing | Critical | 7.49/51 | closed discriminated schema | Mismatch kind and payload; closed discriminated union rejects. |
| NET-CMDR05 | 245 | Claimed participant/creator privilege bypasses actual binding | Critical | 7.45/51 | forged sender tests | Spoof participant/creator in payload; actual binding and Game permission only. |
| NET-CMDR06 | 246 | Limited context serialized or used in Full Game | Critical | 7.36/51 | opaque token separation | Pass Limited internal context into Full; reject, only authorized semantic reference allowed. |
| NET-CMDR07 | 247 | Authority refreshes stale context to accept old target | Critical | 7.36/51 | lease and view invalidation | Old ActionContextRef after scope change; no refresh to accept old target. |
| NET-CMDR08 | 248 | Action context ref treated as authentication or historical proof | Critical | 7.45/51 | actual binding and current scope | Valid ActionContextRef from wrong binding; no authentication/historical proof. |
| NET-CMDR09 | 249 | Guessed hidden target leaks existence via denial | Critical | 7.45/51 | scope-safe reason | Guess hidden ID; generic denial does not reveal existence. |
| NET-CMDR10 | 250 | Ordinary snapshot replacement blindly reissues accepted operation | Critical | 7.29/36 | immutable external ref | Replace ordinary snapshot after accepted operation; no resend. |
| NET-CMDR11 | 251 | Old full incarnation accepted after rebase | Critical | 7.36/42 | epoch and context lease fence | Old Full incarnation after rebase; rejects. |
| NET-CMDR12 | 252 | Held update crosses dependent discrete intent | Critical | 7.28/51 | causal stream policy | Coalesce held update across dependent click; preserve causal order. |
| NET-CMDR13 | 253 | Neutralization affects unrelated participant/automation | Critical | 7.29/51 | exact semantic binding | Release one participant; unrelated automation/other participant unchanged. |
| NET-CMDR14 | 254 | Arbitrary remote maintenance or Blueprint import exposed | Critical | 7.35/45 | closed allowlist | Request arbitrary remote maintenance or unapproved Blueprint transfer; no capability. |
| NET-CMDR15 | 255 | Protocol callback directly calls Game or steps | Critical | 7.48/51 | single runner safe boundary | Receive during protected Game step; no direct submit/step. |
| NET-CMDR16 | 256 | Queued stale command bypasses dispatch recheck | Critical | 7.42/51 | generation recheck | Revoke context between validation/dispatch; actual recheck denies. |
| NET-CMDR17 | 257 | Retired ordinal or conflicting retry causes effect | Critical | 7.23/51 | high-water and equality | Retired ordinal/conflicting payload retry; no second effect. |
| NET-CMDR18 | 258 | Context retirement prevents status of already committed operation | Critical | 7.29/42 | status independent of action lease | Retire action context after actual commit; authorized exact status still available within policy. |
| NET-CMDR19 | 259 | Capacity not reserved before submit | Critical | 7.29/47 | ledger reservation | Fill pending/result cap; reserve before Game call or reject. |
| NET-CMDR20 | 260 | External acceptance treated as Game acceptance or commit | Critical | 7.29/51 | distinct evidence | External accepted, Game denied/pending; no false commit. |
| NET-CMDR21 | 261 | Game global command allocator exposed | Critical | 7.45/51 | scoped correlation | Inspect scoped response; no global Game allocator. |
| NET-CMDR22 | 262 | Game call exception triggers duplicate submit | Critical | 7.23/51 | unknown fault | Inject submit exception with uncertain mutation; no duplicate submit. |
| NET-CMDR23 | 263 | Game admission reserves resources or bypasses execution check | Critical | 7.28/51 | P2 revalidation | Accept then invalidate world/resource before execution; Game revalidates, no speculative debit. |
| NET-CMDR24 | 264 | Sender timestamp chooses authoritative tick | Critical | 7.28/40 | authority scheduling | Supply sender clock/target tick; no authority order privilege. |
| NET-CMDR25 | 265 | Payload size used as only Game cost bound | Critical | 7.28/47 | weighted costs | Small encoded but expensive semantic action; independent cost/work bound required. |
| NET-CMDR26 | 266 | Provisional action context schema not carried into state | Critical | 7.31/49 | registry and projection trace | Compare actual scoped state with current authorized ActionContextRef; missing/undefined leaf denied, no invented schema. |
| NET-CMDR27 | 267 | Candidate budgets mistaken for measured capacity | High | 7.47/52 | actual workload | Family route; individual refinement pending |
| NET-CMDR28 | 268 | Host local path assumed fair against remote | High | 7.40/51 | latency comparison | Family route; individual refinement pending |
| NET-CMDR29 | 269 | Design review mistaken for runtime proof | High | 7.51/52 | evidence boundary | Family route; individual refinement pending |

### [7.28 28-command-scheduling-and-ordering.md](../07-networking/28-command-scheduling-and-ordering.md)

Owner / roadmap step / gate families / candidate tiers: Match Authority / Game · 8.13/16/20/22 · G3/G4/G5/G7 · I/P/F/B. Shared fixture: Two seat FIFOs, actual tick cutoff, legal/denied actions, held and discrete order, work bounds and interrupted runner. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route; refine individual closure where needed. Later explicit7.47/49/52 supersessions govern numeric and phase constraints.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-SCHR01 | 232 | Client-provided target tick or clock decides authority order | Critical | 7.40/51 | Send command with past/future client tick and clock; Authority chooses eligible current tick only. |
| NET-SCHR02 | 233 | Lockstep or artificial delay accidentally stalls every tick | Critical | 7.51 | Delay peer with otherwise safe active context; no lockstep/artificial wait on every tick. |
| NET-SCHR03 | 234 | Transport callback submits during protected Game phase | Critical | 7.48/51 | Callback during protected Game phase; bounded ingress only, no reentry. |
| NET-SCHR04 | 235 | Ingress after cutoff enters already sealed batch | Critical | 7.51 | Arrival after cutoff; not admitted to sealed current batch. |
| NET-SCHR05 | 236 | Protocol priority overtakes same-seat dependent intent | Critical | 7.24/51 | High-priority dependent same-seat successor; no leapfrog predecessor. |
| NET-SCHR06 | 237 | Global cross-route arrival order invented | Critical | 7.51 | Interleave Host-local/remote arrival; use declared deterministic arbitration, no invented global chronology. |
| NET-SCHR07 | 238 | Creator always selected first at same tick | High | 7.40/51 | Family route; individual refinement pending |
| NET-SCHR08 | 239 | Round robin mistaken for latency fairness | High | 7.40/52 | Family route; individual refinement pending |
| NET-SCHR09 | 240 | Blocked head skipped for cheaper same-seat successor | Critical | 7.51 | Blocked seat head and cheap successor; no bypass within required FIFO. |
| NET-SCHR10 | 241 | Game FIFO reordered after admission | Critical | 7.51 | Submit multiple accepted operations; actual Game FIFO preserves order. |
| NET-SCHR11 | 242 | Game rejection resubmitted as same operation | Critical | 7.29/51 | Game denies operation; same semantic operation not resubmitted automatically. |
| NET-SCHR12 | 243 | Expiry after Game acceptance cancels pending domain operation | Critical | 7.29/51 | Expiry after actual Game acceptance; pending FIFO preserved, not canceled. |
| NET-SCHR13 | 244 | Local age limit claimed as end-to-end freshness | High | 7.37/52 | Family route; individual refinement pending |
| NET-SCHR14 | 245 | Late valid command backdated or causes unapproved rollback | Critical | 7.40/51 | Late valid action; no backdate, rollback or fabricated historical hit. |
| NET-SCHR15 | 246 | Held coalescing crosses click/release or loses tap | Critical | 7.29/51 | Coalesce held updates around tap/click/release; exact required discrete/neutral boundaries preserved. |
| NET-SCHR16 | 247 | Old revision or binding reactivates held control | Critical | 7.29/42 | Old revision/binding after rebind; cannot reactivate control. |
| NET-SCHR17 | 248 | Neutralization reserve becomes priority leapfrog | Critical | 7.29/51 | Release uses reserve; no illegal priority leapfrog or extra tick. |
| NET-SCHR18 | 249 | Required release fails but runner advances silently | Critical | 7.29/43 | Release denied/unexecuted with unsafe pending state; stop before unsafe step, proof or end. |
| NET-SCHR19 | 250 | Extra scheduler queue bypasses pending ledger | Critical | 7.46/47 | Fill scheduler and protocol queues; aggregate pending ledger, no hidden extra cap. |
| NET-SCHR20 | 251 | Rejected attempts escape per-tick work budget | Critical | 7.46/51 | Repeated denied attempt per tick; counted bounded work, no bypass. |
| NET-SCHR21 | 252 | Budget units treated as proven CPU cost | High | 7.47/52 | Family route; individual refinement pending |
| NET-SCHR22 | 253 | Complex Blueprint admitted from wire size alone | Critical | 7.35/47 | Small encoded Blueprint with expensive construction; separate contextual work/cost bound before admission. |
| NET-SCHR23 | 254 | Atomic structural operation split implicitly across ticks | Critical | 7.51 | Large atomic structural command; actual one declared commit or reject/fault, no implicit split across ticks. |
| NET-SCHR24 | 255 | Overload alters dt/game rules or discards shared debt | Critical | 7.43/51 | Overload beyond candidate debt; unchanged dt/rules, shared interruption rather than hidden debt loss. |
| NET-SCHR25 | 256 | Match declares conflict winner instead of Game | Critical | 7.51 | Competing operations; actual Game rules decide effect, Match no invented winner. |
| NET-SCHR26 | 257 | Recovery replays old accepted command or held input | Critical | 7.42/51 | Recover with old accepted command and held sample; no replay, FIFO preserved and fresh press required. |
| NET-SCHR27 | 258 | Historical outcome or hidden global correlation leaked | Critical | 7.45/51 | Inspect status after hidden operation; no global correlation or hidden historical facts. |
| NET-SCHR28 | 259 | Static examples treated as runtime or measured proof | High | 7.51/52 | Family route; individual refinement pending |

### [7.29 29-command-results-and-input-recovery.md](../07-networking/29-command-results-and-input-recovery.md)

Owner / roadmap step / gate families / candidate tiers: Match Authority / Game Control · 8.13/20/22/27 · G3/G4/G7/G8 · I/P/F/E/N. Shared fixture: Actual admitted FIFO, result and current lease; controlled expiry, route failure, rejected release, safe terminal policy and fresh input. Individual /A01 per Critical row, all PARTIAL / OPEN; actual assertion NOT_RUN or BLOCKED if prerequisite absent. High rows retain family route; refine individual closure where needed. Later explicit7.47/49/52 supersessions govern numeric and phase constraints.

| Original ID | Source line | Original risk | Source severity | Source gate | Candidate /A01 assertion (Critical only) |
| --- | ---: | --- | --- | --- | --- |
| NET-INPR01 | 226 | Transport accepted mistaken for actual command outcome | Critical | 7.51 | Accept transport ticket then delay Game call/P11; UI/status remains pending or unknown, no committed outcome. |
| NET-INPR02 | 227 | Applied implies physical target achieved | High | 7.49/51 | Family route; individual refinement pending |
| NET-INPR03 | 228 | Global Game ID leaks hidden activity | Critical | 7.45 | Compare two scopes and result IDs; no global Game allocator or hidden activity leak. |
| NET-INPR04 | 229 | Unknown or evicted result permits repeat execution | Critical | 7.51 | Evict result then retry same ordinal; no duplicate execution, retired/unknown status distinct. |
| NET-INPR05 | 230 | Terminal result overwritten by delayed admission | Critical | 7.51 | Deliver delayed admission after terminal result; terminal fact not overwritten. |
| NET-INPR06 | 231 | Postcommit send loss rolls back/repeats step | Critical | 7.51 | Drop result send after actual P11; no rollback or repeated step. |
| NET-INPR07 | 232 | Unsolicited status creates operation | Critical | 7.46 | Unsolicited status for unknown operation; no new operation state/effect. |
| NET-INPR08 | 233 | Required compact result cannot fit ledger | Critical | 7.47/49 | Fill compact result ledger; pre-reserve required evidence or reject, no silent loss. |
| NET-INPR09 | 234 | Snapshot change falsely confirms command | Critical | 7.36/51 | Apply snapshot that looks like requested effect; no command confirmation without actual correlated result. |
| NET-INPR10 | 235 | Held refresh repeatedly submits effect | Critical | 7.51 | Refresh identical held sample; no repeated discrete effect, only qualifying lease/held state policy. |
| NET-INPR11 | 236 | Duplicate/stale sample renews lease | Critical | 7.51 | Duplicate/stale sample near expiry; does not renew lease. |
| NET-INPR12 | 237 | Player timestamp extends deadline | Critical | 7.45 | Remote timestamp after local deadline; no extension. |
| NET-INPR13 | 238 | Late old lease reactivates control | Critical | 7.42/51 | Deliver old lease after new binding; no reactivation. |
| NET-INPR14 | 239 | Unknown stream allocates unbounded state | Critical | 7.46 | Flood unknown stream keys; bounded fixed owner state, no arbitrary map growth. |
| NET-INPR15 | 240 | Neutralization resets unrelated automation | Critical | 7.51 | Neutralize participant with unrelated automation active; unrelated state unchanged. |
| NET-INPR16 | 241 | Queued release treated as committed neutral | Critical | 7.43/51 | Queue release but stop before P11; not proof of actual neutral/revoked state. |
| NET-INPR17 | 242 | Expiry next step executes old held state without proven release | Critical | 7.43/51 | Expire lease with nonneutral accepted FIFO; no unsafe next step, actual safe proof or end. |
| NET-INPR18 | 243 | Game FIFO reordered for safety release | Critical | 7.51 | Release after pending accepted commands; no Game FIFO reorder/cancellation. |
| NET-INPR19 | 244 | Paused Game stepped secretly to clear held input | Critical | 7.43/51 | Pause then request hidden neutralization step; no ordinary hidden tick or temporary resume. |
| NET-INPR20 | 245 | Old pending commands replayed after reconnect | Critical | 7.42 | Reconnect with old pending accepted operations; preserve actual FIFO/high-water, no replay. |
| NET-INPR21 | 246 | New lease resumes cached pressed key | Critical | 7.44/51 | Issue new lease with cached pressed key; require fresh press, no old intent reactivation. |
| NET-INPR22 | 247 | Transport heartbeat renews gameplay lease | Critical | 7.51 | Heartbeat without qualifying held refresh; lease not extended. |
| NET-INPR23 | 248 | 605 cumulative status implies all revisions applied | Critical | 7.49/51 | 605 cumulative status with gaps; exact documented facts only, not all revisions applied. |
| NET-INPR24 | 249 | Mandatory safety receipt dropped under pressure | Critical | 7.47 | Fill ordinary pressure with mandatory safety receipt; reserve within total and explicit fault if impossible, no silent drop. |
| NET-INPR25 | 250 | Multiple stream refresh budget cannot meet lease deadline | High | 7.47 | Family route; individual refinement pending |
| NET-INPR26 | 251 | Expiry interpreted as guaranteed end-to-end key-release bound | High | 7.40/52 | Family route; individual refinement pending |
| NET-INPR27 | 252 | No verified Game release proof forces interruption/termination | Critical | 7.43/51 | No actual neutral/revoked proof or conflicting accepted FIFO; nonadvancing safe termination, no unsafe resume. |
| NET-INPR28 | 253 | Static design presented as tested implementation | High | 7.52 | Family route; individual refinement pending |

Batch inventory: 169 source definitions, 145 Critical with separate candidate assertions.

## 5. Consolidated source audit

| Source | Risk definitions | Critical | High |
| --- | ---: | ---: | ---: |
| [7.1](../07-networking/01-networking-requirements.md) | 26 | 22 | 4 |
| [7.2](../07-networking/02-networking-architecture-principles.md) | 24 | 20 | 4 |
| [7.3](../07-networking/03-network-authority.md) | 25 | 19 | 6 |
| [7.4](../07-networking/04-trust-model-and-network-topology.md) | 27 | 21 | 6 |
| [7.5](../07-networking/05-network-execution-architecture.md) | 28 | 24 | 4 |
| [7.6](../07-networking/06-transport-abstraction.md) | 28 | 24 | 4 |
| [7.7](../07-networking/07-webrtc-architecture.md) | 30 | 23 | 7 |
| [7.8](../07-networking/08-trystero-integration.md) | 29 | 24 | 5 |
| [7.9](../07-networking/09-signaling-and-peer-discovery.md) | 27 | 23 | 4 |
| [7.10](../07-networking/10-ice-stun-and-turn.md) | 27 | 20 | 7 |
| [7.11](../07-networking/11-connection-lifecycle.md) | 28 | 24 | 4 |
| [7.12](../07-networking/12-transport-delivery-and-backpressure.md) | 29 | 25 | 4 |
| [7.13](../07-networking/13-network-identity.md) | 28 | 23 | 5 |
| [7.14](../07-networking/14-room-and-invitation-architecture.md) | 27 | 22 | 5 |
| [7.15](../07-networking/15-admission-and-handshake.md) | 30 | 27 | 3 |
| [7.16](../07-networking/16-compatibility-architecture.md) | 28 | 23 | 5 |
| [7.17](../07-networking/17-lobby-architecture.md) | 27 | 24 | 3 |
| [7.18](../07-networking/18-session-start-and-lifecycle.md) | 28 | 24 | 4 |
| [7.19](../07-networking/19-protocol-architecture.md) | 29 | 26 | 3 |
| [7.20](../07-networking/20-message-contracts-and-registry.md) | 29 | 26 | 3 |
| [7.21](../07-networking/21-serialization-and-runtime-validation.md) | 29 | 27 | 2 |
| [7.22](../07-networking/22-routing-sequencing-and-correlation.md) | 28 | 25 | 3 |
| [7.23](../07-networking/23-reliability-and-idempotency.md) | 27 | 24 | 3 |
| [7.24](../07-networking/24-protocol-queues-and-transfer-policies.md) | 30 | 27 | 3 |
| [7.25](../07-networking/25-network-time-architecture.md) | 27 | 23 | 4 |
| [7.26](../07-networking/26-clock-synchronization.md) | 27 | 22 | 5 |
| [7.27](../07-networking/27-command-routing-and-admission.md) | 29 | 26 | 3 |
| [7.28](../07-networking/28-command-scheduling-and-ordering.md) | 28 | 23 | 5 |
| [7.29](../07-networking/29-command-results-and-input-recovery.md) | 28 | 24 | 4 |
| Total | 807 | 685 | 122 |

All29 per-source counts match the 7.52 review inventory. Original rows retain5 source fields for7.1–27 and4 for7.28–29; latter have no separate verification-direction column, not invented. All807 IDs unique within this slice. Review reports1516 total /1269 Critical /247 High including its own24 risks; expected remaining7.30–52 =709/584/125, to be independently counted in8.8, not claimed already processed. 7.46 canonical NET-RSRCR aliases will apply in that slice; 7.36 NET-RESR remains original. Do not count review cross-reference or alias as new source definition. Records are not confirmed defects.

## 6. Controlling constraints and prioritized closure

Candidate early investigation seeds (67): NET-REQR04, NET-REQR05, NET-REQR06, NET-REQR13, NET-REQR19, NET-PRR01, NET-AUTHR01, NET-AUTHR09, NET-AUTHR17, NET-TRUSTR17, NET-TRUSTR24, NET-EXECR06, NET-EXECR10, NET-TRR15, NET-TRR16, NET-TRR18, NET-TRR19, NET-RTCR01, NET-RTCR07, NET-RTCR12, NET-RTCR20, NET-TRYR01, NET-TRYR09, NET-TRYR14, NET-TRYR15, NET-TRYR18, NET-TRYR19, NET-TRYR20, NET-TRYR25, NET-TRYR27, NET-SIGR01, NET-SIGR07, NET-SIGR27, NET-ICER09, NET-ICER27, NET-LIFER13, NET-LIFER18, NET-LIFER24, NET-DELR01, NET-DELR06, NET-DELR10, NET-DELR13, NET-IDR23, NET-INVR26, NET-ADMR11, NET-ADMR25, NET-COMPR06, NET-COMPR08, NET-COMPR21, NET-STARTR17, NET-SERR08, NET-SERR09, NET-SERR15, NET-SEQR07, NET-SEQR10, NET-RELR08, NET-QUER01, NET-QUER25, NET-QUER26, NET-TIMER10, NET-TIMER18, NET-CMDR19, NET-CMDR25, NET-SCHR18, NET-INPR16, NET-INPR17, NET-INPR27.

These are priority candidates only: PRIO-0 when actual prerequisite analysis requires early qualification; other critical candidates PRIO-1 before affected milestone, integration PRIO-2 or later due review PRIO-3 as appropriate. Source severity unchanged. High effective blockers may be promoted. 8.9 and8.24 resolve hard dependencies and exact due gates. No work outside approved stage.

- G1/G2: actual SDK public conformance and approved viable provider profile remain blockers; no assumed native operation or automatic paid/account/backend fallback. Physical device evidence distinct from Local, browser and LAN fixtures. Native allocations/custody may precede app bounds: actual observation or explicit unknown, not zero.
- G3/G4/G6: closed domain leaves, semantic authority permissions and source-neutral Game; actual headless/source graph required. One Full authority, Host-local and Guest separate Limited owners; Solo no transport/codec acquisition. Actual P11 only; before coherent commit unexpected partial mutation faults, not blanket rollback. Committed effect not undone by lost notification.
- Current exact-next sequence per binding/direction; accepted uncertain handoff cannot be skipped/reused, no resync across unknown hole; new generation resets wire counters only, semantic high-water and accepted FIFO persist. No blind re-execution of old operation. Admission/start/recovery observed barriers are separate.
- Use later explicit7.47/49/52 numeric/phase corrections: ordinary sender burst32KiB/32 units (not historical192KiB/128), remote transfer limit2.5MiB distinct from4MiB total staging ceiling, ordinary complete unit8KiB, candidate64KiB/s ordinary and32KiB/s bulk; no extra reserve beyond aggregate queue. Exact registry and profile gates govern use. 603/604 current own exact status only after actual recovery activation, not during arm/refresh; no TimingHint or sender target tick authority. These are design candidates, not measured capability.
- 60Hz logical simulation, max4 steps/pump, shared debt100ms candidate, no catchup across interrupted context. Time estimator advisory, no actual one-way guarantee. InputLease current complete qualifying held sample only, 250ms candidate, heartbeat/duplicate/stale input not renewal. No hidden tick, cancel/reorder accepted FIFO, or resume without actual neutral/revoked proof and absence of conflicting pending accepted operation. If safe recovery impossible, nonadvancing end, actual committed result or unknown (no inferred defeat).
- All685 candidate assertions PARTIAL; source-specific verification directions retained, and each row specifies an action and observable oracle. Final executable fixtures, exact applicable tier(s), numerical tolerances, environment/permissions, exact WP and oracle revision remain open. Known missing prerequisite BLOCKED, otherwise NOT_RUN; not a per-row actual status count. All122 High retain family routes; individual closure still needed when not distinguished by shared fixture. All risks OPEN. Failure holds dependent work, retains evidence and triggers bounded rework/reviewed alternative; no mandatory scope reduction. No risk mitigation or actual evidence pass.

## 7. Decisions

| ID | Topic | Decision |
| --- | --- | --- |
| ROAD-NFP01 | Source inventory | 807 exact named definitions from7.1–29 retained; source line and gate/verification fields preserved. |
| ROAD-NFP02 | Individual critical assertions | 685 individually authored candidate /A01 action/oracle pairs, PARTIAL pending exact fixture, scope and executable plan. |
| ROAD-NFP03 | Other risk routing | 122 High retained with concrete source family route and original evidence direction where present; individual refinement and effective-blocker analysis remain. |
| ROAD-NFP04 | Real transport qualification | Require pinned public SDK, approved provider profile, actual physical devices, complete-unit order/HOL and native custody. Logical caps and Local tests insufficient. |
| ROAD-NFP05 | Identity and admission | Actual verified endpoint and single current binding; exact admission and observed barriers; no role from payload, no replay or stale proof fallback. |
| ROAD-NFP06 | Protocol and work limits | Closed registry and strict codec, exact span, current route and dispatch recheck, aggregate resource reservation and causal delivery. |
| ROAD-NFP07 | Time and command correctness | One Full actual P11, independent external clocks and exact FIFO/semantic operation ledger; no target tick privilege or hidden catchup. |
| ROAD-NFP08 | Input safety | Qualifying fresh current lease only; actual neutral/revoked proof and no conflicting accepted FIFO before resuming, otherwise nonadvancing safe end. |
| ROAD-NFP09 | Supersession and trace | Preserve source records while using later explicit7.47/49/52 corrections as controlling; 8.8 resolves RSRC aliases in second slice. |
| ROAD-NFP10 | Handoff | Resolve exact package IDs and scoped gates, fixtures and tolerances before execution; no practical pass; 8.8 next. |

## 8. Verification and remaining gaps

- 29 consecutive source sections: PASS (source/planning only)
- 807 source records, 685 Critical, 122 High: PASS (source/planning only)
- Unique original IDs within this slice: PASS (source/planning only)
- Original table layout preserved: PASS (source/planning only)
- Every critical row has an individual authored candidate assertion: PASS (source/planning only)
- All High rows retain explicit family route: PASS (source/planning only)
- All 29 per-source risk/severity counts match7.52: PASS (source/planning only)
- Relative links resolve: PASS (source/planning only)
- Early investigation seeds resolve: PASS (source/planning only)
- No empirical PASS status in candidate rows: PASS (source/planning only)

Source definitions directly read at pinned revision in four bounded batches. No runtime, install, compile, lint, SDK execution, network traffic, benchmark, provider activation, source edit, spending or release. Exact executable mapping still PARTIAL, as required by8.3; family-level High routes require individual refinement where necessary. G9 remains blocked. 8.8 processes remainder; 8.9 cross-domain risk dependencies and effective blockers; 8.10–23 exact fixture/contract plans; 8.24/27/29/30 actual package graph and evidence-plan audit. Final saved file readback and diff checked separately. No Blind modification.

## 9. New planning risks

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| ROAD-NFPR01 | Local/mock conformance substituted for actual transport | Critical | Pinned public SDK and physical route qualification with N evidence | 8.14/20/27 |
| ROAD-NFPR02 | Unapproved profile or default SDK endpoint contacted | Critical | Exact approved profile and no implicit provider fallback | 8.14 |
| ROAD-NFPR03 | Logical queue cap presented as native peak guarantee | Critical | Actual custody and independent peak evidence, unknown remains unknown | 8.14/15 |
| ROAD-NFPR04 | Accepted send timeout frees unresolved custody | Critical | Retain charge, no parallel SDK action and bounded retired group | 8.14/27 |
| ROAD-NFPR05 | Provisional or stale binding grants ordinary operation | Critical | Actual observed origin, context and dispatch recheck | 8.13/20 |
| ROAD-NFPR06 | Transport or admission receipt conflated with P11 | Critical | Independent operation/transport/result facts, exact status | 8.13/20 |
| ROAD-NFPR07 | Semantic high-water reset during rebind | Critical | Exact transaction, preserve committed identity/FIFO, no replay | 8.20/22 |
| ROAD-NFPR08 | Mandatory control dropped or overtakes accepted FIFO | Critical | Reserve within cap, causal ordering, safe stop if needed | 8.13/20 |
| ROAD-NFPR09 | Hidden release tick or unsafe resume | Critical | Actual neutral/revoked proof or nonadvancing end | 8.13/22 |
| ROAD-NFPR10 | Historical bounds or phases override final review | Critical | Explicit controlling supersession in exact implementation fixture | 8.15/24/27 |
| ROAD-NFPR11 | Wire validity assumed to authorize domain effect | Critical | Closed semantic owner rules and actual P11 assertions | 8.13/16 |
| ROAD-NFPR12 | High family route remains non-executable | High | Resolve per-row concrete closure and effective blockers | 8.9/27/29 |
| ROAD-NFPR13 | Time estimate treated as measured authoritative progression | High | External time/clock fixture, actual tick only | 8.15/20 |
| ROAD-NFPR14 | Provisional candidate tier implies empirical pass | High | Separate mapping and evidence axes | 8.27/30 |
| ROAD-NFPR15 | Source and review IDs counted as distinct copies | High | Source-qualified identity, exact alias mapping and per-source totals | 8.8/9/30 |

All open. Next **8.8 — Network Risk Backlog: Sync & Recovery (7.30–7.52)**.
