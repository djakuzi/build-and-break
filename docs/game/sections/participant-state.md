# Participant state and external projections

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Game availability/projectors and state replacement (ARCH-PROJ01–22). Match owns transport/freshness/authority/session, Presentation read rendering, App read models.

## Availability and scoped data

Full and Limited use same owner rules, scope describes possessed facts/capabilities, not source or network role. Game determines participant authorization by mode/roster/access/custody/control/domain facts. Visibility, render culling, ownership, permission and knowledge distinct. Authorize per record/field group, not whole entity: pose/appearance may be public while charge/controller/inventory/condition private. Known zero/false vs unavailable vs omitted; never guess hidden default or expose hidden IDs/counts/geometry/allocator gaps as a protection guarantee. Relation only if endpoints/attributes authorized and reference closure valid, or explicit permitted opaque boundary fact. Versioned complete available-state for one participant, coherent tick and authorized compatible public catalog/world/rule refs, independent copied semantic facts. No raw solver, UI, wire metadata or full native payload.

| Capability candidate | Full | Limited baseline |
| --- | --- | --- |
| Status/config/time/lifecycle | Supported by actual future contract | Scoped |
| getState() | Full ordinary semantic DTO | Available read DTO, not Full |
| getParticipantState | Selected authorized participant | Bound participant only |
| Capture/restore trusted full snapshot/history | Full maintenance | Unsupported |
| applyParticipantState | Unsupported | Complete compatible scoped replacement |
| submitCommand / step | Semantic checks | unsupportedScope until actual closure |
| Events | Full maintenance or scoped projection | Own scoped only |

This preserves explicit 6.42 correction; exact signatures/types not finalized. Type casts never bypass runtime capability guards. Read availability is not action authority, DTO not authentication/truth proof.

## Limited construction and replacement

createGameFromParticipantState candidate validates authorized compatible scope, exactly one participant bound for lifetime. No hidden spawn/debit/native solver fabrication. applyParticipantState same bound participant, complete replacement relative to availability at safe idle boundary, validate schema/config/versions, finite values/IDs/tick, key uniqueness, owner consistency, reference closure, work bounds. Prepare independent candidate, clean failure, publish coherent swap only; renew local context, invalidate old views/bindings/subscriptions, preserve ready/paused permission. Same/lower received tick allowed as explicit maintenance correction without running missing ticks. Game validates logical shape/scope, Match selects freshness/epoch/sequence externally.

Removal from available view means revocation/unavailable, not necessarily destruction/defeat/refund. No hidden tombstones or last-known pose as valid physics/target; stale visual display external. Confirmed destruction only explicit authorized fact. Baseline read/apply does not forward/admit executable commands; Match may construct ordinary semantic intent for appropriate Full capability. Future limited calculation requires actual complete dynamic closure (collision/compound mass/joints/fields/energy/control/work/time/solver) throughout operation, no generic prediction or partial physics step.

## Events and integration

Event-time eligible facts and current committed-boundary authorization, conservative redaction; dense visible batch ordering and participant-local correlation, no global ordinal/command ID/hidden count. Apply/restore emits no historical gameplay events or automatic replay. Match encodes permitted projection and reconstructs complete authorized Participant State before Limited apply; Full/Delta wire representation not Game patch/state format. Solo direct Full; shared Host/Player orchestration external, no Game roles or client rules simulation. Network 7.35 confirms Damage health, Energy charge, Signals sample, Automation memory, Machine coordinate, custody and mode semantic owner boundaries. Verify no hidden facts/relations, known zero vs unavailable, two views, revocation/destruction, same/backward tick, wrong scope/stale context, denied full maintenance/step/submit and atomic failure.

## Source trace

- [6.27 ARCH-PROJ01–22](../../stages/06-architecture/27-participant-state-and-external-projections.md)
- [6.42 explicit refinements](../../stages/06-architecture/42-architecture-review.md)
- [7.35 owner projections and sync](../../stages/07-networking/35-gameplay-state-and-event-synchronization.md)
- [7.52 network boundary and explicit refinements](../../stages/07-networking/52-networking-architecture-review.md)
- [8.15 Q09 representation](../../stages/08-roadmap/15-state-sync-and-performance-feasibility-plan.md)
- [8.16 HF10](../../stages/08-roadmap/16-game-foundation-and-headless-slice.md)
- [Scoped correlation](participants-and-commands.md)
- [Full trusted maintenance](state-and-history.md)
