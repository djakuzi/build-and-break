# Rivet Paradox — Network Testing Architecture

## 7.51 — Network Testing Architecture

**Date:** 2026-12-07  
**Status:** testing architecture and risk-family trace; no tests implemented or run; remote qualification blocked.  
**Pinned baseline:** djakuzi/build-and-break main 98af653d8a106b3d18810c2a4a28403234d33e13.  
**Plan:** [Networking plan](00-networking-plan.md), [Testing stack](../05-tech-stack/20-testing-and-diagnostics.md), [Performance](../05-tech-stack/21-performance-and-deployment.md), [Stage6 testing](../06-architecture/39-testing-diagnostics-and-verification.md), [Network budgets](47-network-performance-and-infrastructure-budgets.md), [Registry](49-complete-protocol-and-public-contracts.md), [Merged tree](50-complete-networking-project-structure.md).

## 1. Evidence and scope

Read all50 previous risk registers at pinned head in bounded batches, and reopened listed testing/architecture contracts. First all-file tool batch exceeded tool call limit; retried bounded batches successfully. Count only severity-bearing risk rows (not decision rows whose prefix also ends in R, e.g. NET-PR and NET-TR). Source ranges below are contiguous; row identity is source document plus local ID. No practical tests, dependencies, SDK/provider activation or implementation. Existing candidate tool versions retained, not new external claims.

## 2. Decision register

| ID | Topic |
| --- | --- |
| NET-TEST01 | Risk-first evidence |
| NET-TEST02 | Evidence tiers |
| NET-TEST03 | Architecture oracle |
| NET-TEST04 | Unit and runtime schema |
| NET-TEST05 | Property and fuzz |
| NET-TEST06 | Deterministic fault adapter |
| NET-TEST07 | Time and sequence |
| NET-TEST08 | Session and startup |
| NET-TEST09 | Commands and safety |
| NET-TEST10 | Scoped sync and events |
| NET-TEST11 | Recovery and interruption |
| NET-TEST12 | Resources and transfer |
| NET-TEST13 | Browser testing |
| NET-TEST14 | Real transport qualification |
| NET-TEST15 | Performance |
| NET-TEST16 | Latency and fairness |
| NET-TEST17 | Traceability |
| NET-TEST18 | Test file ownership |
| NET-TEST19 | Evidence and release |

## 3. Decisions

### 7.51.1. Risk-first evidence (NET-TEST01)

**Принято:** Use unit/property/integration/fault/browser/real qualification as complementary gates, not a coverage percentage target. Design checks are not tests of implementation. Existing stack5.20/6.39 pinned candidates Vitest5.1.0, fast-check4.10.2, Vue Test Utils2.6.0, jsdom31.0.1, Playwright1.65.2, coverage-v8 5.1.0, axe adapter4.14.1; verify installed artifacts stage9. No new required dependency or provider activation.

### 7.51.2. Evidence tiers (NET-TEST02)

**Принято:** Separate static design, real source AST/typecheck, deterministic fake, real Game with Local, controlled browser and physical remote transport. A pass at one level never substitutes for another. Exact known fact vs unknown distinct; stage51 creates test plan, not code or practical results.

### 7.51.3. Architecture oracle (NET-TEST03)

**Принято:** Use existing tests/architecture AST resolver and augment networkBoundaries, check all source incl unreachable SFC and type/reexport/dynamic/import declarations, public entry and SDK-only adapter; no Core→Config/Match, Game/Engine network or browser, Match→Engine, Presentation→Match. Real headless init/step/dispose and Solo transport-throw fixture. Root/grouped DAG and actual per-file graph separate.

### 7.51.4. Unit and runtime schema (NET-TEST04)

**Принято:** One closed 72-entry registry and explicit enabled manifest. For each ID generate positive only once owner schema exists, negative direction/context/phase/key/discriminant and max/one-over; denied reservation never accepted. Frame12B, B/Q unseq and L/T/R/X seq, 903 exact metadata+raw. Strict UTF8/lexical before JSON and Zod, malformed input cannot mutate Game. No generic schema or native checkpoint parser fed arbitrary bytes.

### 7.51.5. Property and fuzz (NET-TEST05)

**Принято:** fast-check bounded valid generators plus targeted invalid mutation, independent oracle for byte/seq/ledger/transfer/model state, not call production function as expected result. Candidate100 runs/property fast and1000 extended, explicit max cases/size/depth/steps, bounded duration controlled by test runner and input generation (not hard CPU preemption). Preserve seed/path/minimal case, versions, fixture and event trace; never store secrets or real user payloads. Replay regression deterministic. No external endpoint fuzz; isolated local owned harness only.

### 7.51.6. Deterministic fault adapter (NET-TEST06)

**Принято:** Test-only injected neutral transport implements owned byte/ticket semantics with manual monotonic clocks and explicit scheduled events. Separate delay/jitter/reorder/drop before offer, accepted notHandedOff/indeterminate, localComplete then route loss, duplicate delivery, native-looking delayed callbacks; record exact boundary. On current ordered logical lane gap/reorder is injected protocol fault, not claim real RTC loss reorders application frames. Bounded event queue, fixed seed, max events, disposal assertions. No fake transport in release profile or production public debug hook.

### 7.51.7. Time and sequence (NET-TEST07)

**Принято:** Independent Authority/Player clock origin; fake time only outside Game, explicit dt step, exact completed P11 truth. Test n±1 and equality at every deadline, seq/generation/epoch and semantic high-water, 60Hz max4 steps and >100ms shared stop. Injected time cannot prove browser scheduling/visibility. No direct cross-device clock subtraction; measure same-clock request→correlated observation where supported; one-way mandatory observation requires calibrated instrumentation with stated error, else unknown.

### 7.51.8. Session and startup (NET-TEST08)

**Принято:** Use actual Match/Local and real small Game fixture; explicit candidate/consent/compatibility, single admission commit, exact retry, both observations and both locally accepted activation offers before first tick. Test both player routes, all partial failures and postcommit closure. Separate transport accept vs observed apply vs consumer readiness. No unapproved remote profile even in normal browser test.

### 7.51.9. Commands and safety (NET-TEST09)

**Принято:** Real Game public semantic admission/step/commit oracle, exactly one effect/debit and preserved FIFO/semantic ledger across rebind. Complete held lease/revision, 250ms expiry independent of heartbeat; no unsafe tick, queued release not proof. Safe neutralization unresolved; until actual owner proof, expected fail-closed early end, not successful recovery. No artificial Game step or arbitrary ECS mutation for test setup.

### 7.51.10. Scoped sync and events (NET-TEST10)

**Принято:** Two independent Limited instances, compare authorized projection DTO or semantic facts at exact boundary, never full-world equality for unequal scopes. Test scoped Full, exact retained ACK Delta equivalence, state age, context revocation, split/merge, topology and entity incarnation, event dependency and dedup. Exact discrete facts; physical tolerances established per owner/unit before measurement. Full-only first; Delta conditional; no unqualified prediction or lag rewind.

### 7.51.11. Recovery and interruption (NET-TEST11)

**Принято:** Cover old route5s child,180s incident,2 replacement attempts/1 commit, exact proof rotation and new generation, both prepared and activationObserved, actual safety before fresh grant. Preserve Full, committed outcomes and accepted FIFO, no replay or host migration. Resync intact only120s and response5s, retry same ref after2s at most one, rolling cap2/60s. Inject every transaction loss boundary and stale callback; expiry equality terminal.

### 7.51.12. Resources and transfer (NET-TEST12)

**Принято:** Check actual span and byte/count reserve at bound±1, sender32KiB/32 burst, ingress128KiB/128 incl16 reserve, out256KiB/256 incl32 reserve, per-pump32 units/64KiB; actual unresolved ticket max1, quarantine1. Remote2.5MiB and clipped preflight, Local4MiB, Blueprint2MiB conditional, no compression. Actual native memory and batching/HOL require real transport, not inferred from fake logical ledger.

### 7.51.13. Browser testing (NET-TEST13)

**Принято:** Playwright production dist with actual base path, isolated contexts, normal public UI, no permanent privileged window API, role/name selectors and bounded waits. Deterministic browser fixture adapter only explicit test build excluded from release; test actual published build separately with approved provider. Chromium/Firefox/WebKit separate, actual retail browser/device qualification separate. jsdom no WebRTC/visibility proof. BFCache/pagehide actual observations, explicit unsupported outcome rather than fake pass.

### 7.51.14. Real transport qualification (NET-TEST14)

**Принято:** Pinned published Trystero artifact and real device route matrix with approved provider endpoints only. Observe actual complete units/order, supported origin identity, native custody/close and max, pressure and batching, actual selected candidate type if available; no raw IP/SDP logs. No public relay probing, billing, account or terms acceptance here. No approval currently, real remote qualification blocked; alternative requires explicit review not automatic fallback.

### 7.51.15. Performance (NET-TEST15)

**Принято:** Carry7.47 W1 100/25/12 Low, W2 300/75/40 Target/High, W3 600/150/80 exploratory plus W0. Three runs each required profile, 10s warmup+60s steady, fixed burst,30min soak,100 lifecycle cycles (7.47 supersedes5.21 ten cycles for network). Actual encoded bytes, CPU attribution, observed native memory, owned counts, frame/tick/state/latency and failures; no sum percentiles or process cap from logical bytes. Thresholds §8, all candidate gates not measurements.

### 7.51.16. Latency and fairness (NET-TEST16)

**Принято:** Controlled RTT30/80/150/250ms, jitter0/20/50ms, loss0/1/3/5% at named injection boundary; fairness profiles40/80/160/250 separate, no exhaustive Cartesian claim. Baseline W2 RTT80 jitter20 loss0; paired role swap hardware, >=100 scripted attempts per role/profile, actual confirmed effects and success/unknown denominators, human trials separate. No simulated one-way truth or artificial Host delay. Real setup >=20 attempts per viable declared route profile, exact sample count and uncertainty.

### 7.51.17. Traceability (NET-TEST17)

**Принято:** 50 source risk ranges plus 72 registry and concrete scenario IDs. Risk key document path+local ID; found NET-RESR01..28 collision7.36/46, 7.52 must resolve canonical mapping preserving history; do not collapse duplicate bare IDs. Family routing is complete inventory, not individual scenario assertion closure; require each risk→specific scenario/assertion/oracle/evidence/status before corresponding implementation/release gate. No fabricated coverage percent.

### 7.51.18. Test file ownership (NET-TEST18)

**Принято:** Add only candidate test/qualification paths in §10 to 7.50 tree; no production changes. Owner unit tests may import own internals, cross-owner tests public ports; fault adapters/fixture generators test-only, no production imports. Retain root existing Vitest/Playwright config and architecture helpers; no extra workspace/runner. Stage9 foundations, stage11 implementation,13 acceptance,14 CI,15 release.

### 7.51.19. Evidence and release (NET-TEST19)

**Принято:** Versioned evidence record with scenario, source risk key, commit/build/profile, environment, seed, expected oracle, actual observation, counts, status and artifact references. PASS only actual required evidence; FAIL/BLOCKED/NOT_RUN/NOT_APPLICABLE with justification, no treating skipped as pass. Hard correctness/security/safety/ownership gate independent of performance; affected multiplayer release blocked on missing evidence, no Solo downgrade presented as shared completion. 7.52 final audit next.

## 4. Verification levels and oracles

| Code | Layer | Evidence and limitation |
| --- | --- | --- |
| A | Architecture | Actual TS/SFC AST, resolver, declarations, SCC and headless closure; not just design graph |
| U | Unit | Deterministic bounded pure/owner functions and exact boundary assertions |
| P | Property/fuzz | Seeded bounded generators, independent model and minimized regression |
| I | Integration | Real Game and Match, Local encoded transport, actual P11 and owned scoped facts |
| F | Fault injection | Controlled scheduler and transport boundary, exact failure and custody trace |
| E | Browser E2E | Normal UI on browser, separate actual production artifact checks; fake provider not remote proof |
| N | Real network | Pinned SDK and physical device route profile, approved services only |
| B | Benchmark | Actual CPU/memory/frame/encoded bytes/latency, specified workload and denominator |

Use exact equality for discrete identities, counts, resources, canonical validated DTOs and terminal evidence; domain-specific predeclared physical tolerance for numeric facts, no universal epsilon. Same-clock elapsed only unless calibrated instrumentation explicitly records error. Never compare unequal recipient projections as full-world equality.

## 5. Scenario matrix (candidate executable test specifications)

| ID | Layer | Scenario | Required oracle |
| --- | --- | --- | --- |
| A01 | A | All production paths incl unreachable, TS/SFC/type/reexport/dynamic/alias, actual public declarations | Forbidden Game→Core/DOM, Match→Engine, Core→Config, registry→handler, Presentation→Match and SDK outside adapter fail; SCC empty, headless runtime and type closure separate |
| A02 | A/I | Solo with transport factory throwing and two independent Game instances | No remote/local factory or protocol instantiation; independent Game mutable state; headless actual Engine/Game init/step/dispose |
| U01 | U/P | Header lengths 0..12 and max, unknown type/version/reserved, BE, concatenated/trailing bytes; strict UTF8/BOM/duplicate escaped keys/depth/number | Reject before handler/owned allocation where possible; no arbitrary parse/decompression |
| U02 | U/P | 72 entries x direction/context/phase, exact required/extra fields, wrong union branch | Only enabled concrete schema and actual origin/owner predicate accepted; missing leaf disables dependent variant |
| U03 | U/P/F | seq expected n, n-1,n+1,MAX_SAFE_INTEGER; stale generation, B/Q with seq, ordered without | Exact next once; lower no dispatch; gap/invalid exact-next fence; old generation does not move current seq |
| U04 | U/P | Tokens and bytes/count cap exact/one over, sender ordinary burst32KiB/32, receiver old caps, aggregate local+remote | No overflow; mandatory reserve inside total; rate vs capacity independent, invalid attempts charged, no accepted silent drop |
| U05 | U/F | Send accepted then localComplete/notHandedOff/indeterminate, deferred delivery, duplicate settlement, caller timeout | One actual settlement/lease, no remote result inferred, actual pending charged until release |
| I01 | I/F | Admission prepare/accept/commit/observed, lost receipt and exact retry, wrong proof/current origin, creator rejection | One seat/commit; no L until actual observed; no pending proof use or secret in status |
| I02 | I/F | Lobby revision invalidates both readiness, desired ReadyIntent replay and stale consent, simultaneous edits | No toggle/replay; current consent only; creator authority, same exact result |
| I03 | I/F | Startup each observation/offer missing in turn, local/remote initial state applied but consumer not ready | No first step before both303, both305 and both accepted306; partial postcommit failure closes, no rollback |
| I04 | I/F | One discrete command repeated before/after P11 and loss of result; 603/604 query | One effect/cost debit; actual FIFO persists; unknown/retired not reexecute; P11 truth independent of send |
| I05 | I/P | FIFO heads, simultaneous creators/guest, invalid semantic commands, work/attempt caps, freshness | Current observed participant, deterministic eligible round robin, Game validates, no client tick or waiting |
| I06 | I/F | Held lease at249/250/251ms, heartbeat only, queued vs committed neutral, unknown pending FIFO | No unsafe tick at expiry; no hidden neutralization tick; if proof impossible end; no false committed-level receipt |
| I07 | I/F | Actual Full tick0/P11 captured separately per recipient; split/merge/damage/energy/events | Exact discrete facts/authorized scope, no hidden entity/edge/count; no full checkpoint; actual state/event evidence separate |
| I08 | I/P | Exact Delta base applied+retained vs expired/foreign/wrong epoch/digest; reconstruct and apply | Equivalent complete scoped DTO, no guessed anchor; 704 only actual apply/pin; no patch canonical state |
| I09 | I/F | Scope revoke and entity reincarnation; visual buffer/context/pins and pending intent | Old scopes unreachable, remove obsolete data, no duplicate semantic events, no old context command |
| I10 | I/F | 705 intact route, missing base, response after5s, retry after2s, 120s parent, rolling quota | Only one current bounded incident, no second apply, no route gap repair; stale response no effect |
| F01 | F/U | Fake external elapsed 0,dt,4dt,100ms and just over; actual P11 then projection fault | 60Hz fixed, completed tick counted once, no >4 steps/pump, shared >100ms interrupt, no catchup or rollback |
| F02 | F | 3s suspect/5s interruption; signaling loss with open route; old endpoint late positive evidence | No reset deadline on checking; actual proof required; terminal endpoint not resurrected; separate Session parent |
| F03 | F/I | Replacement attempt1/2/3, wrong proof, pending proof, commit receipt lost, stale old callback, 180s expiry | One atomic generation/proof commit; exact retry only; old seq/lease not active, semantic high-water preserved |
| F04 | F/I | Recovery both1008 prepared,1009 arm, one/both activationObserved, unsafe pending FIFO | No runner before both observations and current safety; postgate fresh grant only; same Full remains; end if unsafe |
| F05 | F | Authority actual stop at P11, midstep technical fault, Guest loses Host, domain result before disconnect | No invented winner, no migration, no rollback, preserve actual scoped outcome, unknown when unproved |
| F06 | F/U | Transfer manifest unknown purpose/oversize/parent deadline, accepted chunk duplicate/conflict/sparse/overlap, cancel while verify | Reserve before alloc, exact spans and one aggregate source/receiver; 904 bytes verified not apply; actual custody retained |
| F07 | F/B | Normal→pressure→low water500ms, bulk HOL, mandatory age250ms, native action stalls | Only approved unaccepted coalescing, no P0 bypass cap; explicit fault, no hidden queue expansion |
| F08 | F/U | Probe echo mismatches, t2/t3 invalid, epoch/mapping reset; 2s expiry; interrupted active-only probes | Advisory mapping only, one pending, no clock effect, old observations rejected |
| F09 | F/E | Dispose while async acquire/send/verify/close unresolved, late callbacks after generation change | No current mutation; original custody settled once; 2s logical wait not actual release; one quarantine blocks reacquire |
| E01 | E | Production dist base path, open invite link invalid/scrub failure, explicit join, Lobby ready/start | No secret in router/history.state/store/DOM/log; no autojoin; safe error UI; no debug mutation hook |
| E02 | E | Two isolated contexts, normal build/use/break and mode result, role swap; controlled adapter profile | Actual normal UI action and scoped public observation; one authority outcome; not physical-network proof |
| E03 | E/N | Actual focus/visibility/pagehide persisted/BFCache, reload and permissions; Guest vs Host hidden | Guest local fence; Host shared stop; pagehide terminal, shell-only return; no automatic stale press |
| E04 | E | Actual UI state age500/1000ms, error/unknown statuses, accessibility, leave/cancel | Stale input blocked at1000ms, no false loss or success, correct public read/intent separation |
| N01 | N | Pinned Trystero published artifact and actual browser APIs, peer origin, ordered complete units, actual max and queue | Public adapter only, native ownership/cleanup and ordering evidenced, no raw PC mutation; fail if cannot bound |
| N02 | N | Approved profile only: physical LAN, separate ISPs, CGNAT, IPv4/IPv6, restrictive network, approved relay outage | Report attempted/connected/failed/unknown and selected route evidence if available; no unauthorized probe/TURN fallback |
| N03 | N | Real reliable transport under induced delay/loss and native batching/HOL; local vs remote contract comparison | Logical order and mandatory observation latency measured; no claim fake loss equals RTC; current safety preserved |
| B01 | B | W0/W1/W2 sparse/dense/topology/scope and W3 stress | Exact encoded sizes, 8192B limit, 64KiB/s ordinary and independent32KiB/s bulk; 10/8/5Hz, no unauthorized scope truncation |
| B02 | B | CPU and memory W1 Low/W2 Target, parser worst-case, 100 lifecycle cycles, 30min soak | Whole budgets and attributable network measured, actual native unknown explicit, no unbounded growth; all owned counts released or quarantined |
| B03 | B | W2 controlled RTT80 jitter20 loss0, paired role swap, >=100 scripted attempts per role/profile | p95 confirmed<=300ms, role gap<=150ms, success gap<=10pp review triggers; all denominators and unknowns, no timing bias workaround |
| B04 | B | Full transfer1/2/2.5/3/4MiB under clipped parent, largest eligible and actual control interleave | Remote cap2.5MiB + preflight, reject3/4; actual applied704 p95<=100s candidate, no verified-bytes assumption |
| B05 | B/N | Controlled viable setup >=20 attempts per profile, real-device qualification and known limits | p95<=15s and >=95% candidate within deadline separately; failures and missing evidence not dropped |
| S01 | U/P/E | Secret/proof/hidden fact in parser error, diagnostics, scoped read/event, stale callback, wrong participant | No exposure in public UI/log/store/network output; safe reason subsets; no raw peer metadata |
| S02 | A/U | No approved provider, missing leaf, wrong profile digest, incompatible build, absent safe neutral proof | Fail closed; Solo independent; no production release certification from test doubles |

All scenarios NOT_RUN. Several include multiple parameterized cases; neither row count nor risk count equals number of implemented tests.

## 6. Test-only deterministic fault model

```ts
type tInjectedBoundary =
  | "beforeOffer"
  | "afterAcceptedBeforeHandoff"
  | "afterLocalCompleteBeforePeerObservation"
  | "logicalDelivery"
  | "afterPeerObservationBeforeResult"
  | "ownerCleanup";
interface iFaultCase {
  readonly boundary: tInjectedBoundary;
  readonly occurrence: number;
  readonly action: tTestOnlyFaultAction;
}
```

Conceptual types only; exact test-only union defined at implementation. Candidate actions delay, deny, duplicate, corrupt one owned synthetic byte span, reorder logical unit (explicit contract violation), notHandedOff, indeterminate, interrupt, late settlement; never assume one action can occur at every boundary. Adapter implements legal neutral transport contract in conformance mode, explicit fault mode may violate selected guarantee to exercise fail closed. Separate physical packet impairment applied at controlled transport/network boundary; no claim synthetic application drop equals SCTP packet loss. Manual clock step/order by deterministic insertion ordinal, bounded candidate1024 queued events,10000 steps/scenario and finite authored limits, reject excessive generated scenario before execution. Actual release invariant even after test assertion fails, per-test cleanup in finally; unresolved test work reported not silently discarded. Test-only fixture types do not enter production API. No network traffic to unapproved third party.

```mermaid
flowchart TD
 G[Authored fixture or bounded seed] --> T[Test owner and manual clock]
 T --> L[Local pair or explicit fault adapter]
 L --> M[Actual Match protocol]
 M --> W[Actual Game public API]
 W --> O[Independent scoped P11 and resource oracle]
 M --> O
 L --> O
 O --> E[Redacted trace and pass/fail/blocked]
```

## 7. Registry and risk trace

Every one of72 registry IDs in7.49 requires U02 (schema/direction/context/phase, enabled manifest) and family integration evidence; missing semantic leaf means positive case BLOCKED and explicit negative disabled case required. 7.49 leaf closure remains unresolved, including exact command, held, result, participant state, Delta, events, config and reason subsets. Do not enable a fake permissive schema.

Risk inventory keyed by source document + ID. Read ranges 7.1–7.50; 1458 rows, 1226 Critical, 232 other severity. 1430 distinct bare risk IDs, 28 duplicated IDs (NET-RESR01–28 each in7.36 and7.46). This collision also potentially affects decision IDs; final7.52 must audit both namespaces. No renaming historical documents in this step. The trace routes every qualified risk to a test family with primary oracle; it does NOT establish individual risk-to-assertion completeness. Each row must be decomposed into individual risk key→scenario ID→specific assertion/precondition→evidence→status before gate closure, with additional cases if the family oracle does not cover it. Full mapping and risk acceptance remain later work, never a fabricated coverage percentage.

| Source | Local risk range | Rows | Critical | Verification families | Primary oracle |
| --- | --- | ---: | ---: | --- | --- |
| [7.1](01-networking-requirements.md) | NET-REQR01–26 | 26 | 22 | I/E/N | Shared Sandbox and Arena across physical devices; Solo independent; both required modes and actual scoped terminal result |
| [7.2](02-networking-architecture-principles.md) | NET-PRR01–24 | 24 | 20 | A/I | No network import or clock in Game; actual semantic API, independent state |
| [7.3](03-network-authority.md) | NET-AUTHR01–25 | 25 | 19 | I/F | One Full authority; rejected guest mutation; one effect and actual result |
| [7.4](04-trust-model-and-network-topology.md) | NET-TRUSTR01–27 | 27 | 21 | I/N | Observed identity and malicious Host boundary; no trusted ranking or hidden disclosure |
| [7.5](05-network-execution-architecture.md) | NET-EXECR01–28 | 28 | 24 | U/I/F | Local/remote same encoded path; Solo direct; deferred nonreentrant pump |
| [7.6](06-transport-abstraction.md) | NET-TRR01–28 | 28 | 24 | U/I/N | Pair and remote endpoint custody, exact offer/settlement, exclusive drain and close |
| [7.7](07-webrtc-architecture.md) | NET-RTCR01–30 | 30 | 23 | N/F | Native ordered channel and logical frame distinction, ICE/DTLS and actual route |
| [7.8](08-trystero-integration.md) | NET-TRYR01–29 | 29 | 24 | N/A | Pinned SDK public artifact, action/callback identity, ordering, native allocation and cleanup |
| [7.9](09-signaling-and-peer-discovery.md) | NET-SIGR01–27 | 27 | 23 | N/U | Approved common relay profile; no defaults; discovery failure without false route loss |
| [7.10](10-ice-stun-and-turn.md) | NET-ICER01–27 | 27 | 20 | N | Actual direct selected pair and restrictive route failure; no TURN default |
| [7.11](11-connection-lifecycle.md) | NET-LIFER01–28 | 28 | 24 | U/F/N | Group/endpoint independence, terminal generation, quarantine and same-context recovery |
| [7.12](12-transport-delivery-and-backpressure.md) | NET-DELR01–29 | 29 | 25 | U/F/N | Inline exact unit and actual completion evidence, ordered HOL and bounded queue |
| [7.13](13-network-identity.md) | NET-IDR01–28 | 28 | 23 | U/F | Actual origin-seat mapping; stale/spoofed endpoint and proof rejection |
| [7.14](14-room-and-invitation-architecture.md) | NET-INVR01–27 | 27 | 22 | U/E | Bounded RP1 parse and scrub before router, no secret retention or autojoin |
| [7.15](15-admission-and-handshake.md) | NET-ADMR01–30 | 30 | 27 | I/F | Single admission commit/observation, exact replay, cancellation and pending proof |
| [7.16](16-compatibility-architecture.md) | NET-COMPR01–28 | 28 | 23 | U/I | Exact compatible manifest, canonical digest, no fallback or forged compatibility |
| [7.17](17-lobby-architecture.md) | NET-LOBR01–27 | 27 | 24 | I/F/E | Current consent revision, readiness desired-state ordinal and local-only creator mutations |
| [7.18](18-session-start-and-lifecycle.md) | NET-STARTR01–28 | 28 | 24 | I/F | Tick0 scope, both prepared/observed and both activation offers before first step |
| [7.19](19-protocol-architecture.md) | NET-PROTR01–29 | 29 | 26 | A/U | Closed registry, no generic RPC, strict per-entry handler predicate |
| [7.20](20-message-contracts-and-registry.md) | NET-MSGR01–29 | 29 | 26 | U/I | 72 IDs, exact direction/context and phase; 605 distinct receipt |
| [7.21](21-serialization-and-runtime-validation.md) | NET-SERR01–29 | 29 | 27 | U/P | Actual frame length, strict UTF8, lexical and schema limits, no permissive payload |
| [7.22](22-routing-sequencing-and-correlation.md) | NET-SEQR01–28 | 28 | 25 | U/P/F | Exact-next sequence, stale generation no effect, gap faults, correlation |
| [7.23](23-reliability-and-idempotency.md) | NET-RELR01–27 | 27 | 24 | U/P/F | At-most-once discrete effect, retained status, unknown not rejection |
| [7.24](24-protocol-queues-and-transfer-policies.md) | NET-QUER01–30 | 30 | 27 | U/P/F | Bounded reservation/priority, actual accepted custody, bulk exact purpose and spans |
| [7.25](25-network-time-architecture.md) | NET-TIMER01–27 | 27 | 23 | U/I/F | 60Hz independent runner, max4 steps, >100ms safety stop, no hidden catchup |
| [7.26](26-clock-synchronization.md) | NET-CLKR01–27 | 27 | 22 | U/F/N | One probe, epoch/mapping validity and local clocks; no RTT/2 authority |
| [7.27](27-command-routing-and-admission.md) | NET-CMDR01–29 | 29 | 26 | I/P | Actual seat/context permissions, bounded semantic admission and independent Game validation |
| [7.28](28-command-scheduling-and-ordering.md) | NET-SCHR01–28 | 28 | 23 | U/I/P | Round robin eligible FIFO, work quotas, exact tick and pending expiry |
| [7.29](29-command-results-and-input-recovery.md) | NET-INPR01–28 | 28 | 24 | I/F | Exact lease/revision and P11 result, 250ms safety, no hidden neutralization |
| [7.30](30-state-synchronization-architecture.md) | NET-SYNCR01–29 | 29 | 26 | I/P | Per-recipient projection, independent canonical truth and observed apply |
| [7.31](31-participant-state-and-full-snapshot.md) | NET-FULLR01–28 | 28 | 25 | I/P | Complete authorized state, scope loss, actual limited replacement; not checkpoint |
| [7.32](32-delta-snapshot-and-baselines.md) | NET-DELTAR01–27 | 27 | 24 | U/P/I | Exact retained ACK anchor, reconstruction equality, expiration and no chain |
| [7.33](33-entity-and-component-synchronization.md) | NET-ENTR01–28 | 28 | 25 | I/P | Stable identity, entity removal/recreation, exact authorized references |
| [7.34](34-structural-and-physics-synchronization.md) | NET-STRUCTR01–29 | 29 | 26 | I/P/B | Group split/merge, actual physical projection, no hidden geometry or precision downgrade |
| [7.35](35-gameplay-state-and-event-synchronization.md) | NET-GAMER01–29 | 29 | 26 | I/P | Scoped gameplay facts/events, resource and damage results, no duplicate occurrence |
| [7.36](36-state-validation-and-resynchronization.md) | NET-RESR01–28 | 28 | 25 | F/I | Intact-route state-only resync, bounded incident, no wire-gap repair |
| [7.37](37-latency-and-network-adaptation.md) | NET-LATR01–28 | 28 | 20 | B/F | Adaptive 10/8/5Hz only, stale age and pressure hysteresis; no tick change |
| [7.38](38-snapshot-interpolation-and-extrapolation.md) | NET-VISR01–28 | 28 | 22 | U/I/E | Confirmed visual interpolation and discontinuity, no canonical mutation |
| [7.39](39-client-prediction-and-reconciliation.md) | NET-PREDR01–28 | 28 | 22 | A/I | Optional prediction off; local feedback only; no extrapolated picking/authority |
| [7.40](40-lag-compensation-and-host-advantage.md) | NET-LAGR01–29 | 29 | 22 | I/B | Current-state P6, no rewind or artificial Host delay; paired fairness |
| [7.41](41-connection-failure-architecture.md) | NET-FAILR01–30 | 30 | 25 | F/I/N | 3/5s liveness, lease independent, actual stop and route/Session separation |
| [7.42](42-reconnection-and-session-recovery.md) | NET-RECOR01–32 | 32 | 28 | F/I | 180s parent, 2 attempts, 1 commit, proof rotation and both recovery phases |
| [7.43](43-match-interruption-and-host-failure.md) | NET-STOPR01–32 | 32 | 27 | F/I | Last coherent boundary, no replay or unsafe ticks; actual end outcome |
| [7.44](44-browser-lifecycle-and-network-cleanup.md) | NET-BROWR01–32 | 32 | 26 | E/F/N | Visibility/pagehide/BFCache, stale callbacks, 100 cycles actual release |
| [7.45](45-network-security-and-privacy.md) | NET-SECR01–36 | 36 | 30 | A/U/P/N | No secret in logs, identity/permission separate, scope leakage and replay |
| [7.46](46-network-resource-protection-and-diagnostics.md) | NET-RESR01–40 | 40 | 32 | U/P/B | Byte/count/work caps, native resource and diagnostic privacy, pressure |
| [7.47](47-network-performance-and-infrastructure-budgets.md) | NET-PERFR01–36 | 36 | 26 | B/N | W1/W2 qualification, W3 exploratory, revised burst/transfer cap, provider gate |
| [7.48](48-complete-network-integration.md) | NET-INTR01–36 | 36 | 31 | A/I/F | Complete owner integration, distinct startup/recovery, Solo independent |
| [7.49](49-complete-protocol-and-public-contracts.md) | NET-CONR01–36 | 36 | 30 | U/P/I | All72 outer schemas, exact enabled manifest, unresolved leaves default deny |
| [7.50](50-complete-networking-project-structure.md) | NET-TREER01–30 | 30 | 23 | A | Actual file-level import graph, public leaves, headless closure, no SDK leak |

Explicit selected risk-to-scenario assignments (not exhaustive): 7.1:NET-REQR11→I04/U05 (receipt != outcome), REQR12→I04 (one debit), REQR13→I06/E03 (actual input safety); 7.18:NET-STARTR15/16→I03 (both prepared, lost receipt one Run); 7.29:NET-INPR16/18→I06/F04 (actual neutral, FIFO unchanged); 7.36:NET-RESR01→U01/U03 (malformed exact-next not harmless stale), RESR28→I09/S01 (revoked scope); 7.42:NET-RECOR08/09→F03 (pending/old proof invalid); 7.43:NET-STOPR01/03/04→F05/F01 (no unsafe step/duplicate commit/unproved coherence); 7.46:NET-RESR01→N01/B02 (native allocation before ingress; distinct from7.36); 7.47:NET-PERFR06/14→N03/B02; 7.49:NET-CONR01/17→U02/S02; 7.50:NET-TREER05/07/09→A01. No individual risk marked passed.

## 8. Performance and network qualification

| Workload | Components | Dynamic bodies | Active joints | Gate |
| --- | ---: | ---: | ---: | --- |
| W0 | No user assembly | Measure | Measure | Baseline |
| W1 | 100 | 25 | 12 | Low |
| W2 | 300 | 75 | 40 | Target/High required candidate |
| W3 | 600 | 150 | 80 | Exploratory stress, not gameplay cap |

Actual authored fixtures later, record visible vs total, awake bodies, colliders, contacts, graph edges, topology, scope, solver, participants, hardware/OS/browser and build. Sparse/dense and topology/scope change. 3 runs per required scenario,10s warmup +60s steady, fixed burst,30min soak,100 network lifecycle cycles. Report every run, raw sample count, p50/p95/p99/max, unknown/timeouts and >50ms stalls; no averaging percentile values. Candidate thresholds from7.47/5.21:

| Metric | Target W2 | Low W1 |
| --- | --- | --- |
| Average FPS / frame interval p95/p99 | >=58; <=20/34ms | >=29; <=37/67ms |
| Game tick p95/p99 | <=5/10ms | <=8/14ms |
| Attributable network CPU p95/frame | <=1.5ms | <=3ms |
| CPU-side live whole app | <=512MiB | <=256MiB |
| Network attributable live/refresh peak | <=32/64MiB | Measure |
| Normal logical progression | >=99% foreground time | Same |
| Local immediate feedback p95 | <=50ms | <=100ms |
| Mandatory actual remote observed p95/p99 | <=150/250ms | Measure |
| Confirmed effect p95 / role gap / success gap | <=300ms /150ms /10pp review | Measure |
| Setup viable path p95 / success | <=15s / >=95% candidate within deadline | Same |
| Required remote Full actual apply p95 | <=100s candidate | Measure |
| Ordinary encoded budget | <=64KiB/s per direction; sender burst32KiB | Same |
| Snapshot size/cadence | <=8192B; 10/8/5Hz | Same |
| Bulk | 32KiB/s; remote2.5MiB and clipped preflight | Same |

CPU targets inside whole frame not additive; actual native memory/copy evidence distinct from logical ledger. State local age500ms degrade/1000ms fence and input lease250ms hard safety gates independent from SLO. Controlled W2 baseline RTT80ms jitter20ms loss0; all denominators include actual attempts, failures/timeouts unknown separately. Physical setup >=20 attempts per declared viable route, small sample p95 caveat. Fairness >=100 scripted attempts per role/profile with paired hardware swap; human trials separate. Other profiles RTT30/80/150/250ms, jitter0/20/50ms, loss0/1/3/5% at declared boundary; fairness RTT40/80/160/250. Select required cases with explicit profile matrix later, no full Cartesian claim. Real routes LAN, separate ISPs, CGNAT, IPv4/IPv6, restrictive network and approved provider failure; never bypass network restrictions. Unknown native allocation/order/actual custody or provider permission blocks affected profile. No approved relay/STUN profile currently; no TURN; no real provider tests performed.

## 9. Evidence and execution policy

```text
ScenarioId, RiskKey (document + local ID), RequirementRef, AssertionId,
BuildCommit, Release/Profile, FixtureVersion, Browser/OS/Hardware,
InjectionBoundary, Seed/Path (if applicable), ExpectedOracle,
ActualObservation, SampleCount, Unknown/FailureCount, EvidenceRef,
Status: NOT_RUN | PASS | FAIL | BLOCKED | NOT_APPLICABLE
```

PASS requires actual evidence at required tier. NOT_APPLICABLE requires explicit scope and approval; not a passed mandatory gate. BLOCKED includes missing implementation, schema, safety proof, environment or provider. No secrets, raw payload/SDP/IP, arbitrary logs or hidden world in shared evidence; synthetic fixtures use synthetic IDs. Regression keeps minimal seed/path and approved sanitized facts. Tests may inspect own internals locally; cross-owner integration uses public API. Actual source graph and typecheck/lint independent of tests; CI stage14 candidate fast deterministic and build tests, extended local/nightly and explicitly authorized physical suites, no automatic paid provider. No forced retries masking flaky failure; record first failure and reproducibility.

## 10. Test path delta to 7.50 merged tree

All paths candidate only, no actual files created. Preserve 1563 prior named paths and stage6 existing tests. Extend existing root vitest.config.ts/playwright.config.ts and tests/architecture/helpers via existing owners, not duplicate configurations. New qualification docs/schema under tests/network are test tooling/evidence only, no production imports. Stage9/11 test foundation/implementation,13 acceptance,14 CI,15 release. Updated merged candidate inventory 1604 including 41 new paths; 7.52 union audit. No change to 7.50 historical file.

```text
apps/client/tests/core/network/transportContracts.test.ts
apps/client/tests/core/network/localPair.test.ts
apps/client/tests/core/network/transportCustody.test.ts
apps/client/tests/core/network/transportLimits.property.test.ts
apps/client/tests/core/network/strictJson.property.test.ts
apps/client/tests/match/network/registry.test.ts
apps/client/tests/match/network/codec.property.test.ts
apps/client/tests/match/network/routing.property.test.ts
apps/client/tests/match/network/admission.integration.test.ts
apps/client/tests/match/network/lobby.integration.test.ts
apps/client/tests/match/network/startup.integration.test.ts
apps/client/tests/match/network/commandLedger.integration.test.ts
apps/client/tests/match/network/inputSafety.integration.test.ts
apps/client/tests/match/network/stateSync.integration.test.ts
apps/client/tests/match/network/delta.property.test.ts
apps/client/tests/match/network/resync.integration.test.ts
apps/client/tests/match/network/recovery.integration.test.ts
apps/client/tests/match/network/transfer.property.test.ts
apps/client/tests/match/network/failure.integration.test.ts
apps/client/tests/match/network/clock.test.ts
apps/client/tests/match/network/diagnostics.test.ts
apps/client/tests/match/network/fixtures/createFakeMonotonicClock.ts
apps/client/tests/match/network/fixtures/createFaultTransportPair.ts
apps/client/tests/match/network/fixtures/createNetworkScenario.ts
apps/client/tests/match/network/fixtures/createProtocolFixture.ts
apps/client/tests/match/network/fixtures/traceOwnedResources.ts
apps/client/tests/match/network/fixtures/assertScopedEvidence.ts
apps/client/tests/app/networkSession.test.ts
apps/client/tests/presentation/confirmedVisualState.test.ts
tests/architecture/networkBoundaries.test.ts
tests/e2e/networkSession.spec.ts
tests/e2e/networkRecovery.spec.ts
tests/e2e/networkPrivacy.spec.ts
tests/e2e/networkLifecycle.spec.ts
tests/e2e/fixtures/networkScenario.ts
tests/e2e/fixtures/observePublicNetworkState.ts
tests/network/qualification/README.md
tests/network/qualification/transportConformance.md
tests/network/qualification/realRouteMatrix.md
tests/network/qualification/performanceMatrix.md
tests/network/qualification/evidenceRecord.schema.ts
```

## 11. Static verification

- 50 source documents: PASS (design only)
- qualified risk keys unique: PASS (design only)
- bare conflict accounted: PASS (design only)
- 72 registry rows: PASS (design only)
- scenario IDs unique: PASS (design only)
- all scenario classes: PASS (design only)
- all family classes: PASS (design only)
- new test paths unique: PASS (design only)
- test paths isolated: PASS (design only)
- baseline merged1563: PASS (design only)
- no file-directory collision: PASS (design only)
- 2.5MiB feasible theoretical: PASS (design only)
- 4MiB exceeds time: PASS (design only)
- sender burst latest: PASS (design only)

No actual test suite run, no compile, lint, network or benchmark results. All scenarios NOT_RUN or BLOCKED by missing prerequisites; 7.52 final review next.

## 12. Risk register

| ID | Risk | Severity | Mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-TESTR01 | Fake transport success certifies WebRTC | Critical | Separate evidence tiers | 7.52 |
| NET-TESTR02 | Unresolved schema accepted by permissive validator | Critical | Concrete enabled manifest gate | 11 |
| NET-TESTR03 | Architecture tests omit unreachable/type imports | Critical | Actual AST and closure | 9/11 |
| NET-TESTR04 | Fixture uses production debug mutation bypass | Critical | Public owner API and test-only fixtures | 11 |
| NET-TESTR05 | Property expected value computed by same implementation | Critical | Independent model oracle | 11 |
| NET-TESTR06 | Fuzz generator exhausts resources | Critical | Bound cases and input, local only | 11 |
| NET-TESTR07 | Fake drop mistaken for RTC application delivery | Critical | Named injection boundary | 13 |
| NET-TESTR08 | Fake clock proof of real browser deadlines | Critical | Actual browser/physical tests | 13 |
| NET-TESTR09 | Cross-device clocks directly subtracted | Critical | Calibration or unknown | 13 |
| NET-TESTR10 | Lost startup observation starts runner | Critical | Partial barrier assertions | 11 |
| NET-TESTR11 | Duplicate effect or debit not detected | Critical | Actual P11 and resource oracle | 11 |
| NET-TESTR12 | Neutralization test assumes missing Game capability | Critical | Fail closed until proven | 11 |
| NET-TESTR13 | Full projection compared with unauthorized full world | Critical | Recipient-specific oracle | 11 |
| NET-TESTR14 | Delta reconstruction ignores exact pin | Critical | Exact lineage/equality fixture | 11 |
| NET-TESTR15 | Recovery proof rotates twice | Critical | Exact commit and stale proof tests | 11 |
| NET-TESTR16 | Old callback mutates current run | Critical | Generation and actual custody | 11 |
| NET-TESTR17 | Wire gap repaired by resync | Critical | Intact route assertion | 11 |
| NET-TESTR18 | Unknown domain outcome recorded as winner | Critical | Scoped terminal evidence | 11 |
| NET-TESTR19 | Queue reserve or bulk test misses exact boundary | Critical | Bound±1 and clipped deadlines | 11 |
| NET-TESTR20 | Native allocation unknown treated as bounded | Critical | Physical qualification required | 13 |
| NET-TESTR21 | Test logs contain secret or hidden state | Critical | Closed redacted evidence | 13 |
| NET-TESTR22 | Live provider probed without approval | Critical | Approved isolated profile only | 15 |
| NET-TESTR23 | Release includes fault adapter/debug hooks | Critical | Artifact inspection | 14 |
| NET-TESTR24 | Risk ID collision loses row | Critical | Document-qualified key and canonical mapping | 7.52 |
| NET-TESTR25 | Family trace declared per-risk assertion complete | Critical | Explicit individual closure gate | 13 |
| NET-TESTR26 | Skipped mandatory tests count as pass | Critical | Evidence status policy | 15 |
| NET-TESTR27 | Unbounded property shrinking or flaky tests | High | Reproducible seed and bounded harness | 11 |
| NET-TESTR28 | W3 treated as gameplay limit | High | Exploratory only | 13 |
| NET-TESTR29 | Percentiles averaged or failures excluded | High | Raw counts and per-run reporting | 13 |
| NET-TESTR30 | Mock CPU/heap claimed as actual | High | Physical measurement | 13 |
| NET-TESTR31 | Browser engine treated as retail device | High | Separate qualification | 13 |
| NET-TESTR32 | New tests imply implemented source | High | Candidate file tags | 7.52 |
| NET-TESTR33 | Repeated setup samples overstate global success | High | Route-specific denominator | 13 |
| NET-TESTR34 | Thresholds silently loosened after failure | High | Explicit versioned review | 13 |

All risks open. No source, dependency, provider, production configuration or Blind changes. Next7.52 Networking Architecture Review; final recount must distinguish risk rows vs distinct bare IDs and resolve collision provenance.
