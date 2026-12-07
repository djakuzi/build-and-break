# Rivet Paradox — Snapshot Interpolation & Extrapolation

## 7.38 — Snapshot Interpolation & Extrapolation

**Date:** 2026-12-07  
**Status:** conditional visual interpolation and bounded extrapolation design; continuity evidence, actual velocity reference and measured quality open.  
**Baseline:** djakuzi/build-and-break main 645db4120b38b6122aa31207903844e48e42af24.  
**Plan:** [Networking plan](00-networking-plan.md), [Time](25-network-time-architecture.md), [Clock](26-clock-synchronization.md), [Full](31-participant-state-and-full-snapshot.md), [Structure](34-structural-and-physics-synchronization.md), [Events](35-gameplay-state-and-event-synchronization.md), [Resync](36-state-validation-and-resynchronization.md), [Adaptation](37-latency-and-network-adaptation.md).

## 1. Evidence and scope

Reviewed actual [6.6 Math](../06-architecture/06-mathematics-and-geometry.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.30 Renderer and Presentation](../06-architecture/30-renderer-and-presentation.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md), network 7.25/26/31/34–37. 6.30 keeps two compatible adjacent samples and conservative snap on participant apply until external continuity proof, Presentation owns buffer and visual math, no Client→Engine. 6.27 every complete available replacement renews local incarnation. 7.34 group pose/representation and COM reference explicit, actual backend verification open. 7.37 candidate10/8/5Hz, stale500/1000ms. [Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md) read-only confirms adaptive interpolation, bounded extrapolation and projectile reaction concern; RP preserves its own area dependencies, no Engine math import into Client and no mandatory prediction. No runtime implementation/tests or new technology claims.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-VIS01 | Model | Buffered visual interpolation; no baseline extrapolation or client simulation |
| NET-VIS02 | Ownership | Presentation owns visual samples and playout; Match supplies authorized facts |
| NET-VIS03 | Continuity | Explicit per-object continuity proof across Limited applies |
| NET-VIS04 | Sample contract | Owned minimal semantic visual samples, not network baseline copies |
| NET-VIS05 | Buffer | Bound frames, age, count and actual custody |
| NET-VIS06 | Sample insertion | Monotonic tick and same-tick replacement |
| NET-VIS07 | Timebase | Local playout cursor in logical tick units, independent of remote clock |
| NET-VIS08 | Adaptive delay | Local applied-interval evidence, not peer rate guesses |
| NET-VIS09 | Cursor and underrun | Explicit bounded playout algorithm |
| NET-VIS10 | Position and rotation | Use linear positions and shortest-arc normalized unit quaternion SLERP |
| NET-VIS11 | Group and articulated motion | Interpolate shared rigid group once, preserve local offsets |
| NET-VIS12 | Discontinuities | Snap/reset affected records, current scope always wins |
| NET-VIS13 | Extrapolation | Optional visual-only bounded motion extension; default off |
| NET-VIS14 | Extrapolation math | Explicit point reference and world angular rotation |
| NET-VIS15 | Correction and local responsiveness | Snap authoritative discontinuity; optional bounded cosmetic correction |
| NET-VIS16 | Picking and events | Displayed pose not authoritative query or historical target |
| NET-VIS17 | Verification | Static math/timeline fixtures and explicit practical qualification |

## 3. Decisions

### 7.38.1. Model (NET-VIS01)

**Принято:** Compare latest snap, buffered linear/SLERP, Hermite, unconstrained dead reckoning and client physics. Choose buffered interpolation of compatible applied authorized poses, latest actual sample fallback, optional strictly bounded extrapolation disabled initially. Hermite/spline may overshoot and require verified velocities, not baseline. No Game writes, step, rollback, new network message or direct Client→Engine. Solo adjacent-tick policy6.33 unchanged.

### 7.38.2. Ownership (NET-VIS02)

**Принято:** Refine6.30 and NET-STRUCT14: Player Match after actual complete Limited apply and valid consumer rebind copies approved semantic spatial read and current context/discontinuity into Presentation; never retain Game runtime views, ActionContextRef or opaque handles in historical samples. Presentation owns bounded pose buffer, playout cursor, visual correction, effects and picking mapping; Match owns current read/intent authority, Core renderer technical transformations and resources. No sample from merely decoded/unapplied Full/Delta or invalid candidate. Host local identical shared path; no direct Full Game view.

### 7.38.3. Continuity (NET-VIS03)

**Принято:** Every apply renews Limited incarnation per6.27; 6.30 conservative snap on every apply remains default until explicit visual continuity evidence. Authorize cross-apply blending only for consecutive successfully applied scoped observations with same run/participant/epoch/clock continuity, semantic key/kind/definition/config/frame/motion variant and representation revision, same authorized association and stable local transform, plus Game-owner evidence that no discontinuity affecting that object occurred across the entire sampled interval (including skipped publications). Candidate Game semantic motion continuity marker or equivalent owner-projected interval evidence, not network sequence; not assumed existing and no new Game API installed. If evidence absent/unproven snap latest, even matching ID/revision and small displacement cannot prove no teleport. 7.49 owner schema and7.51 evidence gate; explicit conditional refinement of6.30. Scope loss or change breaks relevant continuity immediately; no reuse of old local incarnation handles.

### 7.38.4. Sample contract (NET-VIS04)

**Принято:** Candidate frame metadata current local visual generation, run lineage and publicationEpoch, ordinal, completedTick, actual local apply timestamp and approved discontinuity evidence; Match maps binding/clock generations to opaque local visual generation, no need to disclose raw network tokens to Presentation. Each sample approved group pose and authorized part associations or independent pose, compatible definition/config identity, optional motion facts. No full Participant State/history, entity commands, hidden IDs, or retained Game references. One group pose per compatible group; local transform from current approved association only when proven unchanged. Actual discrete current state/availability always from latest authorized read, not delayed frame.

### 7.38.5. Buffer (NET-VIS05)

**Принято:** Candidate at most8 owned visual frames across one shared Player Presentation, retain <=1000ms local from actual apply, aggregate logical normalized visual sample charge <=4MiB per app independent of Delta pins/Game History; existing entity2048/aggregate8192 per frame bounds. Charge shared immutable blocks only with proven ownership; actual JS/Three arrays, mappings and old resources separately measured. Reserve before capture; on pressure evict oldest optional sample, maintain latest only if it fits, otherwise mark visual unavailable/fault; never truncate a coherent required current view silently. Clear on disposal, rebind/resync/epoch/clock discontinuity or invalidated permission. No retained history of revoked objects; purge affected records in every retained sample immediately, retire whole sample if closure uncertain.

### 7.38.6. Sample insertion (NET-VIS06)

**Принято:** Insert only actual current applied publication in ordinal order; lower tick in same epoch invalid upstream, exact duplicate no new sample. Same completedTick newer ordinal replaces most recent sample at that tick, updates latest scope/discrete facts immediately, invalidates affected pair if continuity uncertain; never divide by zero or treat same tick as elapsed simulation. New epoch or continuity segment flush/reseed, first frame latest only. Samples at nonadjacent ticks may pair only explicit interval continuity and gap<=250ms logical time (15 ticks at60Hz); missing intermediate snapshots not proof no discontinuity. Do not interpolate across unauthorized data, invalid numeric or representation mismatch.

### 7.38.7. Timebase (NET-VIS07)

**Принято:** Use actual applied sample completedTick and Player local monotonic render elapsed, not raw authority timestamps or arrival as Game commit time. Initialize from newest compatible pair and candidate target lag relative to newest applied tick, clamp to retained compatible interval; if no pair render latest. Maintain continuous visual cursor in fractional ticks at immutable configured rate, advances at most elapsed*rate/1000 under normal local continuity, never reverse inside generation; hold when buffer underruns, allow bounded forward reanchor to latest at explicit discontinuity (not smooth through). Target delay controls cursor pacing only, not canonical tick. Optional 7.26 usable TickMapping for diagnostics/estimated authority age only, not required for buffer. No one-way RTT/2 assumption or inferred committed tick; paused/interrupted/hidden or invalid continuity freeze/reseed under owner gate. No render callback Game step.

### 7.38.8. Adaptive delay (NET-VIS08)

**Принято:** Candidate nominal period estimated from median of latest5 positive local coherent apply interarrival intervals for distinct ticks, valid current ordinary active segment, clamp100–200ms; before3 intervals use100ms default. Variation V EWMA abs successive interval difference alpha1/4, initialize0 only after actual pair, unknown before; target lag D=clamp(P+2V,100,300) ms, use P if variation unknown and mark acquiring. Increase delay by slowing/holding cursor (never rewind), decrease by ordinary advance or bounded forward reanchor if excessive backlog; evaluate at most every500ms, candidate target increase/decrease <=50ms per evaluation; initial target100ms. No extra network feedback, no inferred authority send rate, no latency guarantee. Host local same mechanism, not intentional equal-latency handicap. 7.47 qualify actual visual age/reaction budget; high RTT alone not buffer size.

### 7.38.9. Cursor and underrun (NET-VIS09)

**Принято:** For ordinary active frame let target=max(oldestTick, newestTick-D*rate/1000) clipped to newestTick. If cursor<target, advance min(target,cursor+elapsed*rate/1000); if cursor>=target hold until target moves forward; normal cursor never ahead of latest. If target-cursor exceeds candidate250ms logical or local render elapsed>100ms/invalid continuity, snap latest authorized and reseed next compatible pair instead of catch-up burst, mark discontinuity; preserve nondecreasing cursor. When cursor older than oldest retained due eviction, jump forward to oldest compatible or latest if no pair; no backward seek. Initial buffer can hold first sample until pair available; if initial cursor at latest, do not rewind to manufacture lag, accumulate lag by holding. Target lag is relative to newest received/applied tick, added display delay can be larger than D, not end-to-end bound. Actual state age500/1000ms policy7.37 independent.

### 7.38.10. Position and rotation (NET-VIS10)

**Принято:** For compatible samples a,b and cursor tick u with b.tick>a.tick, alpha=(u-a.tick)/(b.tick-a.tick) in[0,1]; interpolate translation p=(1-alpha)pA+alpha pB, shortest arc quaternion slerp. Dot<0 negate qB only for visual calculation (q and -q equivalent), near-parallel stable normalized lerp candidate dot>0.9995, clamp dot to [-1,1] only after verified unit inputs. No extrapolative alpha outside bounds or silent normalization of invalid authoritative data; invalid visual calc falls back latest finite pose or unavailable. RH SI XYZW per6.6/7.34; use Presentation approved Three math/pure visual adapter, not @engine or network quaternion rewrite. No interpolation of health, energy, signal, phase, permissions, definition, graph or resource facts.

### 7.38.11. Group and articulated motion (NET-VIS11)

**Принято:** For compatible group key/revision and unchanged authorized groupFromPart compose interpolated worldFromGroup×current groupFromPart; do not lerp each attached part independently (can distort rigid offsets). Mechanical joint actual q/dq authorized only; group poses remain visual source, no client constraint solve or independent motor-derived pose. Articulated groups may exhibit visual joint gap under independent interpolation; not canonical constraint result, if unacceptable choose latest coherent affected connected visible group set, no invented closure. Independent part pose fallback only if approved, no blend across group-relative/independent representation change. Scope-limited grouping does not establish hidden complete assembly.

### 7.38.12. Discontinuities (NET-VIS12)

**Принято:** Spawn/newly available, removal, actual teleport, split/merge, representation change, local transform/definition/config or motion-frame change, changed visibility, incompatible joint reference, resync/rebase/clock reset all break affected pairs. Remove revoked current facts and old visual records immediately; no fade or ghost if permission unknown, no historic destruction inferred. Snap surviving affected part to latest actual compatible authorized pose; rebuild mapping and camera association, preserve semantic ID if valid but never old handle. Conservative whole visible affected assembly snap if dependency uncertain; whole buffer reset for global context change. No interpolation across discontinuity even if position close. Effects independent7.35, no replay from snap.

### 7.38.13. Extrapolation (NET-VIS13)

**Принято:** Baseline hold latest actual compatible pose when bracket unavailable or cursor stalls. Conditional reserve only after7.47/51 evidence: explicitly enabled eligible noncritical rigid/independent visual records with owner-approved continuous motion evidence, verified linear velocity reference and world angular velocity, no pending discontinuity, current authorized scope, fresh coherent applied sample and running continuity. Not for projectiles, combat hit/target volumes, character support/control, mechanical constraints/attachments with uncertain continuity, or unknown velocity. Use separate visual extension horizon h<=50ms from local elapsed after latest actual apply and <=50ms from logical latest sample; do not add RTT or cumulative step, compute from same anchor each frame. Candidate reject extension if displacement>0.25m or angular displacement>10deg rather than clamp fake velocity, owner limits may tighten. At expiry hold last extrapolated visual pose only until next actual observation if still authorized and within stale policy, mark estimated; safer default snap/hold actual latest on invalidation, no hidden physics. No mandatory enablement, no extrapolated Game state.

### 7.38.14. Extrapolation math (NET-VIS14)

**Принято:** Only verified origin-point velocity vR for the represented pose origin or convert from actual authorized COM plus angular velocity: vR=vCOM+omega×(R-COM). For optional constant-velocity first-order approximation p(h)=p0+vR*h, q(h)=normalize(deltaQ_world(omega,h)*q0), deltaQ axis omega/|omega| and angle |omega|h; zero omega identity only known actual zero. This is not exact rotation about moving COM or constraint/contact integration; no unknown default, acceleration, force, collision, gravity or hidden scene inference. If motion reference unverified (6.8/7.34 blocker), disabled. No client physics predictor.

### 7.38.15. Correction and local responsiveness (NET-VIS15)

**Принято:** Normal new compatible sample continues buffered interpolation; baseline extrapolation off so no speculative canonical correction. Conditional extrapolation reconciliation is visual only: compare actual new pose to predicted visual pose for same compatible key; default snap to latest actual on invalid/large discrepancy or scope change; optional blend residual only for compatible noncritical visual objects, candidate <=100ms and <=0.10m/5deg initial discrepancy, no extension by repeated updates, never feed back Game/picking authority. Camera look/UI pending feedback immediate local, not predicted body position or outcome. Danger cues/projectiles use latest actual available pose, no extra interpolation delay or extrapolation baseline; authorized occurrence cues immediate when independent and eligible, no fabricated trajectory. 7.40 reaction/fairness tests required.

### 7.38.16. Picking and events (NET-VIS16)

**Принято:** Presentation picks current authorized visual handle mapped to semantic entity and current visual generation, rejects stale handle and revoked/estimated noneligible targets. Interpolated hit point is only candidate, Match uses current genuine read/action context and actual Game validation reach/geometry; no automatic refresh of prior intent, no historical rewind or lag compensation here. Current authoritative discrete facts drive overlays; 801/802 events require current compatible dependency, optional cue expiry200ms, no replay or duplicate sound due sample insertion. If visual/current disagreement prevents valid target, deny/requery current fresh intent; don't make displayed pose authoritative.

### 7.38.17. Verification (NET-VIS17)

**Принято:** Verify sample ownership, equal tick, skipped ticks with/without continuity evidence, underrun, delay hysteresis, quaternion antipodal/near-parallel, rigid offsets, split/merge, revocation, reset, optional extension bound/reference, stale picking, event independence and Host/Guest/Solo. Actual W1–W3 buffer memory, visual age, stutter/correction, joint gap, CPU/frame and reaction fairness under10/8/5Hz, jitter/loss and browser suspension 7.47/51. Cross-apply owner continuity marker and actual backend velocity reference not verified; no actual implementation, dependency, prototype or runtime test. Next7.39 Client Prediction & Reconciliation.

## 4. Ownership and sample continuity

```mermaid
flowchart TD
 A[Actual coherent Limited apply] --> B[Match owned authorized visual read]
 B --> C[Current scope and continuity check]
 C --> D[Presentation bounded sample buffer]
 D --> E[Local logical playout cursor]
 E --> F[Compatible visual pose or latest actual]
 F --> R[Core renderer]
 B --> M[Current Match semantic read and action context]
 R --> P[Visual pick candidate]
 P --> M
 M --> G[Actual Game semantic validation]
```
No feedback from interpolated pose to Game state. Match owns actual read/action context and lifecycle; Presentation visual buffer, math and picking mapping; Core generic rendering. No Game runtime access in Presentation, no Client→Engine, no new area or message ID,72 preliminary. Host local same encoded Limited path; Solo existing6.30/33 adjacent tick interpolation unchanged.

Conceptual local visual sample fields: opaque local visualGeneration, publicationEpoch, publicationOrdinal, completedTick, localAppliedAtMs, authorized minimal poses/associations/definition/config compatibility evidence and owner continuity evidence. No raw peer/lease/native handles or entire DTO. Current authorized discrete facts from latest coherent read only. Retained samples may supply only currently authorized pose facts. Every Limited apply invalidates old runtime handles, but pure owned visual records may blend if interval continuity explicitly established. **Blocker:** matching ID/revision alone cannot prove no teleport between skipped snapshots. Candidate semantic motion continuity marker or equivalent owner-projected interval evidence is not currently established; 7.49/51 review exact domain contract and proof, otherwise snap on every apply as6.30. No invented network revision or Game API installed.

| Compatibility check | Policy |
| --- | --- |
| current run/recipient/epoch/visual generation | exact |
| semantic key/kind/definition/config | compatible authorized |
| groupId/representationRevision/frame/local transform | same compatible association |
| interval continuity across all intervening logical steps | explicit Game-owner evidence |
| scope | both samples still authorized for current use |
| distinct tick gap | >0 and <=15 ticks at60Hz (250ms) |
| discontinuity or uncertainty | latest actual snap/reset |

Equal tick newer ordinal replaces same-tick sample, no zero division, current discrete facts immediate. Revocation purges affected historical records or whole frame if closure uncertain, no hidden tombstones. 8 frames, <=1000ms local age, aggregate4MiB normalized logical visual sample charge per application; actual memory additional, no per-entity multiplied limit. Reserve before capture, evict oldest optional, latest only if fits, otherwise explicit unavailable/fault. No full network baseline/history copies. 

## 5. Local playout and adaptive delay

At60Hz one logical tick=16.666...ms. P=median latest5 positive actual apply interarrival intervals (distinct ticks), require3 intervals, clamp100–200ms; initial P=100ms. V=EWMA absolute consecutive interval difference alpha1/4, unknown until actual pair. Candidate delay D=clamp(P+2V,100,300) ms, use P while V unknown. Update opportunity<=2Hz, change target <=50ms per evaluation. Local evidence only, not RTT/2, measured transmission time or authority cadence. Host local same policy, no latency parity claim.

Let L latest applied tick, O oldest retained eligible tick, C current visual cursor, r immutable tick rate. Target Q=clamp(L-D*r/1000,O,L). At valid local elapsed dtMs<=100, if C<Q advance C'=min(Q,C+dtMs*r/1000), else hold; monotonic C, no reverse interpolation. Initial first sample display latest, accumulate lag by hold when pair arrives, no rewind. If C<O move forward to earliest compatible bracket or latest; target backlog>250ms logical, invalid/large local elapsed or explicit discontinuity snap latest and reseed, no catch-up burst. If no compatible bracket hold latest actual (do not display unauthorized past state). Cursor may then reanchor to latest, never backwards. Target lag relative to newest applied, not exact end-to-end display latency. Pause/interruption/resync and continuity reset freeze/reseed; no inferred committed tick. 7.26 usable mapping optional diagnostic estimate only. 7.37 active apply age500ms stale and1000ms input fence unchanged, separate from buffer delay. 

## 6. Visual pose and group math

For bracketing ticks a<b, u in[a,b], alpha=(u-a)/(b-a). Position lerp, shortest-arc unit XYZW quaternion slerp (negative dot flip qB visual-only; near parallel dot>0.9995 normalized lerp candidate). No invalid quaternion normalization masquerading as valid input. Verify finite valid owner facts; visual failure latest valid actual or unavailable. Discrete facts (condition, energy, signal, phase, permissions, graph) always latest actual, no smoothing. Rigid group interpolate worldFromGroup once and compose worldFromPart=worldFromGroup*groupFromPart using unchanged current allowed local transform. Independent part fallback only if approved, no interpolation across variant change. Articulated visual gaps possible, choose latest coherent affected visible set if needed; no client constraint solve. Split/merge, teleport, frame/config/definition revision, rebase, scope change, spawn/retire reset affected samples; actual scope wins immediately. No historical events emitted by sample apply or snap.

| Example | a | b | cursor | alpha |
| --- | ---: | ---: | ---: | ---: |
| compatible | 100 | 106 | 103 | 0.5 |
| compatible | 100 | 106 | 100 | 0 |
| compatible | 100 | 106 | 106 | 1 |

## 7. Conditional visual extrapolation and correction

Default latest actual hold/snap. Optional feature disabled pending7.47/51 proof; noncritical eligible rigid/independent poses only with actual current authorized continuity and verified velocity reference. Exclude projectiles, hit/target volumes, character support/control, uncertain mechanical constraints and unavailable motion. h<=50ms from latest actual apply local elapsed and logical extension horizon, computed from same sample, never integrate previous predicted visual. Reject if displacement>0.25m or rotation>10deg, not clip physical motion into fake fact. At horizon stop extension (hold last estimated pose only while permitted/fresh, snap actual on invalidation); no scope ghost. Point R must be declared pose origin; vR=vCOM+omega×(R-COM) only verified authorized COM and omega, or direct actual origin point velocity. p(h)=p0+vR*h, q(h)=normalized(deltaQ_world(omega,h)*q0), world axis omega/|omega| and angle |omega|h, known zero omega identity. First-order visual approximation, not exact rigid dynamics; no force/collision/gravity inference. Actual backend reference remains blocker. 

| Synthetic scalar extension test | Policy |
| --- | --- |
| 2m/s, 1rad/s,50ms | eligible scalar bounds |
| 6m/s,50ms | reject |
| 4rad/s,50ms | reject |
| 51ms | reject |
Actual feature also requires all semantic/context checks. On new actual sample default snap if incompatible or speculative error; optional small residual visual blend <=100ms if initial discrepancy<=0.10m/5deg and same authorized compatible record, no restart indefinitely; no Game write. Camera and truthful pending feedback immediate; projectile/danger current actual pose no added buffer or extrapolation, independent eligible cues immediate. No fabricated hit or movement. 7.40 actual reaction/fairness qualification.

## 8. Picking, bounds and verification

Presentation current visual handle→semantic identity and generation, interpolated hit candidate only; Match current genuine context and actual Game reach/geometry/permission validation, no old intent refresh or historic rewind. Revoked/estimated noneligible targets disabled; requery only fresh user action. State/result/event separate, optional event200ms lifetime and exact dedup unchanged. No new protocol.

| Static compatibility fixture | Result |
| --- | --- |
| compatible | eligible |
| no owner evidence | snap/no blend |
| split/revision | snap/no blend |
| scope revoked | snap/no blend |
| new lineage | snap/no blend |
| same tick | snap/no blend |
| gap16 | snap/no blend |
14 synthetic scalar/compatibility cases passed (3 alpha,7 compatibility,4 extension); no runtime quaternion, renderer, Game or network test. 

| Later verification | Required oracle |
| --- | --- |
| skipped snapshots and teleport | owner interval evidence or snap |
| same tick / old generation / revoke | no division or stale facts |
| cursor and adaptive delay | no rewind or unbounded catchup, measured lag |
| quaternion antipodal/near parallel | correct normalized visual path |
| rigid offsets, joint gaps, split/merge | coherent visual mapping, no false canonical physics |
| optional extension reference and caps | bounded from actual anchor, disabled without proof |
| stale pick and cosmetic correction | actual context validation, no authority mutation |
| 10/8/5Hz W1–W3 and host/guest | actual visual age, frame/CPU/memory and reaction |
| suspension, resync and Solo | correct reset, no Solo networking |

Candidate Presentation interpolation buffer/playout/visual pose adapters, Match current semantic read/continuity bridge, Core existing renderer; exact tree7.50. No new dependency, source, prototype, runtime tests or deployment. 7.47 measured performance,7.49 exact owner leaf,7.51 actual test design.

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-VISR01 | Interpolation mutates canonical Game | Critical | 7.51 |
| NET-VISR02 | Decoded but unapplied snapshot becomes visual truth | Critical | 7.51 |
| NET-VISR03 | Historical Game handle survives new incarnation | Critical | 7.51 |
| NET-VISR04 | Matching ID/revision assumed proof no teleport across skipped ticks | Critical | 7.49/51 |
| NET-VISR05 | Hidden or revoked sample retained/displayed | Critical | 7.45/51 |
| NET-VISR06 | Visual sample budget multiplied by per-entity history | Critical | 7.51 |
| NET-VISR07 | Same tick divides by zero or advances logical time | Critical | 7.51 |
| NET-VISR08 | Raw authority clock compared with local clock | Critical | 7.51 |
| NET-VISR09 | Cursor rewinds or advances past authorized state | Critical | 7.51 |
| NET-VISR10 | Apply interarrival mistaken for measured network delay | High | 7.51 |
| NET-VISR11 | Delay adjustment increases reaction lag without evidence | High | 7.40/47 |
| NET-VISR12 | Buffer underrun generates uncontrolled prediction | Critical | 7.51 |
| NET-VISR13 | Quaternion antipodal path flips or invalid normalization | Critical | 7.51 |
| NET-VISR14 | Independent part lerp distorts rigid construction | Critical | 7.51 |
| NET-VISR15 | Joint interpolation treated as canonical constraint solve | Critical | 7.51 |
| NET-VISR16 | Split/merge blends incompatible frames | Critical | 7.51 |
| NET-VISR17 | Scope-only removal interpreted as destruction | Critical | 7.51 |
| NET-VISR18 | Velocity at COM used as group-origin velocity | Critical | 7.51 |
| NET-VISR19 | Unknown velocity defaults to zero | Critical | 7.51 |
| NET-VISR20 | Extrapolation accumulates across frames or exceeds horizon | Critical | 7.51 |
| NET-VISR21 | Projectile/target extrapolation fabricates hit or danger | Critical | 7.51 |
| NET-VISR22 | Cosmetic correction perpetually restarts | Critical | 7.51 |
| NET-VISR23 | Visual pick treated as actual permission or physical hit | Critical | 7.51 |
| NET-VISR24 | State sample replays events/results | Critical | 7.51 |
| NET-VISR25 | Host local smoothing claimed latency parity | High | 7.40/47 |
| NET-VISR26 | 10/8/5Hz visual quality and memory not measured | High | 7.47 |
| NET-VISR27 | Static math treated as runtime verification | High | 7.52 |
| NET-VISR28 | Continuity marker or backend velocity proof absent prevents feature | High | 7.49/51 |

All open; prior risks retained.

## 10. Handoff

17 decisions, 28 risks (22 Critical, 6 High). Selected local logical playout and bounded owned visual samples, conditional cross-apply continuity, LERP/SLERP, immediate scope revocation, optional disabled extrapolation. Actual owner interval continuity proof, backend velocity reference, visual age/CPU/memory and reaction/fairness gates remain open. Next7.39 — Client Prediction & Reconciliation. No code/dependencies/prototype/provider/deployment/Blind changes or stage8.
