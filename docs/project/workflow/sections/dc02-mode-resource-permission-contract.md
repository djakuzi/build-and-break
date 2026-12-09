# DC02.3 — Bounded mode, resource and permission candidate

**Status:** DESIGN CANDIDATE / owner-local qualification only / NOT_RUN. Stage11 IT04/M02/Q05, WP-DOMAIN-CONFIG-COMMAND. Owners Modes/Resources, Participants and Construction; consumers Game Core and future Match semantic bridge. Exact integrated baseline d79c9e92d98b8533a259d901db9b8751c2d59d73; branch stage11/dc02-config-command-work at b781784176aae9f517ac0e1c07dc057ec7f107ac. Review-only write lease this document. [Entry](dc02-implementation-plan.md), [Definitions candidate](dc02-definition-catalog-contract.md), [6.23 ARCH-MODE01–25](../../../stages/06-architecture/23-environment-modes-and-resources.md), [6.13 ARCH-PCE01–25](../../../stages/06-architecture/13-participants-commands-and-events.md), [6.16 ARCH-BUILD01–25](../../../stages/06-architecture/16-construction-architecture.md), [8.13](../../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md). No public API, live mode, product balance or new approval.

## 1. Owner separation and selected qualification slice

Environment owns world/region/geometry facts; Modes owns rule and phase; Participants owns membership/control and permission composition; Construction owns installed part/connection facts and asset ownership; Modes/Resources owns construction expenditure; Energy owns operational power; Interaction owns custody. No external Host/Player roles, client-reported authorization, lease, wall time or renderer-derived geometry in Game. Ownership alone is not sufficient permission; a nonowner may edit only if an explicit current rule permits it. Existing F09 fixed roster is not live authority; PH05 projected graph is not permission/geometry/cost proof.

Select a source-independent owner-local synthetic Sandbox active rule fixture with fixed roster and create/edit/connect/disconnect/remove operations, not a new product mode. Separate finite-budget arithmetic fixture from actual Arena: do not introduce a new selectable finite Sandbox mode or claim Arena implementation. Arena design remains two distinct sides, equal initial configured budgets, explicit preparation/build/test/combat/results policy, build during combat off as baseline candidate; exact durations, transitions, combat rules and results still unresolved. No phase scheduler, spawn, custody transfer, damage, power or native geometry in this leaf. All24 catalog candidates and all22 MVP features retained.

## 2. Exact proposed qualification records

Records below are internal test-scope contracts, closed required fields, independently copied immutable values, same plain-data restrictions as DC02.2. No public Game DTO or wire schema. Runtime facts supplied only by trusted owner fixtures; arbitrary caller facts cannot grant actual permission.

| Record | Candidate fields and bounds |
| --- | --- |
| Rule fixture | {revision,phase,allowedActions,allowedEntries,sharedEdit}; revision positive safe integer; phase active or closed; exact actions create/reconfigure/connect/disconnect/remove, dense unique array <=5; allowedEntries exact CatalogEntry refs from DC02.2, dense unique <=16; sharedEdit boolean |
| Roster | dense 1–2 unique positive safe integer participant IDs, fixed for fixture lifetime; membership distinct from ownership, binding and source identity |
| Resource policy | {kind:unlimitedConstruction} or {kind:finiteConstructionBudget,limitUnits,spentUnits}; finite fields nonnegative safe integers, spent<=limit; no Infinity, negative, fractional or hidden defaults |
| Resource account | {participantId,revision,policy}; participant account scope only; exact roster coverage and no duplicate accounts; revision positive safe integer |
| Target fact | {partId,ownerId,definitionRef,configRevision}; positive safe integer IDs/revision; exact current admitted part and roster owner; copied current definition/config, mount occupancy and topology remain Construction facts |
| Cost schedule fixture | {revision,blockUnits,beamUnitsPerMeter,rigidConnectionUnits}; positive safe revision, each cost nonnegative safe integer; pinned exact fixture refs/config; no arbitrary executable price expression |

No product public config, release descriptor, final world bounds, dynamic rule edit or actual permission grant derived from these records. Fixture phase closed is a negative rule gate, not a public Game lifecycle status or actual Arena phase. Exact mode/phase compatibility, view scope, reach, geometry, occupied endpoints and native feasibility are separate required owner predicates; absent/unknown proof denies actual execution. Rule, account and target revisions are distinct; revisions alone do not authenticate a caller. Actual context identity and command data boundary follow DC02.4.

## 3. Proposed permission matrix and independent expectations

Preconditions: actual valid roster actor, current compatible rule revision, active phase, action on explicit allowlist; create requires exact allowed entry and definition/config, no existing target ownership check. For existing target edits/removal require current target, actor is current owner OR sharedEdit explicitly true. Connect/disconnect requires current authority on BOTH affected endpoints, exact connection kind and current endpoint rules; for disconnect resolve actual edge/ordered endpoints from Construction, never trust caller-supplied ownership. sharedEdit is synthetic rule, not approved default multiplayer setting. Every action additionally needs applicable owner geometry/reach/capability/cost/occupancy checks; result of this narrow predicate means permission-candidate only, not execute or queue.

| Scenario | Expected permission-candidate |
| --- | --- |
| Actor1 member, active, create allowed block | allow |
| Actor2 edits actor1 part, sharedEdit false | deny |
| Actor2 edits actor1 part, sharedEdit true | allow |
| Actor1 owns part but action not in allowlist | deny |
| Actor1 owns part but closed phase | deny |
| Actor3 outside roster even sharedEdit true | deny |
| Actor1 connects own part to actor2 part, sharedEdit false | deny |
| Actor1 connects two own parts with permitted rigid kind | allow |
| Actor1 attempts unlisted catalog entry or stale exact reference | deny |
| Missing current target or mismatched rule/config revision | deny |

Scope-safe rejection candidate uses one notPermitted category for absent/undisclosed/unauthorized target at external boundary, exact reason mapping deferred DC04/L10; internal diagnostics not wire output. No existence oracle claim. Active binding neither ownership nor editing privilege. Rule evaluation does not change participants, targets, accounts, queue or IDs. Any missing required actual fact fails closed; do not model unimplemented geometry with always-true production callback.

## 4. Resource arithmetic fixture and protected-operation boundary

Author synthetic schedule revision1: block10 units, beam length1/2/3 costs4/8/12 units, rigid connection3 units. Costs chosen for test discrimination, not balance, physics or currency. Derive price from validated exact entry/config, never caller price. Use checked integer operations; beam length domain exact enumerated fixture; no rounding policy generalized beyond integral multiplication. Initial finite participant account limit25, spent0, rev1. Account2 independent same initial budget. Remaining derived limit-spent; unlimited tagged policy has no spend counter. Both obey admission/permission/geometry/complexity.

| Operation (arithmetic scenario) | Cost | Expected finite spent / remaining |
| --- | ---: | --- |
| Initial | 0 | 0 / 25 |
| Create block | 10 | 10 / 15 |
| Create beam length2 | 8 | 18 / 7 |
| Connect rigid | 3 | 21 / 4 |
| Reconfigure beam2 to3, positive difference | 4 | 25 / 0 |
| Attempt second block | 10 | rejected, 25 / 0 |
| Reconfigure beam3 to1 | 0 | 25 / 0 |
| Remove component or disconnect | 0 | 25 / 0 |

All expected arithmetic independent literal oracles. Positive reconfigure difference max(0,newPrice-oldPrice) per candidate ARCH-MODE18; no automatic refund, no reset of operational condition. No actual create/install, resource reservation, debit or P11 claim from arithmetic. Existing item install/custody and repair omitted from fixture, not declared free or unsupported in final MVP. Separate batch reference: initial25/0, two blocks+beam2 costs28 -> deny all, spent0; blocks+rigid costs23 -> candidate spent23. Check exact safe integer overflow before addition/multiplication, subtraction after validating spent<=limit, compare cost<=remaining before sum, reject exhausted account revision before candidate publication. Zero-cost operation does not debit; future exact account revision semantics on no-op frozen at DC02.5.

Actual owner protected P2 operation must resolve current plan, resource account and cost, ensure required geometry/authority, prepare candidate expenditure, then publish only alongside coherent domain change; no debit at admission/preview and no persistent reservation. Later FIFO sees earlier applied-in-phase expenditure; no priority leapfrog. Unexpected partial native mutation faults Game, not fabricated refund or rollback. Actual outcomes only P11. Pure arithmetic proposal returns immutable candidate or rejection, no live ledger mutation.

## 5. Evidence and next boundary

DC-A02 remaining nonowner/wrong kind fixture requires independently expected permission and unchanged snapshots/counters on denial; distinguish predicate allow from actual admission. DC-A03 current opaque context and stale binding, wrong instance/incarnation and spoofed participant follow DC02.4. Additional planned cases: malformed roster/duplicates, unknown phase/action, foreign/stale revision, missing account, invalid budget, exact capacity and overflow, cross-account isolation, caller cost field rejection, zero-cost/no-credit, aggregate all-or-reject, independent immutable copied candidate. No actual test execution or production code change. Exact assertion counts, source paths, contracts and commands require DC02.5 reviewed lease. C2 public contract and Q02/Q03 holds remain; actual mode, resource publication, geometry, permission authority and Q05 not qualified. Next DC02.4 exact discrete command/context boundary.
