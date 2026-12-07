# Rivet Paradox — Domain Contract & Input Safety Plan

## 8.13 — Domain Contract & Input Safety Plan

**Date:** 2026-12-07  
**Pinned baseline:** djakuzi/build-and-break main e6d4192b4257a036ae2f259df18517136b39a00c.  
**Status:** planning only; G3 and G4 BLOCKED; no executable schema or safe continuation proof created.  
**Sources:** [06-architecture/10-game-core-and-public-api.md](../06-architecture/10-game-core-and-public-api.md), [06-architecture/13-participants-commands-and-events.md](../06-architecture/13-participants-commands-and-events.md), [06-architecture/27-participant-state-and-external-projections.md](../06-architecture/27-participant-state-and-external-projections.md), [06-architecture/29-input-and-action-architecture.md](../06-architecture/29-input-and-action-architecture.md), [07-networking/21-serialization-and-runtime-validation.md](../07-networking/21-serialization-and-runtime-validation.md), [07-networking/28-command-scheduling-and-ordering.md](../07-networking/28-command-scheduling-and-ordering.md), [07-networking/29-command-results-and-input-recovery.md](../07-networking/29-command-results-and-input-recovery.md), [07-networking/42-reconnection-and-session-recovery.md](../07-networking/42-reconnection-and-session-recovery.md), [07-networking/49-complete-protocol-and-public-contracts.md](../07-networking/49-complete-protocol-and-public-contracts.md), [07-networking/52-networking-architecture-review.md](../07-networking/52-networking-architecture-review.md), [00-roadmap-plan](00-roadmap-plan.md), [05-architecture-risk-backlog-core-and-game](05-architecture-risk-backlog-core-and-game.md), [06-architecture-risk-backlog-client-and-integration](06-architecture-risk-backlog-client-and-integration.md), [07-network-risk-backlog-foundation-and-protocol](07-network-risk-backlog-foundation-and-protocol.md), [08-network-risk-backlog-sync-and-recovery](08-network-risk-backlog-sync-and-recovery.md), [09-cross-domain-risk-dependencies-and-gates](09-cross-domain-risk-dependencies-and-gates.md), [12-gameplay-prototype-plan](12-gameplay-prototype-plan.md).

## 1. Objective and constraints

Q05 exact semantic schema subset and Q06 safe input transition, M02 Stage11 after Q01 and authorized Foundation9/Documentation10. Q05/Q06 can be planned independently of Q03 physics. RP-P01/Q04 uses only actual approved minimum leaves and safe local input, not full multiplayer schema or complete M04. Q09 actual scoped codec/apply, Q16 complete domain/Solo/Blueprint, Q17 full shared modes remain subsequent. No new protocol ID, Game API, network role, schema implementation, dependency, provider or source change here. All 72 reserved registry identities and 22 MVP features/14 AC remain; outer defined does not mean enabled. 7.52 overrides 603/604 active only after actual recovery activation; 1105 disabled until exact safe reason/correlation. No invented leaf definitions where owners have not finalized them.

Alternatives: enable generic object payloads (reject), close all leaves before any prototype (reject circular/overbroad gate), scoped owner-approved closed leaf registry + strict evidence with fail-closed control (accept).

## 2. Decision register

| ID | Decision |
| --- | --- |
| ROAD-DCQ01 | Owner leaf closure matrix |
| ROAD-DCQ02 | Closed per-kind schema |
| ROAD-DCQ03 | Scoped enable manifest |
| ROAD-DCQ04 | Structural validation versus semantic authorization |
| ROAD-DCQ05 | Source-independent Game contract |
| ROAD-DCQ06 | Original admission context and binding |
| ROAD-DCQ07 | Actual P11 outcome semantics |
| ROAD-DCQ08 | Scoped denial and bounded receipts |
| ROAD-DCQ09 | Full projection separate from checkpoint |
| ROAD-DCQ10 | Thin profile and deferred leaf closure |
| ROAD-DCQ11 | Domain-specific neutral semantics |
| ROAD-DCQ12 | Four distinct held evidence markers |
| ROAD-DCQ13 | Receipt-based lease timing |
| ROAD-DCQ14 | Preserve accepted FIFO |
| ROAD-DCQ15 | Fail-closed nonadvancing safety baseline |
| ROAD-DCQ16 | Conditional next-tick proof experiment |
| ROAD-DCQ17 | Fresh recovery activation and lease |
| ROAD-DCQ18 | Independent evidence and stage handoff |

## 3. Qualification packages

Local plan identifiers DC01–DC12, not final WP IDs. 12 nodes, 20 hard edges, acyclic order. All future work. DC06 prepares complete-leaf obligations and candidate definitions independently; full Blueprint/mode proof is not a prerequisite of thin Q05/Q06. DC07 does not require full Q09 actual Limited application to qualify its exact schema subset.

| ID | Checkpoint | Hard prerequisites | Owner | Required output |
| --- | --- | --- | --- | --- |
| DC01 | Q05 | — | Game owners / Architecture | Exact leaf inventory and owner approval matrix |
| DC02 | Q05 | DC01 | Definitions / Modes / Construction | Closed config, catalog, command and permission leaves |
| DC03 | Q05 | DC01 | Participants / Control / Machines | Held/neutral stream and binding contract |
| DC04 | Q05 | DC02,DC03 | Game Core / Match | Admission, committed results, reasons and scoped events |
| DC05 | Q05 | DC02,DC04 | Game State / Match Sync | Scoped projection and dependency-closure leaves; Full-first |
| DC06 | Q05 | DC02,DC05 | Blueprint / Modes / Session | Portable Blueprint, public config and mode result leaves, later profile enable |
| DC07 | Q05 | DC03,DC04,DC05 | Protocol / Verification | Strict schema/owner negative fixtures and exact byte limits for thin profile |
| DC08 | Q06 | DC03,DC04 | Game Control / Core Input | Actual semantic neutral/revocation and local cancellation proof |
| DC09 | Q06 | DC07,DC08 | Authority Match / Verification | Lease timing, accepted FIFO and safe tick fence experiments |
| DC10 | Q06 | DC09 | Match Recovery / Game State | Nonadvancing end and conditional safe recovery activation fixtures |
| DC11 | Q06 | DC09,DC10 | Verification | Host-local, remote-model, Solo parity, fault and evidence review |
| DC12 | Q05/Q06 | DC07,DC11 | Architecture / all owners | Thin gate dossier; complete leaf obligations handed to Q09/Q16/Q17 |

## 4. G3 owner leaf closure matrix

7.49 §8 has nine unresolved rows; retain every source row, split discrete and held families for planning (L02/L03), yielding ten groups below. These are work obligations, not actual closed types. Every leaf needs owner, exact discriminant/fields, allowed units/ranges/cardinality, runtime strict shape, current semantic predicate, scope/permission, lifecycle, ownership/copy contract, encoded size fixture and positive/negative handler tests. An absent requirement prevents enabling its dependent variant.

| Group | 7.49 leaf(s) | Owner | Required closure | Due |
| --- | --- | --- | --- | --- |
| L01 | PublicConfig / Roster / SeatMapping / ReleaseId/Profile | Session + Definitions/Modes | Exact revision/config/catalog/roster identity, actual permitted fields and bounds; no invented defaults | Q05 thin; Q16/Q17 complete |
| L02 | DiscreteLeaf | Construction / Character / Machines / Combat / Modes / Blueprint | Per-kind closed payload, actor and target scope, current binding if relevant, reach/phase/geometry/cost, explicit unsupported | Q05 used leaves; Q16/Q17 remaining |
| L03 | HeldLeaf / HeldLevel / NeutralLeaf | Participants / Control / Machines | Complete typed level per approved stream; explicit neutral/brake/coast semantics, binding revocation and actual affected scope | Q05/Q06 |
| L04 | ScopedCommandResult / GameAdmissionReason / GameExecutionReason | Game Core + owning domain | Exact accepted/rejected/applied/unknown semantics, safe reason per operation and max compact size | Q05/Q06 |
| L05 | ParticipantLeaf | Game projection + all fact owners | Typed scoped records/field groups/edges, references, availability and completeness; no checkpoint/native handles | Q05 schema; Q09 real apply; Q16 complete |
| L06 | DeltaLeaf | Match Sync + Game projection | Exact keyed remove/upsert and singleton replace, final candidate closure; disabled until separate proof | Q09/Q15 conditional |
| L07 | SemanticEventLeaf / PresentationEventLeaf / ScopedTarget | Game owners + Match | Typed actual committed facts vs optional cues; explicit source identity/target scope and dedup | Q05 thin; Q16/Q17 complete |
| L08 | Blueprint content | Game Blueprint / Definitions / Storage | Portable validated config graph, bounded one-use staged ref, fresh IDs/current permissions/cost; not live state or executable | Q16; disabled until proof |
| L09 | ScopedActualModeResult | Modes / Match | Actual committed outcome vs no result or unknown, exact terminal precedence; interruption not winner | Q17 |
| L10 | Reason subsets / RejectedRef | All owners + Protocol | Per-message finite safe reason/correlation; no existence oracle; 1105 disabled until exact approval | Q05 thin; Q17 complete |

### Enable manifest contract

Propose a versioned owner-reviewed descriptor register keyed by exact kind + schema revision + applicable profile, linking actual semantic type, strict decoder, owner handler/predicate, scope/reason/result/event definitions, allowed phase/capability and size/complexity oracle. Generate enabled union from approved descriptors, not all 72 by default. Build/test fails if enabled kind has absent descriptor/schema/handler or orphan variant; disabled leaf explicitly rejects, never coercion to default. Separate semantic Game registry from protocol descriptors (Match owns mapping). No generic payload/record/patch, executable script, user-supplied native descriptor or permission claim. TypeScript and Zod candidate from5.22 do not alone prove runtime validation or authority. No new dependency.

Thin RP-P01 candidate families: placement/edit/removal, rigid/articulated connection, energy/signal connection, allowed configuration, interact/seat entry-exit, discrete movement action where required and complete held movement/drive level + exact neutral semantics; minimal owner read/result/denial/event facts. Determine actual per-kind supported leaves and finite bounds before execution. Full shared slice includes required scoped projections and actual protocol evidence Q09/Q13/Q14. Complete catalog, Blueprint, Arena outcomes and remaining leaves Q16/Q17; Delta conditional; no MVP removal. Exact leaf kind names/fields remain owner design, not fabricated here.

## 5. Validation and semantic admission

1. Transport/protocol external boundary: owned exact byte span, 12-byte RP frame, type/version/length/direction/phase/capability check before body parse; strict UTF-8 JSON, bounded depth/count/string/number, duplicate and forbidden keys rejected, no coercion, unknown keys/discriminator fail; raw 903 chunks separate. No allocation from attacker length; actual bytes and per-type caps. Solo uses direct semantic validation, not codec.
2. Match: actual current bound participant/route and action context, validate operation/lease/ref scope and eligibility; preserve originating observation context, no refresh to silently accept stale target; external IDs/clock/role stay outside Game. Reserve bounded required receipt before submit. Game-issued opaque actual admission context is instance/incarnation-specific, not wire authentication.
3. Game: validate known semantic command with participantId, owner-defined payload, optional actual logical binding revision where applicable; no peer/session/lease/DOM/camera or wall time. Safe ready boundary admission retains independently owned FIFO, assigns timeline command ID only on success. Admission accepted != applied. Revalidate current owner permissions, phase, reach, target, geometry, occupancy, resources and binding at P2. Expected reject no canonical mutation/debit, no ID on admission rejection; accepted pending continuation may exist. P0 seals, P1 rules, P2 FIFO, P3 final held sample, P6 effects, P11 commit. Unexpected partial integrity fault prevents advance/publication; postcommit delivery fault does not undo tick.
4. Projection: per owner record and field permission, independently owned DTO, exact version/tick/config and reference closure. Known zero vs unavailable vs insufficient distinct where disclosure permitted, no existence leak through denial, hidden edge/count/global sequence. Full trusted checkpoint and Limited available-state apply are different capabilities. Q09 verifies actual atomic apply; no untrusted native restore or arbitrary ECS patch. Full-first; Delta remains separately gated.

### Result/evidence separation

| Evidence | Meaning | Forbidden inference |
| --- | --- | --- |
| Local desired/offer | local intent or transport offer | remote receipt or Game effect |
| 601 externalQueued/externalRejected | Match disposition | Game execution |
| 601 gameAccepted/gameRejected | actual submit outcome | P11 effect; rejection isn't committed execution |
| 602 CommandResult | actual P11 applied/executionRejected, original epoch/tick | physical target necessarily achieved |
| 603/604 | exact retained current authorized ref status after active | replay, status during recovery, unknown=reject |
| 605 InputStatus | exact permitted stream/revision evidence | cumulative ACK, queued=neutral |
| 702 FullSnapshot | scoped state at represented boundary | command-specific causal success or neutral proof alone |

Pending/terminal and high-water preserved across lease/rebind, no automatic replay or new ID for uncertain result. 32 pending/128 terminal per participant, terminal detail <=2KiB logical candidate, retention min120s/capacity eviction, exact current scope. 601/603/605 cap2048B,602/604 cap8192B including header; actual required compact receipt must fit before enabling, no truncation or fake outcome. 501/502/503 exact existing outer registry, no TimingHint. 1105 remains disabled until exact reason/correlation. Test unknown target vs undisclosed target reasons and scope. Actual postcommit failure retains outcome/unknown as appropriate, no retry tick.

## 6. Input ownership and domain neutrality

Core Input normalizes browser/device actions, context, physical sessions, per-button lifecycle; App owns UI/bindings, Presentation camera; Match maps to actual semantic intent. Game owns held control, participant eligibility, binding revision, semantic revocation and final P3 sample. Authority Match owns external lease and monotonic receipt time; no network concepts in Game. One primary direct binding baseline, explicitly typed stream/channel scope. Neutral is owner-specific: release/coast/brake may differ, not universal zero and not automatic stop of passive physical motion. A revocation affects only authorized scope, not unrelated automation/operators; data-only prior signal does not grant authority, invalidate binding-scoped stale requests. Core cancels on blur/menu/lock loss/context/remap/stop/dispose, exactly one terminal per started session, no double native UI/gameplay action, respect text/IME; require fresh nonrepeat press. Solo direct normal Game path and local safety; no transport factory/codec or lease required.

Maintain distinct desired, validated received, Game admitted, actual committed level plus current binding/revision and relevant accepted pending occurrences. Last committed neutral is insufficient if accepted pending activation can become effective. Exact owner evidence required; external snapshot/transport receipt not proof. Held level complete per approved stream, no incremental ambiguous key patch.

## 7. G4 lease and safety plan

Retain 7.29/7.52 parameters as candidates, not achieved latency.

| Parameter | Candidate |
| --- | --- |
| inputLeaseRef | unpredictable canonical16B, one current per approved stream; never reused |
| InputRevision | positive safe integer starts1 per fresh lease, strictly monotonic/no wrap |
| opportunities | aggregate30Hz per participant |
| refresh | 50ms nominal for active complete unchanged level |
| freshness at safe dispatch | strictly <100ms from original receipt |
| active expiry | receipt+250ms; equality expires |
| stream records | <=4 approved; baseline one simultaneously refreshed stream |
| unsubmitted occurrences | <=8 including2 release reserve |
| per-seat release budget | 2 attempts/2 units per tick, same FIFO and existing cap |

Lease scoped to actual seat/run/binding generation, control binding revision and actionContextRef; Game never sees any lease metadata. First nonneutral sample requires eligible fresh lease; pending possible activation counted active risk. Only valid eligible newer sample at safe dispatch can renew from original authority receipt; not sender timestamp/dispatch, duplicates, stale/rejected sample, probe/status/heartbeat/discrete command. Unchanged refresh avoids new Game submit only if exact current committed level, domain equivalence and no dependent pending work proven. Neutral idle no refresh. 50ms means20Hz nominal, two independently refreshed streams40Hz exceeds30Hz aggregate; keep one until real measured grouping/profile reviewed. No hard end-to-end key release promise.

### Timing oracle (ms, current valid lease assumed)

| Receipt | Dispatch | Prior deadline | Revision/last | Expected |
| ---: | ---: | ---: | --- | --- |
| 1000 | 1030 | 1250 | 2/1 | renew to1250, not1280 |
| 1100 | 1199 | 1250 | 3/2 | renew to1350 if otherwise eligible |
| 1100 | 1200 | 1250 | 3/2 | reject freshness equality |
| 1240 | 1250 | 1250 | 3/2 | expire, no renewal |
| 1100 | 1120 | 1250 | 2/2 | reject duplicate |
| 1260 | 1261 | 1250 | 4/3 | old lease fenced |

Independent monotonic clock harness tests before every due tick and wake, paused/hidden page, clock input invalid, no catchup burst. Fixtures separate from real device transport timing.

### Safe next tick decision

Fence old lease immediately on valid release503, expiry, revocation or interruption. Retire known unsubmitted stale held work with evidence; preserve actual accepted Game FIFO, no priority bypass or cancellation/replay. Ordinary exact approved neutral command using genuine current semantic admission token only at permitted ready boundary. Release reserve does not guarantee admission or P2 execution. Do not neutralize new binding with old token. If otherwise permitted active tick commits release before expiry, observe actual P11 + current scope and pending work. If affected state may remain active and proof absent, stop runner before next tick at last coherent boundary. No hidden tick, direct ECS patch, automatic Game.resume, clearing accepted FIFO, inferred neutral from snapshot or queued command. Paused Game rejects new admissions; do not bypass.

| Actual condition at boundary | Baseline disposition |
| --- | --- |
| Coherent current neutral/revoked, no conflicting accepted pending work, all other run gates valid | eligible for normal step/activation as appropriate |
| Committed neutral but pending activation possible | HOLD |
| Active held or unknown, release accepted but not committed | HOLD |
| Release rejected, queue reserve exhausted, binding/Full integrity uncertain | HOLD / terminal fault as applicable |
| Already revoked affected binding, unrelated control still valid | check actual affected proof and all other gates; never reset unrelated control |
| Interrupted/paused and proof impossible without step | remain interrupted or end safely without advance |
| Postcommit receipt failure | retain actual committed state; no retry; resolve scope/safety separately |

Future stronger ordinary-domain contract guaranteeing neutral at P3 in next sealed batch is NOT approved. Design experiment: enumerate all preceding accepted FIFO effects, P1 transitions, P2 owner rejection/eligibility, pending rebind and P3/P6 effective action; show every allowed path either guarantees affected neutral before effect or fails without advancement/publication. Actual independent owner implementation and exhaustive bounded negative fixtures (plus proof limitations) required; failing or incomplete proof retains baseline no-step. Not a new Game API, no mandatory transition or hidden cleanup tick. Safe end is not proof of seamless reconnection.

## 8. Recovery and lifecycle

7.42: preserve actual pending FIFO and semantic high-water; old binding/lease fenced, new wire sequence only after committed binding generation, no replay or ordinal reset. Current authorized recoverable Run, actual integrity and eligible identity/profile required. Actual safe neutral/revoked proof, reconcile pending without mutation bypass, scoped full refresh and actual Limited application, both players prepared and exact arm observation (1008/1009), authority rechecks current safety/deadline/route, actual activation at same tick with debt0. Only then fresh ordinary 702 action context and605 eligible neutral lease; fresh press, no cached input. 1009 local receipt alone not resumed; 603/604 only after active, per7.52. No rollback of committed credential, no hidden simulation advance. If no proof or deadline expires, safe terminal end per7.43, not invented winner or result. Full transport/credential/device proof Q08/Q14/Q17 later; DC10 controlled model/actual domain proof does not claim real reconnect. Host-local uses same encoded protocol and actual authority safety as guest; Solo uses direct source-independent Game API without transport. Test actual local route integration Q13 and physical Q14 separately.

## 9. Candidate assertion matrix

All 20 local assertion candidates PARTIAL/NOT_RUN or BLOCKED; 73 distinct existing source IDs verified. Each source risk retains its own individual oracle/closure; no aggregate pass. Exact code paths and fixture revisions mapped in8.24/25/29, full testing in8.27.

| Assertion | Package | Source risks | Action and expected oracle |
| --- | --- | --- | --- |
| DC-A01 | DC01/DC07 | NET-REVR05,NET-MSGR02,NET-CMDR04,ARCH-DEFR03 | Remove one required owner leaf/schema or predicate from profile; generator refuses enable, no generic payload fallback |
| DC-A02 | DC02 | ARCH-DEFR02,ARCH-DEFR06,ARCH-DEFR07,ARCH-PCER02 | Valid config revision and endpoint fixture; stale revision, wrong edge kind, nonowner unauthorized action denied without mutation |
| DC-A03 | DC02/DC04 | ARCH-PCER03,NET-CMDR05,NET-CMDR06,NET-CMDR07 | Wrong instance/incarnation, old binding, spoofed participant, stale observation context rejected before enqueue; no blind refresh |
| DC-A04 | DC07 | NET-SECR11,NET-SECR12,NET-SECR13,NET-SECR14 | Actual parser rejects oversize/truncated frame, duplicate/forbidden keys and invalid numeric lexical form before unsafe retention; fuzz bounds |
| DC-A05 | DC04 | ARCH-PCER05,ARCH-PCER08,NET-INPR01,NET-INPR09 | Observe transport offer, Game accepted, P2 then P11; only actual P11 terminal, no inference from snapshot or delivery |
| DC-A06 | DC04/DC09 | NET-INPR04,NET-INPR05,NET-INPR06,NET-REVR04 | Lost result, retired ordinal, late admission, postcommit send fault and status before active; no repeat, no terminal downgrade, 603/604 denied until active |
| DC-A07 | DC04/DC07 | NET-INPR03,NET-INPR08,NET-SECR21 | Check scoped reason/outcome with hidden target vs absent target, actual serialized max cap incl header and compact ledger; no global IDs/truncation |
| DC-A08 | DC05 | ARCH-GAMER03,ARCH-GAMER04,NET-SECR19,NET-SECR20,NET-SECR23 | Visible pose but private charge/logic unavailable; malformed reference closure and native checkpoint rejected, actual candidate unchanged |
| DC-A09 | DC06 | ARCH-DEFR09,NET-SECR24,NET-REVR16 | Blueprint content invalid/executable/stale and terminal interruption; no effect, no invented winner; later full owner proof required |
| DC-A10 | DC08 | ARCH-INPUTR03,ARCH-INPUTR05,ARCH-INPUTR06,ARCH-INPUTR07,ARCH-INPUTR08 | Repeat/chord/remap/text/blur/menu/lock transition: exactly one cancel/release per started target, no gameplay/UI duplicate, fresh press required |
| DC-A11 | DC08 | ARCH-PCER04,NET-INPR15 | Seat exit or domain revocation neutralizes affected binding before next effect; unrelated operator and autonomous control unchanged |
| DC-A12 | DC09 | NET-INPR10,NET-INPR11,NET-INPR12,NET-INPR22 | Unchanged eligible refresh proven equivalent, no submit; stale/duplicate/player clock/heartbeat no renewal; receipt-based deadline |
| DC-A13 | DC09 | NET-INPR13,NET-INPR14,NET-INPR25,NET-SECR17 | Fence old lease; unknown stream no allocation, fresh ref/revision only with actual eligibility; aggregate refresh capacity measured |
| DC-A14 | DC09 | NET-INPR16,NET-INPR17,NET-RECOR22 | Committed neutral plus accepted pending active command, or accepted release only: unknown safety, no next tick unless actual coherent proof |
| DC-A15 | DC09 | NET-INPR18,NET-INPR19,NET-SCHR05,ARCH-SYSR03 | Earlier FIFO action changes binding or rejects release; preserve actual order and queue, no paused step or priority leapfrog |
| DC-A16 | DC09 | ARCH-PCER07,ARCH-PCER09,ARCH-GAMER08 | Zero/one/four due ticks and N substeps; discrete once at commit, no hidden tick, no repeat after delivery fault |
| DC-A17 | DC10 | NET-RECOR23,NET-INPR27,NET-REVR06 | No safe nonadvancing proof: runner fenced, unchanged completedTick, terminal end without fake success or winner |
| DC-A18 | DC10 | NET-RECOR19,NET-RECOR20,NET-RECOR24,NET-REVR13 | Recovery preserves actual pending FIFO/high-water, rejects cached press and replay, fresh context and neutral lease only after barrier |
| DC-A19 | DC11 | ARCH-GAMER01,ARCH-MATCHR03,NET-CMDR01 | Actual Game API receives no peer/device/lease/wall time; Solo transport factory fails if called, host and guest same semantic route |
| DC-A20 | DC11 | NET-INPR23,NET-INPR24,NET-INPR26 | 605 exact evidence not cumulative ACK; required receipt capacity reserved, unknown latency not guaranteed end-to-end release time |

Evidence requirements: A actual source/type/registry checks; U/P pure strict/clock/graph properties; I actual Game/Match semantic integration and real parser; F fault injection and safe-stop; E actual browser input; B size/resource measurement; N physical network only in later actual route gates. PLAN alone no pass. Versioned commit/lock/profile/definition/fixture/oracle, actual command/result/queue/tick/lease state trace with secrets omitted, expected vs observed, scope, status and reviewer. Test negative fixtures in isolated harness; do not expose native refs/credentials to logs. Changes to definition, handler, binding policy, scope, serializer, runtime or fixture invalidate affected evidence.

## 10. Stop/go and handoff

Q05/G3-thin entry Q01; exit DC01–DC05 and DC07 actual enabled thin descriptors, owner predicates, compact outcome and strict size/negative evidence, unsupported default-deny; DC06 complete leaves remain later. Q06/G4-thin exit DC08–DC11 and Q05 with actual local release/revocation and no-advance/fault evidence, explicit distinction between safe end and verified continuation. DC12 documents results and open conditions; no aggregate G3/G4 pass if only thin/terminal safe branch qualified. Required actual recovery remains blocked absent actual proof. Q04 minimum safe local subset, Q09 actual scoped apply, Q10 headless foundation, Q13/Q14 shared slice, Q16/Q17 complete leaves/recovery; 8.14 transport/infrastructure next, 8.15 sync/performance. Required missing leaf or uncertain active control blocks dependent feature; no silent reduction or permission bypass. Independent qualified work may continue.

Static verification: 12 nodes/20 edges acyclic, 10 groups account for 9 source unresolved rows, 20 assertion IDs/73 source risk IDs resolved. Exact leaf signatures, supported catalog ranges, neutral predicate, stronger safe transition proof, actual parser, size, fixtures and runtime evidence are open. G3/G4 BLOCKED, no risk closed. No source/config/lock/protocol registry/Blind change, no practical test or provider activation.

## 11. New planning risks

| ID | Risk | Severity | Mitigation |
| --- | --- | --- | --- |
| ROAD-DCQR01 | Owner leaf inventory mistaken for actual schema | Critical | Closed registry and actual owner code/tests before enable |
| ROAD-DCQR02 | Thin prototype becomes implicit full G3 pass | Critical | Scope-specific instance and coverage matrix |
| ROAD-DCQR03 | Game imports peer/lease/transport metadata | Critical | Source graph and runtime semantic seam |
| ROAD-DCQR04 | Unknown enum or arbitrary payload coerced | Critical | Strict shape and exact discriminants |
| ROAD-DCQR05 | Parser duplicate keys or prototype merge | Critical | Preparse bounded strict decoder and negative fixtures |
| ROAD-DCQR06 | Shape validation replaces semantic authority | Critical | Current owner predicates at P2 |
| ROAD-DCQR07 | Stale context silently refreshed | Critical | Original capability and incarnation check |
| ROAD-DCQR08 | Unknown outcome treated as rejection or replay | Critical | Actual retained evidence and no resubmit |
| ROAD-DCQR09 | Global IDs or reason leak hidden facts | Critical | Scoped compact typed outcomes |
| ROAD-DCQR10 | Full projection treated as trusted native checkpoint | Critical | Distinct capabilities and closed schemas |
| ROAD-DCQR11 | Neutral defined as universal numeric zero | Critical | Owner per-stream neutral/brake/coast contract |
| ROAD-DCQR12 | Accepted pending active work ignored | Critical | Track actual FIFO and potential active state |
| ROAD-DCQR13 | Release reserve considered guaranteed safety | Critical | Actual P11 or coherent nonadvancing proof |
| ROAD-DCQR14 | Expired lease renewed from sender or dispatch clock | Critical | Original receipt deadline and strict equality |
| ROAD-DCQR15 | Old lease or cached press reopens control | Critical | Fence and new authorized lease/fresh press |
| ROAD-DCQR16 | Safety queue jumps earlier accepted FIFO | Critical | Preserve causal order, hold if uncertain |
| ROAD-DCQR17 | Hidden tick or ECS patch clears input | Critical | Nonadvancing stop/end and exact tick oracle |
| ROAD-DCQR18 | Recovery receipt or state apply treated as activation | Critical | Both-player barrier and actual authority activation |
| ROAD-DCQR19 | Safe termination represented as reconnect success | Critical | Separate conditional recovery evidence |
| ROAD-DCQR20 | Multi-stream refresh exceeds budget | High | One active complete stream baseline; measure before expansion |
| ROAD-DCQR21 | Unspecified reason variant or required receipt cannot fit | Critical | Byte and ledger fixture before enable |
| ROAD-DCQR22 | Prototype/human workflow blocked by full future schema | High | Minimum approved subset; no full gate dependency |
| ROAD-DCQR23 | Optional Delta or Blueprint enabled by outer registry | Critical | Separate profile gate, exact leaves and owner proof |
| ROAD-DCQR24 | Evidence invalidated by changed binding/profile/config | High | Version all artifacts, rerun affected assertions |

All open. Next **8.14 — Transport & Infrastructure Feasibility Plan**.
