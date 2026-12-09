# DC08.2 — Game owner neutral, revocation and pending-work candidate contract

**Status:** documentary candidate refinement, runtime NOT_RUN; actual before-effect proof BLOCKED. Sole write this document, baseline f410dec8f6fcdf98e6e6f3ad894dcbf321706f1d, predecessor 61ac5d3dd4d504513ae7f7ecf38c6296f177e651. [DC08 entry](dc08-implementation-plan.md), [DC03 neutral](dc03-held-neutral-contract.md), [DC03 binding](dc03-control-binding-contract.md), [DC04 FIFO](dc04-bounded-fifo-contract.md), [DC04 execution](dc04-execution-commit-contract.md), [DC04 review](dc04-final-scoped-review.md). DC-A11 / ARCH-PCER04 / NET-INPR15. No public contract change, normative supersession or owner approval.

## 1. Actual owner-local capabilities and limits

| Actual leaf | Role and boundary |
| --- | --- |
| [controlRegistry.ts](../../../../game/src/participants/control/controlRegistry.ts) | assertControlState, createControlState, matchesCurrentBinding, transitionControlBinding; exact frozen roster-aligned slots, one/two participants, positive safe revisions; no live state mutation. |
| [validateHeldLevel.ts](../../../../game/src/participants/control/validateHeldLevel.ts) | Exact complete tagged levels, signed zero canonicalization, neutralHeldLevel/isNeutralHeldLevel/equalHeldLevels/sampleHeldLevel; no device/energy effect. |
| [heldControl.ts](../../../../game/src/participants/control/heldControl.ts) | applyHeldCommand validates already normalized immutable command and current binding/eligibility; sampleControlState reports sampled, unavailable or unbound. |
| [pendingQueue.ts](../../../../game/src/commands/admission/pendingQueue.ts) | Exact bounded immutable FIFO, normal/reserve charges, append and retirement candidate; receipt accepted is not applied. |
| [executeCandidateBatch.ts](../../../../game/src/game/executeCandidateBatch.ts) | beforeBatch, sequential sealed entries, afterBatch, candidate artifacts; final owner read for scoped events. Pure draft only. |
| [createCandidateExecution.ts](../../../../game/src/game/createCandidateExecution.ts) | Internal genuine context admission, step candidate root publication, status/fault and observer isolation. Not actual public Game P0–P11. |

Use existing helpers and tests; no replacement validator, duplicated authority predicate, new public revoke API, or edits to qualified leaves. Prefer a new Game qualification suite over new production abstraction if no independently useful owner operation remains missing; exact lease decided at DC08.6. No cross-owner fixture imports from Client. Existing [public index](../../../../game/src/index.ts) has no approved semantic input/control seam.

## 2. Affected binding and semantic neutral oracle

Affected identity is exact participantId, targetId, interfaceKey, interfaceRevision and bindingRevision. Context admission also requires the genuine originating token under DC03/DC04. Fixture identities are semantic, not seat/connection/lease IDs. Trusted owner supplies current eligibility; absent/ineligible, wrong revision or stale identity cannot be refreshed by caller. Only authorized owner transition can remove retained level. Revoke input is exactly kind/participantId/expectedBindingRevision; current bound required, no eligibility read for the already authorized trusted revoke. This operation is not externally callable permission. Grant/rebind checks current revision, occupancy and eligibility, creates fresh bound neutral slot at next revision. At MAX-1 bound, revoke to MAX unbound allowed; grant/rebind cannot consume reserved last revision. Stale revision rejects without change. No numerical tolerance for identity or neutral predicate.

| Interface / state | Literal oracle |
| --- | --- |
| locomotion {kind:'locomotion',forward:0,right:0} | neutral (positive canonical zeros) |
| locomotion either nonzero axis, including tiny nonzero | nonneutral; diagonal sampling normalization does not change neutral classification |
| driveA / driveB {kind:'drive',mode:'coast'} | neutral |
| drive mode drive, throttle0/steer0 | nonneutral; never rewrite to coast |
| drive mode brake, strength in (0,1] | nonneutral |
| exact current bound but ineligible | unavailable, NOT neutral evidence |
| unbound | no retained direct level; not global physical stop or proof of arbitrary prior binding |

Explicit neutralizeHeld selects owner-specific canonical level, retains identity/revision, no-op if already exactly neutral. Stale neutralize or setHeldLevel after revoke/rebind rejects notPermitted. Successful revoke yields exact unbound record with revision+1, no target/held fields. Rebind yields fresh neutral new binding only; never transfer old level or use old neutral intent against new binding. Retained prior snapshots immutable, unaffected participant slot remains exact same reference. A separate frozen autonomous fixture value is preserved by reference in the test composition; no autonomous system implementation or physical behavior inferred.

## 3. Pending work and no-advance boundary

Current observation is not future execution proof. A pending accepted setHeldLevel may become nonneutral even if current level is neutral; accepted neutralizeHeld does not itself establish neutral. A stale affected command is denied by actual current binding checks during candidate execution; do not delete, reorder, replay or silently retire accepted entries externally. DC04 candidate root is immutable with completedTick, continuationRevision, lastCommandId, participant counters and pending entries; retirement advances only a prepared root. Never invoke step/retire merely to obtain safety evidence. The real runner must hold at last coherent boundary if proof missing. No new stronger release guarantee or approval of safe next tick in DC08.

| Current affected observation / accepted pending | Conservative conclusion |
| --- | --- |
| sampled neutral / no conflicting work | local neutral observation only; actual step requires independent owner/runner proof |
| sampled neutral / possible accepted active update | unresolved active risk; HOLD |
| sampled nonneutral / accepted release | unresolved active risk; HOLD |
| unavailable / no known pending | unknown, HOLD; not neutral by omission |
| exact revoke performed and observed / old-revision accepted update | local binding retired; actual old command rejection checked in separate pure candidate experiment, not actual safe continuation |
| different current binding / old release | old intent denied; new binding left unchanged, assess its own scope independently |
| malformed trusted state, thrown owner port, exhausted admission | integrity/availability failure; retain prior coherent state, no manufactured neutral evidence |

Inspect exact FIFO order and actual normalized commands, not synthetic counts/boolean proof. For experimental normal candidate batch, use actual beforeBatch revoke/rebind, then actual FIFO revalidation, then afterBatch/final sample. Compare root, outcomes, final state and event scope. BeforeBatch is trusted pure qualification port, not actual P1; afterBatch not P3/P11. A prepared result or successful internal candidate step is not live device effect. If owner callback throws, preserve its actual fault behavior; do not broaden expected rejection or expose partial prepared results. Real effect and accepted-pending analysis for authority tick fence belongs DC09; actual safe end/recovery DC10.

## 4. Independent qualification oracle families

Freeze exact named scenario IDs/counts later; these twelve families are coverage requirements, not completed tests.

| Family | Required positive and negative observations |
| --- | --- |
| G1 | Literal neutral/nonneutral table for all three interfaces, signed zero, diagonal sample, tiny axis, drive zero and brake. |
| G2 | Grant exact initial neutral; one/two participants; wrong actor, occupied channel, malformed eligibility and stale interface revision. |
| G3 | Active-to-neutral, exact unchanged neutral no-op, current binding preserved; wrong token/ref and unavailable denial. |
| G4 | Revoke nonneutral each interface, exact unbound and incremented revision; no eligibility query for authorized revoke; repeat/stale/unbound denial. |
| G5 | Rebind from active, fresh neutral, old active/release rejected; same target different interface; no transfer to replacement. |
| G6 | MAX-2 / MAX-1 / MAX reserved revoke, exhaustion nonmutation, no wrap. |
| G7 | Two participants on independent channels, other held level/reference retained and autonomous fixture sentinel unchanged. |
| G8 | Ineligible sample unavailable without level; malformed trusted state faults; prior immutable snapshots unaffected. |
| G9 | Actual accepted active pending while sampled neutral, pending release while active; no candidate step for proof; root/tick/counters unchanged by observation. |
| G10 | Normal pure batch active→release vs release→active, exact order and final level; release reserve no leapfrog; rejection and capacity preserve input root. |
| G11 | Revoke/rebind in beforeBatch with accepted old active/release, current eligibility denial; other actor continues in order; old scope event unavailable after revoke. |
| G12 | Trusted port throw and malformed transition controls; exact prior root, no partial candidate or false outcome; no native, Game public API, clock/lease or transport added. |

Use independent literal expected states, exact slot identities, reference comparisons, explicit call traces and actual old/new pending root comparison; do not derive expected neutral or acceptance from subject predicate. A failed or incomplete observation holds dependent actual work. Evidence qualified only when actual owner-local test and compiler/runtime closure pass. [Game owner](../../../game/sections/participants-and-commands.md), [7.29](../../../stages/07-networking/29-command-results-and-input-recovery.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md).

No source or test change, runtime NOT_RUN. DC-A11 actual seat/device release, autonomous behavior, P3/P11, Q06 and safe next tick remain OPEN. Next DC08.3 Core physical identity, action aggregation and per-start session contract.
