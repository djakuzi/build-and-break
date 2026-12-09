# DC06.5 — Scoped mode result and terminal evidence preparation

**Status:** frozen bounded internal candidate design / actual P9/P11 and Match terminal owner BLOCKED / runtime NOT_RUN. Baseline b497447f294c08c9ca179ce0b70c382b85cf6e92, predecessor eb9db8c655b9c0d01610aa90cb1e5dea57fc4aa5, branch stage11/dc06-complete-leaf-work; sole documentary leaf, remote-only. Stage11 IT04 LEAF/M02/Q05, L09, DC-A09, NET-REVR16. [Entry](dc06-implementation-plan.md), [Public configuration](dc06-public-configuration-contract.md), [DC04 review](dc04-final-scoped-review.md), [DC05 review](dc05-final-scoped-review.md), [Mode owner](../../../game/sections/modes-and-resources.md), [6.23](../../../stages/06-architecture/23-environment-modes-and-resources.md), [7.43](../../../stages/07-networking/43-match-interruption-and-host-failure.md), [7.49](../../../stages/07-networking/49-complete-protocol-and-public-contracts.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md). No objective evaluator, gameplay rule change, actual result publication, wire descriptor or release.

## 1. Owner boundary and actual prerequisites

Modes owns coherent objective facts and terminal outcome; P9 prepares, P11 commits once. Session/Match owns external interruption, end reason, receipt identity, last coherent tick evidence, current route and retained observed result. DC04 command execution results are not mode outcomes. Current Game has actual fixed participant registry and candidate command result leaves, but no actual P9 objective owner or terminal result registry. Current Client has no Match terminal receipt consumer. No terminal winner can be derived from modePermission phase, resources, held state, missing scoped entity, route silence, timeout, leave, fault or renderer. A sandbox externally ended without winner is not proof of committed completedWithoutWinner.

Select minimal independent owner-local classification of already supplied coherent and disclosure-authorized facts, not a simulator, Session state machine, end decision, terminal ledger or public wire validator. Trusted composition must independently bind one actual scenario incarnation and one recipient, matching immutable mode/roster context and prior retained evidence. No cross-incarnation/reconnect inference; the local candidate cannot verify authenticity, actual P11 or actual owner policy. Numeric ticks and participant IDs are not proof of authority. Actual owner authorization and custody remain mandatory.

## 2. Exact internal result/evidence variants

All records closed, readonly, no optional keys. Use candidate result names, not an approved public schema.

| Record | Exact fields |
| --- | --- |
| tModeResultCandidate | {kind:'win',winnerParticipantId} or {kind:'draw'} or {kind:'completedWithoutWinner'} |
| tCommittedModeEvidence | {kind:'committed',resultTick,result:tModeResultCandidate} |
| tModeOutcomeCandidate | tCommittedModeEvidence or {kind:'noCommittedResult'} or {kind:'unknown'} |
| tPriorModeEvidence | {kind:'none'} or tCommittedModeEvidence |
| tCurrentModeEvidence | {kind:'unknown'} or {kind:'coherentEnd',completedTick,terminal:tPriorModeEvidence} |

Minimal supported fixture subset: sandbox accepts committed completedWithoutWinner only; battleArena accepts win or draw only, with exactly two roster members. Sandbox uses one or two actual registry members, independently of shared config candidate fixed count2. Win winnerParticipantId is positive safe integer and member of same trusted two-member roster; no seat index, runtime character ID or assumed opponent. This is eligibility/shape validation of the selected subset, not a rule calculating victory or forbidding future approved mode variants. Result tick and coherent completedTick nonnegative safe integers, +0 only, resultTick<=completedTick when coherent end is supplied. No invented minimum tick or phase duration. ResultTick belongs to evidence envelope, not duplicated in result. No score, statistics, objective state, hidden loser facts, cause, command correlation, transport status, external end reason, session/run IDs, credentials or runtime payload. Win identity and result kind are disclosed together only under approved scope; no partial win variant with missing winner, fabricated draw or redacted winner.

## 3. Exact preparation and scope ordering

Candidate prepareScopedModeOutcome(roster, sources, participantId:unknown):tModeOutcomeCandidate. Use actual iParticipantRegistry; trusted sources has readonly modeKind and allowsOutcome(recipient):boolean|undefined, readPriorCommitted(recipient):unknown, readEndEvidence(recipient):unknown. The two readers are independent trusted facts for this recipient and incarnation; prior represents only previously verified committed evidence or explicit none, never a transport claim. Current coherentEnd represents a stopped/terminal coherent owner observation, not an asserted network timeout; unknown when evidence unavailable. These are fixture-local ports pending real composition. No write, retained cache, state transition or external I/O.

| Pass | Exact work |
| --- | --- |
| M-A | Validate participant ID and actual roster membership before touching sources; invalid/nonmember -> unknown, zero source calls. |
| M-B | Call allowsOutcome once. Literal false/undefined -> unknown, no mode read or evidence readers. Malformed trusted decision -> integrity fault. True authorizes whole outcome including winner identity or verified no-result fact; no implied grant from membership. |
| M-C | Check trusted modeKind and roster cardinality (sandbox1–2, battleArena2). Read/copy prior evidence once, strictly validate kind, tick, result and winner membership; malformed trusted fact faults before current reader. |
| M-D | Read/copy current evidence once; validate exact kind, coherent boundary tick, terminal variant and result tick<=boundary. Malformed/contradictory trusted evidence faults. |
| M-E | Classify using table below; return newly owned recursively frozen exact candidate. No owner calls except membership checks already needed for win validation, no publication or source alias. |

Use actual descriptor-safe readDefinitionRecord/hasExactDefinitionKeys/isDefinitionRevision, closed plain enumerable own data, no getter invocation, no symbols/extra keys/inherited executable objects. Internally reject malformed shape during copying, convert to coarse integrity Error at trusted boundary; trusted thrown exceptions propagate unchanged. No raw error payload or input in returned outcome. Nonmember/denied scope unknown is absence of disclosure, not downgrade of retained actual fact: helper never mutates prior evidence or stores replacement; future Match must preserve independently verified facts and separately enforce current scope. Malformed capability fault is not an ordinary unknown. No public trust of arbitrary wire payload, hostile Proxy or byte parser safety claim.

## 4. Terminal evidence precedence

| Previously verified committed | Current trusted observation | Outcome |
| --- | --- | --- |
| none | unknown | unknown |
| none | coherentEnd, terminal none | noCommittedResult |
| none | coherentEnd, committed valid | committed exact tick/result |
| committed | unknown | preserve prior committed exact tick/result |
| committed | coherentEnd, identical committed | preserve committed; independent copy |
| committed | coherentEnd, different result/tick | integrity fault |
| committed | coherentEnd, terminal none | integrity fault |

When prior exists and current coherentEnd boundary precedes prior resultTick, integrity fault even if terminal payload otherwise valid; a current coherent observation cannot regress behind retained verified result in the same bound incarnation. Compare exact discriminant, winner ID when present and resultTick, not object identity or JSON of untrusted data. No result replacement or best-effort choice on conflict. NoCommittedResult never synthesized from absence of a reader, undefined, prior none, scope denial or fault; only positive coherent terminal observation with explicit none. NoCommittedResult not cached as prior committed; helper does not implement external immutable end-receipt lifecycle or duplicate delivery. Actual terminal receipt/observed end retention, authority verification, current disclosure policy and conflicting receipt diagnostics stay Match-owned.

At most one outcome policy call, one modeKind read, one prior read, one current read, bounded actual registry membership checks (recipient and at most two winner occurrences) and cardinality check of actual immutable roster1–2. Fixed shallow records, no graph, no dynamic fields, no retained history. Compact owned result bounded by 512 logical bytes (ASCII JSON guard on reconstructed output only), not measured heap or actual 1104 envelope size. Output recursively frozen and independent across calls. No command, world, cost, native, clock, transport, event callback, Game tick or ranking effect.

## 5. Independent qualification seeds

Use actual createParticipantRegistry [1,2], separate sandbox [2]; independent literal trusted port fixtures and exact callback trace. Literal arena win1 at tick7, win2 at tick7, draw at tick8; sandbox completedWithoutWinner at tick0; coherentEnd tick9; prior identical or conflicting result/tick; prior committed plus unknown; explicit none plus unknown vs coherentEnd none; current boundary older than prior and result tick above current; max safe tick and participant IDs; invalid negative/signed-zero/nonfinite tick; winner nonmember, wrong mode/roster cardinality, extra winner on draw, missing winner, unsupported kind, command result masquerade, native/executable/extra/accessor/symbol/nonenumerable fields; denied/undefined policy, malformed truthy decision, invalid participant before source reflection, throwing sentinel per trusted reader; assert no evidence reads when denied and no current read after invalid prior. Literal expected copies, exact immutable nested shape and independent identities; no expected value computed by subject. Tests qualify representation/evidence precedence only, never actual P11 commitment. Full actual Q17 terminal result/authority, 1104 exact schema/delivery and interruption/recovery remain OPEN. Exact source lease and scenario counts in DC06.6. Next DC06.6 — qualification plan. No production changes or runtime tests in this packet.
