# 6.13 — Participants, Commands & Events

**Проект:** Rivet Paradox.
**Блок:** Game Foundation, 4/5.
**Дата:** 2026-12-06.
**Статус:** проектная архитектура, не реализованные контракты.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Contracts & Ownership](04-contracts-and-ownership.md), [Time](09-time-and-simulation-infrastructure.md), [Game Core](10-game-core-and-public-api.md), [World & Entities](11-game-world-and-entities.md), [Definitions](12-game-definitions-and-catalog.md), [Character](../02-game-design/02-character.md), [Interaction](../02-game-design/03-world-interaction.md), [Construction](../02-game-design/04-construction-system.md), [Machines](../02-game-design/07-machines-and-transport.md), [Logic](../02-game-design/09-logic-and-automation.md), [Modes](../02-game-design/14-game-modes.md), [MVP](../02-game-design/17-mvp.md).
**Reference:** [Blind feature/engine-math, 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Purpose

Define Game participant identity, semantic permissions/control, source-agnostic commands, bounded admission/ordering, held versus discrete state, command results, domain event publication and scope. No transport authority, external authentication, input device mapping, final payload schemas, final system sequence or implementation.

## 2. Evidence and alternatives

| Source | Evidence | Adaptation |
| --- | --- | --- |
| [Blind game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) | Typed intentions with participant ID; start/end continuous actions; Game rules determine firing/energy/availability; scoped state/events; commands required for recalculation | Preserve source independence and explicit control state |
| GD-GM07/13, GD-B11 | Game knows participants and permissions; collaborative edits subject to current rules | Distinguish ownership, access and control |
| GD-MT10–13 | Semantic control independent of source; multiple operators and autonomous devices | Control binding, revision and internal automation requests |
| ARCH-WORLD05 | Old-view requests need incarnation guard | Explicit separate admission context |
| ARCH-GAME09–12, ARCH-TIME16 | Admission != execution, committed step, held/discrete, publication after commit | FIFO, bounded queue, result contracts and event batch |

Blind documents describe target architecture; no implemented command/event system established by inspected source. Alternatives: immediate arbitrary mutations; device-driven input inside Game; generic message/event bus; typed participant intents, explicit Game-owned execution and committed event publication. **Selected last option.** Preserve source-agnostic Game; no adoption of network model before stage 7.

## 3. Invariants

Participant ≠ character ≠ external account. Ownership ≠ permission ≠ active control. Accepted ≠ applied. Only successful coherent tick commits outcomes and events. Held values are semantic state, one-shot intents are consumed once. Stable IDs scoped to timeline; opaque live incarnation protects old-view submissions. No hidden information from public correlation/order/rejection. State and events scoped by Game, not UI. No generic setState or external callback in mutation.

## 4. Decision register

| ID | Direction |
| --- | --- |
| ARCH-PCE01 | Participant Boundary |
| ARCH-PCE02 | Participant Identity & Membership |
| ARCH-PCE03 | Participant Data & Ownership |
| ARCH-PCE04 | Permissions & Control Separation |
| ARCH-PCE05 | Control Binding & Revision |
| ARCH-PCE06 | Control Revocation & Autonomous Effects |
| ARCH-PCE07 | Typed Command Envelope |
| ARCH-PCE08 | Runtime Admission Context |
| ARCH-PCE09 | Admission & Execution Separation |
| ARCH-PCE10 | Command Identity & Correlation |
| ARCH-PCE11 | Queue Ordering & Tick Eligibility |
| ARCH-PCE12 | Bounded Admission & Backpressure |
| ARCH-PCE13 | Discrete Intents |
| ARCH-PCE14 | Held & Continuous Control |
| ARCH-PCE15 | Validation Stages & Contextual Conflicts |
| ARCH-PCE16 | Result Contract & Pending Continuation |
| ARCH-PCE17 | Reason Codes & Disclosure |
| ARCH-PCE18 | Domain Events vs Technical Observations |
| ARCH-PCE19 | Event Envelope & Ordering |
| ARCH-PCE20 | Buffering & Coherent Publication |
| ARCH-PCE21 | Subscriptions & Reentrancy |
| ARCH-PCE22 | Participant Event Projection & Correlation Privacy |
| ARCH-PCE23 | Maintenance, Restore & History |
| ARCH-PCE24 | Module Ownership & Dependencies |
| ARCH-PCE25 | Verification & Handoff |

### 6.13.1. Participant Boundary (ARCH-PCE01)

Alternatives: Network peer as participant; player class tied to human/bot; character equals participant.

**Принято:** Participants is Game-owned semantic membership, affiliation, permissions, ownership/control relations and participant-specific rule state. No peer/account/connection/local-player/bot/device/transport fields or branch based on origin. Same semantic commands/rules for every participant. Identity and control persist independently of current character lifetime. Game mode supplies membership/permission policy; external caller authentication and mapping stay outside Game, stage 7.

Основания: GD-GM07/13; GD-C01; ARCH-GAME01/23; Blind game-flow.

Проверка: 6.23/27/33 and 7; equivalent source fixtures.

### 6.13.2. Participant Identity & Membership (ARCH-PCE02)

Alternatives: Use Entity ID as participant; reuse disconnected ID; global UUID.

**Принято:** Select separate positive safe integer tParticipantId, 0 invalid, nominal type candidate plus runtime validation. Initial roster from validated config, unique IDs scoped to logical Game timeline. Explicit membership initialization and mode-authorized lifecycle transitions only; baseline MVP roster fixed at creation, respawn does not allocate another participant. Later dynamic membership requires explicit operation, stable allocator/counter and mode policy; no automatic join/leave from external connection state. Retired IDs not reused within timeline; checkpoint preserves relevant membership and allocator if dynamic. Team ID distinct semantic namespace, optional if mode uses teams. No wall-clock/random ID dependency.

Основания: ARCH-WORLD03/04; GD-GM07/12; ARCH-GAME04.

Проверка: 6.23 membership policy; 6.25 state; duplicate/foreign IDs.

### 6.13.3. Participant Data & Ownership (ARCH-PCE03)

Alternatives: One mutable player object with character, resources and all entities; permission cache as truth.

**Принято:** Participant registry stores semantic identity, membership status and affiliation; owned facts have one writer. Character domain owns character condition/pose; modes/resources own scores, budget, spawn rules; construction/other domain owns asset ownership assignments with checked participant/team reference; Participants owns control grants and permission evaluation composition, not duplicate asset map as independent truth. Read indexes may be derived. Participant record does not contain raw ECS/Physics handles or UI selection. Public views scope-filtered per Game rules.

Основания: ARCH-CO01/08; ARCH-WORLD09; GD-GM07/15; GD-I05/06.

Проверка: 6.15/16/23 write matrix and ownership tests.

### 6.13.4. Permissions & Control Separation (ARCH-PCE04)

Alternatives: Owner controls every actuator; team grants all rights; arbitrary role strings authorize.

**Принято:** Separate membership, ownership, affiliation, access permission and active control. Authorization is Game rule evaluation over participant, target, action, current context and mode, not a single isOwner flag. Default deny unsupported operations. Shared building can allow a non-owner to edit under explicit rules; control seat occupancy doesn't grant unrestricted editing or budget ownership. No universal ACL engine or external authentication in Game. Domain validates reach, equipment, phase, resources, target state and data sufficiency; no client-supplied permission result.

Основания: GD-GM07/13; GD-B06/08/11; GD-MT12; ARCH-GAME10.

Проверка: 6.15/16/18/23/27 allow/deny and stale permission tests.

### 6.13.5. Control Binding & Revision (ARCH-PCE05)

Alternatives: Global controlledEntity; one participant owns entire machine; retained input transfers to next seat.

**Принято:** Game owns explicit control binding records with participant, semantic target/interface/channel scope and logical binding revision. Multiple operators may control distinct permitted interfaces on same machine; exclusivity or arbitration per interface, not blanket one-controller-per-machine. Initial MVP one primary direct control binding per participant, optional additional domain channels only with justified need; seat/character selection and remote in-world control semantics 6.15/18. Rebind/revoke increments checked logical revision and neutralizes affected held state; pending commands referring to old binding fail revalidation. Same physical body remap does not itself revoke semantic binding. Persist active binding and revision needed for continuation; runtime incarnation separate.

Основания: GD-MT10–13/16; GD-I04; ARCH-WORLD05/11.

Проверка: 6.15/18/25 control transfer, destruction and respawn.

### 6.13.6. Control Revocation & Autonomous Effects (ARCH-PCE06)

Alternatives: Reuse last throttle forever after seat destruction; treat automation as network participant; reset all devices on UI blur.

**Принято:** Release/reset direct control on semantic revocation (seat exit, loss of eligibility, target removal, rule transition as defined), before next affected effect. Do not invent transport disconnect or device focus event in Game; external adapter sends ordinary neutralization intents when appropriate. Autonomous controllers act via domain-owned internal signal/action requests sharing actuator rules, not fake Participant ID or arbitrary public command bypass. Distinct sources may require domain arbitration; exact priority policy 6.18/20. Ownership/permission may remain after control revoked. Revoking one binding does not zero unrelated operators/automation.

Основания: GD-MT10–13; GD-LA01; ARCH-TIME16; ARCH-GAME01.

Проверка: 6.18/20/29/33 neutralization and arbitration fixtures.

### 6.13.7. Typed Command Envelope (ARCH-PCE07)

Alternatives: String action plus any payload; keydown events; one universal mutate command.

**Принято:** Use discriminated union of known semantic command kinds, each with participantId and owner-defined immutable payload. Define per-kind leaf contracts in commands/intents/ (or split by owner need), semantic target IDs/definition refs, units and optional binding revision where applicable. Domain handlers remain in owners, no commands→runtime domain import. Reject unknown kind/fields and unsafe values, no source metadata, timestamp, packet, device button, camera object or raw solver handle. Public iGameCommand aggregate only, leaf types can be used by domain without importing aggregate registry/core. No scripting API or arbitrary setState.

Основания: ARCH-GAME10/23; ARCH-DEF03/13; ARCH-WORLD03; TS-ST11.

Проверка: 6.15–24 payload schemas and validation.

### 6.13.8. Runtime Admission Context (ARCH-PCE08)

Alternatives: Numeric ID alone across restore; persist runtime token; require network epoch.

**Принято:** Resolve ARCH-WORLD05: submitCommand(command, context) candidate separates semantic command data from opaque current instance/incarnation admission context acquired via scope-safe Game read/capability. Runtime checks token identity even with TS bypass; all external submissions use current context, retained view actions carry context from original read, not refreshed blindly. Same numeric ID after replacement may represent different entity; wrong instance/stale context rejects before enqueue. Context is not serialized, not external authentication, no source/transport field. Snapshot pending commands have validated logical content and are bound internally to restored candidate; exact public shape and scoped issuance 6.27/33. Binding revision separately protects same-incarnation control reassignment.

Основания: ARCH-WORLD04/05; ARCH-CO06/07/16; ARCH-GAME14/15.

Проверка: 6.26/27/33 stale branch, wrong instance and restore tests.

### 6.13.9. Admission & Execution Separation (ARCH-PCE09)

Alternatives: Immediately mutate gameplay; promise admission guarantees placement; reject invalid command by crashing tick.

**Принято:** Admission synchronous at safe ready boundary: check lifecycle/incarnation, bounded shape, participant membership and cheap eligibility, known references where required, queue/cost capacity. Copy/normalize retained command into owned queue. Return accepted with Game-issued command ID and earliest eligible tick, or explicit rejected reason; no gameplay action performed yet. Admission changes pending continuation state only, not completedTick or world gameplay facts. Recheck all context-dependent preconditions at execution against actual current state; admission cannot reserve resources or ownership unless explicit future domain rule. Paused rejects new admission per 6.10; no reentrant admission during protected phases/publication.

Основания: ARCH-GAME08–10; ARCH-CO07/09–11/15; GD-B08.

Проверка: 6.14/16 admission-vs-apply tests, alias and pause.

### 6.13.10. Command Identity & Correlation (ARCH-PCE10)

Alternatives: Client message ID used as Game identity; dedup by payload hash; global event UUID.

**Принято:** Game assigns monotonically increasing positive safe integer commandId on successful admission, scoped to logical timeline; validate exhaustion before enqueue. Rejection does not consume ID or mutate pending queue. Accepted command identity is distinct from participant/entity IDs and external request IDs. External consumer correlates its request with accepted result, no wire acknowledgement or automatic idempotency; repeating same payload is another attempt. Persist next command allocator and pending IDs, restore may fork; runtime context distinguishes abandoned future. Scope-filtered outcomes carry only own/authorized correlation, not global sequence gaps of hidden activity (see decision 22). No duplicate/replay transport policy in Game.

Основания: ARCH-WORLD04/05; ARCH-TIME18; ARCH-CO09; ARCH-GAME23.

Проверка: 6.25/26/27/33 correlation, exhaustion and duplicate attempts.

### 6.13.11. Queue Ordering & Tick Eligibility (ARCH-PCE11)

Alternatives: Wall arrival timestamps; backend ECS order; arbitrary priority/round-robin.

**Принято:** Baseline one Game-owned FIFO by accepted logical sequence across participants at safe admission boundaries; accepted at committed tick k eligible for transition k→k+1. Seal the batch at tick preflight, no new admission during step. Commands already queued process in sequence with execution-time validation, within explicit command phase(s) of 6.14. A later command must observe preceding committed-in-phase semantic changes or explicitly fail/defer according to final domain phase contract; do not mark applied before actual effects commit. No automatic reordering by type or participant, no wall timestamps. If required multi-phase domain operations conflict, 6.14 defines explicit deterministic conflict ordering/reservations; no false transaction claims.

Основания: ARCH-TIME04/08/16; ARCH-ECS13/14; GD-B11.

Проверка: 6.14 conflict/order tests; no silent reordering.

### 6.13.12. Bounded Admission & Backpressure (ARCH-PCE12)

Alternatives: Unbounded pending queue; discard oldest accepted command; always guarantee release in full queue.

**Принято:** Bound pending count, per-participant share, payload bytes/complexity and estimated operation units before retention; whole admitted batch intended for next tick, no implicit multi-tick backlog baseline. Exact caps and weighted costs measured (Blueprint expansion/topology cost need separate bounds), not final numbers. Reserve bounded capacity for neutralization/release commands so normal edits cannot consume it; same FIFO, no priority leapfrogging. If even reserve exhausted, explicit rejection, no silent loss or guaranteed acceptance; adapter must track failure/retry safe boundary, domain revocation independent of queue. Queue overflow doesn't revoke accepted commands or skip ticks. If batch cannot safely complete within validated contract, fault/reject explicitly rather than partial false success; 6.14 defines feasibility and any reviewed bounded deferred operations.

Основания: ARCH-TIME11/16; ARCH-CO07/10; ARCH-DEFR09; GD-B08.

Проверка: 6.14/24/29/33/39 saturation, cost and release tests.

### 6.13.13. Discrete Intents (ARCH-PCE13)

Alternatives: Repeat jump/place/fire every physics substep; drop click on zero ticks; silently merge identical commands.

**Принято:** Discrete command requests a single semantic attempt (placement, remove, interact, jump where applicable, one-shot action). Consume once in successful tick command phase, produce terminal applied/rejected outcome when committed; effect may begin a longer domain process, not guarantee eventual success of all consequences. Do not repeat on additional substeps or multiple Game ticks per render callback. Zero ticks retain pending. No generic coalescing or automatic retry; repeated request deliberate new admission. UI cancellation before submit is external; no universal cancel of committed mutation, explicit domain inverse/cancel operation when supported.

Основания: ARCH-TIME16; ARCH-PHY09/10; ARCH-CO16; GD-B07/10.

Проверка: 6.14/16/21 one-shot and long-process fixtures.

### 6.13.14. Held & Continuous Control (ARCH-PCE14)

Alternatives: One move command per frame; maintain keyboard key state; auto-repeat fire from input.

**Принято:** Separate semantic held/control state from discrete queue. Candidate setControlValue(channel, value) and setActionActive(action, active) intents with binding revision, finite normalized values and explicit neutral state; changed values admitted/applied at tick boundary. Start/end update held state, Game derives repeated behavior and cooldown/energy rules each allowed tick; no consumer repeats held action as fake discrete execution. Within same batch updates processed in FIFO; final held value at control sampling phase determines continuous effect, so start+end before sample can yield no held effect. Use separate discrete action for meaningful tap. Repeated same held value may be valid no-op, outcome explicit. No physical input maps or wall timeout in Game.

Основания: Blind game-flow Commands; TS-ST11; GD-MT10; ARCH-TIME16.

Проверка: 6.14/15/18/21/29 zero/multiple steps and start-end tests.

### 6.13.15. Validation Stages & Contextual Conflicts (ARCH-PCE15)

Alternatives: Use UI preview as permission; prevalidate once; reject whole tick for any normal command failure.

**Принято:** Bounded structure/normalization at admission; runtime target kind, binding revision, membership/permission, mode, availability, geometry, resources and current domain constraints checked at execution. Each owner validates before mutation, prepares needed changes, performs coherent domain operation at safe phase. Normal individual rejection is terminal command result, not Game step fault; later commands may still execute. Do not silently roll back earlier successful actions or imply batch atomicity. Unexpected partial mutation faults Game, no committed outcomes/events for uncommitted tick; last good checkpoint independent. Exact structural operation commit, resource accounting and conflict precedence 6.14/16/17.

Основания: GD-B03/08/11; ARCH-CO10/11; ARCH-GAME09; ARCH-PHY17.

Проверка: 6.14/16 contention, rejected mutation and partial fault fixtures.

### 6.13.16. Result Contract & Pending Continuation (ARCH-PCE16)

Alternatives: Return boolean only; emit success at admission; every accepted result guaranteed delivery.

**Принято:** Distinguish synchronous admission result, terminal committed command outcome and Game step result. Candidate applied/rejected outcome with command correlation, completed tick and owner-local reason/details; applied includes valid no-op or initiation when documented, not promise of later external result. If Game faults/disposes/replaces timeline before commit, accepted pending IDs are not claimed applied; lifecycle/maintenance status invalidates obsolete pending observations, no synthetic success or guaranteed terminal delivery. Checkpoint contains accepted unexecuted commands and held/control state as continuation; capture at safe boundary may differ within same tick after admission, tick alone not unique checkpoint identity. History policy 6.26 defines capture boundary and pending inclusion.

Основания: ARCH-GAME09/10/13/16; ARCH-CO09/15/17; ARCH-TIME18.

Проверка: 6.14/25/26 outcomes, pending capture and replacement.

### 6.13.17. Reason Codes & Disclosure (ARCH-PCE17)

Alternatives: Localized string from Game; return hidden blocker ID; raw exception stack to participant.

**Принято:** Expected admission/execution reasons stable typed owner codes (invalidCommand, notPermitted, staleContext, queueFull etc as candidates). Domain-specific rejection facts only if participant allowed to know; map hidden target existence/permission/sufficiency to non-revealing public rejection where needed. Distinguish invalid caller input and unexpected invariant/native faults; no localization or console logging. Full maintenance diagnostics separately scoped, no internal stack or hidden fields in participant event. App translates known codes. Avoid universal Result hierarchy; exact taxonomy refined per domain.

Основания: ARCH-CO11/12; ARCH-GAME12/23; ARCH-PR15.

Проверка: 6.27/35/39 existence oracle and fault tests.

### 6.13.18. Domain Events vs Technical Observations (ARCH-PCE18)

Alternatives: Raw Rapier event is damage; event bus drives every system; expose UI notifications.

**Принято:** Events represents committed semantic facts: participant/control changes, command outcome, entity/connection changes, damage/effects, mode result as appropriate. Physics contacts and ECS observations are internal technical inputs, not automatically public events. Domain owners create typed event candidates from validated operations, execution coordinator buffers and commits. State remains authoritative; events not mandatory internal orchestration or replay event sourcing. No event dispatch to external listeners before coherent boundary; no hidden gameplay mutation in subscriber. Public events describe actual facts, not speculative request or presentation effect.

Основания: ARCH-GAME12; ARCH-PHY14; ARCH-ECS18; ARCH-CO15; Blind game-flow.

Проверка: 6.14/21/27 event conversion and state agreement.

### 6.13.19. Event Envelope & Ordering (ARCH-PCE19)

Alternatives: Global timestamp; unordered callbacks; event ID as persistent global GUID.

**Принято:** Event candidates discriminated by kind and typed owner payload; committed full batch associates completedTick and coherent boundary context, internal ordinal within batch; optional commandId when causally relevant, spontaneous effects need no command. Full event sequence follows explicit owner/system phase and defined tie order, not raw solver/Map ordering where significant. Maintenance/restore may publish separate state-replaced notification (not replay all historical events) at same/different tick with new incarnation. Runtime batch identity separate from persisted logical tick; if logical event counter affects continuation or replay it must be persisted explicitly, no required global event ID. Participant projections use their own ordered visible sequence with no hidden count/gaps.

Основания: ARCH-TIME04/18; ARCH-GAME12/14; ARCH-ECS14; ARCH-CO15.

Проверка: 6.14/26/27 order, same-tick and restore tests.

### 6.13.20. Buffering & Coherent Publication (ARCH-PCE20)

Alternatives: Global unbounded event log; publish while solver steps; drop command outcomes to fit.

**Принято:** Per-step bounded candidate event buffer owned by Game instance; required outcomes and gameplay facts budgeted with admission/domain workload; no silent drop of required facts. Excess optional diagnostics only under explicit aggregation/overflow semantics, never alter rules. If required data cannot be safely represented before commit, explicit fault/recovery, not claim complete tick. Commit state and completedTick, finalize independently owned event batch, then publish. Prepare required event data before commit; postcommit delivery failures separate. No per-frame full event history; bounded retention only if explicit consumer need 6.26/27. Ordinary reads allowed only coherent state; admission not an event publication required for every request.

Основания: ARCH-CO08/10/15; ARCH-GAME09/12/16; ARCH-PHY14.

Проверка: 6.14/26/39 buffer pressure and commit ordering.

### 6.13.21. Subscriptions & Reentrancy (ARCH-PCE21)

Alternatives: Global emitter; listener calls step or edits world; one exception cancels all.

**Принято:** Scoped synchronous subscribeEvents and subscribeParticipantEvents return idempotent unsubscribe. Instance owns listener registry, bound counts as needed. Snapshot subscriber order at batch publication, new subscriptions not receive current batch; unsubscribe during delivery deactivates pending call safely, repeated unsubscribe no-op. No reentrant mutating Game operation (submit/step/restore/pause/dispose) during protected phase/publication; return explicit rejection. Reads may access committed state, no borrowed mutable data. Isolate synchronous listener exceptions, continue eligible listeners, report delivery diagnostics without undoing completed tick; synchronous listener contract, async work external after return. Disposal clears refs; successful restore invalidates old scoped subscriptions/bindings or requires explicit rebind, chosen baseline rebind, state-replaced notification through approved lifecycle result/context rather than leaking old batch. No guaranteed external delivery/exactly-once networking.

Основания: ARCH-CO14–16; ARCH-GAME12/14; ARCH-TIMER11.

Проверка: 6.26/27/33/39 listener exceptions, unsubscribe, reentrancy.

### 6.13.22. Participant Event Projection & Correlation Privacy (ARCH-PCE22)

Alternatives: Send full event then hide in UI; leak global sequence gaps and hidden rejection reason.

**Принято:** Game derives participant event DTOs before delivery, using authorized scope and event-time eligibility plus committed-boundary availability rules; exact per-kind visibility 6.27, conservative omit/redact when unknown. No direct full-event reference, hidden entities/counts/causal IDs or unrestricted owner info. Internal global commandId is maintenance/full correlation; public admission returns scoped opaque correlation token or participant-local correlation key bound to logical command (selected candidate participant-local monotonic counter, persist when used for continuation; no global sequence exposed in scoped admission/outcome). Full maintenance may read internal ID via separate trusted capability. Scoped ordering is dense within visible batch, omit empty batch by default; no claim timing side-channel elimination. Revocation can prevent later delivery even for earlier observed data; exact policy reviewed. Limited Game never expands visibility.

Основания: ARCH-GAME11/12/15/23; ARCH-COR12; Blind information availability.

Проверка: 6.27/7 leakage tests and correlation counter schema.

### 6.13.23. Maintenance, Restore & History (ARCH-PCE23)

Alternatives: Serialize callbacks; replay old events automatically; old command from abandoned timeline accepted.

**Принято:** Checkpoint continuation includes roster/membership, control grants/revisions, held values, pending command data/ordering/counters and required owner process state. Runtime admission context/subscriptions, external request IDs, UI state and delivery diagnostics not continuation. Restore candidate validates membership/refs/queue bounds and rebinds internal pending commands; new context invalidates stale external submissions and old correlation observations. Preserve history branch semantics 6.26; no replay of old public events merely by restoring. Re-executed future ticks can generate new committed events in new context, no implicit side-effect dedup guarantee. Limited apply semantics and pending invalidation 6.27, not network reconciliation.

Основания: ARCH-CO17; ARCH-GAME13–16; ARCH-WORLD05; ARCH-TIME18.

Проверка: 6.25–27 next-step, stale context, held state and event tests.

### 6.13.24. Module Ownership & Dependencies (ARCH-PCE24)

Alternatives: Participants imports Game core; command union imports handlers; Events imports all systems.

**Принято:** Participants owns roster/control/permission contracts and operations; commands owns envelope/queue/admission helpers and result contracts; events owns committed envelope/buffer/subscriptions/projection contracts. Game core/systems coordinate execution, pass narrow domain validation/handler inputs, no universal dispatcher framework. Commands may import participant/world/definition leaf contracts; events may import command outcome and semantic leaves; participants never imports commands/events; lower domain implementation uses specific leaf intents/events where justified, aggregate contracts do not import runtime owners. Abstract graph §5, no root self-barrel, no new platform dependencies.

Основания: ARCH-GAME19/20; ARCH-WORLD08/21; ARCH-DEF20; ARCH-MD14/18.

Проверка: 6.14/41 file DAG and dependency checks.

### 6.13.25. Verification & Handoff (ARCH-PCE25)

Alternatives: Implement now; test only nominal command path; define network protocol now.

**Принято:** Plan headless fixtures covering independent participants/worlds, ownership vs control, shared editing conflict, stale binding/incarnation, zero/multiple steps, full queue/release reserve, expected reject vs fault, scoped outcome/privacy, listener errors, restore pending and held state, bounds and static dependencies. Actual payloads and handler order 6.14–24, scope 6.27, external input/Match 6.29/33, test plan 6.39. No code, tests, dependency changes or network authority/protocol/reconciliation design in 6.13. Reference Blind read-only.

Основания: GD-MVP18; ARCH-PR17/18; ARCH-GAME24.

Проверка: 6.39/41/42; 9/11/13 implementation evidence.

## 5. File organization & dependencies

Projected tree, no source files created. Domain payload leaves grouped by semantic responsibility; add only actual consumed kinds.

```text
game/src/
├── participants/
│   ├── identity/
│   │   ├── participantId.types.ts
│   │   └── validateParticipantId.ts
│   ├── participant/
│   │   ├── participant.types.ts
│   │   └── participantRegistry.ts
│   ├── permissions/
│   │   ├── permission.types.ts
│   │   └── evaluatePermission.ts
│   ├── control/
│   │   ├── controlBinding.types.ts
│   │   ├── controlState.types.ts
│   │   ├── controlRegistry.ts
│   │   └── revokeControl.ts
│   └── index.ts
├── commands/
│   ├── intents/
│   │   ├── characterCommand.types.ts
│   │   ├── interactionCommand.types.ts
│   │   ├── constructionCommand.types.ts
│   │   ├── controlCommand.types.ts
│   │   └── functionalCommand.types.ts
│   ├── command.types.ts
│   ├── commandContext.types.ts
│   ├── commandResult.types.ts
│   ├── commandId.ts
│   ├── validateCommand.ts
│   ├── commandQueue.ts
│   ├── admitCommand.ts
│   └── index.ts
└── events/
    ├── facts/
    │   ├── participantEvent.types.ts
    │   ├── worldEvent.types.ts
    │   ├── constructionEvent.types.ts
    │   ├── functionalEvent.types.ts
    │   └── modeEvent.types.ts
    ├── event.types.ts
    ├── eventBatch.types.ts
    ├── eventBuffer.ts
    ├── eventSubscription.ts
    ├── projectParticipantEvents.ts
    └── index.ts
```

35 candidate files. Public root @game reexports selected participant IDs, command DTO/results and scoped event contracts, not queues/registries/permission mutation. Leaf contracts in intents/facts may split as domain needs become known. No all-domain runtime imports in aggregate types. Command execution handlers remain inside owning domains; actual coordinator systems/6.14. Pure permission evaluation receives mode/domain facts or narrow ports, does not import modes implementation. Event projection receives authorized scope policy and relevant facts from Game state owner; no events→state runtime import, no event system computes visibility from rendering.

| Consumer | Allowed providers (selected direct edges) |
| --- | --- |
| game core / systems | participants, commands, events, world, definitions and owner domain operations |
| events | commands result contract leaves, participants/world/definitions semantic contract leaves |
| commands | participants public internal identity/control/permission capabilities, world/definitions semantic contract leaves |
| participants | world/definitions semantic contract leaves where needed |
| world | definitions identity only per 6.11/12 |
| definitions | no reverse imports |
| owner domain implementations | required participant/world/definition operations and specific command/event contract leaves, never aggregate dispatcher or event publisher |
| all three modules | necessary neutral @engine types/pure operations only as justified |

```mermaid
flowchart TD
    G["game / systems"] --> P[participants]
    G --> C[commands]
    G --> E[events]
    G --> W[world]
    G --> D[definitions]
    E --> C
    E --> P
    E --> W
    E --> D
    C --> P
    C --> W
    C --> D
    P --> W
    P --> D
    W --> D
```

Abstract group graph checked, not actual file dependency proof. Domain handlers excluded from lower graph because their allowed edges are to contract leaves and dependencies refined at 6.14–24. No lower module imports game core or systems, commands does not import events, participants does not import commands or events, events does not import runtime domain owners. Game core passes narrow dependencies; no universal context exposed. Tests projected under game/tests/{participants,commands,events,integration}; no scaffolding.

## 6. Participant and control model

| Fact | Owner | Notes |
| --- | --- | --- |
| Participant identity / membership / affiliation | participants | Distinct from entity and external identity |
| Character health, equipment, movement | character | Character may be replaced during respawn |
| Object ownership | domain owner of object | Checked participant/team reference; no duplicated truth |
| Mode phase/permissions/resources/results | modes/resource owner | Rules context supplied to permission evaluation |
| Active direct control binding | participants/control | Target/interface and logical binding revision |
| Held values for binding | participants/control or explicit owner-local control state | Single writer; neutralization on revocation |
| Autonomous signal/control requests | automation/signals/machines | Domain-owned, no fake participant |
| Physical execution | relevant Game domain + Engine | Control intent never direct solver mutation |

Illustrative contract candidates:
```ts
type tParticipantId = number; // validated positive safe integer; nominal candidate

interface iControlBinding {
  readonly participantId: tParticipantId;
  readonly targetEntityId: tEntityId;
  readonly interfaceKey: string;
  readonly revision: number;
}
```

Actual interface and revision namespace chosen with 6.15/18; revision validated and increments without overflow. Baseline fixed initial roster for MVP, no external connection state. Membership change extension only mode-authorized. A binding can grant access to specific channels, not every operation on entity. Multiple operators of a machine may control distinct interfaces. On binding revocation old held values neutralized and pending commands rechecked; unaffected channels/automation persist. Control changes may follow semantic destruction/seat exit/respawn, not native handle replacement alone.

## 7. Command contract and timing

Illustrative public shape:
```ts
type tGameCommand =
  | { readonly participantId: tParticipantId;
      readonly kind: 'setControlValue';
      readonly payload: iSetControlValueIntent }
  | { readonly participantId: tParticipantId;
      readonly kind: 'setActionActive';
      readonly payload: iSetActionActiveIntent }
  | { readonly participantId: tParticipantId;
      readonly kind: 'placePart';
      readonly payload: iPlacePartIntent };

// Opaque current instance/incarnation context, obtained from Game.
// No portable encoding, no transport identifier.
submitCommand(command: tGameCommand, context: iGameCommandContext): tGameCommandAdmission;
```

Other command kinds added by owner needs: move/jump/interact, mount/edit/remove, connect/disconnect, seat/control, configure device/links, Blueprint recreate. Do not approve final names or fields here. No keyboard events, wall timestamp or target native ref. Held control payload includes semantic channel/value and relevant binding revision. PlacePart references exact definition/config and semantic placement context, no raw collision objects. Public admission result uses scope-safe correlation, not global sequence leak. Full internal pending command contains Game commandId, participant-local correlation where applicable, normalized payload, earliest eligible tick, binding revision if relevant.

```ts
type tGameCommandAdmission =
  | { readonly kind: 'accepted';
      readonly correlation: tParticipantCommandCorrelation;
      readonly earliestTick: number }
  | { readonly kind: 'rejected';
      readonly reason: tCommandAdmissionReason };

type tCommandOutcome =
  | { readonly kind: 'applied';
      readonly correlation: tParticipantCommandCorrelation;
      readonly completedTick: number }
  | { readonly kind: 'rejected';
      readonly correlation: tParticipantCommandCorrelation;
      readonly completedTick: number;
      readonly reason: tCommandExecutionReason };
```

Names illustrative; full maintenance outcome may contain internal ID separately. Participant-local correlation checked safe integer, scoped participant/timeline and runtime context; persist counter as continuation if used. Do not expose global sequence through public admission; no automatic dedup of repeated request. Accepted means pending, not guaranteed final application/delivery. Expected individual execution rejection can be committed as result without world change for that command, while tick completes. Unexpected partial integrity fault prevents normal commit and outcome delivery; no assumption of atomic batch rollback.

### Admission, execution, commit

```mermaid
flowchart TD
    A["submitCommand at safe boundary"] --> V["Validate context / participant / bounded payload / capacity"]
    V -->|rejected| R["Admission rejection"]
    V -->|accepted| Q["Owned pending FIFO; scoped correlation"]
    Q --> S["Seal batch at next Game.step"]
    S --> K["Execute in defined phase/order; revalidate current context"]
    K -->|expected rejection| O["Candidate rejected outcome"]
    K -->|valid operation| M["Apply controlled domain change"]
    M --> O2["Candidate applied outcome + domain facts"]
    M -->|integrity fault| F["Faulted Game; no false tick completion"]
    O --> C["Coherent tick commit"]
    O2 --> C
    C --> E["Publish scope-filtered committed batch"]
```

At committed tick k, accepted command eligible for k+1; exact effect phase 6.14. Pending queue mutation is continuation state, not completed world action; checkpoint after admission at same tick may differ. Preflight step can reject without consuming batch. No new external admission during protected step/publication. Game assigns global FIFO sequence privately, not based on physical timestamps; per-participant quota and weighted complexity protect fairness/bounds. Baseline whole admitted batch next tick, no silent drop/defer; exact structural phase ordering, long-running operations and limits defined in 6.14/16/24. If future operation intentionally spans ticks, its committed initiation and domain process state distinguished from eventual completion.

### Example: contested edit

At tick 40 A and B have permission to request removal of the same part. Both pass cheap admission, queue A then B. On tick 41, A's authorized operation removes the part; B's execution validation finds target no longer valid and rejects (assuming A succeeds and phase order supports this). Tick 41 commits one applied outcome and one rejected outcome. B receives scope-safe reason, not hidden full-world details. If A fails, B may still succeed depending on current rules. Exact structural conflict/reservation schedule 6.14/16, no global lock or claim all edits atomic.

### Held vs discrete

| Input pattern | Game interpretation |
| --- | --- |
| No ticks after accepted discrete command | Pending; no application yet |
| Several ticks after one discrete command | One attempt, not repeated each tick/substep |
| Hold value applied at tick k | State used by allowed subsequent ticks until changed/revoked |
| Start then end in same batch before sampling | Final neutral held state; meaningful tap uses discrete intent |
| Release rejected due to normal queue saturation | Reserved bounded capacity available if possible; explicit failure if unavailable |
| Semantic control revocation | Neutralize affected direct channels regardless of pending release queue |
| Pause | New admission rejected, existing pending/held state preserved unless explicit rule |
| Resume | External adapter resynchronizes needed controls before new steps; no wall timeout or automatic transport reset |

Game does not promise release will always fit into bounded queue. Reserve capacity and external retry handling must be tested. For standalone scheduling, consumer can stop stepping until required resynchronization is accepted; shared-context policy 6.33/7, not imposed on Game. No dropped accepted commands, no silent expired held state. Domains determine cooldown, energy and ongoing action continuation.

## 8. Event and subscription contract

| Category | Examples (candidates) | Owner |
| --- | --- | --- |
| Command outcome | Applied/rejected | commands + execution coordinator |
| Participant/control | Binding changed/revoked | participants |
| Entity/world | Created/removed | world/domain owner |
| Construction | Connection created/broken, affected topology | construction |
| Functional | Device state transition, supported signal/energy event | domain owner |
| Damage/combat | Damage applied, destruction, attack result | damage/combat |
| Mode | Phase transition, result | modes |

Events are semantic committed facts, not every numerical update. Query/read state provides continuous values as needed. Domain event payloads must be data only, no raw solver objects, no references to live stores. Internal event candidates ordered by explicit execution phase and significant tie rules. Committed batch associated with completed tick and runtime incarnation; internal order not a publicly visible global sequence. Candidate fields kind/payload, optional authorized cause/correlation, scope-safe batch context. A committed tick may have no public events. Full batch is maintenance capability; participant batch separately projected, omit empty batch by default. No automatic replay on subscribe or restore.

Publication after commit:
1. Prepare required event facts/outcomes and validate bounded buffers before coherent commit.
2. Commit state/tick and finalize independent batch; no subsequent listener failure changes result.
3. Derive participant-specific visible batch according to Game rules and relevant event-time/current availability (6.27).
4. Invoke synchronous eligible subscribers in stable registration order, isolate synchronous exceptions, continue others, report neutral diagnostics.
5. Exit publication guard; next mutating call may be submitted.

Reads during publication see committed state; no reentrant mutation. Subscription registration during publication does not receive in-progress batch. Unsubscribe idempotent and can deactivate not-yet-called listener. Dispose/restore cannot reenter during callback. Successful restore invalidates old subscriptions and contexts; caller rebinds using new context; no old event replay. Explicit lifecycle result/approved replacement notification path 6.26/27. No async listener promise awaited; consumer owns async work/error handling. No exactly-once delivery promise beyond ordinary in-process invocation policy. Do not retain subscriber callbacks in snapshot/history.

## 9. Availability & checkpoint boundary

Public command context is opaque runtime guard, not proof of authorization. Full in-process capability trusted by owner; external auth/mapping separate stage 7. Full state and internal ordering may be available only to maintenance capability. Participant outcome must not reveal hidden target existence, hidden causes, other participants' commands or global command sequence gaps. Public correlation is per participant, not full global ID. Visible event ordering dense per delivered batch, no hidden count. No claim to eliminate all timing side channels. Exact projection rules and limited data sufficiency 6.27.

| Continuation data | Full checkpoint | Notes |
| --- | --- | --- |
| Roster and affiliation | yes | Semantic IDs |
| Ownership, resource and mode facts | yes via owners | Single source |
| Control bindings/revisions and held values | yes | Needed for next tick |
| Accepted pending commands and allocators | yes | Order, normalized payload, correlation |
| Domain process timers and queued effects | as required | Owner schemas |
| Runtime incarnation/context tokens | no | Reissued on replacement |
| Event subscriber registry / external request map | no | Runtime/external owners |
| Delivered events / diagnostics | not required by default | History/log contract separately |

Capture only coherent safe boundary; admission changes continuation without advancing tick, so snapshot identity must account boundary or documented capture policy. Restore revalidates pending data and refs, internally binds to restored candidate; prior external token and abandoned correlation observation invalid. No automatic replay/dedup/transport logic. History and limited state specifics 6.25–27.

## 10. Verification and handoff

| Future test | Expected result |
| --- | --- |
| Same participant command from different external fixtures | Same semantics, no source branch |
| Wrong participant, ownership not equal control | Explicit rule rejection |
| Shared edit permissions | Valid collaborator succeeds, unauthorized denied |
| Respawn/seat change | Participant identity persists, binding revision changes |
| Old binding after control transfer | Pending execution rejected; old held values neutral |
| Two Games / same numeric IDs | Old/wrong context rejected |
| Restore old timeline with reused ID | Old external request rejected |
| Accept then zero ticks | Pending retained; no success claimed |
| Two discrete commands and multiple substeps | Each attempted once per declared execution |
| Held start/end ordering | Final sample value per policy, no device dependencies |
| Competing edit/resource use | Sequential contextual validation, no double spend |
| Queue quota/reserve and oversized payload | Bounded explicit rejection; accepted queue retained |
| Normal individual rejection | Tick may commit, appropriate terminal result |
| Unexpected partial mutation | Fault, no false tick/outcome commit |
| Listener throws/reenters/unsubscribes | Committed tick unchanged, eligible listeners handled |
| Scope-filtered results and event order | No hidden facts/global ID gaps in DTO |
| Pending/held checkpoint next step | Correct restored continuation and new context |
| Invalid/untrusted command shape | Bounded validation, no executable payload |
| Static graph | No platform/source imports, no reverse dependency cycles |

All tests planned, not executed. 6.14 exact system phases, batch budget/commit and write matrix; 6.15–24 owner commands/facts, permissions and runtime state; 6.25/26 continuation and history; 6.27 availability/correlation scope; 6.29 input mapping/release retry; 6.33 Match lifecycle/rebind; 6.35 UI feedback; 6.39 test plan; 6.41/42 graph/contracts/review. Stage 7 only external authority/transport requirements. No installation or implementation.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-PCER01 | Participant conflated with external identity/role | Critical | 6.33/7/12 |
| ARCH-PCER02 | Ownership incorrectly grants all control/permissions | Critical | 6.15/16/18/23 |
| ARCH-PCER03 | Old incarnation or binding targets new object/operator | Critical | 6.26/27/11 |
| ARCH-PCER04 | Held state persists after semantic revocation | Critical | 6.15/18/20/11 |
| ARCH-PCER05 | Admission treated as committed result | Critical | 6.14/35 |
| ARCH-PCER06 | Conflicting edits double-spend or inconsistent topology | Critical | 6.14/16/17 |
| ARCH-PCER07 | Discrete action repeated per tick/substep or lost on zero tick | Critical | 6.14/29/11 |
| ARCH-PCER08 | Partial mutation reported as successful outcome | Critical | 6.14/11 |
| ARCH-PCER09 | Events published before coherent state | Critical | 6.14/11 |
| ARCH-PCER10 | Hidden IDs/reasons/global order leak in scoped output | Critical | 6.27/7 |
| ARCH-PCER11 | Checkpoint omits pending/held/counters or stale correlation context | Critical | 6.25/26 |
| ARCH-PCER12 | Listener reentrancy or postcommit fault repeats step | Critical | 6.14/33/39 |
| ARCH-PCER13 | Queue/complexity unbounded or accepted commands silently dropped | Critical | 6.14/24/39 |
| ARCH-PCER14 | Release reserve exhausted; consumer assumes release succeeded | High | 6.29/33/11 |
| ARCH-PCER15 | Single participant dominates admission or expensive command exceeds budget | High | 6.14/8/11 |
| ARCH-PCER16 | Global sequence/counter overflow or wrong correlation mapping | High | 6.25/27/11 |
| ARCH-PCER17 | Event buffer pressure or excessive copies/listener work | High | 6.14/39/11 |
| ARCH-PCER18 | Restore replays old events or stale subscriber survives | Critical | 6.26/27/33 |
| ARCH-PCER19 | Generic dispatcher/global bus introduces reverse dependency | High | 6.14/41/12 |
| ARCH-PCER20 | Scope insufficient for limited operation but result claimed complete | Critical | 6.27/7 |
| ARCH-PCER21 | Public command schema overgeneralized or final payloads assumed | High | 6.15–24/41 |
| ARCH-PCER22 | Automation/direct control arbitration implicitly overrides another owner | High | 6.18/20 |

22 risks, 15 critical and 7 high, all open; overlaps prior design risks possible.

## 12. Result

25 decisions ARCH-PCE01–25. Independently selected participant identity representation, fixed initial roster baseline, direct control binding revision, explicit incarnation admission context, private FIFO and participant-local correlation, bounded queue with release reserve, discrete/held timing, event batch and subscription lifecycle. ARCH-PCE22 clarifies ARCH-PCE10: global commandId is internal only; scoped admission returns participant-local correlation, not global ID. This is a refinement of 6.10 conceptual submitCommand signature and 6.11 incarnation requirement, no previous file changed; consolidate public API in 6.41. Exact quotas, event visibility, domain payloads, automation arbitration and structural phase scheduling remain open. No source, config, install, practical tests or Blind changes. Next: 6.14 Game Systems & Execution.
