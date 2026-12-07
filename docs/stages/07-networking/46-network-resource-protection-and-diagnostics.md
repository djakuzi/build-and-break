# Rivet Paradox — Network Resource Protection & Diagnostics

## 7.46 — Network Resource Protection & Diagnostics

**Date:** 2026-12-07  
**Status:** bounded resource and diagnostics design; native/SDK memory, arrival burst, actual CPU and workload qualification open.  
**Baseline:** djakuzi/build-and-break main 58c4b2871d71172d76a832349e30f377bb0cc544.  
**Plan:** [Networking plan](00-networking-plan.md), [Lifecycle](11-connection-lifecycle.md), [Delivery](12-transport-delivery-and-backpressure.md), [Admission](15-admission-and-handshake.md), [Lobby](17-lobby-architecture.md), [Validation](21-serialization-and-runtime-validation.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Commands](27-command-routing-and-admission.md), [Scheduling](28-command-scheduling-and-ordering.md), [Results](29-command-results-and-input-recovery.md), [Resync](36-state-validation-and-resynchronization.md), [Adaptation](37-latency-and-network-adaptation.md), [Recovery](42-reconnection-and-session-recovery.md), [Cleanup](44-browser-lifecycle-and-network-cleanup.md), [Security](45-network-security-and-privacy.md).

## 1. Evidence and scope

Reviewed pinned RP7.11/12/15/17/21/24/27–29/36/37/42/44/45. Preserve 7.24 sender rates/queue/pump/transfer budgets, 7.21 strict lexical limits, 7.28 semantic attempts/work, 7.29 ledger and independent safety lease, 7.44 actual release/quarantine. New candidate receiver count limits, ingress reserve, callback aggregate cap, optional CPU targets, safe diagnostics retention and rate policies refine prior open gates. Receiver rate enforcement can reject a sender-compliant arrival burst; no guarantee of matching sender and receiver clocks/arrival timing. No real runtime or security test.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-RES01 | Protection model | Hierarchical hard logical caps and bounded owner work |
| NET-RES02 | Ingress first gate | Current observed route, actual span, aggregate admission |
| NET-RES03 | Byte rates | Mirror sender token buckets on receiver; independent from queue |
| NET-RES04 | Frame count protection | Bound tiny-message work separately from byte volume |
| NET-RES05 | Pre-admission and connection quotas | Bound candidate resources before expensive handshake |
| NET-RES06 | Queue reservations | Single aggregate logical ledger, critical reserve inside total |
| NET-RES07 | Work slices | Bound attempted work and synchronous operation granularity |
| NET-RES08 | Lexical complexity | Preserve strict 7.21 protective limits |
| NET-RES09 | Game command resource limits | Independent semantic quota and actual Game feasibility |
| NET-RES10 | Bulk transfer | Exact reservation, bounded chunks and one active aggregate source/receiver |
| NET-RES11 | Compression | No compressed wire payloads in baseline |
| NET-RES12 | Memory ownership | Logical charge is not process memory |
| NET-RES13 | Backpressure | Hysteresis, ordered preservation and explicit escalation |
| NET-RES14 | Abuse decisions | Fault by actual evidence; no automatic cheat verdict |
| NET-RES15 | Diagnostics data model | Fixed bounded metrics, source and evidence quality |
| NET-RES16 | Diagnostic retention | Bounded local event ring; no payload or secrets |
| NET-RES17 | Measurement semantics | Distinguish local evidence, actual native metrics and inferred quality |
| NET-RES18 | Cleanup and ownership | Preserve actual charges through cancellation and quarantine |
| NET-RES19 | Verification and handoff | Candidate budgets verified arithmetically; actual workload gates open |

## 3. Decisions

### 7.46.1. Protection model (NET-RES01)

**Принято:** Compare unlimited buffering, global rate only, per-message limits only and layered reservation/rate/work/semantic gates. Choose bounded ownership at every layer, deny before owned allocation where possible, keep actual unresolved tasks charged. Core technical gate, Match protocol/scheduler and feature owner, Game source-neutral semantic cost and physics limits independent. No guarantee browser/SDK allocations before callback bounded by RP; release blocker7.47. No new IDs (72), root layer, dependency or provider.

### 7.46.2. Ingress first gate (NET-RES02)

**Принято:** Core callback only current group/endpoint, permitted binary exact view, actual byte span and neutral phase cap (provisional2048B, ordinary8192B; lobby4096 and chunk4096 enforced by Match registry), no arbitrary SDK metadata or bulk API. Check actual count/bytes and bounded rate before copying; reserve ingress aggregate128KiB/128 units incl Local and Remote. Unrecognized source dropped without new per-peer records/reply. Accepted reliable overflow or rate failure on current ordered binding fences continuity, not silently skip sequence. No allocation from declared length, no direct decode or Game mutation in callback. SDK maxReceiveBytes4MiB candidate defense-in-depth not actual native peak cap.

### 7.46.3. Byte rates (NET-RES03)

**Принято:** Preserve7.24 per remote binding direction ordinary refill65536B/s cap196608B, bulk refill32768B/s cap4096B, full encoded RP frame charge incl header, no borrow/refund after accepted uncertainty. Ingress classify by cheap validated header/registry and actual route before expensive decode, P4 only eligible903; other types ordinary, unknown malformed charged to ordinary technical work or drop/fault before parse. Candidate receiving ordinary same refill/cap but tolerate receive batching via separate bounded queue and explicit fault rather than silently discard; sender-compliant burst may arrive coalesced beyond receiver capacity or bucket, not proof of abuse. Qualification7.47 must validate actual arrival burst/HOL and revise caps or pacing explicitly. Local no wire byte shaping; shared memory/work and semantic quotas still apply. Long-run remote total96KiB/s encoded, not link rate. Refill local monotonic only, cap after suspension, no timer catch-up.

### 7.46.4. Frame count protection (NET-RES04)

**Принято:** Candidate active admitted remote ingress ordinary96 units/s refill burst128, bulk16 units/s burst16; sender scheduler mirror these count limits for same direction on first accepted offer, charge attempted invalid work at receiver before deep decode. Bulk at 3KiB payload nominal ~11 chunks/s, 16/s may additionally constrain small final chunks or interleaving. Existing provisional4/s burst8 and24 per transaction stricter; no peer-selected class, unknown ID ordinary technical counter. All valid/invalid/duplicate units consume relevant ingress tokens; no priority exemption or unlimited rejection output. If a current ordered unit exceeds limit, fence/fault route with generic evidence, not discard and continue. Counts provisional; legitimate batching false positives measured7.47. No unbounded per-type/per-peer bucket creation.

### 7.46.5. Pre-admission and connection quotas (NET-RES05)

**Принято:** Preserve one candidate reservation/approval prompt, one current group and one unresolved retired group, one eligible provisional endpoint candidate, 4 handshake units/s burst8 and24 total inbound per exact transaction, max4 new reservations per rolling60s app-wide incl initial/resume, existing absolute deadlines and provider cooldown. Count admitted actual attempts even rejected/cancelled, no reset by fresh request/identity. Unknown technical peers no per-peer diagnostics/buckets; use group-wide rejected-callback counter and candidate aggregate budget. Candidate group-wide unrecognized/provisional callback observation cap32 events per rolling1s; on exceed stop candidate admission and close group if native ownership cannot be safely bounded, not ban all same user or inspect hidden SDK internals. Native peers before activation not proven bounded; test actual SDK cap and teardown, no approval if unbounded. Recovery attempts7.42 and resync7.36 remain stricter independent quotas.

### 7.46.6. Queue reservations (NET-RES06)

**Принято:** Preserve7.24 outbound256KiB/256 incl32KiB/32 reserved P0/P1, ordinary P2–P4 collectively224KiB/224. P0/P1 may use remaining total but never exceed total. Reserve both count and bytes atomically before copying/encoding; use registry maximum if exact size unknown, shrink to actual validated size; transfer charge once across custody, separately account physical copies. Accepted actual unresolved SDK action one per endpoint even timeout; one coalesced wake. Ingress128KiB/128 aggregate no hidden second queue or separate unbounded decoded list. Candidate ingress reserve16KiB/16 for known current mandatory header classes inside128 cap; ordinary<=112KiB/112, header-only classification provisional until validated, malicious mislabeled critical consumes budget and faults if invalid. Preserve arrival order, no priority reordering or claim critical delivery. Unknown/invalid cannot be admitted through reserve without actual registry/route eligibility.

### 7.46.7. Work slices (NET-RES07)

**Принято:** 7.24 per pump <=32 attempted units and <=64KiB attempted encoded bytes independently ingress/outbound, count rejects and blocked examinations; rotate eligible endpoints, no busy retry or unbounded callback processing. Candidate diagnostic CPU soft target <=2ms per ingress drain and <=2ms per outbound drain per pump (not hard preemption); stop starting optional work after budget, defer only owner-approved work, mandatory deadline failure interrupts. One eligible inline unit may exceed target; actual synchronous decode/validator/crypto/copy/semantic operations need measured individual feasibility, no time cap claim by checking elapsed after work. Full transfer complete parse/validation separately gated; bounded preflight before any whole parse. Worker/off-main option only explicit review with actual custody/copy/ordering; no automatic split or async Game step.

### 7.46.8. Lexical complexity (NET-RES08)

**Принято:** Ordinary JSON raw<=8180B depth24 total nodes/members4096 array1024 members/object128 decoded key64B string2048B number32 ASCII; provisional raw<=2036B depth12 nodes512 array64 members64 key64B string512B number32; chunk metadata<=512B restricted limits. Complete content<=4MiB depth24 nodes262144 array8192 members128 key64B string16384B number32; Blueprint<=2MiB depth16 parts1000 links4000 and stricter schema. Iterative lexical scanner bounds work, duplicate decoded/forbidden keys, strict UTF8, canonical numeric tokens before native JSON.parse/closed schema. Candidate scanner work linear in admitted input plus bounded decoded-key bookkeeping; actual parser/validator allocation and worst-case time must qualify, no implementation or regex-only parser. Safe first error category and <=4 fixed schema-path aliases, no retained raw issue tree.

### 7.46.9. Game command resource limits (NET-RES09)

**Принято:** Retain7.27/28/29 pending32/terminal128 per participant, pending semantic64KiB per participant, pending metadata128KiB aggregate and terminal detail512KiB aggregate. Per tick ordinary8 attempts total4/seat; safety release4 total2/seat; head examination16, coarse ordinary16 work units8/seat and release4 units2/seat. Charge attempts not only successes, trusted cost class not packet size/client cost, Game quotas may be stricter. Held sample opportunities30Hz, refresh50ms and lease250ms unchanged; status request2/s burst2. No rate throttle of Game tick or physics quality; mandatory safety inability interrupts before unsafe tick. Existing semantic per-family restrictions apply in addition to technical budgets.

### 7.46.10. Bulk transfer (NET-RES10)

**Принято:** 7.24 one active per endpoint direction and one aggregate immutable outbound source plus one aggregate inbound reassembly, each4MiB independently, source/receiver lease held until actual release incl verify/decode/consume. 3072B raw chunk max, 512B metadata, full frame4096B cap, exact next index/offset/length and manifest total, no overlap/sparse allocation or new transfer from unknown ref. SHA256 verifies bytes not permissions; only approved purpose and current owner. Candidate transfer manifest attempts max2 new per remote direction per rolling60s outside startup/recovery required parent (those existing one transaction + attempt caps); exact status request2/s burst2, existing <=2 retries at1s/2s only intact context. Required reset not silently dropped; budget conflict interrupts/faults. Preserve120s clipped absolute deadline and conservative rate/margin preflight. No eager chunks or unbounded hash jobs, one actual verification/consume candidate per app.

### 7.46.11. Compression (NET-RES11)

**Принято:** Codec1 approved UTF8 JSON/raw chunk only, reject unknown compressed format/version before decompression. No automatic gzip/zstd/deflate, recursive archives or data URI execution. Future compression only measured versioned profile with bounded compressed and decompressed bytes, ratio/work/time, streaming exact output limit before allocate, no dictionaries supplied by peer, actual native allocation tests; no current ratio or codec selected. Reject oversized state explicitly, never truncate required projection. No compression bomb handling claimed for unsupported archive input beyond format denial.

### 7.46.12. Memory ownership (NET-RES12)

**Принято:** Maintain independent source, ingress/outbound, decoded candidate, baseline pins8MiB aggregate, visual buffer4MiB per eligible Player per7.38, Game checkpoint history32MiB optional per6.26, prediction workspace disabled; distinct actual copies/native refs and Game instances separately accounted. Do not sum all candidate logical limits into a promised process cap or allocate every pool eagerly. At most one current complete state candidate/consumer lease per owner and actual aggregate transfer cap, no overlapping replacement while unresolved old candidate outside budget. Record actual observable allocation/peak, unknown SDK/native memory explicitly. Budget exhaustion rejects new optional reservation; mandatory failure escalates rather than exceed cap or silently remove scope. Actual W1–W3 heap/native/copy peaks7.47.

### 7.46.13. Backpressure (NET-RES13)

**Принято:** Enter pressure outbound>=128KiB OR>=128 entries, capacity rejection or mandatory age>=250ms; leave only <=64KiB AND<=64 entries, no unresolved mandatory stall for500ms. Pause new optional bulk then coalesce approved unaccepted P2/P3 only and reduce future optional snapshot10/8/5Hz per7.37; no discard of accepted seq, required releases/results/recovery state. P2 freshness100ms, P3 candidate200ms supersession, P4 age500ms observation, P0/P1 age250ms escalation, inline offer1s clipped by parent. Ingress pressure candidate >=64KiB OR>=64 entries, low<=32KiB AND<=32, no unresolved mandatory stall500ms; use bounded drain and stop optional local producers, not pretend receiver can throttle already delivered remote data. No new flow control message, no pressure-induced Game rules or simulation rate changes.

### 7.46.14. Abuse decisions (NET-RES14)

**Принято:** Pre-admission malformed/unknown drop with bounded counters, safe generic rejection only exact eligible request and rate/capacity; candidate negative replies max2/s burst2 per group within ordinary/provisional and queue caps, no reply to unknown origin or reflection. Valid semantic deny consumes actual seq under7.27 and mandatory exact receipt policy, not optional negative reply quota. Current ordered malformed/over-budget accepted traffic fences continuity; classify overload vs protocol/auth fault, no silent continue. Native candidate overflow cannot be resolved by unlimited bans or group acquisition; close if ownership unbounded. No IP blacklist/fingerprint, no automatic accusation for lag, false positive metrics and explicit retry/cooldown7.11/42. Fatal security fault not recoverable by rebind.

### 7.46.15. Diagnostics data model (NET-RES15)

**Принято:** Core records neutral observed route/group/ticket counts, actual bytes and supported optional native stats; Match records message type class, accepted/rejected/coalesced/expired, queue bytes/count/age, rate/work, transfer and resync durations, Game submission/actual commit evidence, input safety and cleanup. Fixed enum/category keys and aggregate counters only, no maps by arbitrary remote IDs. Candidate <=128 metric series per app, fixed histogram buckets for latency/bytes, <=120 samples per approved sampled gauge at1Hz (120s), latest8 probe samples10s per7.37 separate existing bounded ledger. Counter saturates at MAX_SAFE_INTEGER and marks saturated, unknown/unavailable/stale distinct from zero. No remote metric reports, no network telemetry message.

### 7.46.16. Diagnostic retention (NET-RES16)

**Принято:** Candidate fixed ring<=128 records AND<=64KiB logical aggregate, each<=512B encoded normalized safe record, fixed severity/category/stage, local ephemeral ordinal, monotonic relative age bucket and numeric count/approved reason only, <=120s retention; oldest evict optional diagnostic only, never mandatory command/result/safety ledger. Coalesce repeated category per1s with saturating count, no per-reject console spam. No raw user/peer/session/invite/lease IDs, nonce, IP/SDP, payload, stack, full state, hidden counts or arbitrary label/error paths. No automatic upload/export, storage or third-party analytics; user-facing summary through scoped read model. App diagnostics opt-in view only; no secret recovery in logs.

### 7.46.17. Measurement semantics (NET-RES17)

**Принято:** Count input attempts/accepted/denied by reason and denominator, queue rejection not packet loss, ticket localComplete not remote receipt, probe timeout not packet loss, exact seq gap continuity fault, application bytes not physical wire bytes. Histograms candidate latency boundaries 1/5/10/16.7/25/50/100/250/500/1000/2000/5000ms plus overflow; report sample count, window, p50/p95 approximate bucket bound and unknown/timeouts separately. Actual CPU per phase, peak logical bytes, observed physical memory separately; no cross-device timestamp subtraction or RTT/2. Optional supported stats sampled <=1Hz while eligible, no new probes/SDK native polling requirement; unknown when unavailable. Local/Remote/Solo diagnostic axes separate.

### 7.46.18. Cleanup and ownership (NET-RES18)

**Принято:** On terminal pressure/fault fence current owner and producers, preserve actual committed and pending evidence, retire unsubmitted optional work, cancel exact transfers and release actual charges only when owner task/disposer settles. 7.11/44 one unresolved retired group and2s local close wait, no new acquisition while quarantined; late completion original owner only. Clear diagnostic ring and per-run samples at owner retirement except bounded authorized terminal summary, no stale callbacks. No forced GC, parallel SDK workaround, actual task release assumed from timeout, or automatic retry. Existing app-owned tools survive safe session exit.

### 7.46.19. Verification and handoff (NET-RES19)

**Принято:** Fixtures cover frame/byte/count limits, token boundaries and refill, queue aggregate/reserve, malformed tiny flood, native peer excess, accepted order fault, pressure hysteresis, full transfer bounds, disabled compression, work quotas, unknown stats, diagnostic eviction/redaction, late custody and Solo independence. Measure actual SDK ingress batching, callback/native allocation, parser/Zod worst-case CPU/heap, required control latency and W1–W3 real routes7.47/51; if budgets incompatible explicit supersession or reject transport, not weaken safety. No implementation, runtime tests, provider activation or Blind changes. Next7.47 Network Performance & Infrastructure Budgets.

## 4. Consolidated candidate budget matrix

| Resource | Limit | Scope |
| --- | ---: | --- |
| Provisional frame | 2048 B | Actual unit |
| Ordinary frame | 8192 B | Actual unit |
| Chunk frame / raw | 4096 / 3072 B | Actual unit |
| Ordinary remote byte rate / burst | 64 / 192 KiB | Per binding direction; rate per second |
| Bulk remote byte rate / burst | 32 / 4 KiB | Per binding direction; rate per second |
| Ordinary remote count rate / burst | 96 / 128 | Units/s / units |
| Bulk remote count rate / burst | 16 / 16 | Units/s / units |
| Provisional handshake rate / burst / total | 4 / 8 / 24 | Per transaction/route |
| New reservations | 4 / rolling60s | App-wide |
| Unrecognized/provisional callback observation | 32 / rolling1s | Group-wide candidate |
| Outbound total / reserve | 256KiB / 256; 32KiB / 32 | App aggregate |
| Ingress total / reserve | 128KiB / 128; 16KiB / 16 | App aggregate |
| Drain work | 32 units / 64KiB | Per pump per direction |
| Optional CPU target | 2ms each | Ingress/outbound drain; not hard bound |
| Actual unresolved SDK send | 1 | Per endpoint |
| Source and reassembly | 4MiB each | Independent aggregate leases |
| Transfer deadline | 120s | Clipped by parent |
| Diagnostic series / gauge samples | 128 / 120 | App / per approved gauge |
| Diagnostic event ring | 128 / 64KiB | App; 512B max record; 120s |
| Unresolved retired group | 1 | App |

Rates are application encoded bytes, not actual link bandwidth. Separate Game quotas, source/decoded/native memory, safety timers and provider policies apply. All numeric candidates require qualification.

## 5. Admission and custody

```mermaid
flowchart TD
 A[Actual callback and current origin] --> B[Actual byte span and aggregate count/rate]
 B --> C[Reserve owned ingress bytes and slot]
 C --> D[Bounded copy and ordered drain]
 D --> E[Header lexical schema and context checks]
 E --> F[Feature budget and owned immutable intent]
 F --> G[Actual Game semantic admission if eligible]
 B -->|Overlimit| H[Drop unknown source or fence current ordered route]
 E -->|Invalid| H
```

Cheap header classification may be required before reservation; no deep parse in callback. Mandatory classification is registry/context-derived, not trusted sender priority. A current reliable frame rejected after delivery may create unknown sequence continuity: no skip and continue.

## 6. Rate and capacity arithmetic (synthetic)

Token bucket candidate T=min(cap,Tprev+rate*elapsedSeconds); accept only if both byte and count buckets and actual owner caps permit, charge exact accepted encoded bytes. Ingress attempts charged under appropriate technical limits before expensive work; failed gate does not create new allocation or refund accepted custody.

- Ordinary byte bucket: 192KiB initial cap +64KiB refill in one second =256KiB maximum ideal accounting. Bulk: 4KiB+32KiB=36KiB. Long-run combined96KiB/s, not physical rate. Count cap independently constrains tiny frames.
- 4MiB content needs ceil(4194304/3072)=1366 chunks. Worst encoded charge=4194304+1366*526=4912820B. At32768B/s this takes149.927s before other work, incompatible with120s transfer deadline. Retain 4MiB memory ceiling but preflight reject infeasible remote transfer; 7.47 may explicitly revise rate/representation/deadline. Not all documents up to memory ceiling can be transferred.
- 2MiB content:683 chunks, worst charge2456410B, 74.964s at32768B/s. Candidate 10s margin inside120s; actual path and parent still required. Count rate16/s implies >=42.688s sustained chunk service excluding initial burst, so byte budget dominates this example.
- 32 max-size8KiB frames would be256KiB, so64KiB pump cap permits at most8 such frames; both caps independently apply.
- 128 records *512B=65536B diagnostic logical ring ceiling; native object overhead separate.

## 7. Pressure state

```mermaid
flowchart TD
 A[Normal] -->|High water or rejected capacity or mandatory age| B[Pressure]
 B --> C[Pause optional bulk]
 C --> D[Only approved unaccepted coalescing]
 D --> E[Reduce future optional publication]
 E -->|Low water and no mandatory stall for500ms| A
 E -->|Mandatory deadline or safety failure| F[Interrupt or fault]
```

No P0/P1 exemption from total count/byte cap. No alteration of actual Game tick/rules/scope. Native HOL cannot be preempted by scheduler.

## 8. Candidate diagnostics contract (not final API)

```ts
type tMetricEvidence =
  | { readonly kind: "observed"; readonly value: number }
  | { readonly kind: "unknown" | "unavailable" | "stale" };
interface iSafeDiagnosticEvent {
  readonly ordinal: number;
  readonly category: tFixedDiagnosticCategory;
  readonly stage: tFixedOwnerStage;
  readonly count: number;
  readonly ageBucket: tFixedAgeBucket;
}
```

Local owner bounded typed categories only. No arbitrary strings, wire report, hidden IDs, secret, raw payload or raw error. Saturated counts explicitly flagged in owner metrics. Retention of actual mandatory semantic evidence independent.

## 9. Static verification matrix

| Fixture | Expected |
| --- | --- |
| Frame actual length over cap | Deny before owned copy |
| Tiny flood under byte rate | Count gate |
| Unknown source flood | No per-peer allocation or reply |
| Provisional retry over transaction cap | Reject/fence |
| Rebind repeated reservation | App quota retained |
| Current ordered overflow | Fence continuity |
| P2–P4 reaches224KiB | Reserve remains for P0/P1 |
| Total256KiB exhausted | No further accepted unit |
| Ingress112KiB ordinary | Reserve only eligible mandatory |
| Full-size units within64KiB pump | At most8 |
| Invalid JSON depth/duplicate key | Preflight deny |
| Oversized compound semantic action | Independent Game gate |
| Release reserve unavailable | Interrupt before unsafe step |
| Unknown transfer ID / sparse chunk | No allocation |
| 4MiB transfer at32KiB/s | Preflight infeasible |
| Compressed payload | Unsupported format |
| Pressure high/low and500ms stability | Hysteresis |
| Mandatory stall | Explicit fault/interruption |
| Local send timeout | Actual custody retained |
| Unknown native metric | Not zero |
| Diagnostic ring overflow | Evict optional oldest only |
| Secret/raw payload error | No diagnostic disclosure |
| Late cleanup | Original owner only |
| Solo | No network initialization |

## 10. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-RESR01 | Unbounded native allocation before RP ingress | Critical | Actual SDK/browser peak qualification | 7.47 |
| NET-RESR02 | Unknown peer flood creates unbounded records | Critical | Fixed aggregate counters, no peer map | 7.51 |
| NET-RESR03 | Declared length controls allocation | Critical | Actual span and reservation | 7.51 |
| NET-RESR04 | Tiny frames evade byte-rate gate | Critical | Independent count budget | 7.51 |
| NET-RESR05 | Bulk disguised to borrow ordinary allowance | Critical | Registry-derived class and exact purpose | 7.49 |
| NET-RESR06 | Current ordered overlimit frame silently dropped | Critical | Fence continuity | 7.51 |
| NET-RESR07 | Duplicate/invalid input avoids charging | Critical | Ingress attempted work accounting | 7.51 |
| NET-RESR08 | Rebind resets abuse reservation quotas | Critical | App-wide rolling budget | 7.51 |
| NET-RESR09 | Duplicate same-user ban removes valid participant | Critical | Bound logical rejection, close if needed | 7.47 |
| NET-RESR10 | Queue cap exceeded via Local path | Critical | Shared aggregate ledger | 7.51 |
| NET-RESR11 | Critical reserve treated as extra capacity | Critical | Reserve inside total | 7.51 |
| NET-RESR12 | Header claims critical priority | Critical | Trusted registry and actual context | 7.51 |
| NET-RESR13 | Timeout releases unresolved actual send | Critical | Charge until settlement | 7.51 |
| NET-RESR14 | Rejected work omitted from pump budget | Critical | Count attempts and bytes | 7.51 |
| NET-RESR15 | Synchronous parser exceeds CPU feasibility | Critical | Bound preflight and qualify measured worst case | 7.47 |
| NET-RESR16 | Malformed JSON causes unbounded recursion | Critical | Iterative lexical cap and closed schema | 7.51 |
| NET-RESR17 | Semantic compound work inferred from frame size | Critical | Independent Game cost/closure | 7.51 |
| NET-RESR18 | Safety release dropped under quota | Critical | Mandatory escalation before unsafe tick | 7.51 |
| NET-RESR19 | Peer manifest creates unbounded reassembly | Critical | Exact purpose and aggregate reservation | 7.51 |
| NET-RESR20 | Sparse/overlapping chunks increase allocation | Critical | Exact next index and span | 7.51 |
| NET-RESR21 | Transfer verify treated as Game apply | Critical | Separate evidence and consumer lease | 7.51 |
| NET-RESR22 | Compression bomb via unsupported codec | Critical | Reject compressed formats before decode | 7.51 |
| NET-RESR23 | Old and new state candidates overlap unbounded | Critical | Actual custody and candidate gate | 7.47 |
| NET-RESR24 | Backpressure discards accepted sequence | Critical | Only approved unaccepted coalescing | 7.51 |
| NET-RESR25 | Mandatory transfer silently canceled as optional | Critical | Parent deadline and explicit fault | 7.51 |
| NET-RESR26 | Rate limit changes Game tick or rules | Critical | External publication only | 7.51 |
| NET-RESR27 | Negative reply amplification | Critical | Bounded exact eligible response | 7.51 |
| NET-RESR28 | Fatal protocol abuse bypassed by recovery | Critical | Classify and fence | 7.51 |
| NET-RESR29 | Diagnostic fields expose secret or hidden fact | Critical | Closed redacted schema | 7.51 |
| NET-RESR30 | Diagnostic ring evicts required command receipt | Critical | Independent ledgers | 7.51 |
| NET-RESR31 | Late callback releases or mutates wrong owner | Critical | Generation and actual custody | 7.51 |
| NET-RESR32 | Quarantine bypass accumulates groups | Critical | One unresolved group cap | 7.51 |
| NET-RESR33 | Sender-compliant burst trips ingress limit | High | Measure batching and revise explicitly | 7.47 |
| NET-RESR34 | Pressure oscillates and harms usability | High | Hysteresis and measured W2/W3 | 7.47 |
| NET-RESR35 | Soft CPU target mistaken for hard preemption | High | Individual synchronous cost measurement | 7.47 |
| NET-RESR36 | Logical bytes advertised as process heap cap | High | Physical copy/native peak separately | 7.47 |
| NET-RESR37 | Histogram reports false exact percentile | High | Bucket estimate and sample count | 7.47 |
| NET-RESR38 | Unknown native stats displayed as zero | High | Explicit evidence quality | 7.50 |
| NET-RESR39 | Probe nonresponse labeled packet loss | High | Metric source semantics | 7.50 |
| NET-RESR40 | Diagnostic sampling itself causes overload | High | Fixed series/ring and 1Hz gauge cap | 7.47 |

All risks open. Actual arrival batching, SDK/native allocation, parser/validator and synchronous work costs, critical latency and transfer feasibility require qualification. No source, dependency, production profile, provider activation or Blind changes. Next: 7.47 — Network Performance & Infrastructure Budgets.
