# Rivet Paradox — Network Performance & Infrastructure Budgets

## 7.47 — Network Performance & Infrastructure Budgets

**Date:** 2026-12-07  
**Status:** conditional transport selection and reconciled candidate budgets; production qualification NOT PASSED.  
**Baseline:** djakuzi/build-and-break main e2c0537b656c688f4dfc2e9498fc1d924c4f2e22.  
**Plan:** [Networking plan](00-networking-plan.md), [Requirements](01-networking-requirements.md), [Trystero](08-trystero-integration.md), [Signaling](09-signaling-and-peer-discovery.md), [ICE](10-ice-stun-and-turn.md), [Delivery](12-transport-delivery-and-backpressure.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Full](31-participant-state-and-full-snapshot.md), [Delta](32-delta-snapshot-and-baselines.md), [Physics](34-structural-and-physics-synchronization.md), [Adaptation](37-latency-and-network-adaptation.md), [Fairness](40-lag-compensation-and-host-advantage.md), [Resources](46-network-resource-protection-and-diagnostics.md).

## 1. Evidence and scope

Reviewed pinned RP [5.21 Performance](../05-tech-stack/21-performance-and-deployment.md) and network7.1/8–12/24/31–34/37/40/46. Public documentation checked 2026-12-07: [Trystero signaling](https://trystero.dev/docs/signaling-strategies/), [Cloudflare TURN FAQ](https://developers.cloudflare.com/realtime/turn/faq/), [TURN service](https://developers.cloudflare.com/realtime/turn/), [Realtime pricing](https://developers.cloudflare.com/realtime/sfu/pricing/), [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Public SDK docs are not pinned artifact conformance. Pricing/limits may change; provider-specific permissions remain unapproved. No active network probes, account, deployment or actual runtime measurements. All arithmetic is hypothetical or conservative design preflight.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-PERF01 | Qualification model | Conditional Trystero; no production approval without evidence |
| NET-PERF02 | Workload definitions | W1 Low, W2 Target, W3 exploratory |
| NET-PERF03 | CPU envelope | Keep total frame and tick budgets, no additive network allowance |
| NET-PERF04 | Memory envelope | Preserve whole-app budgets, physical peak measured independently |
| NET-PERF05 | Ordinary bandwidth | 64KiB/s direction, state share advisory48KiB/s |
| NET-PERF06 | Burst refinement | Explicitly reduce sender bursts; ingress not a delivery guarantee |
| NET-PERF07 | State feasibility | Full-first correctness, profile enabled only after actual fit |
| NET-PERF08 | Motion estimate | Carry exact synthetic scalar arithmetic, not JSON sizes |
| NET-PERF09 | Remote full transfer | Tighten remote eligible content cap to 2.5MiB |
| NET-PERF10 | Transfer feasibility | Use conservative worst encoded bytes plus unit rate and actual service |
| NET-PERF11 | Latency and fairness | Qualification targets with actual observed outcomes |
| NET-PERF12 | Measurement plan | Controlled and physical tests with clear denominators |
| NET-PERF13 | Transport decision gate | Hard conformance, HOL and resource evidence before acceptance |
| NET-PERF14 | Signaling and STUN | Explicit provider allowlist, zero approved endpoints currently |
| NET-PERF15 | TURN economics | Optional reserve only; issuer and billing outside MVP |
| NET-PERF16 | Static hosting economics | Pages separate from gameplay traffic |
| NET-PERF17 | Optimization policy | Measure lossless candidates before new codec or precision |
| NET-PERF18 | Closure and handoff | Record supersessions and unresolved gates for final integration |

## 3. Decisions

### 7.47.1. Qualification model (NET-PERF01)

**Принято:** Compare Trystero ordered inline, raw WebRTC, PeerJS, dedicated server and speculative optimization. Retain pinned Trystero0.27.0 primary implementation candidate only; no deployed/approved remote profile. Correctness, bounded actual resources, usability, provider permission and cost are independent gates; fail any hard gate -> block release of affected multiplayer profile, not invent measured pass. Solo remains independent. No new wire IDs (72), dependency, provider activation or production rollout.

### 7.47.2. Workload definitions (NET-PERF02)

**Принято:** Carry5.21 W0 no user assembly; W1 100 components/25 dynamic bodies/12 active joints, W2 300/75/40, W3 600/150/80. W2 two participants, motors, energy/signal graph, anomaly, sparse/dense motion, topology churn and scope changes. Count actual visible records/group/velocity/relations, colliders, awake bodies and graph edges, not assume all components sent or one group per body. W1 Low and W2 Target/High required candidate qualification, W3 stress not capacity promise. Actual GDD-compatible fixtures stage8/11, no invented game limit.

### 7.47.3. CPU envelope (NET-PERF03)

**Принято:** Preserve5.21 Target nominal16.667ms frame: Game5, render4, input/UI2, other2, reserve3.667; Low33.333ms and two nominal8ms Game ticks. Target Game p95/p99<=5/10ms, Low<=8/14ms, physics subset3/5ms p95 not additive. Candidate networking total p95<=1.5ms per foreground Target rendered-frame interval and <=3ms Low, includes capture/diff/hash/encode/decode/apply/scheduler/diagnostics actual work attributable to network, count synchronous work inside Game once in total; partition attribution and no double count. These are investigation gates within existing other/overall CPU envelope, not additional guaranteed milliseconds. 7.46 2ms per drain soft stopping target is emergency per-slice scheduling, not 4ms steady allowance. Measure actual combined total/frame pacing, not sum percentiles. Target >=58FPS p95/p99<=20/34ms; Low>=29FPS <=37/67ms, >50ms stalls and >=99% logical/foreground time in normal runs. Separate startup/recovery full parse/apply spikes; no extra Game steps, hidden catch-up or arbitrary CPU preemption.

### 7.47.4. Memory envelope (NET-PERF04)

**Принято:** 5.21 W1 CPU-side live256MiB, W2 live512MiB and W2 investigation peak768MiB; GPU estimates128/256MiB (High384) separate, no process/VRAM summing. Network logical queues384KiB aggregate, source/reassembly8MiB, optional Delta pins8MiB aggregate, visual4MiB per eligible Player, optional Game History32MiB separate Game owner, result and diagnostic ledgers separate. Logical budgets not reservation of entire pool or heap cap. Candidate network-attributable CPU-side live <=32MiB and controlled refresh peak <=64MiB W2, within overall envelope, not including Game-owned canonical world or renderer assets; account actual temporary copies, normalized documents, parser/Zod/hash, SDK/native known charges and old/new representations, unknown separately. Cannot certify hard memory gate if native allocation/candidate peak not bounded/evidenced. 100 lifecycle cycles from7.44 and30min soak, return owned counts on actual release, no exact GC byte return.

### 7.47.5. Ordinary bandwidth (NET-PERF05)

**Принято:** Keep 65536B/s per remote direction encoded ordinary all classes, bulk independent32768B/s, no critical bypass. State share49152B/s planning only; at10/8/5Hz average state frame budget4915.2/6144/9830.4B, capped per unit8192; effective max4915.2/6144/8192B under share. Actual required nonstate/control/receipt bytes subtract from available rate; measure both directions and host-local separately; Local no artificial wire rate. State 8192B unit never becomes valid by reducing Hz if oversized. Physical wire/retransmission and native overhead separate. 7.1 upper burst256KiB/1s remains maximum requirement, not promised service.

### 7.47.6. Burst refinement (NET-PERF06)

**Принято:** Supersede outbound ordinary byte burst196608B from7.24/37/46 with32768B; outbound ordinary count burst128 from7.46 with32, refill96/s unchanged. Bulk4096B/16 units burst unchanged; ingress ordinary cap196608B/128 tokens retained with same refill and existing aggregate128KiB/128 including16KiB/16 mandatory reserve. Sender ordinary ideal any1s<=96KiB and128 units; receiver capacity still finite, batching and existing backlog may exceed112KiB/112 ordinary or total, no network-delay-independent conformance guarantee. At normal sender fresh burst + one bulk chunk <=36KiB and up to48 units theoretical, fits empty ordinary ingress, not guaranteed under queued work. New binding initial tokens cap once; no catch-up or bypass. Validate real batching and HOL; if conforming arrivals fault under target conditions, revise explicitly or reject transport. No silent ordered skip, no new flow control ID.

### 7.47.7. State feasibility (NET-PERF07)

**Принято:** 7.31 Full ordinary only complete inline<=8192B; startup/recovery/resync full transfer permitted. 7.32 anchored Delta conditional immutable profile, exact retained ACK,<=80% full and<=8192B, no chain or generic patch; baseline5s, ACK2s, proposal<=2Hz. Select Full-only first for implementation correctness, not assert W2 fits. If W2 actual Full exceeds cap or sustained share, qualify Delta-enabled release if it meets actual required scope/CPU/memory/freshness; if both fail block W2 and investigate lossless compact representation/version. Do not silently switch profile, truncate scope, send routine bulk or reduce physical precision. 10/8/5Hz opportunities independent from60Hz Game. At floor if still infeasible report explicit fault; do not treat lower cadence as automatic pass.

### 7.47.8. Motion estimate (NET-PERF08)

**Принято:** 7.34 hypothesis all groups moving, 7 pose+6 velocity binary64 scalars per group: W1 25*104=2600B, W2 75*104=7800B, W3 150*104=15600B. At10Hz 25.39/76.17/152.34KiB/s, at5Hz12.70/38.09/76.17. W2 7800B leaves392B before8192 unit cap even without other facts, W3 exceeds cap regardless Hz. These are hypothetical uncompressed binary64 numeric costs, neither lower bound on actual JSON bytes nor selected codec. Local transforms, IDs, graph, joints, resources, envelope and variable-length numbers add/differ; measure exact UTF8 bytes. Sparse/dense and split/merge explicitly benchmark. No fake measured Full/Delta sizes.

### 7.47.9. Remote full transfer (NET-PERF09)

**Принято:** Resolve7.46 memory/time mismatch by keeping 4MiB logical source/reassembly ceiling and120s transfer deadline,32KiB/s bulk rate,10s margin. New remote document cap2621440B (2.5MiB) before manifest reservation in addition to conservative encoded charge<=32768*(min(120,remainingParentSeconds)-10) and existing stricter purpose caps (Blueprint2MiB). Worst chunk count854, charge3070644B, theoretical93.709s at cap; leaves26.29s of120 incl margin, not guaranteed. 4MiB charge4912820B/149.927s impossible under conservative preflight, rejected; 3MiB ~112.45s exceeds110s. Local retains4MiB and actual CPU/deadline check. No partial apply or scope truncation. If actual mandatory W2 full exceeds remote cap/remaining deadline, block startup/recovery and review representation/rate/deadline explicitly. Exact inequality equality and remaining time checked before allocation; receiver cap enforced before reservation.

### 7.47.10. Transfer feasibility (NET-PERF10)

**Принято:** Charge exact frame bytes including max526B overhead/chunk; preflight max(bytes/32768,chunkCount/16) plus10s margin <=remaining phase and120s, conservative ignoring initial burst. For 2.5MiB count854/16=53.375s; byte path dominates. 10s covers nonchunk work only as candidate, not proof. Parent180s startup/recovery and120s phase clip, Host-local first serialization may consume remote budget. No promised throughput at token cap or unlimited transfer when slow; actual verify/decode/apply/readiness timed. Required terminal control shares ordinary bucket/native path; optional bulk disabled under pressure. Candidate p95 required remote Full refresh from manifest offer to actual applied704 <=100s W2 at qualified path for largest eligible test document, readiness separate within parent. Ordinary ongoing full transfer not permitted.

### 7.47.11. Latency and fairness (NET-PERF11)

**Принято:** Keep setup p95<=15s on viable paths, report all attempts and success ratio separately; candidate >=95% of controlled known viable path attempts complete within existing setup deadline, not global internet guarantee. W2 controlled RTT80ms jitter20ms loss0: local immediate feedback p95<=50ms Target/100ms Low per5.21, confirmed effect p95<=300ms and role gap<=150ms, action success gap<=10pp per7.40 review trigger; mandatory queue age250ms escalation and input lease250ms are safety constraints, not latency SLO. Candidate mandatory local offer-to-remote application-observed p95<=150ms p99<=250ms in defined W2 controlled profile, independently record unknown/timeout (not infer from local completion). State age degrade500/fence1000 unchanged; candidate W2 p95 age of actual applied state since local receipt <=300ms sampled at render, true event age separate calibrated fixture. Any safety/authority violation hard fail even with good performance.

### 7.47.12. Measurement plan (NET-PERF12)

**Принято:** 5.21 3 runs per required scenario,10s warmup+60s steady, fixed topology burst and30min soak; actual Target/Low hardware, browser/OS, release/solver/profile, visible facts and roles recorded. Controlled RTT30/80/150/250ms with7.40 role profiles40/80/160/250 separate, jitter0/20/50ms, loss0/1/3/5% with injection boundary/semantics specified; no exhaustive Cartesian promise. At least100 scripted attempts per role/profile for fairness, separate human trials. Actual two physical devices LAN, different ISPs, CGNAT, v4/v6, restrictive network and approved provider failure scenarios; no security bypass. Candidate >=20 setup attempts per declared viable route profile, report exact counts including failures, p95 sample limitations. Separate fault adapter vs real transport, actual p50/p95/p99/max and timeouts, no averaging percentiles across unequal samples. No actual trials in stage7.

### 7.47.13. Transport decision gate (NET-PERF13)

**Принято:** Primary Trystero pinned artifact must prove actual inline logical ordered delivery and Local parity, one actual unresolved action, bounded native candidate/receive/cleanup ownership, strict current origin and security, required control latency under state/bulk/retransmission, W1/W2 full/Delta feasible, browser lifecycle safety, approved common relay/STUN profile and supported route success. Failure -> record exact gate and evidence, compare raw WebRTC with explicit ordered semantic lane(s) and signaling/identity cost, or PeerJS if applicable. No private SDK patch, parallel strategies or automatic fallback. If no viable zero-mandatory-cost profile, multiplayer release blocked; Solo independent. W3 degradation allowed only safe explicit rejection/interruption; no hidden gameplay limit or authority weakening.

### 7.47.14. Signaling and STUN (NET-PERF14)

**Принято:** 7.9 inventory30 Nostr relays, none approved; target exactly5 explicit common reviewed WSS URLs (not default redundancy alone), reduce only with explicit evidence/review, no arbitrary user-supplied endpoints. Current public Trystero docs describe default Nostr, not endpoint permission. Require operator contact/terms for automated ephemeral signaling, browser WSS, limits, privacy/retention, cost/no account, shared reachability and actual approved tests. Cloudflare docs public stun.cloudflare.com:3478 free/unlimited, first STUN qualification candidate; not SLA or RP approval. Google defaults remain unverified reserve. Explicit approved ICE servers and no configured TURN; missing approved allowlist -> disable remote acquisition rather than fall back to defaults. No new account, service activation, live WS/STUN probe or provider terms acceptance.

### 7.47.15. TURN economics (NET-PERF15)

**Принято:** Cloudflare Realtime public pricing checked2026-12-07: shared1000GB free egress tier then USD0.05/GB, TURN egress to client includes overhead; provider account/key and trusted short-lived credential issuer needed, no secret in static bundle or Host. No automatic TURN or paid activation. W2 symmetric64KiB/s gives0.4718592 decimalGB/match-hour assuming single billed delivery per payload byte; optional full 96KiB/s each gives0.7077888GB/h if sustained (not normal assumption). Example overhead multiplier1.2 illustrative, not measured. Shared free allowance may already be consumed; topology/billing actual varies. No cost guarantee, hard quota and authorized issuer/provider review required before opt-in.

### 7.47.16. Static hosting economics (NET-PERF16)

**Принято:** GitHub Pages docs checked2026-12-07 site<=1GB, soft100GB/month, deploy timeout10min and soft10 builds/hour except custom Actions workflow; intended distribution terms and repo visibility/plan gate remain. Preserve5.21 cold menu<=2MiB, cumulative solo<=20MiB, dist<=100MiB raw, 70GB internal traffic alert. 100GB/20MiB≈4768 cold-load equivalents, 70GB≈3337; 100MiB≈953 at100GB. Actual caching/headers/assets/releases vary. Direct P2P gameplay bytes not Pages bandwidth; signaling and optional TURN separate. No deploy, visibility change, paid plan, tracking or guaranteed free service.

### 7.47.17. Optimization policy (NET-PERF17)

**Принято:** Keep current 12B header/JSON/raw chunk codec and no compression; prioritize correct projection, stable group-local transforms, exact-base Delta, coalescing eligible unsent work and actual cadence. If insufficient, compare lossless compact binary/field dictionary, measured capture/diff/hash/decode cost and exact semantic equality, explicit version/profile and security budgets. Compression or quantization only separate approved review with bounds and domain precision evidence; no automatic profile negotiation/downgrade or silent scope loss. Do not weaken input lease or tick. Hard W2 feasibility unresolved until implementation/testing.

### 7.47.18. Closure and handoff (NET-PERF18)

**Принято:** Explicit supersessions: sender ordinary byte/count burst32KiB/32 (7.24/37/46), remote content cap2.5MiB plus byte/count/time preflight (7.24/31/46), actual networking CPU/memory review targets within5.21 whole-app budgets. Other queue/safety/registry limits unchanged. No provider approved, no measured SDK conformance, no proven safe neutralization7.29/43, no measured W2 state/CPU/memory/latency. Security & Performance design complete, production gate not passed. 7.48 integration,7.49 exact schemas,7.51 test matrix,7.52 final review; stage8/11/13 actual tests,15 release. No code, dependencies, Blind changes.

## 4. Workload and numeric motion scenario

| Profile | Components | Dynamic bodies | Joints | Assumed group scalar bytes/frame | At10Hz KiB/s | At5Hz KiB/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| W1 | 100 | 25 | 12 | 2600 | 25.39 | 12.70 |
| W2 | 300 | 75 | 40 | 7800 | 76.17 | 38.09 |
| W3 | 600 | 150 | 80 | 15600 | 152.34 | 76.17 |

Hypothetical binary64 pose and velocity only, not actual JSON or complete state. Measure sparse/dense motion, group/local transforms and topology/scope churn, actual encoded bytes and P11 capture/apply. Full-only first correctness gate; W2 release profile may need separately qualified Delta. No ordinary bulk workaround.

## 5. Reconciled byte and transfer budgets

| Ordinary tier | Period | Advisory state B/opportunity | Effective <=8192B |
| --- | ---: | ---: | ---: |
| 10Hz | 100ms | 4915.2 | 4915.2 |
| 8Hz | 125ms | 6144.0 | 6144.0 |
| 5Hz | 200ms | 9830.4 | 8192.0 |

| Content MiB | Chunks | Worst encoded B | Ideal service s at32KiB/s | Remote candidate |
| --- | ---: | ---: | ---: | --- |
| 1 | 342 | 1228468 | 37.490 | Eligible if remaining deadline and purpose fit |
| 2 | 683 | 2456410 | 74.964 | Eligible if remaining deadline and purpose fit |
| 2.5 | 854 | 3070644 | 93.709 | Eligible if remaining deadline and purpose fit |
| 3 | 1024 | 3684352 | 112.438 | Reject |
| 4 | 1366 | 4912820 | 149.927 | Reject |

Preflight max(encodedBytes/32768,chunkCount/16)+10s <= min(120s,remaining parent budget). Ignore initial burst conservatively. 4MiB memory cap remains; remote <=2.5MiB and stricter purpose cap. Local <=4MiB plus actual CPU/deadline. 32KiB sender ordinary burst +64KiB refill =96KiB ideal one-second maximum; count32+96=128. Ingress remains128KiB/128 aggregate with16KiB/16 reserve and receiver tokens196608B/128. No delivery batching guarantee. These explicitly supersede earlier sender burst and remote content eligibility only; mandatory safety/seq and queue caps unchanged.

## 6. Qualification targets

| Metric | Target W2 | Low W1 |
| --- | --- | --- |
| Frame interval p95/p99 | <=20/34ms | <=37/67ms |
| Game tick p95/p99 | <=5/10ms | <=8/14ms |
| Network attributable CPU p95/frame interval | <=1.5ms | <=3ms |
| Whole CPU-side live | <=512MiB | <=256MiB |
| Network attributable W2 live/refresh peak | <=32/64MiB | Measure |
| Setup p95 viable path | <=15s | <=15s |
| Controlled viable setup success | >=95% candidate | >=95% candidate |
| W2 mandatory observed p95/p99 | <=150/250ms | Measure |
| Confirmed effect p95 / role gap | <=300/150ms review | Measure |
| Local visible intent p95 | <=50ms | <=100ms |
| Required remote Full apply p95 | <=100s candidate | Measure |
| Normal logical progression | >=99% foreground time | Same |

Latency target profile RTT80ms jitter20ms loss0 unless specified; hard safety constraints independent. Separate unknowns, timeouts, all attempts and denominator. Actual observed remote application event correlation required, not local ticket completion. No adding percentiles as actual total.

## 7. Infrastructure cost scenarios (not bills)

Symmetric64KiB/s =0.4718592 decimal GB/h payload. Optional 1.2 overhead scenario assumes one billed delivery per byte, no other shared usage or issuer fees/tax; not measured.

| Relayed match-hours/month | Payload GB | Example billed GB x1.2 | Example USD after1000GB |
| ---: | ---: | ---: | ---: |
| 100 | 47.19 | 56.62 | 0.00 |
| 1000 | 471.86 | 566.23 | 0.00 |
| 2500 | 1179.65 | 1415.58 | 20.78 |
| 10000 | 4718.59 | 5662.31 | 233.12 |

Cloudflare pricing checked above; no TURN enabled. Actual provider billing/terms, allowance usage and path topology required. Pages soft100GB/month, 20MiB equivalent ~4768 cold loads, internal70GB alert ~3337, no actual traffic data. Direct game traffic separate.

## 8. Transport and provider gate

```mermaid
flowchart TD
 A[Pinned Trystero candidate] --> B{Order, identity, safety and actual custody}
 B -->|Pass| C{W1/W2 bytes CPU memory HOL and latency}
 C -->|Pass| D{Approved common signaling STUN and viable routes}
 D -->|Pass| E[Eligible for release review]
 B -->|Fail| F[Block affected multiplayer profile]
 C -->|Fail| F
 D -->|Fail| F
 F --> G[Explicit reviewed optimization or alternative transport]
```

Current evidence: design only; no gate marked passed. No approved Nostr endpoint, Cloudflare STUN qualification candidate, Google reserve, no TURN. Target5 reviewed common relay URLs not default pool. Solo unaffected. No automatic fallback, no paid infrastructure or provider activation.

## 9. Verification matrix

| Fixture | Expected gate |
| --- | --- |
| W1 low / W2 target / W3 stress | Actual workload and profile results |
| Full-only and exact-base Delta | Complete authorized equality and actual byte size |
| Dense motion / split merge / scope churn | Actual frame and steady rate feasibility |
| Oversized frame at5Hz | Deny; no periodic bulk |
| Ordinary sender burst32KiB/32 | Correct candidate shaping |
| Conforming receive batch plus backlog | No silent skip; measure false interruption |
| 2.5MiB transfer, clipped parent | Exact preflight and apply evidence |
| 4MiB remote transfer | Reject; memory cap distinct |
| Concurrent bulk/control and injected loss | Actual HOL p95/p99 and safety |
| Parser max legitimate and adversarial input | Individual CPU and actual memory bound |
| Actual native candidate flood | Bounded technical custody or reject transport |
| 100 cycles and30min soak | Actual release and trend |
| Controlled RTT/jitter/loss and swapped roles | Confirmed outcomes, all denominators |
| Actual physical route matrix | Viable setup and failure categories |
| Provider outage / unauthorized default | No auto fallback/activation |
| No approved provider | Remote disabled, Solo independent |
| W2 budget failure | Explicit optimization/review or blocked profile |
| Unknown metric / timeout | Report explicitly, no fabricated pass |

## 10. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-PERFR01 | Candidate transport treated as production-approved | Critical | Hard independent gates | 7.52 |
| NET-PERFR02 | W2 full frame exceeds inline cap | Critical | Measure actual complete encoding and qualified Delta | 7.51 |
| NET-PERFR03 | Dense motion defeats Delta at5Hz | Critical | Explicit feasibility fault and reviewed codec | 7.51 |
| NET-PERFR04 | Scope truncated to fit bandwidth | Critical | No unauthorized representation reduction | 7.49 |
| NET-PERFR05 | Hypothetical scalar cost treated as measured JSON | Critical | Actual UTF8 byte fixture | 7.51 |
| NET-PERFR06 | Sender burst causes conforming ingress overflow | Critical | Reduced burst and actual batching qualification | 7.51 |
| NET-PERFR07 | Receiver fault silently skips reliable sequence | Critical | Fence continuity | 7.51 |
| NET-PERFR08 | Remote document exceeds deadline | Critical | 2.5MiB cap and clipped preflight | 7.49 |
| NET-PERFR09 | Required Full larger than revised cap | Critical | Block and review representation | 7.51 |
| NET-PERFR10 | Token cap treated as achieved throughput | Critical | Actual service and parent timing | 7.51 |
| NET-PERFR11 | Bulk HOL blocks mandatory control | Critical | Measure p95/p99 and reserve transport review | 7.51 |
| NET-PERFR12 | Network CPU allowance added to full frame budget | Critical | Whole-frame attribution | 7.51 |
| NET-PERFR13 | Synchronous parser blocks safety | Critical | Actual worst-case per-operation measurement | 7.51 |
| NET-PERFR14 | Native/SDK allocation unbounded | Critical | Hard resource evidence gate | 7.51 |
| NET-PERFR15 | Logical pools advertised as physical heap limit | Critical | Actual owned copies and native evidence | 7.51 |
| NET-PERFR16 | Recovery cleanup leaks groups | Critical | 100 cycles and actual custody | 7.51 |
| NET-PERFR17 | Input lease relaxed for performance | Critical | Independent unchanged safety | 7.51 |
| NET-PERFR18 | Provider default list activated without permission | Critical | Explicit approved profile | 7.52 |
| NET-PERFR19 | Free STUN assumed universal connectivity | Critical | Physical route qualification | 7.51 |
| NET-PERFR20 | TURN secret shipped in static app | Critical | No TURN baseline; trusted issuer only | 7.52 |
| NET-PERFR21 | Unapproved paid service automatically activated | Critical | No billing/provider activation | 7.52 |
| NET-PERFR22 | Fallback transport bypasses identity/order | Critical | Explicit requalification | 7.52 |
| NET-PERFR23 | Modified Host treated as fair due low latency | Critical | Trust model unchanged | 7.52 |
| NET-PERFR24 | Unknown result omitted from latency/success denominator | Critical | Report counts and unknown separately | 7.51 |
| NET-PERFR25 | W3 stress failure silently changes gameplay | Critical | Safe explicit failure only | 7.51 |
| NET-PERFR26 | Compression or precision change silently enabled | Critical | Explicit compatible review | 7.49 |
| NET-PERFR27 | CPU target p95 misread as hard synchronous cap | High | Measure individual cost and tail | 7.51 |
| NET-PERFR28 | Setup p95 hides failed connections | High | Success denominator and profile | 7.51 |
| NET-PERFR29 | Role fairness measured on unequal hardware | High | Paired swap and controlled fixture | 7.51 |
| NET-PERFR30 | Network provider terms/retention unresolved | High | Operator review before enable | 7.52 |
| NET-PERFR31 | Pages soft limit interpreted as guaranteed capacity | High | Traffic estimates and terms review | 15 |
| NET-PERFR32 | TURN cost model omits topology/overhead/shared usage | High | Actual billing and issuer costs | 15 |
| NET-PERFR33 | 100-cycle soak interpreted as exact GC recovery | High | Owned counts and trends | 7.51 |
| NET-PERFR34 | W3 treated as supported game ceiling | High | Exploratory only | 7.52 |
| NET-PERFR35 | Current public SDK docs mistaken for pinned artifact evidence | High | Pinned version tests | 7.51 |
| NET-PERFR36 | Low/Target profile acceptance assumed from arithmetic | High | Actual hardware runs | 7.51 |

All risks open. Security & Performance design complete, not production qualification. Explicit supersessions ordinary sender burst and remote content cap, CPU/memory targets within whole-app envelope. No runtime/network tests, provider activation, code/dependency or Blind changes. Next: 7.48 — Complete Network Integration.
