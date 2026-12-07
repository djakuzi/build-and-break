# Rivet Paradox — Command Routing & Admission

## 7.27 — Command Routing & Admission

**Date:** 2026-12-07  
**Status:** source-independent command mapping and external admission design; exact scheduling, results, domain schemas and runtime evidence open.  
**Baseline:** djakuzi/build-and-break main e78d959ba5ab62e77f059bb8981af07ea8dc5136.  
**Plan:** [Networking plan](00-networking-plan.md), [Authority](03-network-authority.md), [Execution](05-network-execution-architecture.md), [Identity](13-network-identity.md), [Registry](20-message-contracts-and-registry.md), [Serialization](21-serialization-and-runtime-validation.md), [Sequencing](22-routing-sequencing-and-correlation.md), [Reliability](23-reliability-and-idempotency.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Time](25-network-time-architecture.md), [Clock](26-clock-synchronization.md).

## 1. Evidence and boundaries

Reviewed [Game API](../06-architecture/10-game-core-and-public-api.md), [Participants, Commands and Events](../06-architecture/13-participants-commands-and-events.md), [Execution](../06-architecture/14-game-systems-and-execution.md), [Character](../06-architecture/15-character-and-world-interaction.md), [Machines](../06-architecture/18-machines-and-mechanical-systems.md), [Blueprint](../06-architecture/24-blueprint-architecture.md), [Participant State](../06-architecture/27-participant-state-and-external-projections.md), [Input](../06-architecture/29-input-and-action-architecture.md), [Match](../06-architecture/33-match-and-session-architecture.md), RP7.13/20/23/25. 6.13 exact illustrative submitCommand(command, context) returns scoped correlation and earliestTick, or rejection; repeated payload another attempt, global command ID private. 6.27 Limited read/apply no command forwarding, successful replacement renews local incarnation, scoped availability is not permission. 6.33 retain originating context, never blindly refresh stale action. 6.14 P2 FIFO revalidation, P11 only committed result. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md), pinned read-only, confirms same host-local protocol, sender binding and authority checks. RP does not inherit prediction replay, external server or raw Engine renderer path. Project-specific design; no external library claim or research required. No source changes or runtime tests.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-CMD01 | Boundary | Source-independent semantic Game commands |
| NET-CMD02 | Input route | One local occurrence owner and causal sampling |
| NET-CMD03 | Semantic intent | Closed distributive union of Game-owned leaf payloads |
| NET-CMD04 | Identity mapping | Actual binding→seat→semantic participant |
| NET-CMD05 | Context bridge | Separate Limited view provenance and Full Game opaque capability |
| NET-CMD06 | Target provenance | Reject guessed or revoked target without leaking existence |
| NET-CMD07 | View invalidation | Unsent stale view actions versus accepted immutable operations |
| NET-CMD08 | Wire contracts | Refine 501/502/503 without new IDs |
| NET-CMD09 | Intent classes | Discrete attempt, held desired level, explicit neutralization |
| NET-CMD10 | Kind policy | Explicit external allowlist by owner and context |
| NET-CMD11 | Receive gate | Layered validation before external owner admission |
| NET-CMD12 | Authority ingress | One serialized owner, no hidden direct host route |
| NET-CMD13 | Replay fence | Reserve external operation before calling Game |
| NET-CMD14 | External admission | Typed eligibility distinct from domain queue acceptance |
| NET-CMD15 | Game bridge | Construct semantic command and use genuine context once |
| NET-CMD16 | Domain authority | Execution revalidation and P11 only |
| NET-CMD17 | Bounds | Bounded command work, preserve Game-owned limits |
| NET-CMD18 | Clock and timing | Authority chooses eligible tick, not sender |
| NET-CMD19 | Faults and privacy | Separate rejection, uncertainty and integrity failure |
| NET-CMD20 | Placement and handoff | Narrow modules and design verification |

## 3. Decisions

### 7.27.1. Boundary (NET-CMD01)

**Принято:** Match owns input interpretation, wire intent, actual sender binding, replay fence and external admission. Game owns membership, control, permission, rules, queue and execution. Preserve public submitCommand(command, context), no host/client, packet, connection, clock or network ID in Game. Core only generic Input and bytes, Presentation camera/aim assistance, App narrow intent/read ports. Solo directly submits same semantic command; no protocol or replay ledger. Shared host local player uses same encoded path as guest.

### 7.27.2. Input route (NET-CMD02)

**Принято:** Core Source→Event/State→Context/Layer/Session→Action/Target per 6.29. App controls contexts/settings, Match maps authorized semantic occurrences, camera-only actions go Presentation, not Game or wire. Look→click→look preserves aim/target of click rather than later camera; no raw DOM/button/renderer raycast result as authoritative fact. Input owner retains originating scoped read context and action order. No duplicate App and Input subscriptions creating same command. Local acceptance is only local pending intent.

### 7.27.3. Semantic intent (NET-CMD03)

**Принято:** Use Match wire union of explicitly admitted Game semantic kinds and corresponding closed payloads, no participantId on wire; derive actual participant at authority. Do not use generic Omit on a union that loses kind/payload pairing; explicit distributive mapping or owner-reviewed registry. No arbitrary Game API call, native handle, direct state patch, canonical hit/damage, resource credit, ownership transfer by declaration, raw UI/physical key, script or debug command. Exact domain payloads from 6.15–24 and final schema 7.49, not invented here. Game leaf contracts used through approved public exports only.

### 7.27.4. Identity mapping (NET-CMD04)

**Принято:** Resolve observed Core endpoint/current group and route generation, committed admission, exact Session/Run/Authority, eligible player capability and frozen one-to-one SeatId→tParticipantId map from actual Game initialization. Reject claimed participant/role/source fields under strict schema, never choose target participant from request. Character respawn changes character/control facts, not participant. Object ownership and creator privilege are not membership authority. No third participant or implicit join/leave mutation. Host local composed route same validation.

### 7.27.5. Context bridge (NET-CMD05)

**Принято:** Limited Game context is local instance/incarnation token, never serialized or usable in Full Game. Player captures and validates originating scoped view before creating semantic intent; stale retained selection/context rejected, no blind rebind of an old action after state replacement. Authority binds a per-recipient actionContextRef (random16B candidate) to current Run/PublicationEpoch, actual binding generation, current Full Game incarnation and genuine scope-safe opaque Game admission context acquired from approved read/capability. Include ref in authorized state metadata, not Game DTO; only one current ref per eligible seat, rotate on full incarnation/epoch/binding or permission-scope lease revocation, not every ordinary snapshot. Ref not authentication, not proof exact historical target was observed. Never serialize token or regenerate blindly to accept an old command. If genuine context invalid/stale, reject and require fresh view; refine projection and lifecycle in 7.31/36/42/49. Current scope checks remain mandatory.

### 7.27.6. Target provenance (NET-CMD06)

**Принято:** For target-bearing kinds use Game-approved current authorized read/query of target/interaction capability and current control binding where applicable, not unfiltered Full Game lookup exposed to player. Match checks current scoped capability and actionContextRef before forwarding; Game validates full domain rules including reach, actual geometry, permissions and hidden blockers. A client claim of prior view/observedStateRef is advisory, not proof authorization or historical visibility. No unbounded history of every projected view or arbitrary private query. For targetless commands context still current; allowed target creation/aim defined by domain, no hidden-ID probing. Generic scoped rejection for unavailable/forbidden/unknown target if distinction leaks. No scope expansion on failed read.

### 7.27.7. View invalidation (NET-CMD07)

**Принято:** Before local queue admission validate originating Limited incarnation and current action context. On ordinary scoped replacement invalidate unsent target-dependent occurrences whose originating context is obsolete unless feature can prove a documented safe semantic remapping (baseline no remap). Never silently refresh/reselect. Already Core-accepted discrete operation immutable; it may be rejected by current authority checks or execute under same actual authorized identity, not reissued on replacement. Track terminal status independent from render incarnation. Continuous current desired levels rebuilt only from fresh eligible input/control context; required neutralization separate. Full restore/rebind rotates authority ref and fences old traffic; preserve historical dedup per 7.23.

### 7.27.8. Wire contracts (NET-CMD08)

**Принято:** 501 DiscreteIntent R context/seq, payload commandRef {operationOrdinal, requestId}, actionContextRef, semanticIntent, optional timingHint; 502 ContinuousIntent R/seq, actionContextRef, inputStreamRef, inputRevision, desiredSemanticInput, optional timingHint; 503 InputNeutralize R/seq, actionContextRef, inputStreamRef, inputRevision, neutralizationKind (closed approved set). No participantId, supplied permission, raw Game context or authority target tick. TimingHint may only include bounded advisory completedTick estimate/observed state reference if later7.28 explicitly allows; baseline omit timingHint until policy chosen. 501/502 caps8192, 503 cap2048 incl header, classes Critical/Continuous/Critical. Active only ordinary gameplay, recovery neutralization explicit narrow policy7.29/42. All remain design candidates until final concrete schemas.

### 7.27.9. Intent classes (NET-CMD09)

**Принято:** Discrete covers one-shot domain commands; do not repeat per frame, tick or substep. Continuous expresses complete independent desired level for one approved semantic control stream, not generic event or accumulated delta. Replacing unsent sample allowed only if causally equivalent, never cross a discrete dependent occurrence; press/release tap with meaningful effect is discrete if domain defines it. Neutralization critical, maps to ordinary source-independent semantic neutral command(s) under current binding; no universal reset all participants or automation. Game domain revocation independently neutralizes affected channels. Exact input stream mapping, revision, expiry and recovery7.28/29.

### 7.27.10. Kind policy (NET-CMD10)

**Принято:** Candidate families: character movement/aim held, jump/interact discrete; construction place/remove/connect/disconnect discrete; machine control held or documented one-shot, seat/control grant request discrete; equipment/config/Blueprint recreate discrete if supported; mode-authorized participant action only under Game rules. No exact new leaf names beyond 6.13 illustrative setControlValue/setActionActive/placePart; final catalog per domain owners and 7.49. No remote full checkpoint, restore, step, pause, dispose, arbitrary spawn/delete, Game maintenance or debug. Lobby and session actions use separate contracts, not gameplay commands. Blueprint larger than ordinary envelope not enabled by arbitrary Transfer; 7.24/35 define authorized purpose and atomic operation.

### 7.27.11. Receive gate (NET-CMD11)

**Принято:** Core owned bytes and observed endpoint; strict framing/schema per7.21; current actual binding and phase per7.22, receive seq exactly next; eligible owner semantic mapping, bounded rate/cost/queue, context ref, scope and input class, replay rules. Queue validated immutable work only under existing aggregate budgets; no direct submit from callback, parser or transport. Current authority generation/run/participant/context and eligibility rechecked at owner boundary before Game call; revoke stale pending work without effect. Semantic deny consumes valid wire seq and, where eligible new ordinal recognized, records bounded terminal rejection; malformed/unauthorized route fault/drop distinct, no ledger mutation for unauthenticated origin.

### 7.27.12. Authority ingress (NET-CMD12)

**Принято:** One authority command router consumes local and remote verified units, resolves eligible owner intents into bounded candidate scheduling records. No global cross-route arrival sequence from Core, no remote wall-clock order, no claim simultaneous fairness. First offers FIFO per semantic mutation stream; independent directions/participants. Scheduling and contention7.28 decide deterministic authority order before Game submit; do not reorder existing Game FIFO. Only single active simulation runner flushes admitted eligible work at idle safe committed boundary before next P0 seal. No new admission in step/publication, no await in admission mutation.

### 7.27.13. Replay fence (NET-CMD13)

**Принято:** Discrete commandRef ordinal+nonce per surviving Run+participant, same ref canonical approved semantic content incl actionContextRef/timingHint where present; retry exact only, no refreshed context fields. Retained duplicate returns existing evidence even if original actionContextRef retired, after actual current route/seat authorization and exact record identity check; never calls Game again. Retired ordinal returns retiredOutcomeUnavailable without effect, conflicting retained payload faults. New operation validates current action context/scope then advances fence and reserves pending/outcome capacity before any possible submit; eligible rejected new ordinal recorded terminal or stream fenced. Preserve high-water on rebind, no blind replay old bytes. Continuous uses bounded revision, not discrete ledger per sample.

### 7.27.14. External admission (NET-CMD14)

**Принято:** Match external accepted means reserved eligible candidate awaiting safe scheduling, not Game submit or effect; rejected only with actual no-submit evidence. Pending state bounded, no new mutation if capacity cannot be reserved. Recheck scope/current context and external deadline at actual dispatch, if invalid record external rejection. Once Game accepted no external cancellation/requeue; Game owns pending continuation. If unexpected exception leaves possible submission uncertain, fence affected owner, record unknown, no second submit. 601 CommandAdmission distinguishes external queued, externalRejected, gameAccepted and gameRejected; 602 terminal committed Game result separate; exact result/status schemas7.29. Do not emit duplicate ACK loops or expose global Game IDs.

### 7.27.15. Game bridge (NET-CMD15)

**Принято:** Construct independently owned tGameCommand with actual participantId, exact kind and validated owner-defined payload, no wire context fields. For new action obtain previously bound genuine current Full Game admission token via scope-safe Game capability (not Limited token or newly fabricated token); verify context lease current, call submitCommand(command, context) synchronously at idle boundary once for discrete. Game validates lifecycle, membership, shape, cheap eligibility, refs and queue/cost; copies retained payload. Return scope-safe participant-local correlation and earliestTick if accepted, not internal global allocator. Private mapping binds Run/participant/external ref and actual Game incarnation/correlation, no external IDs in Game. Unexpected failure no repeated call.

### 7.27.16. Domain authority (NET-CMD16)

**Принято:** Game owns current membership/control/binding revision, phase, reach, resources, geometry, target state and arbitration; no Match approximation replaces Game. Game FIFO accepted at k eligible k+1 baseline, P0 seal/P1 mode boundary/P2 sequential revalidation and effects; later phases as6.14, P10 required artifacts, P11 commit. Normal rejection may occur at admission or execution, not necessarily tick fault; no batch atomic rollback. A then B remove same part: first succeeds if allowed, second revalidates and rejects if missing, outcomes from actual P11. No client hits/position/energy result or timestamps determine winner. Autonomous Game requests remain owner-local, never fake player packet.

### 7.27.17. Bounds (NET-CMD17)

**Принято:** Retain 7.23 per-participant pending32/terminal128 discrete records and logical charges, 7.24 aggregate outbound/inbound caps; pending intent bytes and actual copies accounted separately, no duplicate unbounded authority scheduling queue. Candidate external pending semantic payload <=64KiB per participant included in separate authority candidate ledger (not transport cap), max32 records including not-yet-submitted and submitted; reserve before enqueue; exact per-tick weighted Game count/bytes/cost and neutral reserve7.28/29, actual W2/W3 measured. 8192 frame cap does not imply arbitrary expensive Blueprint/topology operation fits Game work. Held streams from fixed approved current bindings, not peer arbitrary map; malformed/abuse rate7.46. No change to Game quotas without review.

### 7.27.18. Clock and timing (NET-CMD18)

**Принято:** Retain 7.25/26 advisory clock estimate only. Authority uses own completedTick and actual observed receipt/dispatch plus approved rule7.28; no trust sender wall clock, RTT, estimated tick, client hit or lag claim. Invalid/missing sync falls back ordinary eligible scheduling, not automatic reject. External scheduling may delay before submit, not write target tick into Game queue or hold already admitted batch; Game earliest eligible k+1. No lockstep waiting for both participants or per-frame fairness claim. No compensation baseline.

### 7.27.19. Faults and privacy (NET-CMD19)

**Принято:** Local intent denied/notSubmitted, protocol/context denial, external rejection, Game admission rejection, P11 execution rejection/applied and unknown distinct; scope-safe codes from owner, never raw stack, secret, hidden target existence/cost/ownership/global command sequence. Use Game authorized scoped outcomes only; internal correlation private. Backpressure or missing receipt not domain failure; no retry mutation after possible submit. Authority loss stops/faults under7.43, no fabricated result. Local UI visual feedback may indicate pending only; no optimistic canonical mutation. 7.29 final results and neutralization.

### 7.27.20. Placement and handoff (NET-CMD20)

**Принято:** Candidate match/input semantic mapper, match/player intent queue, match/protocol/contracts and routing, match/authority/command router/admission/scheduler/correlation, match/sync authorized action context owner, Game public API only. Inject narrow ports, no new root area or Match→Engine/App/SDK edge. Test local/remote parity, forged participant/target/role, stale Limited vs Full context, rebase/rebind, duplicate/capacity, Game once, P11 result and Solo no networking. Exact leaf schemas, context metadata and cost/scheduling remain open; 7.28 next. No implementation, dependency, prototype, provider activation, deployment, Blind writes or stage8.

## 4. Routing and admission flow

```mermaid
flowchart TD
 I[Core Input / App semantic occurrence] --> P[Player Match: originating scoped context]
 P --> W[Closed intent codec and Local or Remote Transport]
 W --> R[Authority Match: actual endpoint and participant binding]
 R --> A[External admission and replay reservation]
 A --> S[Single authority scheduler / idle boundary]
 S --> G[Game submitCommand semantic data + genuine opaque context]
 G --> O[Game FIFO / P2 execution / P11 scoped outcome]
```
Grouped forward flow: 8 reachable nodes, 7 edges, static only. Game outcome projection flows back via authority and same player protocol; flow is not import graph. No callback mutation, no transport clock in Game, no local host shortcut. Solo uses direct semantic Game submission with current local scoped context.

| Layer | Accepts | Rejects / owns |
| --- | --- | --- |
| Player Match | semantic occurrence from valid local view/control | old Limited incarnation, local queue, input context |
| Protocol | exact known R message, seq and schema | malformed/wrong type, wrong binding/direction/phase |
| Authority routing | observed endpoint→seat→actual participant | third/stale route, claimed identity, non-gameplay capability |
| External admission | current action lease, permitted semantic kind, scope, bounded work, replay reservation | stale/forbidden/overloaded/duplicate without new effect |
| Game admission | owned tGameCommand and genuine opaque current context | lifecycle, membership, shape, refs, cheap eligibility, queue/cost |
| Game execution | sealed FIFO, current domain facts | revalidate P2 and owner phases; actual committed outcome at P11 |

Actual binding derived locally, not from remote participant field. Game semantic roster immutable in run; participant survives character respawn. No direct raw solver handles, arbitrary state patch, Game maintenance or generic RPC.

## 5. Action context bridge (explicit refinement)

NET-REL08 and NET-ID17 require clarification: do not obtain a fresh Full Game token blindly at the time of forwarding an old action. Limited incarnation token never leaves Player Match. Authority owns a bounded per-seat lease: actionContextRef -> exact current Full Game incarnation, genuine opaque iGameCommandContext from approved scoped read/capability, current binding generation and PublicationEpoch. Ref is public random16B candidate, not credential. Issue alongside authorized state as Match metadata, never part of Game DTO. Rotate on actual binding/epoch/full incarnation or explicit permission-scope lease revocation; no rotation on every routine Limited apply. State sections 7.31/36/49 must carry and validate this metadata, define precise issuance/revocation. Until valid metadata and actual current scope query available, affected new commands denied. No claim a ref proves player observed particular historical entity. Current Game scope-safe target capability check and domain validation are mandatory. No hidden world existence query exposed. Exact source reference may be advisory only; if future command needs historical provenance, separate bounded reviewed contract, no assumption today.

At player capture validate original Limited read token; unsent target-dependent action invalidated on local replacement unless explicit safe remapping policy (baseline none). Already accepted external ref remains immutable, new valid snapshot does not authorize replay. Full rebase or rebind fences new commands on retired lease. Duplicate/status for original authenticated participant may return existing exact historical evidence after lease retirement; no new Game call. Keep scope-safe mapping to Game correlation and incarnation; no raw Game token or ID on wire.

## 6. Candidate command contracts

```ts
// Conceptual only: exact leaf union and wire schemas later.
interface iExternalCommandRef {
  readonly operationOrdinal: number;
  readonly requestId: tRequestId;
}
interface iDiscreteIntentPayload {
  readonly commandRef: iExternalCommandRef;
  readonly actionContextRef: tActionContextRef;
  readonly semanticIntent: tAllowedSemanticIntent;
  // timingHint reserved until 7.28; omitted baseline
}
interface iContinuousIntentPayload {
  readonly actionContextRef: tActionContextRef;
  readonly inputStreamRef: tInputStreamRef;
  readonly inputRevision: number;
  readonly desiredSemanticInput: tAllowedContinuousIntent;
}
interface iInputNeutralizePayload {
  readonly actionContextRef: tActionContextRef;
  readonly inputStreamRef: tInputStreamRef;
  readonly inputRevision: number;
  readonly neutralizationKind: tApprovedNeutralizationKind;
}
```
Refines NET-MSG10 and NET-REL03: commandRef is ordinal+nonce, no duplicate generic CommandId string. Existing 501–503 numeric IDs unchanged. R context/seq per7.22; 501 Critical<=8192, 502 Continuous<=8192, 503 Critical<=2048, frame inclusive. No sender participantId or role, no direct target tick; exact kinds from approved Game leaf contracts and owner-reviewed schema. Avoid generic Omit that collapses discriminant/payload pairing. Reserved timingHint not enabled until7.28. Sample empty illustrative placePart payload with 16-digit counters and22-char IDs gives 403B with header, **not valid domain command or actual maximum fixture**. Actual required payload and 503 neutralization schema 7.29/49.

| Family (candidate) | Class | Domain boundary |
| --- | --- | --- |
| movement/aim level | Continuous | normalized semantic axes/direction, not raw camera |
| jump/interact/tool one-shot | Discrete | Game actor/support/reach/eligibility |
| place/remove/connect/disconnect | Discrete | structural graph and mode/resource checks |
| machine held control | Continuous | semantic channel/binding revision, Game arbitration |
| seat/control/config/equipment | Discrete if owner defines | no self-assigned grant or ownership |
| Blueprint recreate | Discrete if approved | 6.24 exact portable definition/context; bulk purpose disabled pending7.35 |
| neutralize/release | Critical | exact current approved control scope; no unrelated reset |
| pause/restore/step/admin | not gameplay wire intent | no arbitrary Game maintenance |

Only illustrative 6.13 names setControlValue, setActionActive and placePart referenced, not final kind registry. Exact shape, units and domain limits remain owner-defined. Discrete meaningful tap not encoded as arbitrary coalesced level. Continuous only complete independently replaceable level, preserve look→click→look causal order and required release. Game revocation handles affected held state regardless of queue. Authority-originated neutralization uses same source-independent Game semantics, no fabricated participant or bypass; exact lifecycle safe boundary7.29/42.

## 7. Owner admission and correlation

```mermaid
sequenceDiagram
 participant P as Player Match
 participant A as Authority Match
 participant G as Full Game
 P->>A: DiscreteIntent (current binding, ref, semantic data)
 A->>A: validate actual origin, exact retained replay or reserve new ordinal
 A->>A: external eligibility and bounded candidate queue
 A-->>P: external admission evidence if contract permits
 A->>A: scheduler selects current eligible work at idle boundary
 A->>G: submitCommand(actual participant, semantic payload, genuine context)
 G-->>A: scoped correlation and earliestTick or rejection
 A-->>P: Game admission evidence
 G->>G: next sealed FIFO, revalidate and P11
 G-->>A: actual participant-scoped outcome
 A-->>P: terminal result
```
For retained exact duplicate first authorize actual current route/participant, compare immutable semantic fields, return prior evidence; retired ordinal unknown, no new effect. New operation checks action context/scope and capacity, consumes eligible ordinal with recorded rejection or reserves before effect, no rollback on later unknown. No async interleave in owner transition. External queued does not mean Game accepted. At dispatch recheck current authority and scope/lease, eligible deadline; then build independently owned tGameCommand from actual participant and approved leaf, pass genuine context once. Never refresh old token or resubmit after exception. Game's synchronous accepted returns participant-local correlation (6.13), earliestTick; not global command ID, not applied. Correlation mapping private with actual incarnation/timeline. 601 candidate discriminants externalQueued/externalRejected/gameAccepted/gameRejected; 602 actual committed result, 603/604 status of same ref. Exact result contract7.29. After acceptance no generic cancellation; Game owns queue and P2/P11. No client timestamp selects target tick. 7.28 controls ordering before submit, Game FIFO already accepted never reordered. If command accepted at k, eligible transition k→k+1, no hidden multistep backlog. Actual Game failure before P11 unknown/fault, after commit preserve facts. Scope-safe reasons, no hidden blocker IDs or allocator gaps.

## 8. Bounds, faults and verification

Retain discrete max32 pending/128 terminal per participant, bounded outcome charges7.23, queues7.24. Candidate authority pending semantic payload<=64KiB per participant separately charged (not transport cap); same 32 pending slots include awaiting scheduling and Game-submitted unresolved work. No extra unbounded validated queue. Reserve before retention, actual copies measured. Game queue count/bytes/cost and neutral reserve independent per6.13, final 7.28/29; no promise 8KiB wire implies bounded expensive topology. Fixed approved input stream keys, no arbitrary peer map. Timing and rate candidates not actual capacity. All current context checked again at safe dispatch. Expected scoped denial distinct from integrity fault and unknown; no stale context refresh, raw payload logs or fake success. Presentation pending indication only, no canonical mutation.

| Scenario | Required later oracle |
| --- | --- |
| Host local and remote intent | same protocol/participant validation |
| forged participant/role/target | binding and current scope, nonrevealing denial |
| old Limited context or Full incarnation | no new effect or blind remap |
| old action lease after rebind/rebase | reject new mutation; authorized exact status still possible |
| look→click→look / held release | original causal sample, no unsafe coalescing |
| wrong kind/payload or maintenance request | closed registry rejects |
| duplicate retained/evicted/conflicting ordinal | no second Game call |
| capacity full before submit | explicit rejection or fence |
| Game call throws / lost result | unknown, never repeat call |
| two contested edits | actual Game FIFO P2 and P11 outcome |
| sender timestamp or degraded sync | authority-only eligible scheduling |
| Solo | direct Game, no protocol/ledger |
| actual W1–W3 | measured command cost/queue/latency |

Candidate module responsibilities match/input, player, protocol/contracts/routing, authority/admission/scheduler/correlation, sync/action context owner; Game public API only, no new area, exact tree7.50. Static graph and synthetic arithmetic only. No actual test, codec, prototype, dependency, provider activation, deployment or Blind write.

## 9. Risk register

| ID | Risk | Priority | Gate | Evidence objective |
| --- | --- | --- | --- | --- |
| NET-CMDR01 | Game gets source, peer or network context | Critical | 7.48/50 | dependency/API audit |
| NET-CMDR02 | Duplicate local input subscription creates two operations | Critical | 7.51 | single occurrence owner |
| NET-CMDR03 | Later aim sample changes earlier click | Critical | 7.28/51 | causal sample ordering |
| NET-CMDR04 | Wire union loses exact kind/payload pairing | Critical | 7.49/51 | closed discriminated schema |
| NET-CMDR05 | Claimed participant/creator privilege bypasses actual binding | Critical | 7.45/51 | forged sender tests |
| NET-CMDR06 | Limited context serialized or used in Full Game | Critical | 7.36/51 | opaque token separation |
| NET-CMDR07 | Authority refreshes stale context to accept old target | Critical | 7.36/51 | lease and view invalidation |
| NET-CMDR08 | Action context ref treated as authentication or historical proof | Critical | 7.45/51 | actual binding and current scope |
| NET-CMDR09 | Guessed hidden target leaks existence via denial | Critical | 7.45/51 | scope-safe reason |
| NET-CMDR10 | Ordinary snapshot replacement blindly reissues accepted operation | Critical | 7.29/36 | immutable external ref |
| NET-CMDR11 | Old full incarnation accepted after rebase | Critical | 7.36/42 | epoch and context lease fence |
| NET-CMDR12 | Held update crosses dependent discrete intent | Critical | 7.28/51 | causal stream policy |
| NET-CMDR13 | Neutralization affects unrelated participant/automation | Critical | 7.29/51 | exact semantic binding |
| NET-CMDR14 | Arbitrary remote maintenance or Blueprint import exposed | Critical | 7.35/45 | closed allowlist |
| NET-CMDR15 | Protocol callback directly calls Game or steps | Critical | 7.48/51 | single runner safe boundary |
| NET-CMDR16 | Queued stale command bypasses dispatch recheck | Critical | 7.42/51 | generation recheck |
| NET-CMDR17 | Retired ordinal or conflicting retry causes effect | Critical | 7.23/51 | high-water and equality |
| NET-CMDR18 | Context retirement prevents status of already committed operation | Critical | 7.29/42 | status independent of action lease |
| NET-CMDR19 | Capacity not reserved before submit | Critical | 7.29/47 | ledger reservation |
| NET-CMDR20 | External acceptance treated as Game acceptance or commit | Critical | 7.29/51 | distinct evidence |
| NET-CMDR21 | Game global command allocator exposed | Critical | 7.45/51 | scoped correlation |
| NET-CMDR22 | Game call exception triggers duplicate submit | Critical | 7.23/51 | unknown fault |
| NET-CMDR23 | Game admission reserves resources or bypasses execution check | Critical | 7.28/51 | P2 revalidation |
| NET-CMDR24 | Sender timestamp chooses authoritative tick | Critical | 7.28/40 | authority scheduling |
| NET-CMDR25 | Payload size used as only Game cost bound | Critical | 7.28/47 | weighted costs |
| NET-CMDR26 | Provisional action context schema not carried into state | Critical | 7.31/49 | registry and projection trace |
| NET-CMDR27 | Candidate budgets mistaken for measured capacity | High | 7.47/52 | actual workload |
| NET-CMDR28 | Host local path assumed fair against remote | High | 7.40/51 | latency comparison |
| NET-CMDR29 | Design review mistaken for runtime proof | High | 7.51/52 | evidence boundary |

All open. Prior risks retained.

## 10. Handoff

20 decisions, 29 risks (26 Critical, 3 High). Selected actual binding to participant, closed semantic intent, distinct action context lease with genuine Full Game capability, separate external/Game admission and immutable replay identity. Context metadata must be integrated in 7.31/36/49; exact domain leaf schemas and stream/cost/timing policy open. Next 7.28 — Command Scheduling & Ordering. No implementation or stage8.
