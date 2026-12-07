# Rivet Paradox — State Synchronization Architecture

## 7.30 — State Synchronization Architecture

**Date:** 2026-12-07  
**Status:** authoritative scoped synchronization strategy selected; actual wire schema, Delta policy, workload feasibility and recovery gates open.  
**Baseline:** djakuzi/build-and-break main 95aa8f3b393c55d7b1b665566d1888a55368e1b8.  
**Plan:** [Networking plan](00-networking-plan.md), [Requirements](01-networking-requirements.md), [Authority](03-network-authority.md), [Execution](05-network-execution-architecture.md), [Registry](20-message-contracts-and-registry.md), [Queues](24-protocol-queues-and-transfer-policies.md), [Time](25-network-time-architecture.md), [Command admission](27-command-routing-and-admission.md), [Input recovery](29-command-results-and-input-recovery.md).

## 1. Evidence and scope

Read RP [6.25 Game State and Snapshots](../06-architecture/25-game-state-and-snapshots.md), [6.26 State History and Recovery](../06-architecture/26-state-history-and-recovery.md), [6.27 Participant State and External Projections](../06-architecture/27-participant-state-and-external-projections.md), [6.17 Structural Graph](../06-architecture/17-structural-graph-and-assemblies.md), [5.21 Performance](../05-tech-stack/21-performance-and-deployment.md), and preceding networking 7.1/3/5/12/13/18/20/24/25/29. 6.27 complete available state is not genuine checkpoint; Limited read/apply baseline, no step/submit; every successful replacement renews local incarnation. 6.17 membership change allocates new rigid-group IDs, representation revision and topology distinct. 5.21 W2 300 components,75 dynamic bodies,40 joints and64KiB/s ordinary target. 7.24 unit cap8192B, bounded explicit transfer only. 7.29 recovery safety gate retained.

[Blind Match flow](https://github.com/djakuzi/blind/blob/a82b73ed1be0b34e2282e6b9719ec0ddbba34796/docs/apps/client/architecture/sections/match-flow.md), read-only at feature/engine-math a82b73ed1be0b34e2282e6b9719ec0ddbba34796, requires Full and Delta from initial network implementation, exact acknowledged baseline and external reconstruction into limited Game, proposes20–30Hz snapshots and independent simulation/rendering. RP adopts scope/reconstruction/authority separation, deliberately chooses Full-first correctness with conditional Delta and10Hz publication hypothesis; W2 cannot be approved without actual representation and budget evidence. No external tech claim or runtime test, source change, dependency, prototype, deployment or provider activation.

## 2. Decision register

| ID | Topic | Policy |
| --- | --- | --- |
| NET-SYNC01 | Synchronization family | Single authoritative simulation + scoped state + semantic commands/events |
| NET-SYNC02 | Full-first gate | Full Snapshot correctness baseline, Delta conditional production gate |
| NET-SYNC03 | Ownership | Game owns authorized facts; Match owns replication |
| NET-SYNC04 | State taxonomy | Never confuse participant replication with trusted continuation |
| NET-SYNC05 | Publication boundary | One coherent authorized projection per recipient and boundary |
| NET-SYNC06 | Recipient scope | Complete relative to authorized facts, absence is unknown |
| NET-SYNC07 | Publication identity | Independent per-recipient state references and freshness |
| NET-SYNC08 | Publication pacing | 10Hz opportunity, no every-tick send or catch-up burst |
| NET-SYNC09 | Ordinary envelope | Inline ordinary state; bulk only explicit essential refresh |
| NET-SYNC10 | Initial and recovery | Full scoped replacement mandatory at lifecycle gates |
| NET-SYNC11 | Full receiver | Validate then atomically replace current Limited view |
| NET-SYNC12 | Delta boundary | Delta reconstructs complete scoped document outside Game |
| NET-SYNC13 | State evidence | StateObserved is actual application, not transport or transfer receipt |
| NET-SYNC14 | State and events | Durable current facts from state; events complement state |
| NET-SYNC15 | Structural coherence | Rigid graph and physics representation committed together |
| NET-SYNC16 | Presentation and prediction | No client physics authority, conservative compatible samples |
| NET-SYNC17 | Budgets | Plan ordinary state share and evaluate exact encoded workload |
| NET-SYNC18 | Retention | Bound immutable publication and receiver data by purpose |
| NET-SYNC19 | Resync and fault | Explicit stale/fault/recovery, no speculative repair |
| NET-SYNC20 | Integration and verification | Design choice with concrete acceptance gates |

## 3. Decisions

### 7.30.1. Synchronization family (NET-SYNC01)

**Принято:** Compare complete state, delta, event replay, input-only lockstep, rollback and distributed object authority. Choose authoritative scoped state replication and independent semantic commands/committed scoped events. Only Full Game steps; both Limited Game read/apply. Neither transport nor event stream defines Game truth. Input-only replication needs whole-world deterministic continuation and scope closure not established; event-only requires complete causal history and reconstruction not chosen; rollback and distributed authority rejected baseline. Source 7.3/5, 6.25/27.

### 7.30.2. Full-first gate (NET-SYNC02)

**Принято:** Implement/design complete scoped replacement first and use it for startup/recovery/resync and ordinary state where feasible. Unlike Blind's mandatory initial Full+Delta, Delta is not required to qualify a small Full-only fixture; 7.32 must design Delta and 7.47 must demonstrate an actual W2 representation/cadence. If Full-only cannot meet ordinary inline cap, bandwidth, responsiveness, CPU or memory, require approved Delta/compact representation before declaring W2 supported. No claiming Full-only viable or shipping inadequate synchronization because small fixtures pass. NET-REQ17 retained.

### 7.30.3. Ownership (NET-SYNC03)

**Принято:** Game public getParticipantState returns coherent scope-specific semantic document; createGameFromParticipantState/applyParticipantState provide controlled independent representation. Match Host Runtime owns publication, reference assignment, history, codec, routing and pacing; Player Match owns receipt, reconstruction, freshness and controlled apply. Core neutral transport, Presentation only visual scoped read; App no Full handle. Host local same encoded protocol; Solo direct Game and no replication. No network type/clock/sequence in Game, no new area or direct Engine import.

### 7.30.4. State taxonomy (NET-SYNC04)

**Принято:** Full Game State/live owner stores and genuine opaque Game Snapshot/History (6.25/26) contain continuation, allocator, pending FIFO/native solver; network Full Snapshot contains complete authorized Participant State only, not complete world or checkpoint. Delta is external transformation to another complete authorized Participant State. Blueprint portable description separate, not current state or transfer authority. Command ledger, network bases, interpolation samples, optional prediction history and presentation state independently owned and bounded; no cross-purpose restore or hidden history exposure.

### 7.30.5. Publication boundary (NET-SYNC05)

**Принято:** Publish only initialized tick0 or actual coherent Game P11/approved idle boundary. Use Game-owned availability and reference closure before serialization/diff, never project by generic stripping of full object. No mixed tick components, partial P2/P6 data or global continuationRevision; each scoped DTO owned independently. Recipient views may differ; separate references/history and encodings, no cross-recipient cache except approved identical immutable public definitions. No state publication for failed/uncommitted tick; postcommit publication failure never rolls back/repeats tick.

### 7.30.6. Recipient scope (NET-SYNC06)

**Принято:** Preserve actual 6.27 semantic IDs, permitted relations/explicit boundary facts and domain completeness claims only where authorized. No hidden placeholders, ids, counts, geometry, allocators, full pending commands or native handles. Missing part/relationship means unavailable in current scope unless explicit authorized destruction fact; remove local representation and dependent associations, do not invent damage/refund/death. Scope reduction cannot retain revoked facts as current; ordinary local presentation stale ghosts only under explicit allowed policy, not interaction. Can't erase previously disclosed knowledge or claim protection against modified host.

### 7.30.7. Publication identity (NET-SYNC07)

**Принято:** Candidate exact opaque stateRef random128-bit, positive safe publicationOrdinal per run+recipient+PublicationEpoch (gaps permitted from unsent supersession; independent of wire seq), completedTick and public compatible state contract. Reference must never be reused for conflicting content; bind actual current route/recipient and epoch. InitialStateRef remains startup agreement-bound reference; 7.31 fixes relationship and exact fields. Same completedTick may have different authorized facts; ordinal orders publication not game time. Do not leak global continuationRevision or other recipient counts. No local Game incarnation token on wire. Current actionContextRef from7.27 external metadata, rotated on actual lease invalidation not every ordinary snapshot.

### 7.30.8. Publication pacing (NET-SYNC08)

**Принято:** Preserve candidate60Hz Game/10Hz ordinary state opportunity, per recipient independent actual cadence. Host may skip unsent optional intermediate complete state if latest eligible independent snapshot replaces it; no missed-interval burst, no send for every tick or every component. Mandatory startup/recovery and critical events/results separate. Charge full encoded bytes before acceptance and keep causal prerequisites; no reordering/recall of accepted seq. Reduce future cadence under approved adaptation only if responsiveness and scope constraints satisfied (7.37/47); never change dt, solver quality, game rules, required facts or scope just for bandwidth.

### 7.30.9. Ordinary envelope (NET-SYNC09)

**Принято:** 701 InitialState T preparing; 702 FullSnapshot R active/recovering; 703 DeltaSnapshot R active conditional; 704 StateObserved T/R; 705 StateResyncRequest R. Ordinary max8192B including envelope; no SDK bulk or arbitrary split into independently applied component messages. Initial/Recovery or explicitly needed Full refresh may use existing purpose-bound transfer901–908 with complete content and approved current parent; no periodic large bulk at10Hz. 4MiB separate memory ceiling is not feasible size guarantee, 7.24 conservative admission and deadlines apply. If periodic Full >cap, explicit infeasibility/review; Delta or compatible compact representation, not truncation. No new message type; registry remains72 preliminary after605.

### 7.30.10. Initial and recovery (NET-SYNC10)

**Принято:** Startup exact frozen agreement and tick0 complete per recipient, inline or admitted initialState transfer; StartPrepared only actual compatible Limited factory/apply and required readiness, both start observations and activation gate per7.18. Recovery same surviving authority/run, current authorized seat/generation, fresh complete RecoveryState or permitted full inline, invalidate old bases, reconcile input safety7.29/42/43. No automatic resume because bytes received; required readiness/activation evidence separate. No host migration or native checkpoint restore from network.

### 7.30.11. Full receiver (NET-SYNC11)

**Принято:** Decode strict runtime schema, verify actual current R/T context, compatibility, expected scope, stateRef/ordinal/epoch and complete structural/semantic closure before Game factory/apply. No field-by-field direct mutation of live Limited state. Existing Game apply owns candidate validation and safe replacement, renews local incarnation, invalidates stale views/subscriptions/target references; rebind consumers only after success. Match controls freshness because Game accepts explicit same/lower tick maintenance apply. Ordinary same-epoch lower tick or lower ordinal stale; same reference exact duplicate no reapply, conflicting evidence fault. Failed apply not success; retain last coherent view if Game guarantees intact, otherwise mark unavailable/fault, no input through stale context.

### 7.30.12. Delta boundary (NET-SYNC12)

**Принято:** Design7.32 conditional Delta against exact acknowledged applied retained recipient baseline; baseRef/targetRef and compatible context, never diff full private world or use guessed latest sent state. Changes typed by semantic owner, distinction availability revocation vs authorized deletion, atomic topology replacement sets; reconstruct complete authorized document under bounds then same validation/apply as Full. No delta chains without known retained exact base, no direct ECS patch, no partial apply, no Delta for initial/recovery baseline. If missing/evicted/incompatible base resync Full. Candidate compare encoded delta cost incl base retention/ACK/CPU, choose only if smaller and feasible. Final retention and encoding7.32/49.

### 7.30.13. State evidence (NET-SYNC13)

**Принято:** 704 acknowledges exact authorized stateRef and epoch/tick after successful coherent Limited apply/factory, not localComplete, schema-valid or TransferCompleted. Initial/recovery required explicit exact evidence separate from readiness/activation. Ordinary Full observations candidate coalesced latest successfully applied ref at up to2Hz, no cumulative proof of intervening states; when Delta enabled, 7.32 chooses ACK cadence/retention needed for exact base, do not infer base from skipped ACK. Sender records only bounded offered refs and matching eligible observed evidence; malicious peer may lie, no proof honest application. No ACK-of-ACK. 705 bounded resync request current route, no arbitrary snapshot lookup/history disclosure.

### 7.30.14. State and events (NET-SYNC14)

**Принято:** Authorized Game P11 events projected under event-time and boundary scope policy6.27; mandatory own command outcomes and lifecycle independent from snapshot cadence, optional cosmetic cues expirable per7.35. Event not sole reconstruction of world; missing event cannot create guessed topology or permanent state. No synthesis of historical events from availability diffs or Full apply. Exact event identity, dedup/recovery fence and dependency on stateRef/tick where required7.35; result605/601–604 unaffected. Visual event may wait matching compatible sample, mandatory result remains truthful without inventing state. No repeated sound/effect from duplicate state.

### 7.30.15. Structural coherence (NET-SYNC15)

**Принято:** 6.17 semantic part identity stable, RigidGroupId distinct, unchanged membership preserves ID, representation revision changes when contract changes, split/merge retires old groups and creates new IDs. State must bind topology, group representation and pose/velocity at one coherent boundary; no independent pose patch interpreted against obsolete membership or joint graph. Scope-limited group is not proof complete mass/inertia/contacts/support. Do not fabricate hidden endpoints or solver bodies; 7.33/34 exact component/edge/group schemas and atomic replacement, semantic ownership and physics facts remain Game. Limited uses authorized render/reads without native solver baseline.

### 7.30.16. Presentation and prediction (NET-SYNC16)

**Принято:** Host/guest Limited baseline no step/submit, render only approved state and external compatible sample interpolation. No interpolation across changed topology/group representation/epoch/teleport or lost scope unless explicit reviewed rule. Same or lower tick correction only authorized rebase; discard stale samples and target contexts. Prediction/extrapolation conditional7.38/39 after sufficiency proof, no automatic replay of authority commands or changing canonical outcomes. Visual responsiveness feedback separate from actual commit.

### 7.30.17. Budgets (NET-SYNC17)

**Принято:** W2 target64KiB/s ordinary each direction includes state/control/results; illustrative state share48KiB/s leaves16KiB/s for other traffic, not reserved capacity or final quota. At10Hz budget4915.2B per publication on that share; total theoretical6553.6B if no other traffic. 8KiB×10=80KiB/s impossible steady64. W1/W2/W3 fixture counts100/300/600 components,25/75/150 dynamic bodies,12/40/80 joints per5.21. Calculate synthetic pose-only JSON lower-detail examples, not actual minimum/maximum or benchmark; actual scope, static/dynamic distribution, precision, codec and graph matter. W2 must qualify all required facts, cadence and latency measured incl host Full+Limited projection, encoding, apply and memory. If no viable representation revise design explicitly, not reduce game mechanics silently.

### 7.30.18. Retention (NET-SYNC18)

**Принято:** No full snapshot per tick network history or duplicate Game history. Candidate Full-only keep latest offered/observed metadata and current complete scoped state plus at most one optional unsent replacement per recipient within queue/owned staging limits; no unbounded encoded copies. Mandatory transfer source retained per7.24 actual release, separate from optional pending. Receiver current complete document/representation and bounded candidate staging, no unlimited decoded queue; actual memory includes old/new Limited, parser and copies. Delta base retention additional explicit capped policy7.32; interpolation buffers7.38 separate. Reference metadata and retired fences bounded; exact bytes/entries measured7.47, no claim current cap total heap.

### 7.30.19. Resync and fault (NET-SYNC19)

**Принято:** On missing base, stale lineage, schema incompatibility, reference-closure or actual apply failure stop dependent publication/apply, fence affected local input/read capability where required, report bounded reason. Request fresh authorized full only for eligible recoverable current route with bounded retry/deadline and no history browsing; invalid authority/source or repeated incompatible/unsafe state faults route/run, no fallback full private state. Same-context repair/new generation clears uncertain baselines, no replay old queue. Existing Game history genuine maintenance separate; no remote rollback command or automatic restore. Detailed validation/resync7.36 and failure7.41–44; input safety blocker7.29 remains.

### 7.30.20. Integration and verification (NET-SYNC20)

**Принято:** Candidate Match sync publication/receiver/baseline/validation owners and feature event/result ports; Core transport untouched, Game public contracts unchanged, Presentation scoped reads only. Verify per-recipient leak/closure, exact initial and recovery state, stale/duplicate/epoch, split/merge pose association, delta missing/evicted base, event ordering, postcommit failure, actual bytes/cost and Local/Remote/Solo. No runtime tests or implementation. 7.31 exact Participant State and Full Snapshot; 7.32 Delta, 7.33–36 semantic sync, 7.47 feasibility, 7.49 schemas, 7.50 tree, 7.51 tests.

## 4. Alternatives and selected architecture

| Strategy | Advantages | RP limitations / choice |
| --- | --- | --- |
| complete scoped state | independent coherent replacement; simple baseline recovery | bytes/CPU; correctness first, periodic only if fits |
| acknowledged-base Delta | smaller when scoped facts change sparsely | baseline retention, reconstruction, deletion/scope and topology; conditional7.32 |
| event-only | compact individual semantic occurrences | cannot assume complete causal reconstruction, missing events; complement only |
| input-only lockstep | small intent stream | whole simulation determinism, input agreement and hidden-data sufficiency unproven; reject baseline |
| rollback | responsive correction when replay feasible | native/semantic continuation, replay cost, fairness and visibility; not baseline |
| per-entity distributed authority | potential load distribution | structural contacts/constraints, energy/damage/ownership disputes; reject MVP |
| hybrid authority-state + commands + scoped events | single owner, explicit effects, coherent scope | selected, Full-first and conditional Delta |

```mermaid
flowchart TD
 G[Full Game - authoritative P11] --> P[Game-owned recipient projections]
 P --> H[Host recipient publication owner]
 H --> L[Encoded Local Transport]
 H --> R[Encoded Remote Transport]
 L --> A[Host Player validation and apply]
 R --> B[Guest Player validation and apply]
 A --> C[Host Limited Game]
 B --> D[Guest Limited Game]
 C --> V[Host Presentation]
 D --> W[Guest Presentation]
```
Separate per-recipient scope and references; no Full Game handle to host UI. One full solver, two Limited read/apply views, conditional host-resource gate. Data flow not dependency graph. Solo direct Game no codec/transport/replication. No root module or Client→Engine import. Events and command outcomes parallel authorized flow, not world patch or state confirmation.

| Artifact | Owner | Content / purpose |
| --- | --- | --- |
| Full live Game | domain owners | canonical semantic and solver state |
| genuine opaque Game Snapshot | Game maintenance | complete trusted continuation |
| Game History | Game | bounded genuine checkpoints |
| Participant State | Game projection | complete authorized available semantic facts |
| network Full Snapshot | Match | scoped DTO + external publication metadata |
| network Delta | Match | typed transformation against exact retained acknowledged base |
| network baseline history | Match | recipient scoped owned documents only |
| command ledger | Match | semantic reference/outcome and replay fence |
| presentation samples | Presentation/Player Match | bounded compatible visual data |
| prediction history | future conditional Match | nonauthoritative, disabled baseline |
| Blueprint | Game semantic contract / external storage | creation description, not live continuation |

## 5. Publication and application

```mermaid
sequenceDiagram
 participant G as Full Game
 participant H as Host sync
 participant P as Player sync
 participant L as Limited Game
 G->>G: successful P11
 H->>G: getParticipantState permitted recipient
 G-->>H: complete owned scoped DTO
 H->>H: reference, scope and byte/deadline policy
 H->>P: 701 / 702 or admitted full transfer
 P->>P: strict schema, current context, freshness, closure
 P->>L: factory or controlled apply
 L-->>P: actual coherent success
 P-->>H: 704 exact StateObserved when policy requires
```
Initial tick0 and current authorized recovery full mandatory; ordinary Full latest independent optional candidate may replace unsent only. Delta disabled until policy/schema and evidence qualified. Reference candidate opaque128-bit stateRef plus monotonic per-recipient publicationOrdinal, publicationEpoch and completedTick; gaps in ordinal allowed, not wire seq. No duplicate ref with conflicting facts. Final fields and initialStateRef relationship7.31; bind current agreement, run, recipient and generation. Same tick can have distinct permitted facts. No hidden global continuationRevision. Current actionContextRef external metadata per7.27; rotate on actual lease revocation/rebind/epoch, not every ordinary apply. Limited local incarnation renews at every successful apply, consumers invalidate old context separately.

| ID | Message | Policy |
| ---: | --- | --- |
| 701 | InitialState | T preparing, complete authorized tick0; inline or initialState transfer |
| 702 | FullSnapshot | R active/recovering; complete current authorized DTO; inline or explicit full/recovery transfer |
| 703 | DeltaSnapshot | R active, conditional, exact base only |
| 704 | StateObserved | T/R, actual coherent factory/apply evidence |
| 705 | StateResyncRequest | R current eligible route, bounded full refresh request |

Preserve existing IDs and caps: 701/702/703 <=8192B incl header,704/705 <=2048B. 901–908 transfer from7.24 only for approved purpose and complete content, no independent partial application. 72 preliminary registry entries after605; no new ID here. 704 initial/recovery required exact evidence, ordinary Full candidate up to2Hz latest successful apply, not cumulative; Delta ACK policy7.32 may explicitly refine. StateObserved != TransferCompleted != StartPrepared/RecoveryReady != activation. No unsolicited historical lookup or proof of honest remote application. Old route/epoch/ordinal rejected before application; same ref exact duplicate no reapply, conflicting content fault. Match freshness separate from Game maintenance accepting same/lower tick by explicit caller. On failed apply retain old coherent state only if guaranteed intact, stale/unavailable explicit and affected input fenced. No scope expansion by fallback. 

## 6. Structural, gameplay and event consistency

One coherent authorized boundary for part/connection records, group membership, representation revision, topology and poses. Unchanged rigid membership preserves ID; true split/merge retires old IDs, new group identities per6.17. Never use new pose with obsolete membership or interpolate across incompatible topology. Unknown boundary is not a hidden placeholder, not proof of full mass/inertia/support, nor destruction. Physics canonical solver/contacts private, approved semantic pose/velocity and relation facts only. Exact 7.33/34. Machines, energy, automation, damage, character, anomalies/mode/resource and Blueprint sync follow actual domain owner contracts7.35; no fabricated missing facts. Events actual P11 authorized projection, optional cues distinct from required outcomes; no history synthesis from availability changes. Result/input receipts 601–605 independent from state. Limited read/apply no step/submit. Prediction/extrapolation conditional7.38/39 only after scope sufficiency and visual rules, no canonical mutation.

## 7. Traffic and feasibility arithmetic

W2 ordinary remote target64KiB/s including state, control, command outcomes and events. Illustrative planning share48KiB/s state,16KiB/s others (not reserved capacity). 10Hz candidate publication gives4915.2B/share, theoretical6553.6B if all ordinary budget state; 8192B×10=81920B/s=80KiB/s exceeds total cap. Bulk separate cap32KiB/s but shared physical path and deadline; no routine bulk snapshots. 

Synthetic pose-only JSON illustration: each dynamic body represented by sample groupId, representationRevision, position3, rotation4, linearVelocity3, angularVelocity3 with illustrative decimal values, plus small state ref/tick/ordinal metadata. All ASCII, actual JSON.stringify character count equals UTF8 bytes for these fixtures. Not actual DTO, valid unit quaternion fixture, physical data, upper/lower bound, runtime codec or benchmark; intentionally excludes complete part/edge/gameplay/scope, actual header/context and schema details. Dynamic body counts from5.21 workload, not guaranteed rigid group count; sample assumes one illustrative pose record per dynamic body.

| Workload | Components / bodies / joints | Pose-only example B | At10Hz KiB/s | Max Hz at illustrative48KiB/s |
| --- | --- | ---: | ---: | ---: |
| W1 | 100 / 25 / 12 | 5798 | 56.62 | 8.48 |
| W2 | 300 / 75 / 40 | 17198 | 167.95 | 2.86 |
| W3 | 600 / 150 / 80 | 34399 | 335.93 | 1.43 |
These examples demonstrate why Full-first correctness is not a production feasibility claim; actual sizes depend on authorized scope, representation, precision and dynamic distribution. W2 example exceeds ordinary8192B before full content. Must measure actual encoded complete Full, Delta and compact candidate representations, capture/apply p95, peak memory, actual publication cadence, stale age and remote/host rendering; qualify W1/W2/W3 separately. W3 exploratory not promised. No silent scope truncation, reduced physics precision or game rules. If baseline cannot meet W2, require explicit compatible representation/Delta and reviewed pacing before acceptance. 7.47 hard gate, 7.32 exact candidate optimization. 

## 8. Retention, resync and verification

Full-only candidate retain current coherent view, latest offered/observed metadata and at most one optional unsent replacement per recipient under shared pending/source/receive ledgers, not unbounded full history. Delta bases separately bounded7.32; interpolation buffers7.38; genuine Game history6.26 independent. Charge actual parser, decoded/candidate/old Limited and encoded copies separately. Bounded transfer lease and actual release7.24. Missing base, stale lineage, incompatible schema or closure/apply failure: stop dependent work, safe reason, bounded current authorized full resync or explicit fault. No auto restore/replay or arbitrary state access. 7.29 unresolved safe neutralization remains blocker; recovery7.42/43 cannot bypass it. 

| Verification scenario | Required later oracle |
| --- | --- |
| distinct authorized recipients / revoked visibility | no hidden facts or stale active reference |
| tick0/recovery transfer vs successful apply | exact separate readiness evidence |
| failed P11 / lost publication | no fake state or replay |
| same tick, new ref/ordinal / stale ref | independent freshness, duplicate no reapply |
| wrong scope/epoch/base | reject, bounded full resync |
| split/merge, changed group representation | coherent graph/pose association |
| ordinary Full exceeds unit/rate | explicit infeasibility or approved compatible strategy |
| Delta reconstruction | same full scoped semantic result, no live partial patch |
| event/result before or after state | no invented effect or duplicate reaction |
| Limited apply failure / old local context | truthful stale/fault and input fence |
| actual W1/W2/W3 and Local/Remote/Solo | measured bytes, CPU, memory, cadence; no Solo codec |

Candidate match/sync publication/receiver/baseline/validation and feature-owned event/result ports; final tree7.50. No source or runtime tests. Synthetic arithmetic only. Actual payload schemas7.31–36/49; performance7.47; testing7.51.

## 9. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| NET-SYNCR01 | Full network snapshot mistaken for genuine full continuation | Critical | 7.31/45/51 |
| NET-SYNCR02 | Private world serialized before recipient projection | Critical | 7.45/51 |
| NET-SYNCR03 | Scope revocation interpreted as destruction or retained active data | Critical | 7.33/36 |
| NET-SYNCR04 | Different recipient baselines reused or leaked | Critical | 7.32/45 |
| NET-SYNCR05 | Mixed tick/topology and physical pose facts | Critical | 7.34/51 |
| NET-SYNCR06 | Failed P11 state published or committed tick replayed on send failure | Critical | 7.51 |
| NET-SYNCR07 | State identity based only on completedTick | Critical | 7.31/36 |
| NET-SYNCR08 | Publication ordinal mistaken for wire sequence or hidden revision | Critical | 7.31/49 |
| NET-SYNCR09 | Action context rotated on every snapshot or stale token refreshed | Critical | 7.31/36 |
| NET-SYNCR10 | Every-tick publication or missed-opportunity burst | Critical | 7.37/47 |
| NET-SYNCR11 | Oversized periodic Full silently truncated or sent as bulk stream | Critical | 7.47/51 |
| NET-SYNCR12 | 4MiB memory cap interpreted as transfer feasibility guarantee | Critical | 7.47 |
| NET-SYNCR13 | Full-first declared W2 viable without measurements | High | 7.47/52 |
| NET-SYNCR14 | Delta installed directly as partial Game mutation | Critical | 7.32/51 |
| NET-SYNCR15 | Delta guessed from last sent or missing acknowledged base | Critical | 7.32/51 |
| NET-SYNCR16 | StateObserved emitted before actual apply | Critical | 7.31/51 |
| NET-SYNCR17 | ACK interpreted cumulatively or as proof honest client | Critical | 7.32/45 |
| NET-SYNCR18 | Failed Limited apply leaves stale targets authorized | Critical | 7.36/51 |
| NET-SYNCR19 | Event-only reconstruction invents or duplicates gameplay facts | Critical | 7.35/51 |
| NET-SYNCR20 | Split/merge reuses old rigid group or interpolates across incompatible revision | Critical | 7.34/38 |
| NET-SYNCR21 | Partial visible assembly inferred complete for physics calculation | Critical | 7.34/39 |
| NET-SYNCR22 | Guest or host-local UI gains Full step/maintenance capability | Critical | 7.48/51 |
| NET-SYNCR23 | Network history conflated with Game checkpoint history | Critical | 7.32/50 |
| NET-SYNCR24 | Decoded/candidate/baseline storage escapes actual memory ledger | Critical | 7.47 |
| NET-SYNCR25 | Resync request creates unbounded transfer or historical state disclosure | Critical | 7.36/46 |
| NET-SYNCR26 | Synthetic pose fixture described as measured complete snapshot size | High | 7.47/52 |
| NET-SYNCR27 | Full-only failure causes unjustified scope/rules reduction | Critical | 7.47/52 |
| NET-SYNCR28 | Recovery activation ignores unresolved held-control safety proof | Critical | 7.42/43 |
| NET-SYNCR29 | Design verification treated as actual network/runtime test | High | 7.51/52 |

All open, prior risks retained.

## 10. Handoff

20 decisions, 29 risks (26 Critical, 3 High). Selected hybrid authority state/commands/events, Full-first correctness baseline with conditional Delta production gate, complete recipient-scoped replacement, independent publication freshness and actual application evidence. W2 feasibility not demonstrated; exact Participant State, Delta, structural/gameplay schemas, resync and runtime evidence open. Next 7.31 — Participant State & Full Snapshot. No implementation, dependencies, prototypes, provider activation, deployment, Blind writes or stage8.
