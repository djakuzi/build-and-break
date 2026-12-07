# Rivet Paradox — Client Prediction & Reconciliation

## 7.39 — Client Prediction & Reconciliation

**Date:** 2026-12-07  
**Status:** architecture design; prediction disabled baseline, scoped extension conditional.  
**Baseline:** djakuzi/build-and-break main 1e7f38e615f6f2f158ef3ea62deebae49c6c454b.  
**Plan:** [Networking plan](00-networking-plan.md), [Scheduling](28-command-scheduling-and-ordering.md), [Results](29-command-results-and-input-recovery.md), [State sync](30-state-synchronization-architecture.md), [Events](35-gameplay-state-and-event-synchronization.md), [Resync](36-state-validation-and-resynchronization.md), [Adaptation](37-latency-and-network-adaptation.md), [Interpolation](38-snapshot-interpolation-and-extrapolation.md).

## 1. Evidence and scope

Reviewed RP [6.10 Game API](../06-architecture/10-game-core-and-public-api.md), [6.15 Character](../06-architecture/15-character-and-world-interaction.md), [6.26 History](../06-architecture/26-state-history-and-recovery.md), [6.27 Participant State](../06-architecture/27-participant-state-and-external-projections.md), [6.33 Match](../06-architecture/33-match-and-session-architecture.md) and network 7.28–30/35–38. 6.27 explicitly requires sufficient closure before Limited execution and forbids network prediction responsibility in Game; 6.26 history is full trusted maintenance; 7.29 exact InputStatus revision is not a cumulative acknowledgement. 7.38 conservative snap and continuity gate remain. No Blind changes; no new external technology claim. No code implementation.

## 2. Decision register

| ID | Topic | Direction |
| --- | --- | --- |
| NET-PRED01 | Model | Authority-only baseline; optional scoped prediction is an explicit future capability |
| NET-PRED02 | Ownership | Match coordinates; Game owns semantic calculations, Presentation owns cosmetic response |
| NET-PRED03 | Immediate feedback | Local camera, pending UI and control intent without gameplay claims |
| NET-PRED04 | Eligibility | Default deny per operation; dynamic scope and continuation proof |
| NET-PRED05 | Character | No predicted canonical locomotion; qualify controller and support closure first |
| NET-PRED06 | Machines | No speculative physical, energy, signal or structural mutation |
| NET-PRED07 | Workspace | Separate nonauthoritative owned workspace; no mutation of Limited or Full |
| NET-PRED08 | History | Bound optional local intent and scoped anchors; no full history or baseline reuse |
| NET-PRED09 | Evidence | Distinguish exact command, input, state and lease evidence |
| NET-PRED10 | Timeline | No guessed authority application tick or RTT/2 mapping |
| NET-PRED11 | Replay | Conditional pure/local replay only after exact coverage and fresh eligibility |
| NET-PRED12 | Reconciliation | Apply authoritative state once then discard or rebuild optional workspace |
| NET-PRED13 | Correction | Visual-only bounded correction; discontinuities snap |
| NET-PRED14 | Recovery | Fence and clear speculative work without losing actual receipts |
| NET-PRED15 | Budgets | Bound allocation, replay work and diagnostic custody |
| NET-PRED16 | Fairness | Same shared capability gate for Host and Guest; no deliberate delay here |
| NET-PRED17 | Verification | Static fixtures and practical opt-in gates; no runtime claims |

## 3. Decisions

### 7.39.1. Model (NET-PRED01)

**Принято:** Compare no prediction, UI-only response, visual dead reckoning, scoped local simulation, full rollback and lockstep. Choose Full Game only steps; Host-local and Guest Limited read/apply per NET-SYNC16 and 6.27. Local feedback remains immediate. Optional scoped prediction is not required for MVP correctness or availability and cannot silently become enabled through a network quality change. Visual extrapolation remains separately default-off under NET-VIS13. No new registry ID (72 candidate messages), package, library or protocol field adopted. If latency proves unacceptable, escalate as an MVP usability gate, not as permission to speculate.

### 7.39.2. Ownership (NET-PRED02)

**Принято:** Match owns pending intent references, receipt evidence, optional prediction eligibility and workspace lifetime; Presentation owns local camera and cosmetic rendering. Game owns source-agnostic semantic calculation, sufficiency and invariants; no network IDs, ACKs, prediction flags, remote time, retry or reconciliation inside Game. Any future calculation capability must be independently useful for local analysis/testing and obey existing Game public API / dependency direction; no direct Client→Engine, duplicated rule implementation or SDK exposure. Core transport unchanged. Full Game history remains separate trusted maintenance under 6.26.

### 7.39.3. Immediate feedback (NET-PRED03)

**Принято:** Immediate local look/camera orientation, control widget response, pending command indicator, permitted build ghost and input animation are intent feedback, not evidence of movement, successful placement, energy consumption or impact. Camera look must not fabricate authoritative actor aim/reach/support or shift authoritative ray origin; action formation uses current Game read/context per6.29/7.38. Build ghost is preview only, not collidable or inventory debit. No speculative projectile, hit marker, death, sound implying confirmed outcome, resource count or cooldown; use exact outcome/event policy7.35. Distinguish notSubmitted, pending, confirmed, rejected and unknown. Do not conceal stale/fenced controls.

### 7.39.4. Eligibility (NET-PRED04)

**Принято:** Default unsupported. Each candidate must declare semantic inputs, exact required state including all relevant collision candidates, support, local gravity/fields, motion, mass/inertia, joints, control, pending causal operations and compatible definitions/solver continuation where applicable; prove sufficient authorized closure throughout the operation including swept domain and time interval. Scope/visibility alone is not closure, nearby empty space is not proof no hidden collision. Never request hidden facts merely to make prediction work. Game owner rejects unknown/invalid closure before mutation, no guessed zeros or default ground. Any scope loss, uncertain continuity or missing coverage disables candidate immediately. Dynamic sufficiency and privacy are separate from numerical reproducibility.

### 7.39.5. Character (NET-PRED05)

**Принято:** 6.15 dynamic capsule vs kinematic controller remains unresolved. Character can be driven by moving/rotating supports, impulses, gravity anomalies, control binding, damage and physical contact. A velocity-only or input-only integrator cannot represent these rules. No canonical local character translation, jump, grounding, attachment, knockback, or camera body anchor predicted in MVP. Evaluate a future bounded isolated character calculation only with verified movement model, authorized support identity/point velocity and continuity, actual collision/field closure over swept region, compatible control state and enough continuation. No independent invented locomotion implementation in Match. If support/seat/impact changes snap latest; no predicted position for targeting.

### 7.39.6. Machines (NET-PRED06)

**Принято:** Machine actuation depends on structural topology, actual mass/COM, joints, resource/energy grants, signals, contacts, damage, anomaly fields and other participants. No predicted construction, motor/servo state, thrust, wheel traction, split/merge, collision, resource debit, damage or automation outputs. Immediate lever/button intent display allowed, actual actuator response uses confirmed state. No independent part pose prediction for rigid group or local motor simulation. Optional visual motion remains governed by7.38 and cannot be enabled by this substep. Any future isolated operation must pass same sufficiency gate, not infer whole vehicle from local ownership.

### 7.39.7. Workspace (NET-PRED07)

**Принято:** Future optional workspace owns bounded copies of permitted semantic facts and outputs, separate from live Limited Game, Full Game, network Baseline pins and visual frame custody. Candidate pure Game-owned operation preferred; if mutable scoped simulation later qualified, independent instance only via explicit Game factory/capability and existing lifecycle/cleanup rules; no native solver checkpoint fabricated from Participant State. No shared mutable handles, no callback into canonical command admission or events, no output to authority. Output is explicitly nonauthoritative, only approved Presentation consumers, never picking/action validation. At most one workspace per Player Match, no old/new overlapping candidate without explicit aggregate reservation; default no allocation.

### 7.39.8. History (NET-PRED08)

**Принято:** Optional history is Match-owned intent journal and at most two owned scoped semantic anchors for a qualified operation, not Game full checkpoints or network Delta bases. Candidate limits: 16 eligible semantic intent records, max age250ms local monotonic from occurrence, <=64KiB journal and <=512KiB total optional workspace logical custody including anchors, result and journal; actual JS/native memory measured separately. Reserve before copy; no capacity borrowed from mandatory queues. Record local generation, current authorized semantic target/binding, local occurrence/order, exact sent reference if known, actual outcome evidence, approved inputs and anchor state identity. Do not log raw keys, secret refs in diagnostics or revoked facts. Overflow/expiry disables prediction rather than evicts a required causal predecessor; never evict real pending receipt ledger. No speculative history allocation in baseline.

### 7.39.9. Evidence (NET-PRED09)

**Принято:** 501 discrete CommandRef and 602/604 committed outcome are distinct from 502/503 lease-bound InputRevision and 605 exact committedLevel/neutralCommitted evidence, and from 702/703 actual state apply / 704 observation. Received, gameAccepted, transport accepted, StateObserved and applied Snapshot alone do not prove which input caused a pose. InputStatus exact revision is not cumulative ACK; lease refresh can have no new Game commit. Preserve actual pending and terminal ledger independently. A future predictor must have exact owner-approved input-effect coverage tied to same committed boundary/epoch/stream/lease and operation, including replaced/expired/rejected/neutralized levels and causal barriers. No new wire schema adopted; if existing evidence cannot prove coverage, no replay. Do not infer coverage by numeric high-water, ordinal or visual similarity.

### 7.39.10. Timeline (NET-PRED10)

**Принято:** Authority admits at actual eligible boundary k→k+1 under7.28; client cannot select backdated tick. Use applied completedTick, local monotonic timestamps and actual confirmed committed evidence only; RTT/2, arrival order and client clock mapping do not determine execution tick. Candidate replay needs exact logical sequence and actual level persistence/transition semantics, not one step per input packet (30Hz input vs60Hz Game), and no fabricated missing tick. Local elapsed bounds visual feedback, not authoritative logical time. No extension of 250ms lease, 100ms pending input freshness or discrete expiry by prediction.

### 7.39.11. Replay (NET-PRED11)

**Принято:** Baseline no replay. Conditional algorithm for isolated, verified capability only: after fresh actual apply, establish authorized anchor and exact effect coverage; retire represented intents by explicit evidence, not cumulative revision; discard rejected, replaced, expired and incompatible candidates; if any relevant earlier effect unknown or causal gap, abandon prediction; rebuild from anchor with eligible still-unrepresented intents in original semantic order and verified logical intervals, revalidate scope each step and bound total work. This is local calculation, never resend 501/502/503 or admit old actions into live Limited/Full. Discrete jump/build/fire/interaction and safety neutralization never automatically replayed. Even future local continuous-level reapplication must not repeat a one-shot edge, extend lease, recreate historical events or override current physical press. If eligibility/evidence lost, snap to confirmed read.

### 7.39.12. Reconciliation (NET-PRED12)

**Принято:** Actual Full/Delta passes7.36, applies once through Game API; commit fact recorded and 704 follows actual applied/pinned evidence independent of prediction. Rebind current consumer read/context, immediately purge incompatible/unauthorized speculative data. Candidate anchor is newly applied authorized data only, no speculative replacement or correction of actual Game. Snapshot can precede or follow result; handle receipts independently and never roll back authoritative result due to visual mismatch. If required coverage and continuity not established, drop optional workspace and use7.38 fallback. If candidate computation fails, dispose it and disable without triggering resync solely because estimated pose differs. Actual state invalidity follows7.36, not prediction recovery.

### 7.39.13. Correction (NET-PRED13)

**Принято:** Compare estimates with confirmed pose only for same semantic target, reference point, generation, representation and verified temporal correspondence. If correspondence unknown, no error metric or smoothing from mismatched tick. Baseline uses existing Presentation confirmed samples; never interpolate across missing continuity. Future cosmetic correction only noncritical approved visual pose with candidate initial residual <=0.10m/5deg and <=100ms absolute duration from first correction, per7.38; otherwise snap. No smoothing across teleport, respawn, split/merge, seat/support/control/scope change. Canonical read, picking and hit volumes update immediately; camera should re-anchor safely, never use stale target handle. No correction of discrete outcomes, resources or damage.

### 7.39.14. Recovery (NET-PRED14)

**Принято:** On blur, menu, input fence, stale age>=1000ms, scope loss, rebind, resync, epoch/clock discontinuity, lease revoke, interruption or dispose: cancel optional local work, invalidate generation and remove speculative output immediately; release resources and preserve actual command/receipt/high-water custody separately. Stale authorized view only per7.36/37. Late async completion cannot publish into new context. Fresh input and actual safe neutral proof required before reactivation under7.29/36/42/43; a clean predicted pose is not proof of safe control. If Authority cannot prove neutralization, no unsafe tick. Prediction failure alone neither reconnects nor requests historical state.

### 7.39.15. Budgets (NET-PRED15)

**Принято:** Future limits candidate: at most 6 local logical steps (100ms at60Hz) per reconstruction and at most 2ms measured optional work per foreground pump, no catch-up loop or synchronous blocking of mandatory input/actual apply. Only preemptible/bounded individual operations qualify; elapsed check alone cannot guarantee a hard CPU cap. Stop at either bound, discard incomplete output, use confirmed view. Aggregate512KiB logical and history limits above are not actual heap/solver measurements. No extra baseline traffic, no per-sample required ACK, no new dependency. Diagnostics count eligible/denied/expired/gap/overBudget/discard/correction, optional CPU, logical bytes and actual allocation; sanitized categories, no payload/secret/hidden IDs. 7.47 benchmark W1–W3; repeated optional failure disables for current context pending review.

### 7.39.16. Fairness (NET-PRED16)

**Принято:** Host-local uses shared Match path and same opt-in policy; Solo uses direct full simulation and existing6.33 rules, no network prediction requirement. No artificial Host delay, rollback, hit rewind or claimed fairness compensation here; 7.40 explicitly evaluates reaction and host advantage. Faster Host receipt is not proof that Guest can safely predict. Accessibility/UX gate measures input-to-visible intent separately from input-to-confirmed gameplay and actual state age; do not market feedback as lower authoritative latency. If baseline movement feels unacceptable, escalate measured blocker to roadmap and evaluate safe scoped controller before release.

### 7.39.17. Verification (NET-PRED17)

**Принято:** Static fixtures cover default denial, missing support/swept collision closure, exact noncumulative revisions, lease refresh without commit, result/state order, anchor change, no replay of discrete or safety edges, stale/epoch/scope clearing, bounded work, workspace failure isolation and no canonical mutation. Practical gates: chosen character/physics model and continuation reproduction (6.8/6.15/6.27), scope/privacy review7.45, actual W2/CPU and input latency7.47, final schema evidence7.49 and integrated verification7.51. Stage7 design only; later implementation/tests must prove invariant preservation before feature enablement. No automatic prediction adoption from passing static fixtures.

## 4. Capability matrix

| Operation | Baseline | Conditional future |
| --- | --- | --- |
| Camera look and local UI | Immediate intent feedback | Same |
| Build preview | Noncanonical permitted ghost | Same |
| Character movement | Confirmed state only | Qualified isolated semantic calculation |
| Jump / discrete action | Actual outcome only | No automatic replay |
| Vehicle and mechanical physics | Confirmed state only | Separate reviewed capability, not assumed |
| Energy / signals / damage / topology | Actual committed state | No optimistic mutation |
| Visual interpolation | 7.38 continuity gate | Same |
| Visual extrapolation | Off | 7.38 independent qualification |
| Full Game history / restore | Trusted maintenance only | No network rollback |

## 5. Candidate reconciliation contract (illustrative, not public API)

```ts
type tPredictionEligibility =
  | { readonly kind: "disabled" }
  | { readonly kind: "denied"; readonly reason: tApprovedLocalDenial }
  | { readonly kind: "eligible"; readonly operation: tQualifiedCalculation };

interface iLocalPredictionAnchor {
  readonly generation: tLocalGeneration;
  readonly completedTick: tTick;
  readonly stateIdentity: tLocalAppliedStateIdentity;
  readonly scopedInput: tApprovedOwnedCalculationInput;
}
```

Names are conceptual Match-local types, not finalized Game or wire contracts. Game receives only semantic data, no generation/state identity from network. Eligibility is not a client assertion of authority or a new capability negotiation. Baseline always disabled. Future calculation output carries local generation and nonauthoritative display purpose, never a canonical state DTO.

## 6. Conditional reconciliation flow

```mermaid
flowchart TD
 A[Actual validated state applied] --> B[Record actual commit and observation]
 B --> C[Rebind current scoped read]
 C --> D{Prediction explicitly enabled and qualified?}
 D -->|No| H[Confirmed presentation only]
 D -->|Yes| E{Current scope and exact effect coverage?}
 E -->|No| F[Discard optional workspace]
 E -->|Yes| G{Bounded isolated calculation succeeds?}
 G -->|No| F
 G -->|Yes| I[Publish nonauthoritative visual output]
 F --> H
```

Actual state apply and receipt handling do not depend on optional prediction. Reconciliation is not a network resend, full rewind or second apply.

## 7. Candidate resource limits

| Limit | Candidate value |
| --- | ---: |
| Workspaces per Player Match | 1 |
| Scoped anchors | 2 |
| Intent records | 16 |
| Intent record lifetime | 250 ms |
| Journal logical bytes | 64 KiB |
| Total optional logical custody | 512 KiB |
| Reconstruction logical steps | 6 |
| Optional work per pump | 2 ms measured target |
| Cosmetic correction | <=100 ms, <=0.10 m / 5 deg initial residual |

Existing Input Lease250ms, pending input freshness100ms, 60Hz fixed step and 30Hz maximum input rate unchanged. History lifetime does not authorize sending or applying expired input. Real allocation and preemptibility open.

## 8. Static verification matrix

| Fixture | Expected policy |
| --- | --- |
| Baseline disabled | Confirmed view; no workspace |
| Visible character but unknown support | Deny |
| Unknown swept collision closure | Deny |
| Input revision 9 committed; 8 unknown | No cumulative retirement |
| Refresh received without committedLevel | No new Game commit inferred |
| Snapshot arrives before result | Apply once; preserve pending |
| Result arrives before snapshot | Preserve receipt; do not fabricate state |
| Discrete jump still pending | No automatic replay |
| Old lease / scope loss | Clear speculative data; preserve receipts |
| Epoch change / resync | Reset generation; fresh eligibility |
| More than six steps | Abandon optional calculation |
| Optional computation fails after apply | Confirmed view; no second apply or resync |
| Unknown authority input safety | Block unsafe progression |
| Valid isolated future candidate | Noncanonical display output only |

## 9. Open risk register

| ID | Risk | Severity | Required mitigation | Gate |
| --- | --- | --- | --- | --- |
| NET-PREDR01 | Prediction mutates canonical Limited or Full | Critical | Separate workspace; immutable actual read | 7.51 |
| NET-PREDR02 | Game imports protocol or receipt semantics | Critical | Source-agnostic owner calculation only | 7.51 |
| NET-PREDR03 | Scope assumed from visible proximity | Critical | Explicit swept-domain closure | 7.45 |
| NET-PREDR04 | Hidden collision or field inferred | Critical | Default unsupported; no hidden disclosure | 7.45 |
| NET-PREDR05 | Unknown support treated as ground | Critical | Owner proof or deny | 7.51 |
| NET-PREDR06 | Moving support velocity counted twice | Critical | Verify locomotion model/point velocity | 11 |
| NET-PREDR07 | Wrong gravity/control/damage continuation | Critical | Require owner facts over interval | 11 |
| NET-PREDR08 | Machine prediction bypasses energy grant | Critical | No baseline machine prediction | 7.51 |
| NET-PREDR09 | Speculative topology leaks or corrupts structure | Critical | No local split/merge mutation | 7.45 |
| NET-PREDR10 | Participant document treated as native checkpoint | Critical | Independent qualified factory only | 11 |
| NET-PREDR11 | Exact input revision treated as cumulative ACK | Critical | Exact effect coverage gate | 7.49 |
| NET-PREDR12 | Lease refresh mistaken for Game commit | Critical | Separate lease and commit evidence | 7.49 |
| NET-PREDR13 | Result order inferred from snapshot order | Critical | Independent receipts and state | 7.51 |
| NET-PREDR14 | RTT mapping guesses actual execution tick | Critical | Actual evidence only | 7.51 |
| NET-PREDR15 | Discrete command or jump replayed twice | Critical | No automatic replay | 7.51 |
| NET-PREDR16 | Local replay resends authority command | Critical | Workspace no network side effects | 7.51 |
| NET-PREDR17 | Expired or revoked input reactivated | Critical | Generation/lease fence and fresh press | 7.42 |
| NET-PREDR18 | Prediction masks unsafe neutralization | Critical | Actual authority safety gate unchanged | 7.43 |
| NET-PREDR19 | Revoked facts retained in workspace | Critical | Immediate purge and disposal | 7.45 |
| NET-PREDR20 | Estimated pose used for hit or reach | Critical | Actual Game validation only | 7.40 |
| NET-PREDR21 | Actual apply repeated on prediction failure | Critical | Independent apply commit and 704 | 7.51 |
| NET-PREDR22 | Replay consumes mandatory pump capacity | Critical | Bound optional work; fail closed | 7.47 |
| NET-PREDR23 | Correction blends incompatible poses | High | Snap on discontinuity; verified correspondence | 7.51 |
| NET-PREDR24 | Input feedback falsely signals success | High | Explicit pending/confirmed/unknown | 7.50 |
| NET-PREDR25 | History overflow loses causal prefix | High | Disable optional calculation | 7.47 |
| NET-PREDR26 | Actual heap exceeds logical charge | High | Measure JS/native custody | 7.47 |
| NET-PREDR27 | Host/Guest visual responsiveness diverges | High | Shared gate; measure separately | 7.40 |
| NET-PREDR28 | MVP confirmed movement latency unacceptable | High | Measured usability gate and roadmap | 7.40 |

All risks open. Candidate limits and evidence contracts are design decisions, not measured performance or verified runtime support. No new message ID, no Game/Engine implementation, no changes to Blind or dependencies. Next: 7.40 — Lag Compensation & Host Advantage.
