# Participants, commands and events

**Status:** Stage 10 consolidation of reviewed design. Historical decisions remain normative until explicitly mapped supersession. API shapes, numeric limits and technical choices described as candidates are not implemented or empirically qualified.

**Owner:** Participants / Commands / Events (ARCH-PCE01–25).

## Identity, permissions and binding

Separate positive safe integer tParticipantId (0 invalid), logical roster/affiliation from transport identity or device; fixed roster baseline, mode-authorized lifecycle. Membership, ownership, access, team/side and active control distinct. Evaluate current actor, action, target, binding, mode and owner constraints; no isOwner bypass. Binding has semantic target/interface/channel and revision, separate channels may have different operators; exclusive/priority resolution only documented policy. Revocation neutralizes affected held state before next effect, not autonomous logic or other actors.

## Admission vs execution

Typed discriminated semantic command with participantId and owner-defined immutable payload; no transport metadata, native ref, raw keys, wall timestamp or externally chosen tick. Candidate submitCommand(command, context) accepts genuine opaque current incarnation context separately (ARCH-PCE08 resolves WORLD05). Originating read context retained; no blind refresh on replacement, no cross-instance context, no token serialization/authentication claim. Binding revision independently rejects reassignment.

Synchronous safe-boundary admission checks lifecycle/context, bounded shape/range, membership/cheap eligibility, capacity and known references as required; copy normalized payload. Accepted allocates private monotonic commandId, separate participant-local correlation candidate; no global ID/hidden gaps in scoped results (ARCH-PCE22 clarifies PCE10). Failed admission consumes neither ID nor pending queue. Repeated same payload another semantic attempt; no wire replay/idempotency logic in Game.

One FIFO across admitted participants; accepted at committed k eligible for k→k+1, seal P0. Bound count, share, bytes/complexity/work; reserve bounded capacity for neutral/release without priority leapfrog. Exhaustion explicit; no silent drop or guaranteed release admission. P2 revalidates current context, permission, binding, availability, geometry, resources and owner rules per command, later command sees previous successful effect. Discrete consumed once; held semantic values/activation distinct, sampled P3 after FIFO/revocation. Neutral owner-specific, not always numeric zero. Accepted work not cancelled by external lease expiry; actual safety fence and no-step fallback Match-owned per Stage7. Do not invent release ticks.

Three distinct outcomes: admission, committed applied/executionRejected, step completed/rejected/faulted. Applied may be no-op/initiation, not guaranteed target physical effect. Expected reason stable typed safe owner code, redact hidden causes; fault not fabricated terminal execution rejection. Prepare required outcomes before P11 and preserve pending/correlation allocators/binding/held state for continuation.

## Events and delivery

Committed semantic facts with tick and internal causal order; technical contacts internal. Bounded required event/result buffer, no silent required drop. Scope before publication, event-time eligibility plus committed-boundary authorization, dense visible order/local correlation, no global ordinals/private IDs/hidden count. Omit/redact unknown; no side-channel freedom claim. Scoped subscription idempotent unsubscribe, guarded callbacks and reentrancy, old incarnation invalidated on replacement. No historical public replay on restore. Delivery/observer failure after P11 separate.

Stage7 Match handles actual sender binding, queue/replay, wire request IDs, sequence, leases and external neutralization; only genuine source-neutral Game submission crosses boundary. Solo same semantic rules direct. No wire fields, lease clocks or network policy in Game. Verify scope-safe correlation, FIFO conflict, wrong-context, queue-full/reserved capacity, revocation, exactly once, fault vs reject and no hidden disclosure.

## Source trace

- [6.13 ARCH-PCE01–25](../../stages/06-architecture/13-participants-commands-and-events.md)
- [6.14 P0–P11](../../stages/06-architecture/14-game-systems-and-execution.md)
- [7.27 semantic bridge](../../stages/07-networking/27-command-routing-and-admission.md)
- [7.29 outcome and neutralization](../../stages/07-networking/29-command-results-and-input-recovery.md)
- [7.52 network boundary and explicit refinements](../../stages/07-networking/52-networking-architecture-review.md)
- [8.13 DC01–12/Q05–Q06](../../stages/08-roadmap/13-domain-contract-and-input-safety-plan.md)
- [Scoped events](participant-state.md)
- [Continuation](state-and-history.md)
