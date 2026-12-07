# Rivet Paradox — Networking Architecture Plan

**Дата:** 2026-12-07.
**Статус:** согласованный план проектирования; owner delegated architecture choices, no separate approval for routine or substantive design alternatives within existing project requirements.
**Baseline:** 77b8372b6955fd342126e5c2d1af624cd608c4cd, main.
**Blind read-only reference:** feature/engine-math, a82b73ed1be0b34e2282e6b9719ec0ddbba34796 (26 commits ahead of stage6 reference 3e3d64f432d3e6e10d171dac9931103df0db9dd5).
**Trystero source reference:** tag 0.27.0, 8d3f57ef42c3d622840eec479784c99deeeb2d05.

## Scope and evidence

Sources: [Project Plan](../00-project-plan.md), [Concept](../01-concept-design.md), [MVP](../02-game-design/17-mvp.md), [GDD Review](../02-game-design/19-gdd-review.md), [Art Direction Review](../03-art-direction/16-art-direction-review.md), [Session & Lobby UX](../04-ui-ux/04-session-and-lobby.md), [UX Review](../04-ui-ux/18-ui-ux-review.md), [Networking TS](../05-tech-stack/17-networking-technologies.md), [Performance](../05-tech-stack/21-performance-and-deployment.md), [Tech Stack Review](../05-tech-stack/22-tech-stack-review.md), [Architecture Plan](../06-architecture/00-architecture-plan.md), [Complete Structure](../06-architecture/41-complete-project-structure.md), [Architecture Review](../06-architecture/42-architecture-review.md). Explicit 6.42 refinements override only their identified source wording.

52 sequential substeps in 10 blocks; 53 Markdown documents including this plan. No production source, empty source scaffolding, dependency installation, prototype, service account, infrastructure activation, deployment, Blind mutation or stage8 work. Owner delegated design decisions; preserve mandatory multiplayer, independent Game and no mandatory paid infrastructure. If requirements conflict, record alternatives, reason, affected IDs, unresolved feasibility or proposed explicit supersession; do not silently reduce MVP or incur costs.

Preliminary direction (not final decisions): Host-authoritative + scoped snapshot synchronization; direct Solo; local transport candidate for multiplayer symmetry/testing; Match owns protocol/session/authority, Core neutral transport; no new root package. Full before Delta only if budget supports it; prediction/rollback/migration not automatic. Blind Match and Host remain target architecture; lobby mock and Engine math are actual code. Trystero pinned source uses pc.createDataChannel('data') without QoS options; makeAction is not a separate channel. Delivery suitability, public provider terms and connectivity remain open. No runtime evidence.

## 1. Networking Foundation

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.1 | `01-networking-requirements.md` | Requirements, MVP scope, traceability and acceptance |
| 7.2 | `02-networking-architecture-principles.md` | Invariants, ownership and dependencies |
| 7.3 | `03-network-authority.md` | Compare authority alternatives, select model |
| 7.4 | `04-trust-model-and-network-topology.md` | Trust boundary, roles, topology and fairness |
| 7.5 | `05-network-execution-architecture.md` | Host runtime, client Match, Solo, instance and execution contexts |

## 2. Connection & Transport

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.6 | `06-transport-abstraction.md` | Neutral ports, capabilities, lifecycle and errors |
| 7.7 | `07-webrtc-architecture.md` | Native RTC negotiation, channels and browser capabilities |
| 7.8 | `08-trystero-integration.md` | Audit pinned 0.27.0 source and alternatives |
| 7.9 | `09-signaling-and-peer-discovery.md` | Nostr endpoints, discovery, redundancy, terms and privacy |
| 7.10 | `10-ice-stun-and-turn.md` | NAT/CGNAT, candidate paths, cost and fallback |
| 7.11 | `11-connection-lifecycle.md` | Connection state, cancellation, timeout, diagnostics |
| 7.12 | `12-transport-delivery-and-backpressure.md` | Delivery semantics, channel limits, fragmentation, congestion and backpressure |

## 3. Session & Lobby

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.13 | `13-network-identity.md` | Session, participant, user, peer, generation and multi-tab mapping |
| 7.14 | `14-room-and-invitation-architecture.md` | Private room, code/link, entropy, expiry and closure |
| 7.15 | `15-admission-and-handshake.md` | Handshake, seat admission and third-peer rejection |
| 7.16 | `16-compatibility-architecture.md` | Protocol/build/catalog/world compatibility |
| 7.17 | `17-lobby-architecture.md` | Roster, config revision and readiness |
| 7.18 | `18-session-start-and-lifecycle.md` | Start agreement, initial sync, activation, cancellation and exit |

## 4. Network Protocol

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.19 | `19-protocol-architecture.md` | Message categories, owners and direction |
| 7.20 | `20-message-contracts-and-registry.md` | Envelope, discriminated schemas and initial registry |
| 7.21 | `21-serialization-and-runtime-validation.md` | Codec, Zod, finite/size/parse bounds |
| 7.22 | `22-routing-sequencing-and-correlation.md` | Sequence, routing, ACK, request correlation and generation |
| 7.23 | `23-reliability-and-idempotency.md` | Deduplication, retry, unknown result and timeout |
| 7.24 | `24-protocol-queues-and-transfer-policies.md` | Priorities, rate/size/queue limits, bulk and invalid messages |

## 5. Time & Command Synchronization

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.25 | `25-network-time-architecture.md` | Simulation, network, input, snapshot and presentation clocks |
| 7.26 | `26-clock-synchronization.md` | RTT, offset, drift and tick mapping |
| 7.27 | `27-command-routing-and-admission.md` | Semantic command routing, sender binding and Game admission |
| 7.28 | `28-command-scheduling-and-ordering.md` | Input delay, ordering, late actions, held/discrete and conflicts |
| 7.29 | `29-command-results-and-input-recovery.md` | Commit outcomes, acknowledgements, expiration and neutralization |

## 6. State Synchronization

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.30 | `30-state-synchronization-architecture.md` | Compare full/delta/event/input/hybrid and choose baseline |
| 7.31 | `31-participant-state-and-full-snapshot.md` | Scoped full DTO, initial state and public apply |
| 7.32 | `32-delta-snapshot-and-baselines.md` | Baseline ACK, revisions, delta reconstruction and decision gate |
| 7.33 | `33-entity-and-component-synchronization.md` | Semantic identity, component availability, freshness and lifecycle |
| 7.34 | `34-structural-and-physics-synchronization.md` | Structural graph, rigid groups, split/merge, pose, velocity and atomicity |
| 7.35 | `35-gameplay-state-and-event-synchronization.md` | Machines, energy, signals, damage, character, anomalies, modes, resources, Blueprint and events |
| 7.36 | `36-state-validation-and-resynchronization.md` | Reference closure, atomic replacement, stale state, lost base and recovery |

## 7. Latency Handling

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.37 | `37-latency-and-network-adaptation.md` | RTT, jitter, loss and cadence adaptation |
| 7.38 | `38-snapshot-interpolation-and-extrapolation.md` | Presentation buffer, topology discontinuity, correction and limits |
| 7.39 | `39-client-prediction-and-reconciliation.md` | Limited sufficiency, history, replay and adoption decision |
| 7.40 | `40-lag-compensation-and-host-advantage.md` | Compensation, rollback feasibility and fairness |

## 8. Failure & Recovery

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.41 | `41-connection-failure-architecture.md` | Signaling/ICE failure, heartbeat, timeout and input expiration |
| 7.42 | `42-reconnection-and-session-recovery.md` | Re-admission, new endpoint, full sync and stale rejection |
| 7.43 | `43-match-interruption-and-host-failure.md` | Authority pause, host failure, migration decision and termination |
| 7.44 | `44-browser-lifecycle-and-network-cleanup.md` | Hidden tab, focus, shutdown, cancellation and cleanup |

## 9. Security & Performance

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.45 | `45-network-security-and-privacy.md` | Threat model, replay, permissions, information scope and cheating limits |
| 7.46 | `46-network-resource-protection-and-diagnostics.md` | Memory, queues, rate limits, decompression, privacy-safe diagnostics |
| 7.47 | `47-network-performance-and-infrastructure-budgets.md` | W1–W3, CPU, bandwidth, compression, provider terms and final transport gate |

## 10. Integration & Final Architecture

| Substep | Document | Expected result |
| --- | --- | --- |
| 7.48 | `48-complete-network-integration.md` | All existing area boundaries and lifecycle integration |
| 7.49 | `49-complete-protocol-and-public-contracts.md` | Canonical full registry, schemas, direction, states and API |
| 7.50 | `50-complete-networking-project-structure.md` | Complete paths, ownership, imports, merged stage6 tree and DAGs |
| 7.51 | `51-network-testing-architecture.md` | Vitest, Playwright, fast-check, fault injection, real networks and risk trace |
| 7.52 | `52-networking-architecture-review.md` | Audit all decisions, documents, protocol, risks and Roadmap handoff |

## Execution and completion

One response per substep after plan; save to main, reread and verify content and diff. Record alternatives, accepted decisions with unique NET-family IDs and separate NET-risk IDs, trace previous sources, ownership, APIs, types, lifetime, state/sequence diagrams, error/cleanup, limits, paths, dependencies and verification gates where applicable. Exact source paths and revisions; distinguish actual code, design, calculations and tests. Reconcile early decisions at 7.47–7.52 using explicit supersession. Track completed substeps, files, numbered decisions, risk rows by priority, actual lines and commits; no fabricated aggregate counts. No code implementation or practical tests in stage7.

Definition of Done: 52/52 substeps and 53 verified docs; model, transport, full protocol and message registry; command/state/topology/event synchronization; latency and recovery decisions; public contracts and integrated paths; design DAG checks; Game/Engine independence; requirement and risk traceability; budget calculations; privacy and cost restrictions; final review with unresolved practical gates. Stage8 Roadmap plans evidence, Stage9 Foundation, Stage10 Documentation & AI Agents, Stage11 authorized production/practical checks, Stage12 Code Quality Audit, Stage13 Testing & Audit, Stage14 CI/CD, Stage15 Release with authorization, Stage16 Final Documentation. Completion is design only.
