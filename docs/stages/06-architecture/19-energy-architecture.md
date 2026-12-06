# 6.19 — Energy Architecture

**Проект:** Rivet Paradox.
**Блок:** Gameplay Systems Architecture, 5/10.
**Дата:** 2026-12-06.
**Статус:** проектная архитектура, bounded allocator candidate and physical feasibility gates open; not implementation.
**План:** [Architecture Plan](00-architecture-plan.md).
**Основания:** [Energy GDD](../02-game-design/08-energy-system.md), [MVP](../02-game-design/17-mvp.md), [Definitions](12-game-definitions-and-catalog.md), [Systems](14-game-systems-and-execution.md), [Character](15-character-and-world-interaction.md), [Construction](16-construction-architecture.md), [Structural Graph](17-structural-graph-and-assemblies.md), [Machines](18-machines-and-mechanical-systems.md), [Physics](08-physics-architecture.md).
**Reference:** [Blind feature/engine-math at 3e3d64f](https://github.com/djakuzi/blind/tree/3e3d64f432d3e6e10d171dac9931103df0db9dd5), read-only.

## 1. Scope and evidence

GD-E01–14 approve energy/power distinction, convertible types, generation/storage, actual work consumption, hybrid links, configurable distribution, efficiency/losses, protection, thermal model, diagnostics and explicit anomaly rules. GD-MVP09 specifies basic electrical energy and mechanical drive. Numerical and solver details in GDD are proposals. Blind [game-flow](https://github.com/djakuzi/blind/blob/3e3d64f432d3e6e10d171dac9931103df0db9dd5/docs/game/sections/game-flow.md) assigns energy and gameplay to Game and technical infrastructure to Engine; no implemented RP distribution solver established. Alternatives: global shared pool, full electrical circuit simulation, direct links without shared limits, capacity-constrained semantic network with reservation and settlement. Select last. Preserve approved equal/priority distribution directions; exact allocation heuristic is a design choice pending validation.

## 2. Invariants

One canonical store per capability, source/route/port constraints shared across grants, no unexplained creation or loss of electrical energy. Physical attachment not power connectivity. Grant is not consumption or guaranteed work. No same-tick mechanical generation feedback or double spending. Ordinary conversion efficiency bounded. All loss accounted once; heat, mechanical work, source buffer and storage distinct. Logical tick only, no UI/network/SDK dependency, no raw mutable ledger. Limited data unknown, never fabricated supply.

## 3. Decision register

| ID | Direction |
| --- | --- |
| ARCH-ENER01 | Ownership & scope |
| ARCH-ENER02 | Units & numerical contract |
| ARCH-ENER03 | Carrier & conversion boundary |
| ARCH-ENER04 | Device identity & ports |
| ARCH-ENER05 | Network & topology |
| ARCH-ENER06 | Source offers |
| ARCH-ENER07 | Storage balance |
| ARCH-ENER08 | Charge/discharge arbitration |
| ARCH-ENER09 | Demand contract |
| ARCH-ENER10 | Path feasibility & losses |
| ARCH-ENER11 | Distribution policy |
| ARCH-ENER12 | Bounded allocator |
| ARCH-ENER13 | Reservation & grant |
| ARCH-ENER14 | Mechanical work handoff |
| ARCH-ENER15 | Settlement & residual |
| ARCH-ENER16 | Conversion & causal buffer |
| ARCH-ENER17 | Loss taxonomy |
| ARCH-ENER18 | Protection & switching |
| ARCH-ENER19 | Thermal model |
| ARCH-ENER20 | Spatial & anomalous transfer |
| ARCH-ENER21 | Topology, custody & failure |
| ARCH-ENER22 | Tick & coherent publication |
| ARCH-ENER23 | State & diagnostics |
| ARCH-ENER24 | Layout & dependency graph |
| ARCH-ENER25 | Verification & MVP handoff |

### 6.19.1. Ownership & scope (ARCH-ENER01)

Alternatives: Shared world energy pool; Engine electricity solver.

**Принято:** Energy owns canonical energy stores, source availability, energy links, allocation/reservation/settlement, conversion and protection/thermal state. Definitions owns declarative capabilities, Machines physical work, Signals/Automation logic, Construction structural links, World identity, Modes resource permission, Damage condition/failure. All coordination via narrow ports; no UI/network/SDK. MVP electrical supply and mechanical drive; other carriers and spatial transfer supported only through explicit approved capabilities, not mandatory first release.

Основания: GD-E01–14; GD-MVP09; ARCH-SYS19; ARCH-MACH01; Blind game-flow.

### 6.19.2. Units & numerical contract (ARCH-ENER02)

Alternatives: One generic resource number; mix W and J.

**Принято:** Use SI J, W, seconds, dimensionless efficiency, K and J/K for thermal calculations. Ledger operates on interval energy; convert power cap to interval quantity with actual fixed dt. Finite nonnegative values, explicit signs only for directional flow/work; safe bounds and tolerance per quantity, not universal epsilon. JS binary64 candidate. No implicit voltage/current/Circuit Kirchhoff model, no final balance. Validate sum overflow and near-zero policy; never clip unexplained residual.

Основания: GD-E01/12; ARCH-MATH04/06/15; ARCH-TIME03; ARCH-MACH03.

### 6.19.3. Carrier & conversion boundary (ARCH-ENER03)

Alternatives: All carriers interchangeable; mechanical energy duplicated in battery ledger.

**Принято:** Typed carrier and interface compatibility. MVP electrical transferable ledger; mechanical port/effort/work owned by Machines and Physics, Energy accounts conversion boundary, not second freely spendable mechanical pool. Chemical, hydraulic, pneumatic, thermal/radiant and anomalous paths only with actual owner definitions. Thermal loss store is not automatically electricity supply. Cross-carrier transfer only via explicit supported converter; no free implicit conversion.

Основания: GD-E02/08/09/14; GD-MVP09; ARCH-DEF12; ARCH-MACH10.

### 6.19.4. Device identity & ports (ARCH-ENER04)

Alternatives: Native body or array index as port ID; physical mount implies connection.

**Принято:** Stable endpoint (entityId, capabilityKey, portKey), exact definition/config revision. Direction input/output/bidirectional, carrier, shared and directional rate limits, link count, enabled and compatibility profile. Definition immutable; runtime port status from owner, not second state. No arbitrary voltage standard until gameplay requires. Link ID positive safe integer candidate with timeline allocator; canonical edge endpoints, direction, capacity, efficiency and protection references. Distinct from physical and signal edges; internal buses are explicit device capabilities, not entire rigid assembly.

Основания: GD-E06/09; ARCH-DEF07/12; ARCH-BUILD13; ARCH-STRUCT03.

### 6.19.5. Network & topology (ARCH-ENER05)

Alternatives: Connected component implies infinite power; recursive graph energy propagation.

**Принято:** Energy graph directed multigraph over ports and explicit internal bus/coupling segments; adjacency and weak components are derived indexes for route search, not proof directed reachability. Cycles allowed as topology; transfer only via simple directed paths, no circulating flow or double counting bidirectional capacity. One shared budget for both directions of same physical link when specified. P2 create/remove/configure links, P8 failure/revocation, affected indices fresh before dependent operation/P3; no implicit rebuild of unrelated networks. Physical split alone does not cut functional edge; validate actual endpoints/link geometry/condition per policy.

Основания: GD-E06; ARCH-SYS07–09; ARCH-STRUCT18; ARCH-DEF12.

### 6.19.6. Source offers (ARCH-ENER06)

Alternatives: Infinite battery generator; count nameplate as actual generation.

**Принято:** P4 source offer bounded by enabled condition, rated output, available fuel/resource or external environment and verified conversion/storage state. Distinguish dispatchable source which generates only settled draw, must-run source with explicit bounded output buffer/spill, stored energy discharge, and already produced generation carried to next boundary. Reserve input resource with source output so multiple offers cannot overbook same fuel/store. No source output inferred from presence of port; unlimited build resources do not imply unlimited operational power. Exact fuel and environment policy 6.22/23.

Основания: GD-E03/04/14; ARCH-SYS12; ARCH-MACH10.

### 6.19.7. Storage balance (ARCH-ENER07)

Alternatives: Clamp charge to capacity; duplicated input/output; capacity upgrade creates energy.

**Принято:** Per storage capability E in [0,C], charge/discharge rates and eta_c,eta_d in (0,1] for enabled supported operation. For delivered output X, internal debit X/eta_d; for input Y, retained eta_c Y. Bounds X<=min(P_out*dt,E*eta_d), Y<=min(P_in*dt,(C-E)/eta_c); actual settlement, not reservation, changes charge. Capacity decrease excess must have explicit destination (heat/spill/damage/resource policy) before commit, never silently clip. Increase capacity leaves E unchanged. Preserve identity/charge on transfer, no duplicate charge in equipment/blueprint. Zero capacity disabled semantics explicit; unsupported efficiency zero rejects operation.

Основания: GD-E04/08/10; ARCH-CHAR17/19; ARCH-DEF10; ARCH-STRUCT10.

### 6.19.8. Charge/discharge arbitration (ARCH-ENER08)

Alternatives: Same battery charges and discharges recursively; batteries feed each other for free.

**Принято:** Baseline no simultaneous charge and discharge per storage per tick. P5 operational demand allocated first from eligible generation and available discharge under explicit source preference; candidate generation before storage when route-feasible. Then charge only from residual non-storage supply with remaining route/port/source capacity; exclude discharged/reserved-for-discharge stores for this tick even if grant unused later. No battery-to-battery transfer baseline, explicit future controlled transfer possible. No same-tick reallocating freed reservation; curtail surplus or account must-run generation per source policy. Charging priority among stores explicit, not iteration. Source preference and operational-before-charge independently chosen MVP policy; not hidden priority among operational consumers.

Основания: GD-E04/07; ARCH-SYS12/13/16.

### 6.19.9. Demand contract (ARCH-ENER09)

Alternatives: All requests constant maximum; free one-shot action; compute based on rendering.

**Принято:** Device submits bounded interval demand keyed by stable capability and operation/causal key, carrier/port, desired input J, optional minimum or indivisible requirement, configured priority and supported degraded behavior. Constant auxiliary, dynamic work and discrete action cost distinguishable within owner contract; avoid overlapping demand for same effect. Demand is not grant; no reserve at preview/admission. Atomic action gets full required grant or no effect, continuous can derate within supported range. P4 uses sampled controls and previous latches, new demands next tick baseline. Powered sensors/controllers not privileged by kind.

Основания: GD-E05/07; ARCH-SYS11–13; ARCH-MACH08; ARCH-CHAR20.

### 6.19.10. Path feasibility & losses (ARCH-ENER10)

Alternatives: Use component sum regardless bottleneck; multiply efficiency twice; count link flow in opposite directions independently.

**Принято:** Path is simple directed sequence from eligible source to consumer, compatible carrier or approved conversion boundary; baseline electrical route contains no same-tick converter feedback. Edge/port limits have explicit reference side, choose input-side energy for link capacity. For sink delivery x and route efficiencies eta_i>0, upstream required input at segment i equals x/product(eta_i..eta_last). Loss at segment = input−output, record once at settlement. Source/port/shared link and storage constraints aggregated across all path allocations, including both directions. Zero efficiency unavailable. Bound paths/hops/branching and route search, reject unsupported configuration or explicitly bounded routing result, no global flow optimum claim.

Основания: GD-E06/08/10; ARCH-SYS12/20; ARCH-DEF12.

### 6.19.11. Distribution policy (ARCH-ENER11)

Alternatives: Last writer wins; unlimited shared pool; fixed universal device priority.

**Принято:** Select proportional fulfillment within equal configured priority class, priority classes high to low. Proportional means equal fraction of requested energy for feasible unsatisfied consumers, not equal absolute W; bottlenecks may force different fractions. Choose deterministic bounded route candidates by stable endpoint/link IDs and documented preference (generation first where feasible, then other eligible sources); routes not chosen from unordered Map iteration. Capacity-aware progressive allocation on available selected routes (§6), not naive total power ratio. Routing-dependent fairness and unused capacity possible; measure and improve if MVP scenario unacceptable. No hidden controller priority. Charging after operational allocation per ARCH-ENER08.

Основания: GD-E07; ARCH-SYS12; ARCH-PCE11; ARCH-MACH18.

### 6.19.12. Bounded allocator (ARCH-ENER12)

Alternatives: Generalized max-flow solver dependency; greedy per consumer starves; unlimited fixed point.

**Принято:** Candidate deterministic progressive filling over finite enumerated routes: within priority class, distribute each active consumer's incremental delivery rate proportional to desired J; split its increment over eligible routes by deterministic normalized weights (generation-first tier where available). Each route contributes known linear coefficients to source/edge/port budgets. Compute delta to first remaining capacity or demand saturation, allocate simultaneously, freeze exhausted routes/resources and completed consumers, repeat. No reroute of already allocated flow baseline. If minimum/atomic consumer underfilled, remove one failing consumer by lowest configured precedence then stable ID tie, restart class from initial remaining budgets; at most number of such consumers restarts. Atomic full-or-zero, supported continuous minimum enforced. Heuristic not global optimum, can reject feasible alternative routing/atomic set; document diagnostics and verify fairness/cost. Route enumeration bounds and precision/progress safeguards explicit. No library selected.

Основания: GD-E06/07; ARCH-SYS12/20; ARCH-BUILD18.

### 6.19.13. Reservation & grant (ARCH-ENER13)

Alternatives: Give same supply to several consumers; grant equals consumption.

**Принято:** P5 ledger reserves source debits including route losses, link/port capacity and input resource limits for each selected delivered amount; private immutable grant keyed by tick/incarnation, demand/consumer and allocation ID. Grants may partition across routes; effect owner receives delivered budget only, not mutable ledger or source handles. One grant cannot be spent twice or used in another tick. Substeps consume remaining budget via explicit operation evidence; no new allocation in P6. Plan preparation validates finite quantities, route and capacity invariants. No live grant survives committed tick baseline; long action requires explicit future reservation state contract.

Основания: ARCH-SYS12/13/16/22; ARCH-MACH08/09; GD-E05.

### 6.19.14. Mechanical work handoff (ARCH-ENER14)

Alternatives: Torque cap proves energy cap; net displacement bounds reversing motion; clip overspend.

**Принято:** Refine ARCH-MACH09: for variable or reversing generalized motion the relevant conservative bound is total variation integral |dq|, not merely absolute endpoint displacement. With verified lower efficiency eta_min, auxiliary reserve A, remaining electrical E, work cap W<=eta_min*(E-A); effort bound W/Dmax only when Dmax bounds total absolute displacement over interval including disturbance/constraint motion. Constant effort monotone special case uses displacement. Native motor reaction/work feedback and actual enforceable bound unverified. Report sign-separated mechanical work and provenance; no exact assertion from target/limit. If no defensible bound, critical feasibility fails; investigate explicit bounded pair effects or reviewed model. No after-the-fact clipping or grant reuse per substep.

Основания: ARCH-MACH08–10; ARCH-PHY12; ARCH-SYS13/16.

### 6.19.15. Settlement & residual (ARCH-ENER15)

Alternatives: Debit all requested energy; return unused but retain reserved loss; allow second allocation.

**Принято:** P7 actual supported consumption u<=grant g. Baseline split u over reserved routes proportionally to their reserved delivered amounts (zero grant no consumption); scale variable transport/source debits and losses accordingly, actual fixed costs separately reserved and settled. Release unused reservation without generating energy; no within-tick reallocation. Source actual draw, storage charge/discharge, fuel/resource use and losses committed once under owner coordination. Must-run production not drawn accounted in explicit buffer/spill. Missing required evidence or over-budget effect is integrity/feasibility failure, not ordinary rejection or min(u,g). Validate local device/route balances and global electrical ledger, per-quantity tolerances; no hidden residual rounding sink. P11 publish only coherent results.

Основания: GD-E05/08/10; ARCH-SYS16/21; ARCH-MACH10.

### 6.19.16. Conversion & causal buffer (ARCH-ENER16)

Alternatives: Same tick motor-generator loop; output from requested work; count work as charge and heat.

**Принято:** For ordinary conversion output<=eta*actual input, eta in [0,1], bounded input/output and explicit carrier. Mechanical generator consumes actual verified mechanical work/reaction, not free spin sensor; actual generated electrical amount P7 becomes available next logical boundary via bounded owner buffer or credited storage per explicit policy, no use to fund same P6. If no output capacity, curtail extraction when supported or record dissipation/spill; no silent overflow. Baseline other converters staged across boundaries if needed; same-interval feed-forward conversion only after reviewed acyclic allocation/settlement contract. Energy balance includes buffers once. Ordinary cycles cannot amplify energy; external/anomalous input explicitly tagged.

Основания: GD-E02/03/08/14; ARCH-SYS12/16; ARCH-MACH10.

### 6.19.17. Loss taxonomy (ARCH-ENER17)

Alternatives: Apply same inefficiency in motor, route and thermal model; no accounting for losses.

**Принято:** Track source conversion, transport, storage and device conversion/auxiliary losses by causal operation and owner location. Fixed losses separate from proportional transfer; only incurred as defined. Each loss allocated once to thermal input or explicit other sink, never two independent debits. Mechanical delivered work leaves electrical ledger, not also heat; negative work/braking goes to supported regen or dissipation with explicit physical extraction. No I²R requirement for simplified electrical model; load-dependent coefficients only with tested bounded semantics, baseline constant eta per route during allocation. Numerical energy imbalance not a gameplay heat source.

Основания: GD-E08/10/12; ARCH-MACH10/12; ARCH-SYS16.

### 6.19.18. Protection & switching (ARCH-ENER18)

Alternatives: Automatic trip endlessly toggles; overdraw then clamp; ignore damaged link.

**Принято:** Switch/manual enable and reset typed P2 operation subject to permission; disabled/tripped/broken link not routable. Capacity is enforced by allocation, saturation alone not proof overload damage. Owner-defined overload/temperature/short/fault evidence may trigger P7 protection proposals, P8 safe isolation, effective next allocation baseline. Immediate substep effect inhibition only under reviewed safe capability policy, no midstep topology mutation. Hysteresis/cooldown and explicit rearm rules avoid rapid cycling; exact thresholds/timers unselected. Protection distinct from Damage; no free repair or automatic re-enable after restore.

Основания: GD-E11/12; ARCH-SYS08/17; ARCH-STRUCT18.

### 6.19.19. Thermal model (ARCH-ENER19)

Alternatives: Detailed CFD; temperature as energy; count loss twice; negative absolute temperature.

**Принято:** Energy thermal submodule owns per-device thermal state, heat capacity C_th>0 and defined reference temperature; Q_loss once plus external heat minus explicit cooling/exchange. Candidate fixed-step lumped model T_next=T+(Q_in−Q_out)/C_th, ambient exchange Q=k*(T−T_ambient)*dt with stable bounded update (e.g. exact exponential for constant ambient/conductance or limit exchange to equilibrium without overshoot). Sign supports ambient heating, external exchange accounted. No implicit thermal network or all-pairs diffusion; optional conductive links later, equal/opposite exchange with bounded capacities. Capacity change and removed matter account carried thermal energy via explicit policy. K finite nonnegative. P7 after losses, next-tick derate, P8 damage/protection consequences. Damage reads thermal evidence, no second mutable temperature. Actual thresholds/ambient model and MVP depth open.

Основания: GD-E12; ARCH-SYS16/19; ARCH-DEF10; ARCH-MACH08.

### 6.19.20. Spatial & anomalous transfer (ARCH-ENER20)

Alternatives: Energy from proximity everywhere; arbitrary eta>1; anomaly treated as bug.

**Принято:** Future spatial transfer yields explicit eligible bounded route/offer based on Game-owned query and anomaly/environment rules, compatible endpoints, distance/occlusion/field policy where required. No inferred connection or arbitrary global pool. Anomalous generation/conversion exceptions record named rule, external input or exceptional balance term and bounds, never ordinary eta>1 silently. MVP anomaly requirement does not mandate spatial energy transfer. 6.22 defines concrete effects and external energy provenance, 6.23 mode exceptions. Source-agnostic Game, no visual effects as authority.

Основания: GD-E06/14; ARCH-PHY15/20; ARCH-SYS14; GD-MVP09.

### 6.19.21. Topology, custody & failure (ARCH-ENER21)

Alternatives: Detach wipes battery; split deletes all cables; damage modifies energy ledger arbitrarily.

**Принято:** Energy device and port state follow stable entity/capability identity; storage and inventory location affect availability by explicit owner rules, not reset charge. P2 link/config/custody change validates active ports, capacity/cost and current geometry; P8 failure revalidates affected links and power state, no automatic physical graph equivalence. If destruction removes stored energy, explicit transfer/heat/spill/removal policy and evidence; no unexplained disappearance/creation. Repair does not restore charge. Rebuild indexes locally and invalidate plans by revision/incarnation. Expected invalid operation unchanged; partial technical/domain failure faults Game per Core.

Основания: ARCH-CHAR17–19; ARCH-STRUCT18; ARCH-BUILD20; ARCH-SYS07/21; GD-E04/11.

### 6.19.22. Tick & coherent publication (ARCH-ENER22)

Alternatives: Independent energy timer; allocate repeatedly after powered logic; substep ledger exposed.

**Принято:** P1/P2 mode/permission, switches/config/link changes; P3 freshness and source observations; P4 demands/offers; P5 reserve route allocation and grant; P5b powered logic uses grant for next latches; P6 bounded physical effects under remaining grant; P7 settlement, generation buffer, loss/thermal/protection evidence; P8 failure/isolation and topology cleanup; P9 final validation; P10/11 commit. Baseline no same-tick feedback allocation, no structural changes P6, no external callbacks mid-step. If a necessary settlement fails, fault rather than publish fictitious valid tick; postcommit diagnostic delivery failure separate.

Основания: ARCH-SYS04–22; ARCH-MACH22; ARCH-PCE16.

### 6.19.23. State & diagnostics (ARCH-ENER23)

Alternatives: Persist flow cache as truth; leak hidden source routes; unknown equals zero.

**Принято:** Full checkpoint captures storage amounts, buffers, source input/resource continuation at owners, link/port config, allocator/revisions, switch/protection timers, temperature/thermal reference and necessary device state, pending work only if approved. No open tick-local grant at boundary baseline; derived graph/index/routes rebuilt. Scoped queries report requested/granted/settled J/W, charge/capacity, bottleneck/curtailment, loss/thermal/quality and unknown separately, no hidden sources or graph via detailed reason. Limited state cannot allocate from unseen source/links or fabricate capacity; unsupported operation before mutation when possible. No mutable public ledger, native SDK or UI data.

Основания: GD-E13; ARCH-GAME13–16; ARCH-SYS22; ARCH-MACH23.

### 6.19.24. Layout & dependency graph (ARCH-ENER24)

Alternatives: Energy imports Machines runtime and reverse; universal electrical solver in Engine.

**Принято:** Owner-local ports/network/sources/storage/demand/allocation/ledger/conversion/protection/thermal/diagnostics. Energy consumes narrow owner facts and work evidence via composition; Machines consumes grant contract, not Energy implementation. Lower declarative descriptor leaves in Definitions, World identity and Engine Math as needed. Network not dependent on allocation/ledger implementation. Allocation prepares candidate ledger plan; settlement consumes it and storage/source operations; no reverse import. Diagnostics read facts only. No global pool, solver package or empty future scaffolds. Actual graph 6.41.

Основания: ARCH-DEF07/12; ARCH-GAME19/20; ARCH-SYS23; ARCH-MACH24.

### 6.19.25. Verification & MVP handoff (ARCH-ENER25)

Alternatives: Treat analytic ledger as proven physical implementation; expand all carriers.

**Принято:** Preserve GD-MVP09 basic electrical supply and mechanical drive. Test storage efficiency, bottleneck paths, parallel routes, cycles/direction, priority/fairness/minimum, multi-source accounting, charging arbitration, conversion delay, energy ledger and substep work, thermal, damage/remap/restore and scope. Critical motor work bound and actual solver evidence remain open; real Rapier experiments 8/9/11, W1–W3 13, architecture review 6.39/41/42. No final numerical coefficients, complete carrier catalog, optimal route algorithm or runtime tests. No source/config/install/Blind changes.

Основания: GD-MVP09/18; ARCH-PR17/18; ARCH-MACH09/25.

## 4. File layout and dependencies

Projected paths; no source files created.

```text
game/src/energy/
├── ports/
│   ├── energyPort.types.ts
│   └── resolveEnergyPort.ts
├── network/
│   ├── energyLink.types.ts
│   ├── energyNetwork.ts
│   ├── validateEnergyLink.ts
│   ├── prepareEnergyNetworkChange.ts
│   └── findEnergyRoutes.ts
├── sources/
│   ├── energySource.types.ts
│   ├── prepareSourceOffers.ts
│   └── settleSourceDraw.ts
├── storage/
│   ├── energyStorage.types.ts
│   ├── storageRegistry.ts
│   ├── resolveStorageLimits.ts
│   └── settleStorage.ts
├── demand/
│   ├── energyDemand.types.ts
│   └── validateEnergyDemand.ts
├── allocation/
│   ├── allocation.types.ts
│   ├── resolveRouteCosts.ts
│   ├── allocatePriorityClass.ts
│   ├── allocateEnergy.ts
│   └── allocateStorageCharge.ts
├── ledger/
│   ├── energyGrant.types.ts
│   ├── energyLedger.types.ts
│   ├── reserveEnergy.ts
│   ├── settleEnergy.ts
│   └── validateEnergyBalance.ts
├── conversion/
│   ├── energyConversion.types.ts
│   ├── settleConversion.ts
│   └── generationBuffer.ts
├── protection/
│   ├── energyProtection.types.ts
│   └── resolveProtection.ts
├── thermal/
│   ├── thermal.types.ts
│   ├── thermalRegistry.ts
│   └── settleHeat.ts
├── diagnostics/
│   ├── energyDiagnostic.types.ts
│   └── getEnergyDiagnostics.ts
└── index.ts
```

37 candidate TS paths. Source/charging/conversion features only when needed; no placeholder implementations. Allocation plan and grant contract leaves separate from ledger implementation; Energy does not import Machines/Signals runtime. Composition passes demand and work evidence, returns grants and settlement facts. Definitions/capabilities owns immutable vocabulary, Energy owns runtime; no duplicate source/store state. Technical Math only through Engine public API as needed.

| Importer | Allowed providers (abstract) |
| --- | --- |
| internal index | approved owner operations and contract leaves |
| allocation | network/route queries, source/storage limits, demand/plan contract leaves |
| ledger | allocation plan contract leaves, source/storage settlement, conversion, thermal, lower contracts |
| protection | thermal/ledger read facts, port/network contract leaves |
| diagnostics | read-only owner facts/contract leaves |
| network | ports and lower contracts, no allocation/ledger runtime |
| sources/storage/conversion/thermal | own operations and lower contract leaves |
| contracts | lower definition/identity/value leaves |

```mermaid
flowchart TD
 I[Energy index] --> A[Allocation]
 I --> L[Ledger]
 I --> P[Protection]
 I --> D[Diagnostics]
 A --> N[Network]
 A --> S[Sources and storage]
 A --> T[Contract leaves]
 L --> S
 L --> C[Conversion]
 L --> H[Thermal]
 L --> T
 P --> T
 D --> T
 N --> T
 S --> T
 C --> T
 H --> T
 T --> E[Lower contracts / Engine]
```

Graph abstract; actual file closure 6.41. Contract leaves do not depend on allocation, settlement or protection implementation. No universal dependency injection or new solver package.

## 5. Canonical state and contracts

| Data | Owner |
| --- | --- |
| Definition carrier/ports/rated limits | Definitions |
| Current charge and generation buffers | Energy |
| Canonical energy edges and switch state | Energy |
| Source fuel/resource inventory | Explicit resource owner, Energy reserves/settles via port |
| Actual mechanical coordinate/effort evidence | Machines / Physics |
| Signal/control state | Signals / Automation / Participants |
| Structural connections and group mapping | Construction / World |
| Temperature, protective state | Energy |
| Damage condition and decisions | Damage |
| Mode exceptions/external environment input | Modes / Anomalies / Environment |

Illustrative candidate contracts, not final TS API:
```ts
interface iEnergyEndpoint {
  readonly entityId: tEntityId;
  readonly capabilityKey: string;
  readonly portKey: string;
}
interface iEnergyDemand {
  readonly endpoint: iEnergyEndpoint;
  readonly desiredJ: number;
  readonly minimumJ: number;
  readonly priority: number;
  readonly kind: 'continuous' | 'indivisible';
  // Owner-specific causal operation identity and carrier required.
}
interface iEnergyGrant {
  readonly grantId: tEnergyGrantId;
  readonly tick: number;
  readonly deliveredJ: number;
  // Bound consumer/operation and incarnation; route reservation private.
}
```

Grant ID scope tick/incarnation/consumer, no global mutable object. Exact demand/result union, finite bounds and reason codes refined at implementation. Ordinary eta in [0,1], usable path/storage efficiency positive. J ledger; W limits converted using dt. For storage E, capacity C: X_out<=min(Pout*dt,E*eta_d), Y_in<=min(Pin*dt,(C-E)/eta_c), E_next=E-X_out/eta_d+eta_c*Y_in. No simultaneous charge/discharge baseline; reserve against initial state, settle actual. Example battery 1000 J, eta_d=.8, output 80 J → debit 100 J, loss 20 J, remaining 900 J (assuming power limit permits). Capacity increase not charge; capacity reduction explicit destination for excess.

## 6. Routing and allocation candidate

Network is a directed multigraph, not a component-wide infinite pool. Explicit internal bus edges are authored capabilities. Each path is simple and compatible; multiple links and cycles in topology allowed, no loop circulation. Edge throughput uses input-side J, port limits declared per direction/shared, all path allocations sum per resource. For sink delivery x, route with efficiencies e1..en, input at edge i = x/product(ei..en); edge output = input*ei. Each path consumes source, shared edge and port capacity via known nonnegative coefficients. For same physical bidirectional link share total input budget across directions if defined. Source availability includes discharge/fuel limits. Candidate bounded route enumeration with deterministic source/edge order, finite hop/path limit and diagnostics; do not imply infeasible globally just because candidate search exhausted.

Proportional progressive fill (candidate):
1. Freeze P4 eligible offers, demands and route capacities. Build bounded ordered feasible route candidates.
2. Process priority classes high to low. For active consumers choose available generation routes first where feasible, otherwise eligible storage routes; split incremental flow among selected available paths by deterministic normalized weights (equal weights baseline).
3. For each active consumer incremental delivered energy per unit fraction is desiredJ. Calculate total coefficient-weighted increase of every capacity resource from its route splits.
4. Delta=min(remaining demand fraction, remaining budget / aggregate positive coefficient) over active demands/resources. Apply simultaneous increments, reserve all corresponding capacity, retire completed consumers and exhausted routes. Recompute remaining eligible route weights; no reroute of allocated flow.
5. If a minimum/indivisible demand underfilled, remove one failing demand (lowest precedence, stable key tie) and retry class from initial remaining budgets. At most count of minimum-constrained demands restarts; released allocations from failed attempt private. Indivisible requires full desiredJ. If no feasible route, explicit unmet result. Numerical no-progress guard must terminate with explicit diagnostic, never silently consume nonexistent capacity.
6. Finalize class, continue lower priority. Then charge eligible non-discharging stores from residual non-storage supply using same constrained policy; no storage-to-storage baseline.

Each successful progress iteration saturates at least one demand/resource (within validated tolerance); finite candidates and explicit bound. Route enumeration and retry cost measured, not arbitrary wall-clock timeout. Fixed selected paths/weights and no reroute may underutilize capacity, fairness conditional on available paths; not maximum flow or globally optimal solution. Candidate policy may be revised on evidence without changing invariants. No new graph/optimization dependency.

Examples (analytical only):
- Shared 3000 W, demands 100/2500/1500 W, lossless no route bottleneck: equal priority gives proportional 73.1707/1829.2683/1097.5610 W. At priorities controller, motor, field sequentially: 100/2500/400 W.
- 1000 W supply, one consumer route capped 200 W, another route cap 1000 W, equal 600 W demands, lossless shared supply: 200 and 600 W, 200 W unused rather than bypass route.
- 100 W sink through eta=.8 path requires 125 W source input, 25 W loss. At 60 Hz energy 1.6667 J delivered, 2.0833 J drawn. Input-side cap 100 W permits only 80 W delivered.
- Two 10 J indivisible demands with only 10 J supply: proportional initial 5/5 not executable; deterministic elimination/retry yields one 10 J grant. Tie policy explicit, not guaranteed long-term fairness; fairness rotation only if future rule persists its state.
- Source A 60 J and B 40 J, both reach one sink 100 J, route constraints permit use both in progressive increments. No duplication of common port capacity.

## 7. Reservation and settlement

```mermaid
flowchart TD
 O[P4 offers and demands] --> A[P5 constrained allocation]
 A --> R[Reserve source / link / port capacity]
 R --> G[Scoped grant]
 G --> P[P5b / P6 permitted effects]
 P --> S[P7 work / consumption evidence]
 S --> B[Settle actual draw / loss / storage]
 B --> H[Heat and protection evidence]
 H --> C[P8 consequences, P11 commit]
```

For grant g and actual supported u in [0,g], distribute u across reserved delivered shares proportionally (if g>0), scale variable path inputs/losses. Fixed auxiliary costs separately reserved and settled, not scale blindly. Unused grant releases reservations, not extra generation. No second allocation in current tick. Dispatchable source only actual draw; must-run actual output not drawn explicitly stored or spilled. Charge/discharge efficiency applied once on respective storage boundary; no double debit. Ledger balances using consistent boundary:
- electrical opening stores + opening generation buffers + actual external/generated electrical input = closing stores + closing buffers + delivered electrical consumption + transport/storage/conversion-to-electrical losses within boundary + explicit spill/removal, with terms defined to avoid counting the same converter input/output twice;
- for electrical-to-mechanical consumer delivered electrical consumption = positive mechanical work + modeled auxiliary/conversion/dissipated losses for its boundary; these consumer losses are not added a second time to electrical ledger;
- heat and negative mechanical work use separate causal accounting, external mechanical/anomalous input explicit.
Internal transfers cancel. Each local route/source/store/converter balance independently checked, global aggregate not sufficient to hide offsetting bugs. Use quantity-specific absolute/relative tolerances and explicit numeric diagnostics. No silent clamp of overdraw or residual.

### Physical actuator gate

Refinement to ARCH-MACH09: total variation D=integral |dq|, not merely |q_end-q_start|, bounds variable/reversing motion. If verified D<=Dmax and |effort|<=Wremaining/Dmax, absolute work bounded for that interval. Signed positive/negative work separate, constant effort with monotone coordinate special case. For E_g=10 J, auxiliary reserve 2 J, eta_min=.75, Wcap=6 J, justified Dmax=.2 rad → torque cap 30 N·m. This is a sufficient analytical condition, not proof Rapier can enforce it. External disturbances and native constraint effects must be included. If motor feedback unavailable or displacement bound not defensible, critical gate remains failed/unverified; evaluate explicit effort alternative or reviewed model. No retroactive clipping. Generation from verified actual mechanical extraction credited next boundary, bounded output buffer and explicit overflow policy. No same-tick circular grant.

## 8. Protection, heat and exceptions

Switch/reset P2; capacity cap enforced by allocator. Trip/derate evidence from actual protection rule, not demand alone; P7 evaluate, P8 isolate/disable, next allocation baseline. Hysteresis/cooldown and manual/automatic reset policy per definition. No automatic repair. P6 only approved immediate effect inhibition, no midstep graph mutation.

Thermal lumped candidate: T_next=T+(Qin−Qout)/Cth, Cth J/K. Qloss attributed once; ambient heat exchange sign allowed. With fixed ambient and conductance k W/K, exact cooling-only solution T_next=Ta+(T-Ta)*exp(-k*dt/Cth), avoids overshoot; combined heat integration policy verified separately. Example 20 J deposited in 10 J/K device gives +2 K without exchange. No mandatory CFD/thermal graph. Temperature K, UI conversion external; capacity/matter change explicit energy transfer. Damage reads thermal state and evidence; no duplicate heat writer. Thresholds, thermal scope and balance pending. Spatial transfer and anomalous sources require explicit capability, measured game facts and bounded external input/exception, not hidden eta>1. 6.22/23 refine.

## 9. Tick and continuation

| Phase | Energy |
| --- | --- |
| P1/P2 | Mode/source permission, link/switch/config changes |
| P3 | Refresh graph and available observations |
| P4 | Bounded source offers/demands |
| P5 | Constrained routes, reserve grants and charging budget |
| P5b/P6 | Powered logic and bounded physical work |
| P7 | Settle consumption/production, losses, storage and heat |
| P8 | Trip/damage isolation, remap and cleanup |
| P9/P10/P11 | Validate ledger, commit and scope-safe publication |

No tick-local grant remains open at committed boundary baseline. Preserve charges/buffers, protection/thermal continuation, semantic links/config/allocator, relevant owner inputs in full checkpoint. Derived route/index state rebuilt, actual physical work continuation in solver/owner state. No UI/SDK/network state. Limited world cannot assume unseen supply or full graph; unknown reason scope safe; reject unsupported calculation rather than invent power. Recovery cannot reset charge from defaults. No runtime tests.

## 10. Verification gates

| Future test | Expected result |
| --- | --- |
| J/W and dt, finite bounds | Correct interval limits, no NaN or hidden clamp |
| Storage charge/discharge/efficiency | Correct debit, retention and loss, capacity changes explicit |
| Source/port/link shared limit | No overbooking across routes or directions |
| Directed/parallel/cyclic network | Valid paths, no circulating energy |
| Equal fraction and priority | Expected analytic results for feasible simple cases |
| Bottleneck and multiple source routes | Capacity respected, heuristic limitations explicit |
| Minimum/atomic and retry | Full-or-zero, bounded restart, no consumed failed allocation |
| Charging arbitration and surplus | No charge/discharge same tick, no battery loop |
| Actual vs reserved consumption | Correct scaled losses, released unused grant |
| Mechanical disturbance/reversal and N=1/2/4 | Verified work bound, no repeated grant or clipping |
| Converter and generator loop | No same-tick self-power, output cap and buffer conservation |
| Loss/heat/protection | No double counting, stable cooling, explicit trip/reset |
| Split, uninstall, destroy, repair | No charge reset, coherent graph, explicit removed energy |
| Restore next step / limited scope | Necessary continuation preserved, unknown not zero |
| Fault before commit | No false success or inconsistent ledger publication |
| W1/W2/W3 and route adversarial cases | Bounded route/retry cost and actual performance evidence |

All tests planned only. GD-MVP09 unchanged; physical work gate remains critical, actual solver capability 8/9/11 and performance 13. 6.20 signal power and arbitration, 6.21 damage/protection, 6.22 anomaly, 6.23 resources, 6.25–27 state and scope, 6.39/41/42 review. No final coefficients, efficiencies, route limits, temperatures, numerical tolerances or optimality proof.

## 11. Risk register

| ID | Risk | Priority | Gate |
| --- | --- | --- | --- |
| ARCH-ENERR01 | J/W confusion or invalid numeric balance | Critical | 6.39/11 |
| ARCH-ENERR02 | Duplicate canonical store or carrier energy | Critical | 6.25/41 |
| ARCH-ENERR03 | Physical connection implies free power | Critical | 6.17/11 |
| ARCH-ENERR04 | Directed/parallel/shared capacity incorrectly accounted | Critical | 11 |
| ARCH-ENERR05 | Path losses/port reference side double counted | Critical | 11 |
| ARCH-ENERR06 | Source/fuel/store overbooked | Critical | 6.23/11 |
| ARCH-ENERR07 | Charge/discharge or storage transfer loop | Critical | 11 |
| ARCH-ENERR08 | Capacity change or destruction silently creates/losses energy | Critical | 6.21/23 |
| ARCH-ENERR09 | Priority/minimum grants invalid or incidental order | Critical | 6.20/11 |
| ARCH-ENERR10 | Allocator route/retry work exceeds budget | Critical | 8/11/13 |
| ARCH-ENERR11 | Grant reused across substeps/consumers | Critical | 11 |
| ARCH-ENERR12 | Motor work over budget or false disturbance bound | Critical | 8/11 |
| ARCH-ENERR13 | Native feedback unsupported or fabricated | Critical | 9/11 |
| ARCH-ENERR14 | Settlement clips overspend or charges unused work | Critical | 11 |
| ARCH-ENERR15 | Same-tick conversion feedback/free regeneration | Critical | 11 |
| ARCH-ENERR16 | Generation buffer overflow unexplained | Critical | 11 |
| ARCH-ENERR17 | Heat/loss/negative work counted twice | Critical | 6.21/11 |
| ARCH-ENERR18 | Fault/protection mutation corrupts graph or ledger | Critical | 6.21/11 |
| ARCH-ENERR19 | Invalid restore continuation or hidden supply fabricated | Critical | 6.25–27/11 |
| ARCH-ENERR20 | Anomaly exception silently violates ordinary model | Critical | 6.22/23 |
| ARCH-ENERR21 | Selected routing underutilizes feasible capacity | High | 8/11 |
| ARCH-ENERR22 | Stable atomic tie leads persistent starvation | High | 6.20/11 |
| ARCH-ENERR23 | Thermal update unstable or coefficients uncalibrated | High | 6.21/11 |
| ARCH-ENERR24 | Advanced carrier/circuit features expand MVP | High | 6.42 |
| ARCH-ENERR25 | Cross-domain cyclic imports and broad mutable ledger | High | 6.41/12 |
| ARCH-ENERR26 | Diagnostic unavailable values mistaken for zero | High | 6.27/35 |
| ARCH-ENERR27 | Excessive route allocations/index rebuilds | High | 13 |
| ARCH-ENERR28 | Analytical examples mistaken for runtime proof | High | 9/11 |

28 records, 20 critical and 8 high, all open; overlaps prior design risks possible.

## 12. Result

25 decisions ARCH-ENER01–25. Independent choices: directed capacity-constrained path model, proportional progressive fill with priority and bounded minimum-demand retry, generation preference and operational-before-storage-charge candidate, no same-tick charge/discharge per store, proportional actual route settlement, buffered generation, lumped thermal model, total-variation refinement of mechanical work bound. Algorithm is a heuristic, not globally optimal; route limits, numerical policies, actual motor/solver feasibility and thermal coefficients remain open. No source/config/dependency/install/tests/Blind changes. Next: 6.20 Signals & Automation.
