# Contracts and ownership

**Status:** Stage 10 consolidation; reviewed historical design remains normative until explicit mapped supersession. This page does not approve a new contract or claim runtime implementation.

**Owner:** Project Architecture for shared ownership policy; semantic contract belongs to its providing owner.

| Responsibility | Owner | Boundary |
| --- | --- | --- |
| Technical math/ECS/physics/time | Engine | Neutral operations; no gameplay authority |
| Rules, participants, commands, results, full state/history | Game | Source-independent simulation |
| Session, scheduling, external intent and I/O orchestration | Match | Game public capabilities only |
| Browser infrastructure | Core | Generic tools, no game rules |
| Scene/camera/audio/preview | Presentation | Read data and visual resources, no semantic mutation |
| UI flows, settings, drafts/read models | App | No Game/solver ownership |

## Contract requirements (ARCH-CO01–09, 19)

One owner/writer per mutable fact and instance. Public contracts specify owner, allowed consumers, semantic units/frame/ranges, identity, preconditions, sync/async, effects, failure, order, lifetime and version compatibility. Expose narrow read, intent, lifecycle and state-maintenance capabilities separately. Stable domain IDs are not ECS handles, solver handles, UI selection or Blueprint-local IDs. Validate instance/world membership and staleness.

Borrow synchronous inputs unless explicitly transferred; copy and normalize retained commands before storage/await. Outputs intended to be retained are independent or immutable-by-ownership; readonly typing alone is not protection. Distinguish query, intent admission, step, full capture/restore and limited available-state update.

## Mutation, lifetime and failure (ARCH-CO10–18)

Game coordinates coherent graph/ECS/physics changes and publishes only committed facts; expected rejection is a typed result and stable semantic reason, not a localized exception. Unexpected invariant/native fault must be explicit, not disguised as successful rejection. Define readiness, partial-init failure, stop/release, repeat calls and cleanup. The creating owner disposes unless ownership is explicitly transferred. No shared mutable instance state.

Events follow committed state, subscriptions are scoped and unsubscribable; prevent reentrant mutation during sensitive phases. Async external completions carry a generation, cancel where possible and discard/release stale results. Full checkpoints support continuation and include required pending/technical state; participant projections and Blueprints are distinct and never substitute full restore. Persistence and transport I/O are external to Game.

## Evidence (ARCH-CO20)

Negative aliasing, independent instances, lifecycle misuse, partial-init failure, restore continuation, reentrancy, late completions and disposal require actual owner tests. No current Game or Engine runtime public contract is claimed. [Dependency policy](module-boundaries.md) is independent of data flow.

## Source trace

- [6.4 ARCH-CO01–20](../../../stages/06-architecture/04-contracts-and-ownership.md)
- [6.42 reviewed architecture](../../../stages/06-architecture/42-architecture-review.md)
- [M00 scope](../../foundation/11-foundation-verification.md)
