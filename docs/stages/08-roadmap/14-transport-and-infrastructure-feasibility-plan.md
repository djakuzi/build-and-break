# Rivet Paradox — Transport & Infrastructure Feasibility Plan

## 8.14 — Transport & Infrastructure Feasibility Plan

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main 48552a88ebeb818fdc0d1b33099114bbe5d8f4a5.  
**Status:** planning only; G1 and G2 BLOCKED, no approved provider or actual SDK/route proof.  
**Sources:** [07-networking/08-trystero-integration.md](../07-networking/08-trystero-integration.md), [07-networking/09-signaling-and-peer-discovery.md](../07-networking/09-signaling-and-peer-discovery.md), [07-networking/10-ice-stun-and-turn.md](../07-networking/10-ice-stun-and-turn.md), [07-networking/12-transport-delivery-and-backpressure.md](../07-networking/12-transport-delivery-and-backpressure.md), [07-networking/47-network-performance-and-infrastructure-budgets.md](../07-networking/47-network-performance-and-infrastructure-budgets.md), [07-networking/51-network-testing-architecture.md](../07-networking/51-network-testing-architecture.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [04-design-and-technology-risk-backlog](04-design-and-technology-risk-backlog.md), [07-network-risk-backlog-foundation-and-protocol](07-network-risk-backlog-foundation-and-protocol.md), [08-network-risk-backlog-sync-and-recovery](08-network-risk-backlog-sync-and-recovery.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [13-domain-contract-and-input-safety-plan](13-domain-contract-and-input-safety-plan.md).

## 1. Objective and scope

Q07 actual transport adapter conformance and Q08 approved infrastructure/route qualification in M02 Stage11 after Foundation9, Documentation10 and Q01. No source, package installation, network probe, public relay access, account, terms acceptance, billing or provider activation at Stage8. This plan uses the existing pinned source audit and provider inventory; it does not refresh current third-party terms or claim endpoint availability. Q07 controlled lab tests independent of public provider approval; Q08 approval preparation can run independently. Actual public connection requires prior exact approved test profile and relevant controlled conformance. Distinguish technical transport from Q06 actual Game neutralization, Q13 Local shared, Q14 Remote shared gameplay, Q15 W2 performance and Q17 complete modes. All22 scope items/14 AC retained; two physical computers on supported conditions, no mandatory backend/account/paid service, no universal NAT success promise.

Alternatives: default SDK public pool (reject unauthorized); raw WebRTC first (reject unneeded complexity before evidence); pinned public Trystero API + controlled qualification + explicit approved profile (accept conditional). No automatic fallback or parallel competing transport libraries.

## 2. Decisions

| ID | Decision |
| --- | --- |
| ROAD-TFQ01 | Pinned artifact and public API |
| ROAD-TFQ02 | Controlled lab before public service |
| ROAD-TFQ03 | Technical identity not admission |
| ROAD-TFQ04 | Exact binary inline qualification |
| ROAD-TFQ05 | Settlement and receipt separation |
| ROAD-TFQ06 | Single unresolved SDK action |
| ROAD-TFQ07 | Logical and native custody distinction |
| ROAD-TFQ08 | HOL stress and safety priority |
| ROAD-TFQ09 | Provider evidence before activation |
| ROAD-TFQ10 | Explicit common allowlist |
| ROAD-TFQ11 | Direct-first no mandatory TURN |
| ROAD-TFQ12 | Physical route matrix and denominators |
| ROAD-TFQ13 | Privacy-safe route evidence |
| ROAD-TFQ14 | Actual lifecycle release and quarantine |
| ROAD-TFQ15 | Scoped alternatives and stop/go |
| ROAD-TFQ16 | Independent G1/G2 and handoff |

## 3. Qualification packages

Local planning IDs TR01–TR11, not final WP IDs. 11 nodes, 12 hard dependencies, acyclic. TR07 policy research has no hard dependency on SDK install; TR08 exact profile requires actual artifact configuration evidence. TR06 establishes controlled lab conformance before public physical tests. TR10 closure spans lab and authorized physical test cases; no public load or fault injection beyond explicit service authorization. TR11 reports scoped results rather than demanding all possible Internet routes. No cycles with complete G3/G4: synthetic exact technical bytes and controlled fault harness may test transport, but actual shared gameplay/recovery requires later real Game evidence.

| ID | Checkpoint | Hard predecessors | Owner | Output | Exit evidence |
| --- | --- | --- | --- | --- | --- |
| TR01 | Q07 | — | Core Transport / Foundation | Pinned published SDK audit | Exact package/lock, exports/types/license, actual dependency and native ownership inventory |
| TR02 | Q07 | TR01 | Core Transport / Verification | Controlled transport harness | Approved isolated signaling lab, actual browser/SDK, instrumented endpoints; no public provider |
| TR03 | Q07 | TR02 | Core Transport | Group/endpoint lifecycle and origin | Actual room.ready/peer identity, effective room, lease, cancellation, stale generation and unauthorized endpoint cases |
| TR04 | Q07 | TR03 | Core Transport | Exact inline delivery | Actual complete bytes, order, target, limits and negative cases; local settlement separated from receipt |
| TR05 | Q07 | TR04 | Core Transport / Match Scheduler | Backpressure and custody | One unresolved SDK action, bounded logical charges, actual cancellation/release and unknown native metrics |
| TR06 | Q07 | TR05 | Performance / Verification | HOL and bulk feasibility | Actual mixed workloads and constrained link, no mandatory deadline bypass or parallel send escape |
| TR07 | Q08 | — | Infrastructure / Privacy | Dated provider approval dossier | Review 30 relay and four STUN inventory; exact selected operator terms, privacy, limits and approved test scope |
| TR08 | Q08 | TR01,TR07 | Core Transport / Config | Explicit approved profile | No default fallback; reviewed common relay/STUN list, namespace and configuration, no mandatory TURN |
| TR09 | Q08 | TR06,TR08 | Verification / Core Transport | Physical route matrix | Two real computers, approved services, connection and bidirectional bytes, route classification/failure |
| TR10 | Q07/Q08 | TR06,TR09 | Core Transport / Verification | Lifecycle and interruption qualification | Actual close/late settlement, outage/rejoin, browser lifecycle, 100 cycles and 30min soak evidence scoped to transport |
| TR11 | Q07/Q08 | TR10 | Architecture / Verification | Decision and alternatives dossier | Exact conformance, approved profile and observed supported route, hold/rework/alternative if fail |

## 4. G1 — Pinned Trystero qualification

Candidate trystero@0.27.0 root ESM/Nostr, MIT per5.22/7.8, no floating version or legacy subpath. Review actual published tarball, integrity, exact lock and dependencies, exports/typing, license notices, browser runtime, public API and observed native behavior, not a monorepo source assumption. Only Core Transport private adapter imports SDK; Game/Engine independent, Match owns protocol/admission, App narrow intent. Actual public method/option compatibility must be verified before implementation. Baseline identity none (ephemeral), strong nonempty private invite secret, maxUsers2 advisory distinct user count, creator admin only, maxReceiveBytes4MiB SDK bound not RP frame authorization. Explicit configured namespace and effective room identity; no media/scale/extra strategy/rtcPolyfill/TURN baseline. No SDK internals or direct mutation of native PC/DataChannel.

| Neutral operation | Candidate public SDK seam (7.8) | Required test |
| --- | --- | --- |
| openRemoteTransportGroup | joinRoom, room.ready | Actual initialization, failed/late ready and exact owner; not admission |
| getSnapshot | getSelf/getPeers/getUsers and public events | Reconcile observed peers, distinct identity and generation, no inferred health |
| acquireEndpoint | Adapter-owned lease | Bounded actual endpoint; third/multi-tab/stale reject, no SDK lease API assumed |
| offerSend | makeAction binary send, exact peerId, signal | No broadcast/user fanout; owned exact bytes, cancellation and settlement |
| receive admission | action.onReceive | Actual early bound/source observation, not semantic authorization |
| drainReceived | action.onMessage -> neutral queue | Complete owned unit only, no SDK callback Game mutation |
| diagnostics | room.ping, public PeerInfo.connection read-only stats | Actual observed values or unknown; no secret/raw address dump |
| close endpoint | logical revoke, eligible root ban if defined | User-wide ban not generic peer kick; no assertion of native release |
| close group | room.leave | Actual settlement and cleanup/late callbacks; quarantine uncertainty |

Controlled harness: two isolated actual browser contexts/processes with real pinned SDK and an explicitly authorized isolated signaling facility (design exact lab mechanism during TR02; cannot assume SDK supports a chosen local relay/RTC injection). No public egress: deny default pool/STUN and record attempted endpoints; host-only ICE explicit empty list for lab. Use synthetic opaque technical frames, exact independent sender/receiver IDs and hashes, no Game state or live user data. Fake adapter only for deterministic contract violations, never native proof. If actual SDK cannot operate in an approved isolated environment, hold TR02 and review explicitly authorized minimal controlled alternative; do not silently contact public endpoints. LocalTransport pair tests are separate, do not prove SDK. No persistent backend is added to product; lab-only test infrastructure not release dependency.

## 5. Delivery, limits and custody

Actual ordered complete unit on current viable endpoint, not ordering across reconnect; verify sequence at receiver independently. Use lengths 1, 12, 2048, 4096, 8191, 8192 bytes and nonzero offset views for technical transport when supported; valid RP framing separate protocol tests; 0 and over8192 ordinary reject, malformed frame rejected at Match not Core semantic parser. Verify exact peer source, wrong endpoint, two simultaneous directions, sender buffer mutation after offer, received buffer ownership, close while pending, duplicates/order violations fault paths. Candidate 1000 numbered units per direction per controlled steady configuration, shaped to actual budget; no unbounded bulk burst. Actual remote receipt requires receiver evidence, SDK completion means local settlement only; no P11 or exactly-once gameplay claim.

| Limit (7.52 precedence) | Candidate |
| --- | --- |
| Ordinary max unit | 8192 B including RP header |
| Ordinary sender | 64 KiB/s, burst32 KiB; 96 units/s, burst32 |
| Receiver token caps | 192 KiB /128 units |
| Aggregate ingress | 128 KiB /128 entries; reserve16 entries |
| Aggregate outbound | 256 KiB /256 entries; reserve32 KiB/32 entries |
| Bulk | 32 KiB/s,16 units/s, max4096 B frame/3072 raw |
| Remote document | <=2.5 MiB plus actual size/count/time/purpose preflight |
| Local document / staging | Local4 MiB and deadline; source/reassembly each4 MiB |
| Transfer deadline | <=120 s clipped to parent |
| Unresolved SDK action | one per endpoint until actual settlement |
| Inline local deadline | 1 s candidate, not E2E |
| Mandatory unsent escalation | 250 ms candidate, not silent drop |

Charge logical custody once across Match/Core/handoff, actual copies/native memory separate. Reserve before copy, reject without retained work, no unbounded promise/task backlog. One actual unresolved SDK action including cancelled/timed-out action; late settlement or definitive release required before charge release. Public SDK may not expose native bufferedAmount; report unknown, no private access and no zero inference. Measure actual observed native/SDK/copy allocation, process/browser metrics with limitations and exact owned counts; logical bounds are not physical heap guarantees. On mandatory traffic blocked by unresolved call, fail/fence/close per owner policy, not parallel bypass. Close wait2s candidate is not release proof, quarantine group if uncertain; no overlapping replacement owner until approved custody policy satisfied.

## 6. HOL and transfer feasibility experiments

Actual reliable ordered channel can exhibit head-of-line blocking; Match priority cannot preempt bytes already handed off. TR06 compares isolated ordinary, bidirectional ordinary, bulk with mandatory control, constrained throughput, injected link loss/delay and interrupted bulk using controlled network impairment (not public relay abuse). Use synthetic labeled critical frames and exact arrival sequence, measure local queue age, actual SDK completion, receiver observation and same-clock round-trip evidence; one-way time only with calibrated clocks and uncertainty. Separate transport RTT from actual gameplay confirmed effect (later Q15). Pause bulk at pressure, only eligible unsent coalescing; no causal overtake or silent required safety loss. Mandatory deadline failure records failed qualification and stop; never relax input lease or tick semantics.

Candidate controlled impairment sweep: baseline unshaped, RTT-added 50/100/200ms and loss0/1/3% separately and selected combined case, symmetric and asymmetric constrained links, 64/96/128 KiB/s offered-service settings as lab inputs, not service guarantee. Exact impairment placement, achieved bandwidth, loss, clock and sample denominator recorded. Three runs each required profile,10s warmup+60s steady per7.51; extend transfer cases to actual terminal/deadline. W2 mandatory observed p95/p99 <=150/250ms candidate applies when actual corresponding profile/evidence defined, not arbitrary synthetic pass or all extreme impairment cases. Report every run and nonreceived/unknown count, never exclude failures to meet percentile. W2 full gameplay measurements Q15.

For remote transfer2.5MiB, conservative 7.47 service estimate ~93.71s plus10s margin under ideal shaping, not measured throughput. 4MiB ~149.93s plus margin violates120s. Preflight actual encoded total, chunk count, remaining parent time and required safety reserve; do not admit an impossible document. Test actual 0/1 chunk boundary, 3072/3073 raw, final partial, 2.5MiB exact and +1B reject, deadline equality, stale generation, interrupted transfer, duplicate/corrupt digest and release. Q09/Q15 own actual scoped content codec/application; synthetic document does not qualify W2 state. No compression, bulk ordinary escape or silent scope truncation.

## 7. G2 — Provider review and profile approval

Retain actual source inventory from7.9/7.10: 30 Nostr default WSS endpoints all UNVERIFIED, four STUN URIs unapproved. No operator selected, no active probes or fresh third-party claims in this step. Target five reviewed common Nostr relay endpoints from7.9, preferably independent operators where proven; fewer only by explicit reviewed profile decision, not automatic use of defaults. Distinct domain names do not prove independent infrastructure. Four earlier accessible HTTP-info relays (nostr-01.yakihonne.com, relay.nostr.net, relay.primal.net, relay.wavlake.com) are research starting candidates, not approved or current availability assertions. All 30 original rows remain in7.9 §5; no need to test every unapproved endpoint. Operator documentation and permission review before connecting, unknown means excluded. Ordinary HTTP information may be inspected at authorized research step; no WSS/ICE probe before scoped permission.

| Candidate STUN inventory | Status per7.10 |
| --- | --- |
| stun:stun.l.google.com:19302 | reserve, terms unverified |
| stun:stun1.l.google.com:19302 | reserve, terms unverified |
| stun:stun2.l.google.com:19302 | reserve, terms unverified |
| stun:stun.cloudflare.com:3478 | first review candidate, approval pending |

Record URL/operator/contact, dated applicable ToS/AUP and evidence links, intended non-social automated ephemeral signaling permission, browser/protocol support, required auth/payment/PoW, explicit no mandatory account or paid service, quotas/rate limits, retention/privacy and metadata, allowed test volume/time/outage scope, status APPROVED_FOR_TEST / REJECTED / UNKNOWN / APPROVED_FOR_RELEASE as separate decisions, approver, expiry/review condition. No legal assurance from public accessibility, NIP-11 optional fields, Google sample or historical free STUN docs. If terms unclear obtain clarification/permission or exclude; no registration, acceptance on user's behalf or policy evasion. Re-review before execution and release; changed terms invalidate affected profile evidence. No live secret or arbitrary URL in invite.

Profile manifest: exact common allowlist, namespace/environment/release compatibility, explicit rtcConfig.iceServers, direct-first iceTransportPolicy all, trickle true candidate, no turnConfig. Empty ICE list only intentional host-only lab; omitted list restores defaults per source and is forbidden. Verify actual SDK relay override semantics and egress, no silent fallback to all30. Same profile on both endpoints. Nostr signaling only, not gameplay traffic; STUN mapping discovery/checks, not gameplay relay; no claims of anonymous networking or guaranteed metadata deletion. Selected ICE pair may be host/srflx/prflx; relayed unexpected in baseline blocks qualification until explained. No mandatory TURN; optional managed/self-hosted reserve requires separate reviewed profile, issuer, credentials/security/cost and explicit authorization; no secrets embedded public frontend. No activation or spending here.

## 8. Physical route matrix

TR09 only after prior scoped approved profile and controlled TR06. Two distinct physical desktop computers, record anonymized device IDs, actual OS/browser/release and connection class with consent, network ownership/authorization, test conditions and profile. At least one successful supported separate-network route required alongside LAN evidence; no claim all networks supported. Three attempts per required route/browser pairing as candidate baseline; exact support matrix and devices approved before tests. Both role orientations on supported successful route (creator/guest technical identity, no Game role changes in Game). Conditional cases only when safely available; unavailable marked NOT_RUN/BLOCKED, never pass. No invented provider access or hardware availability.

| Route | Qualification role | Evidence |
| --- | --- | --- |
| Controlled two browser contexts | E / lab | actual SDK, not two physical devices |
| Two physical PCs same LAN | N / required | actual join, bidirectional bytes and selected pair where available |
| Two physical PCs separate ISPs | N / required supported Internet case | actual common approved signaling/STUN, selected path and same exact delivery |
| Known CGNAT/mobile hotspot | N / conditional coverage | only verified network context, no NAT inference from timeout |
| IPv4, IPv6/dual-stack | N / conditional coverage | actual selected candidate protocol/type if observable |
| Restrictive enterprise/campus network | N / conditional with permission | report failure/unknown, no policy circumvention |
| Approved relay unavailable / degraded route | controlled or explicitly authorized N | simulate locally or use observed outage; no intentionally disrupt public service |
| Reconnect/close/role swap | N / supported route | actual transport rebind/cleanup, not Game recovery proof |

Record attempted/connected/failed/unknown/not-run per case, setup duration (room.ready vs observed connected distinct), actual selected pair candidate types and transport protocol via public read-only stats if supported, exact binary bidirectional checks, observed latency and bytes, failure categories and cleanup. No raw IP/SDP/ICE credentials, no packet dump containing invite/resume material, no precise personal network address. Generic timeout not definitive NAT type; unsupported browser stats unknown. No ICE role transfers semantic authority. Traces redact identifiers and secrets; test artifact retained only approved scope.

## 9. Lifecycle, resource and security qualification

TR10 candidate 100 create/join/close cycles and30min soak per7.47/51, actual owned group/endpoint/handler/timer/queue/pending SDK counts and native/resource trend. Use authorized isolated lab for repeated load; physical service tests only volume/time explicitly permitted, no public soak by default. Per-cycle clean baseline and actual settlement, track quarantine separately, no assertion of released from logical close. Test cancel before ready, partial init, duplicate join, late callback, close during unresolved send, stale peer/owner generation, browser hidden/pagehide/freeze/bfcache/reload as available, no old resource resurrection. Missing lifecycle event support explicit. Under interruption use Q06 safety gate: local input fenced, best effort release not proof, no hidden Game ticks or automatic replay. Actual domain safe neutral and both-player barrier Q06/Q14/Q17 not transport pass. 100 cycles/30min transport evidence contributes G8 but does not close whole-app security/cleanup. Synthetic negative control, actual browser and physical routes separate. Local/CI default never external service; opt-in authorized network suite with no secrets committed.

## 10. Assertions and evidence

20 candidate assertions, 66 distinct existing source risk IDs resolved. All PARTIAL / NOT_RUN or BLOCKED. Source risk dispositions unchanged. Each individual assertion needs exact fixture/owner and observed result; shared evidence not automatic closure.

| Assertion | Package | Source risks | Action/oracle |
| --- | --- | --- | --- |
| TR-A01 | TR01 | NET-TRYR01,NET-TRYR02,TS-NTR10 | Resolve actual pinned artifact and public imports/types, review license and transitive SDK; prohibit private channel/PC mutation |
| TR-A02 | TR02/TR08 | NET-LIFER03,NET-SIGR01,NET-ICER09,NET-PERFR18 | Intercept attempted external endpoints in isolated fixture; omitted/unknown profile rejects; explicit empty ICE lab only, no default or TURN |
| TR-A03 | TR03 | NET-TRYR03,NET-TRYR04,NET-LIFER01 | room.ready and peer observation not admission; exact creator effective room and guest nonadmin path, actual identity evidence |
| TR-A04 | TR03 | NET-TRYR09,NET-LIFER06,TS-NTR06 | Third endpoint/same user multiple tabs and reused peerId; actual endpoint bound and generation stale rejection, no maxUsers cap assumption |
| TR-A05 | TR04 | NET-DELR01,TS-NTR03 | Actual exact owned binary slices, bidirectional ordered inline sizes through 8192B; compare independent receiver sequence and digest |
| TR-A06 | TR04 | NET-DELR02,NET-INPR01 | Separate local offer/SDK settlement/remote receipt; drop receiver observation or close; no Game admission/commit claim |
| TR-A07 | TR05 | NET-DELR06,NET-DELR07,NET-DELR08,NET-DELR09 | Burst bytes/count and reserve edge; reject without copy/retention, no duplicated logical charge or spin |
| TR-A08 | TR05 | NET-PERFR14,NET-PERFR15,TS-NTR08 | Timeout unresolved actual SDK action; retain custody, no second call, observe late settlement/definite release or quarantine |
| TR-A09 | TR06 | NET-PERFR06,NET-PERFR11,NET-PERFR10 | Mixed control/bulk under shaped and impaired link; actual queue and observed latency tails, mandatory safety fence on missed deadline |
| TR-A10 | TR06 | NET-PERFR08,NET-PERFR09 | Actual transfer encoded count/bytes and absolute deadline; reject >2.5MiB remote or insufficient time; no silent truncation |
| TR-A11 | TR07 | TS-NTR02,NET-SIGR01,NET-PERFR30 | Dated operator-specific evidence and explicit test permission; unknown/restricted/paid-required endpoint excluded |
| TR-A12 | TR07/TR08 | NET-ICER06,NET-ICER07,NET-ICER08,TS-NTR09 | Approved STUN profile only, no static TURN credentials or silent relay; docs free/sample not permission or SLA |
| TR-A13 | TR08 | NET-SIGR02,NET-SIGR03,NET-SIGR04 | Actual exact configured shared relay list and namespace; arbitrary invite URL rejected, no hidden default pool use |
| TR-A14 | TR09 | TS-NTR01,TS-TDR03,R-GDD04,NET-ICER01,NET-ICER02 | Physical LAN/separate ISP/conditional CGNAT etc; report denominators and unknown route, no universal NAT claim |
| TR-A15 | TR09 | NET-ICER03,NET-ICER04,NET-ICER05 | Read actual selected pair stats when supported; candidate presence not selected path, no change of Game authority or STUN relay claim |
| TR-A16 | TR10 | NET-LIFER02,NET-LIFER04,NET-LIFER05,NET-PERFR16 | Repeated join/cancel/leave and late callbacks; actual owned resources released or quarantined, no overlapping owner |
| TR-A17 | TR10 | NET-BROWR02,NET-BROWR05,NET-BROWR06,TS-NTR11,TS-NTR12 | Browser hide/freeze/pagehide and interruption: fence input/runner through Q06 policy, no fake release/hidden ticks; actual transport cleanup |
| TR-A18 | TR10 | NET-SIGR06,NET-SIGR08,TS-NTR13,TS-TDR10 | Sanitized logs and bounded metrics, no IP/SDP/ICE credential/invite or raw secret; ephemeral not deletion guarantee |
| TR-A19 | TR11 | NET-PERFR01,NET-REVR09,NET-REVR08,TS-TDR11 | Conformance and actual profile evidence scoped; no provider activation in normal local/CI suite, fail/unknown retained |
| TR-A20 | TR11 | TS-NTR04,TS-NTR14,NET-REVR11 | Actual import closure and Solo transport factory trap; SDK only Core adapter, no network roles/API in Game |

Evidence tiers: A artifact/source and permission record, U/P deterministic contract, I actual integration, E actual browser, F fault, B measured resource/HOL, N physical devices. PLAN not practical pass. Record commit/lock/SDK artifact/browser/profile/operator review and fixture revisions, clocks/impairment, exact expected vs observed sequence/digest/status and limits, sample denominator, failures/unknown, bounded sanitized diagnostics and reviewer. Changes to package, profile, browser, adapter, transport contract or terms invalidate affected evidence. Actual 7.51/G9 per-risk tests later mapped in8.24/25/27/29.

## 11. Stop/go and alternatives

G1/Q07: actual published artifact, controlled complete binary delivery/origin/order/caps, one unresolved action/custody, HOL and actual cleanup evidence (TR01–06; scoped lifecycle from TR10). G2/Q08: explicit dated approved profile, relevant G1 controlled evidence and actual physical supported route TR07–10, no mandatory paid/account/TURN. TR11 records separate gate instances; controlled adapter progress allowed without public provider; no aggregate PASS absent required real evidence. If actual conformance missing, stop dependent Q14/Q17; independent Game/Local work proceeds. If public approval unavailable, no external activation; G2 remains blocked, not automatic Solo-only MVP. Candidate up to two bounded corrective iterations per failure hypothesis, then review. First fix supported configuration/adapter/queue behavior; if fundamental public SDK limitation persists, compare Raw WebRTC (explicit signaling/ICE/identity/custody responsibilities) and PeerJS reserve (provider/server/dependency obligations), using same neutral port and exact fixture/terms/size/HOL/lifecycle matrix. Do not select or install fallback now, no silent paid service or mandatory backend; new strategy requires explicit documented change and compatible profile review.

Q14 actual shared gameplay and recovery, Q15 W2 state/cadence/capacity, Q17 all shared modes, Q19 G8/G9 later. G1/G2 BLOCKED; G8 NOT_RUN. No actual source/SDK, provider terms refresh, permission, devices, connection, HOL, native memory or cleanup measurement. No production config, lock, registry or Blind change. Static verification: 11 package IDs, 12 known hard edges no cycle; 20 assertions and 66 source IDs checked. 8.15 next.

## 12. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-TFQR01 | Published SDK differs from source audit | Critical | Actual artifact and lock review |
| ROAD-TFQR02 | Private API needed for mandatory guarantee | Critical | Reject private mutation; review alternative |
| ROAD-TFQR03 | Unapproved relay used by default or lab | Critical | Intercept egress and explicit allowlist before calls |
| ROAD-TFQR04 | Room readiness interpreted as admitted gameplay | Critical | Technical versus semantic readiness tests |
| ROAD-TFQR05 | Effective room identity or guest admin incorrect | Critical | Actual creator/guest fixtures |
| ROAD-TFQR06 | maxUsers treated as endpoint hard limit | Critical | Independent bounded leases and multi-tab negative cases |
| ROAD-TFQR07 | Complete binary frames reordered or copied incorrectly | Critical | Exact span and sequence oracle |
| ROAD-TFQR08 | SDK resolution treated as remote delivery | Critical | Independent receiver observation |
| ROAD-TFQR09 | Logical byte cap hides native or SDK memory | Critical | Actual ownership and peak measurements, unknown explicit |
| ROAD-TFQR10 | Timeout releases unresolved native custody | Critical | Keep charge, quarantine and no parallel bypass |
| ROAD-TFQR11 | Bulk HOL starves critical traffic | Critical | Actual mixed impairment and safety stop |
| ROAD-TFQR12 | Provider policy unknown assumed permissive | Critical | Dated applicable permission and reject unknown |
| ROAD-TFQR13 | Different relay domains assumed independent | High | Operator/dependency review and common reachability |
| ROAD-TFQR14 | STUN defaults or TURN fallback leaks costs | Critical | Explicit ICE list, no TURN, no billing |
| ROAD-TFQR15 | Two browser contexts count as physical devices | Critical | Separate controlled and physical evidence |
| ROAD-TFQR16 | Generic timeout misclassified as CGNAT | High | Actual route observations, unknown reason |
| ROAD-TFQR17 | Probe or soak violates provider limits | Critical | Authorized bounded test scope and stop conditions |
| ROAD-TFQR18 | Diagnostics expose address or credentials | Critical | Redacted evidence and no raw signaling dump |
| ROAD-TFQR19 | Logical close mistaken for actual release | Critical | Actual settlement and group quarantine |
| ROAD-TFQR20 | Successful route treated as universal connectivity | High | Report profile-specific outcomes and denominators |
| ROAD-TFQR21 | Alternate adapter silently changes protocol | Critical | Same neutral port contract and full requalification |
| ROAD-TFQR22 | Transport proof claims successful gameplay recovery | Critical | Separate Q06/Q14/Q17 and scoped G8 |
| ROAD-TFQR23 | Provider approval expires or terms change | High | Re-review before tests/release, invalidate profile evidence |
| ROAD-TFQR24 | Public provider flakiness blocks local tests | High | Opt-in external tests, isolated local default |

All open. Next **8.15 — State Sync & Performance Feasibility Plan**.
